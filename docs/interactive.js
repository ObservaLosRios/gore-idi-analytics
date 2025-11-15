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

  // Aseguramos que la sección de programas esté visible al cargar la página.
  activateSection('los-rios-programas', { scroll: false });
  triggerReloadEffect('los-rios-programas');
});
