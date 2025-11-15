"""Pipeline orchestration for the ETL."""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path

from .config import ETLSettings, Settings
from .extract import CSVExtractor
from .load import DataLoader
from .models.payloads import TransformedPayload
from .transform import InvestmentTransformer
from .utils.logger import get_logger


@dataclass(slots=True)
class PipelineResult:
    """Summary of the ETL execution outputs."""

    clean_path: Path
    summary_path: Path


class ETLPipeline:
    """Coordinates the ETL workflow using dependency injection."""

    def __init__(self, settings: Settings) -> None:
        self._logger = get_logger(self.__class__.__name__)
        self._settings = settings
        self._data_loader = DataLoader()

    def run(self) -> PipelineResult:
        self._logger.info("Running ETL pipeline for project '%s'", self._settings.project.name)
        etl_settings: ETLSettings = self._settings.etl
        extractor = CSVExtractor(etl_settings.source_path, delimiter=etl_settings.delimiter, decimal=etl_settings.decimal)
        transformer = InvestmentTransformer(
            date_column=etl_settings.date_column,
            region_column=etl_settings.region_column,
            amount_column=etl_settings.amount_column,
            min_year=etl_settings.min_year,
            include_regions=etl_settings.include_regions,
        )
        raw_df = extractor.extract()
        payload: TransformedPayload = transformer.transform(raw_df)
        clean_path = self._data_loader.to_parquet(payload.detail, etl_settings.output_clean_table)
        if etl_settings.output_clean_csv is not None:
            self._data_loader.to_csv(payload.detail, etl_settings.output_clean_csv)
        summary_path = self._data_loader.to_csv(payload.summary, etl_settings.output_summary_table)
        self._logger.info("ETL finished successfully")
        return PipelineResult(clean_path=clean_path, summary_path=summary_path)
