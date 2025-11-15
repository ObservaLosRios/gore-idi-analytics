"""Logging configuration for the ETL project."""

import logging
from logging import Logger

_LOG_FORMAT = "%(asctime)s | %(levelname)s | %(name)s | %(message)s"


def get_logger(name: str) -> Logger:
    """Return a module-level logger configured with a consistent format."""
    logging.basicConfig(level=logging.INFO, format=_LOG_FORMAT)
    return logging.getLogger(name)
