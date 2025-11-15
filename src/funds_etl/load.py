"""Loading utilities for persisting the ETL outputs."""

from __future__ import annotations

from pathlib import Path

import pandas as pd

from .utils.logger import get_logger
from .utils.paths import ensure_parent_dir


class DataLoader:
    """Persist DataFrame outputs to disk."""

    def __init__(self) -> None:
        self._logger = get_logger(self.__class__.__name__)

    def to_parquet(self, df: pd.DataFrame, path: Path) -> Path:
        target_path = ensure_parent_dir(path)
        self._logger.info("Writing Parquet file to %s", target_path)
        df.to_parquet(target_path, index=False)
        return target_path

    def to_csv(self, df: pd.DataFrame, path: Path) -> Path:
        target_path = ensure_parent_dir(path)
        self._logger.info("Writing CSV file to %s", target_path)
        df.to_csv(target_path, index=False)
        return target_path
