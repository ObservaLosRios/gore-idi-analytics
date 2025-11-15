"""Unit tests for the transformation layer."""

from __future__ import annotations

import pandas as pd

from funds_etl.transform import InvestmentTransformer


def test_transformer_parses_amounts_with_commas() -> None:
    raw = pd.DataFrame(
        {
            "Año": ["01-01-2022"],
            "Región": ["Metropolitana de Stgo."],
            "GBARD (Miles $ corr.)": ["1.234,5600"],
        }
    )
    transformer = InvestmentTransformer(
        date_column="Año",
        region_column="Región",
        amount_column="GBARD (Miles $ corr.)",
    )
    payload = transformer.transform(raw)
    assert payload.detail.loc[0, "gbard_mclp"] == 1234.56
    assert payload.summary.loc[0, "gbard_mclp_sum"] == 1234.56
