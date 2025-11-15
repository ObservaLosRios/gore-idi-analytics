# Fondos I+D Regional – ETL & Visual Analytics

> Plataforma para preparar, analizar y comunicar la inversión pública en I+D (GBARD) con foco regional.

## 📌 Resumen ejecutivo

Este repositorio combina una tubería ETL modular (Python) con recursos analíticos y una página HTML/Plotly lista para publicar. El objetivo es entregar series limpias y visualizaciones de alta fidelidad para las regiones de Chile, habilitando reportes consistentes para tomadores de decisión y equipos de planificación.

### Principales capacidades

- **ETL reproducible:** extracción, transformación y carga configurables vía `config/pipeline.yaml`.
- **Datasets versionados:** separación clara entre datos fuente (`data/raw`) y productos (`data/processed`).
- **Visualización institucional:** sitio en `docs/` con gráficas Plotly tematizadas para la Universidad Austral de Chile.
- **Base analítica:** cuadernos `notebooks/` para exploraciones adicionales y validación de hipótesis.
- **Calidad garantizada:** suite de pruebas `tests/` para validar cálculos y transformaciones.

## 🗂️ Estructura del repositorio

| Carpeta/archivo            | Descripción                                                                 |
|----------------------------|-----------------------------------------------------------------------------|
| `config/`                 | Parámetros YAML de la tubería (fuentes, rutas y mapeos de campos).         |
| `data/raw/`               | Descargas originales (por ejemplo, `gore_rdi_investment_data.csv`).        |
| `data/processed/`         | Resultados limpios (`gore_rdi_clean.csv`, `gore_rdi_summary.csv`).          |
| `docs/`                   | Sitio estático con Plotly (`index.html`, `plots.js`, `styles.css`).         |
| `notebooks/`              | Análisis exploratorios (serie *Los Ríos* y comparaciones regionales).       |
| `scripts/`                | Ejecutables para correr la ETL (`run_etl.py`).                             |
| `src/funds_etl/`          | Librería Python con módulos `extract`, `transform`, `load`, `pipeline`.     |
| `tests/`                  | Pruebas automatizadas con `pytest`.                                         |
| `requirements.txt`/`pyproject.toml` | Dependencias del proyecto.                                        |

## 🚀 Puesta en marcha

1. **Crear entorno virtual**
	```bash
	python -m venv .venv
	source .venv/bin/activate   # En Windows: .venv\Scripts\activate
	```
2. **Instalar dependencias**
	```bash
	pip install -r requirements.txt
	```

> También puedes usar `pip install -e .` si prefieres registrar `funds_etl` como paquete editable.

## 🛠️ Ejecutar la tubería ETL

```bash
python scripts/run_etl.py --config config/pipeline.yaml
```

La ejecución genera:

- `data/processed/gore_rdi_clean.csv`: tabla normalizada por región, año, programa e institución.
- `data/processed/gore_rdi_summary.csv`: indicadores agregados (participación, ranking, etc.).

Los parámetros (rutas, filtros, pasos activos) se controlan desde `config/pipeline.yaml`.

## 📊 Visualizaciones y sitio estático

- El portal público vive en `docs/index.html`; utiliza Plotly 3.2.0 y scripts externos (`plotly-3.2.0.min.js`, `plots.js`, `interactive.js`).
- Para actualizar gráficos, vuelve a generar las figuras Plotly y reemplaza las secciones pertinentes en `plots.js`.
- El sitio puede desplegarse fácilmente con GitHub Pages apuntando a la carpeta `docs/`.

## 🧪 Pruebas

```bash
pytest
```

Las pruebas cubren principalmente el módulo de transformación (`tests/test_transformer.py`). Añade casos adicionales cuando se sumen nuevas reglas de negocio o fuentes de datos.

## 🤝 Contribuciones

1. Crea una rama descriptiva desde `main`.
2. Asegúrate de que los tests pasen (`pytest`).
3. Abre un Pull Request explicando cambios y efectos en datos/visualizaciones.

## 📬 Soporte

Para dudas o mejoras, abre un issue en GitHub o contacta al equipo del Centro de Estudios Regionales (Universidad Austral de Chile).
