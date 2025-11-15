"""Data extraction layer."""

from __future__ import annotations

from pathlib import Path

import pandas as pd

from .utils.logger import get_logger


class CSVExtractor:
    """Extractor for CSV data sources."""

    def __init__(self, path: Path, delimiter: str = ",", decimal: str = ".") -> None:
        self._path = path
        self._delimiter = delimiter
        self._decimal = decimal
        self._logger = get_logger(self.__class__.__name__)

    def extract(self) -> pd.DataFrame:
        """Return the raw DataFrame from the provided CSV file."""
        self._logger.info("Loading CSV from %s", self._path)
        return pd.read_csv(self._path, sep=self._delimiter, decimal=self._decimal, dtype=str)
