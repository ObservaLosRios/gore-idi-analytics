"""Transformation logic for the ETL pipeline."""

from __future__ import annotations

import re
from typing import Callable

import pandas as pd

from .models.payloads import TransformedPayload
from .utils.logger import get_logger


class InvestmentTransformer:
    """Domain-specific transformations for GBARD investment data."""

    def __init__(
        self,
        date_column: str,
        region_column: str,
        amount_column: str,
        min_year: int | None = None,
        include_regions: list[str] | None = None,
    ) -> None:
        self._logger = get_logger(self.__class__.__name__)
        self._min_year = min_year
        self._slugify: Callable[[str], str] = lambda value: _slugify(value)
        self._date_col = self._slugify(date_column)
        self._region_col = self._slugify(region_column)
        self._amount_col = self._slugify(amount_column)
        self._include_regions = None
        if include_regions:
            self._include_regions = {self._slugify(region) for region in include_regions}

    def transform(self, raw_df: pd.DataFrame) -> TransformedPayload:
        """Execute the transformation rules and return detail and summary tables."""
        self._logger.info("Starting transformation for %d rows", len(raw_df))
        df = self._rename_columns(raw_df)
        df = self._clean_whitespace(df)
        df = self._parse_dates(df)
        df = self._parse_amounts(df)
        df = self._filter_years(df)
        df = self._filter_regions(df)
        df = self._deduplicate(df)
        detail = self._select_detail_columns(df)
        summary = self._build_summary(detail)
        self._logger.info("Transformation completed: %d detail rows, %d summary rows", len(detail), len(summary))
        return TransformedPayload(detail=detail, summary=summary)

    def _rename_columns(self, df: pd.DataFrame) -> pd.DataFrame:
        rename_map = {column: self._slugify(column) for column in df.columns}
        return df.rename(columns=rename_map)

    def _clean_whitespace(self, df: pd.DataFrame) -> pd.DataFrame:
        for column in df.columns:
            if df[column].dtype == object:
                df[column] = df[column].astype(str).str.strip()
        return df

    def _parse_dates(self, df: pd.DataFrame) -> pd.DataFrame:
        df[self._date_col] = pd.to_datetime(df[self._date_col], dayfirst=True, errors="coerce")
        df = df.dropna(subset=[self._date_col])
        df["year"] = df[self._date_col].dt.year
        return df

    def _parse_amounts(self, df: pd.DataFrame) -> pd.DataFrame:
        series = df[self._amount_col].astype(str)
        series = series.str.replace(".", "", regex=False)
        series = series.str.replace(",", ".", regex=False)
        df[self._amount_col] = pd.to_numeric(series, errors="coerce")
        df = df.dropna(subset=[self._amount_col])
        df = df.rename(columns={self._amount_col: "gbard_mclp"})
        self._amount_col = "gbard_mclp"
        return df

    def _filter_years(self, df: pd.DataFrame) -> pd.DataFrame:
        if self._min_year is None:
            return df
        mask = df["year"] >= self._min_year
        return df.loc[mask]

    def _filter_regions(self, df: pd.DataFrame) -> pd.DataFrame:
        if not self._include_regions:
            return df
        slugged = df[self._region_col].astype(str).map(self._slugify)
        mask = slugged.isin(self._include_regions)
        return df.loc[mask]

    def _deduplicate(self, df: pd.DataFrame) -> pd.DataFrame:
        return df.drop_duplicates()

    def _select_detail_columns(self, df: pd.DataFrame) -> pd.DataFrame:
        preferred_order = [
            "year",
            self._date_col,
            self._region_col,
            "tipo_ui",
            "ministerio_poder_ley",
            "institucion",
            "programa_pptario",
            "programa_instrumento_concurso",
            "nombre_de_la_iniciativa",
            "codigo",
            "ose_nabs_categoria",
            "ose_nabs_subcategoria",
            "se",
            "eg",
            "ecc",
            "mf",
            "gbard_mclp",
        ]
        available_columns = [column for column in preferred_order if column in df.columns]
        missing = set(preferred_order) - set(available_columns)
        if missing:
            self._logger.debug("Columns missing from detail output: %s", ", ".join(sorted(missing)))
        return df.loc[:, available_columns]

    def _build_summary(self, df: pd.DataFrame) -> pd.DataFrame:
        summary = (
            df.groupby(["year", self._region_col], dropna=False)["gbard_mclp"]
            .sum()
            .reset_index()
            .sort_values(["year", self._region_col])
        )
        summary.rename(columns={"gbard_mclp": "gbard_mclp_sum"}, inplace=True)
        return summary


def _slugify(value: str) -> str:
    value = value.strip().lower()
    value = value.replace("á", "a").replace("é", "e").replace("í", "i").replace("ó", "o").replace("ú", "u").replace("ñ", "n")
    value = re.sub(r"[^a-z0-9]+", "_", value)
    value = re.sub(r"_+", "_", value)
    return value.strip("_")
