"""Configuration models and loader for the ETL pipeline."""

from __future__ import annotations

from pathlib import Path
from typing import Any

import yaml
from pydantic import BaseModel, Field, model_validator

from .utils.paths import get_project_root, to_absolute_path


def _to_list(value: Any | None) -> list[str] | None:
    if value is None:
        return None
    if isinstance(value, list):
        return [str(item) for item in value]
    return [str(value)]


class ProjectSettings(BaseModel):
    """Metadata about the current project."""

    name: str
    description: str | None = None


class ETLSettings(BaseModel):
    """Configuration for the ETL pipeline."""

    source_path: Path = Field(alias="source_path")
    output_clean_table: Path
    output_clean_csv: Path | None = None
    output_summary_table: Path
    delimiter: str = ","
    decimal: str = "."
    date_column: str
    region_column: str
    amount_column: str
    min_year: int | None = None
    include_regions: list[str] | None = None

    @model_validator(mode="after")
    def _resolve_paths(self) -> "ETLSettings":
        object.__setattr__(self, "source_path", to_absolute_path(self.source_path))
        object.__setattr__(self, "output_clean_table", to_absolute_path(self.output_clean_table))
        object.__setattr__(self, "output_summary_table", to_absolute_path(self.output_summary_table))
        if self.output_clean_csv is not None:
            object.__setattr__(self, "output_clean_csv", to_absolute_path(self.output_clean_csv))
        object.__setattr__(self, "include_regions", _to_list(self.include_regions))
        return self


class Settings(BaseModel):
    """Top-level configuration container."""

    project: ProjectSettings
    etl: ETLSettings


def load_settings(config_path: str | Path) -> Settings:
    """Load project settings from the provided YAML file."""
    resolved_path = to_absolute_path(config_path)
    with resolved_path.open("r", encoding="utf-8") as handle:
        payload: dict[str, Any] = yaml.safe_load(handle)
    return Settings.model_validate(payload)


__all__ = ["Settings", "ProjectSettings", "ETLSettings", "load_settings", "get_project_root"]
