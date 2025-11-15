"""Command-line entry point for running the ETL pipeline."""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[1]
SRC_PATH = PROJECT_ROOT / "src"
if str(SRC_PATH) not in sys.path:
    sys.path.insert(0, str(SRC_PATH))

from funds_etl.config import load_settings
from funds_etl.pipeline import ETLPipeline
from funds_etl.utils.logger import get_logger


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Run the Fondos I+D ETL pipeline")
    parser.add_argument(
        "--config",
        default="config/pipeline.yaml",
        help="Ruta al archivo de configuración YAML",
    )
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    logger = get_logger("run_etl")
    try:
        settings = load_settings(args.config)
        pipeline = ETLPipeline(settings=settings)
        result = pipeline.run()
        logger.info("Salida detalle: %s", result.clean_path)
        logger.info("Salida resumen: %s", result.summary_path)
    except Exception as exc:  # noqa: BLE001
        logger.exception("La ejecución de la ETL falló: %s", exc)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
