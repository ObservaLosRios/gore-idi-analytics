"""Data models used across the ETL pipeline."""

from __future__ import annotations

from dataclasses import dataclass

import pandas as pd


@dataclass(slots=True)
class TransformedPayload:
    """Container for the detail and aggregated datasets resulting from the ETL."""

    detail: pd.DataFrame
    summary: pd.DataFrame
