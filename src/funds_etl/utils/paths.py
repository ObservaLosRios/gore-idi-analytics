"""Utility helpers to work with project paths."""

from pathlib import Path


def get_project_root() -> Path:
    """Return the absolute path to the project root directory."""
    return Path(__file__).resolve().parents[3]


def to_absolute_path(path_like: str | Path) -> Path:
    """Resolve a path string relative to the project root."""
    candidate = Path(path_like)
    return candidate if candidate.is_absolute() else get_project_root() / candidate


def ensure_parent_dir(path_like: str | Path) -> Path:
    """Create parent directories for the provided path if needed."""
    target_path = to_absolute_path(path_like)
    target_path.parent.mkdir(parents=True, exist_ok=True)
    return target_path
