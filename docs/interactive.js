// Garantiza que las funciones globales existan antes de que cargue el DOM.
window.openModal = () => {};
window.applyConfiguration = () => {};
window.loadExampleData = () => {};

document.addEventListener('DOMContentLoaded', () => {
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('.section');
  const modal = document.getElementById('configModal');
  const closeBtn = modal?.querySelector('.close');
  const statusMessage = document.getElementById('status-message');
  const reloadableCharts = {
    'los-rios-programas': ['2ca5cdba-9472-4f44-8bda-9f93f0b97431'],
    'los-rios-instituciones': ['df860b29-f804-41ab-8ea2-08917551bdb7']
  };

  const setStatus = (message, type = 'info') => {
    if (!statusMessage) return;
    statusMessage.textContent = message;
    statusMessage.className = `status-message status-${type}`;
  };

  const toArray = value => {
    if (Array.isArray(value)) return value;
    if (ArrayBuffer.isView(value)) return Array.from(value);
    if (value && typeof value === 'object' && typeof value.length === 'number') {
      try {
        return Array.from(value);
      } catch {
        return [];
      }
    }
    return [];
  };

  const escapeCsvCell = value => {
    if (value === null || value === undefined) return '';
    const text = String(value);
    if (/[\n\r",]/.test(text)) {
      return `"${text.replace(/"/g, '""')}"`;
    }
    return text;
  };

  const downloadCsv = (rows, filename) => {
    const csvText = rows.map(row => row.map(escapeCsvCell).join(',')).join('\n');
    const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const plotlyGraphToCsvRows = graphDiv => {
    const traces = (graphDiv && (graphDiv._fullData || graphDiv.data)) || [];
    const rows = [['serie', 'categoria', 'valor']];

    traces.forEach(trace => {
      const name = trace?.name ?? trace?.legendgroup ?? '';
      const orientation = trace?.orientation;

      const xs = toArray(trace?.x);
      const ys = toArray(trace?.y);

      const categoryValues = orientation === 'h' ? ys : xs;
      const numericValues = orientation === 'h' ? xs : ys;

      const n = Math.max(categoryValues.length, numericValues.length);
      for (let i = 0; i < n; i += 1) {
        rows.push([name, categoryValues[i] ?? '', numericValues[i] ?? '']);
      }
    });

    return rows;
  };

  const removeRedUnderlineShape = graphDiv => {
    if (!graphDiv || typeof Plotly === 'undefined') return;

    const layout = graphDiv.layout;
    const shapes = layout && Array.isArray(layout.shapes) ? layout.shapes : null;
    if (!shapes || shapes.length === 0) return;

    const filtered = shapes.filter(shape => {
      const lineColor = typeof shape?.line?.color === 'string' ? shape.line.color.toLowerCase() : '';
      const lineWidth = Number(shape?.line?.width);
      const isRedUnderline =
        shape?.type === 'line' &&
        shape?.xref === 'paper' &&
        shape?.yref === 'paper' &&
        lineColor === '#d62828' &&
        lineWidth === 4;

      return !isRedUnderline;
    });

    if (filtered.length !== shapes.length) {
      Plotly.relayout(graphDiv, { shapes: filtered });
    }
  };

  const ensureRedUnderlineRemoved = (graphDiv, attemptsLeft = 20) => {
    if (!graphDiv) return;

    if (graphDiv.layout) {
      removeRedUnderlineShape(graphDiv);

      if (typeof graphDiv.on === 'function') {
        graphDiv.on('plotly_afterplot', () => removeRedUnderlineShape(graphDiv));
      }

      return;
    }

    if (attemptsLeft <= 0) return;
    window.setTimeout(() => ensureRedUnderlineRemoved(graphDiv, attemptsLeft - 1), 100);
  };

  const removeRedUnderlineFromSection = sectionId => {
    const section = document.getElementById(sectionId);
    if (!section) return;
    const graphDiv = section.querySelector('.plotly-graph-div');
    if (!graphDiv) return;
    ensureRedUnderlineRemoved(graphDiv);
  };

  const attachCsvDownloadButton = (sectionId, filenameBase) => {
    const section = document.getElementById(sectionId);
    if (!section) return;

    const embed = section.querySelector('.plotly-embed');
    const graphDiv = section.querySelector('.plotly-graph-div');
    if (!embed || !graphDiv) return;

    if (embed.querySelector('.csv-download-btn')) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'csv-download-btn';
    btn.setAttribute('aria-label', 'Descargar CSV');
    btn.title = 'Descargar CSV';
    btn.innerHTML = '<span class="csv-download-icon" aria-hidden="true"></span>';
    btn.addEventListener('click', () => {
      const gd = document.getElementById(graphDiv.id);
      if (!gd || (!gd.data && !gd._fullData)) {
        setStatus('El gráfico aún no está listo para exportar.', 'info');
        return;
      }

      const rows = plotlyGraphToCsvRows(gd);
      if (rows.length <= 1) {
        setStatus('No hay datos para exportar.', 'info');
        return;
      }

      downloadCsv(rows, `${filenameBase}.csv`);
      setStatus('CSV descargado.', 'success');
    });

    embed.appendChild(btn);
  };

  const triggerReloadEffect = sectionId => {
    const graphIds = reloadableCharts[sectionId];
    if (!graphIds) return;
    graphIds.forEach(graphId => {
      const graph = document.getElementById(graphId);
      if (!graph) return;
      graph.classList.remove('reload-effect');
      void graph.offsetWidth;
      graph.classList.add('reload-effect');
    });
  };

  const activateSection = (sectionId, options = { scroll: true }) => {
    sections.forEach(section => {
      section.classList.toggle('active', section.id === sectionId);
    });

    navLinks.forEach(link => {
      link.classList.toggle('active', link.dataset.section === sectionId);
    });

    if (options.scroll) {
      const targetSection = document.getElementById(sectionId);
      if (targetSection) {
        targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }

    triggerReloadEffect(sectionId);
  };

  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      const sectionId = link.dataset.section;
      if (sectionId) {
        activateSection(sectionId);
      }
    });
  });

  const openModal = () => {
    if (modal) {
      modal.style.display = 'block';
    }
  };

  const closeModal = () => {
    if (modal) {
      modal.style.display = 'none';
    }
  };

  window.openModal = openModal;

  if (closeBtn) {
    closeBtn.addEventListener('click', closeModal);
  }

  window.addEventListener('click', event => {
    if (event.target === modal) {
      closeModal();
    }
  });

  const titleInput = document.getElementById('title-input');
  const subtitleInput = document.getElementById('subtitle-input');
  const footerInput = document.getElementById('footer-input');
  const dataInput = document.getElementById('data-input');
  const mainTitle = document.getElementById('main-title');
  const subtitle = document.getElementById('subtitle');
  const footerText = document.getElementById('footer-text');

  const handleApplyConfiguration = () => {
    if (titleInput?.value.trim()) {
      mainTitle.textContent = titleInput.value.trim();
    }

    if (subtitleInput?.value.trim()) {
      subtitle.textContent = subtitleInput.value.trim();
    }

    if (footerInput?.value.trim()) {
      footerText.innerHTML = footerInput.value.trim().replace(/\n/g, '<br>');
    }

    setStatus('Configuración aplicada correctamente.', 'success');
    closeModal();
  };
  window.applyConfiguration = handleApplyConfiguration;

  const exampleData = {
    charts: {
      ventas: {
        title: 'Ventas por Mes',
        type: 'bar',
        data: [
          { mes: 'Enero', valor: 1000 },
          { mes: 'Febrero', valor: 1200 },
          { mes: 'Marzo', valor: 1350 }
        ]
      },
      usuarios: {
        title: 'Usuarios Activos',
        type: 'line',
        data: [
          { fecha: '2024-01', cantidad: 500 },
          { fecha: '2024-02', cantidad: 650 },
          { fecha: '2024-03', cantidad: 710 }
        ]
      }
    }
  };

  const handleLoadExampleData = () => {
    if (dataInput) {
      dataInput.value = JSON.stringify(exampleData, null, 2);
      setStatus('Datos de ejemplo cargados. Puedes editarlos antes de aplicar la configuración.', 'info');
    }
  };
  window.loadExampleData = handleLoadExampleData;

  const openConfigBtn = document.getElementById('open-config-btn');
  if (openConfigBtn) {
    openConfigBtn.addEventListener('click', openModal);
  }

  const applyButton = document.getElementById('apply-config-btn');
  if (applyButton) {
    applyButton.addEventListener('click', handleApplyConfiguration);
  }

  const exampleButton = document.getElementById('example-data-btn');
  if (exampleButton) {
    exampleButton.addEventListener('click', handleLoadExampleData);
  }

  // Aseguramos que la sección inicial esté visible al cargar la página.
  activateSection('comparacion-tendencia', { scroll: false });
  triggerReloadEffect('comparacion-tendencia');

  // Botones de descarga CSV (solo para las dos visualizaciones de comparación regional).
  attachCsvDownloadButton('comparacion-tendencia', 'comparacion-regional-tendencia-anual');
  attachCsvDownloadButton('comparacion-programas', 'comparacion-regional-programas');

  // Botones de descarga CSV (visualizaciones Los Ríos).
  attachCsvDownloadButton('los-rios-programas', 'los-rios-programas');
  attachCsvDownloadButton('los-rios-instituciones', 'los-rios-instituciones');

  // Quita el subrayado rojo (shape) dentro de los gráficos Plotly.
  removeRedUnderlineFromSection('comparacion-tendencia');
  removeRedUnderlineFromSection('comparacion-programas');
  removeRedUnderlineFromSection('los-rios-instituciones');
  removeRedUnderlineFromSection('los-rios-programas');
});
