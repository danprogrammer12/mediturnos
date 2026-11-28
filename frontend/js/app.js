/**
 * MEDITURNOS — CONTROLADOR PRINCIPAL DEL FRONTEND (app.js)
 * Gestiona la navegación, eventos de usuario, filtros y actualización del DOM
 * consumiendo exclusivamente los endpoints de MediTurnosAPI.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Referencias principales del DOM
  const navButtons = document.querySelectorAll('.nav-btn');
  const sections = document.querySelectorAll('.view-section');
  const globalAlert = document.getElementById('global-alert');
  const healthIndicator = document.getElementById('health-indicator');
  const healthText = document.getElementById('health-text');

  // Panel de detalle
  const detailBadgeType = document.getElementById('detail-badge-type');
  const detailTitle = document.getElementById('detail-title');
  const detailBody = document.getElementById('detail-body');
  const detailEndpointTag = document.getElementById('detail-endpoint-tag');
  const detailJsonViewer = document.getElementById('detail-json-viewer');
  const htmlDetalleInicial = detailBody.innerHTML;

  // Caché ligera para poblar selectores desplegables (obtenida siempre de la API)
  let catalogoEspecialidades = [];
  let catalogoMedicos = [];
  let catalogoPacientesConsultas = [];

  // ==========================================================================
  // UTILIDADES DE INTERFAZ Y NAVEGACIÓN
  // ==========================================================================

  function mostrarAlertaGlobal(mensaje) {
    globalAlert.textContent = mensaje;
    globalAlert.classList.remove('hidden');
  }

  function ocultarAlertaGlobal() {
    globalAlert.classList.add('hidden');
    globalAlert.textContent = '';
  }

  function cambiarSeccion(nombreSeccion) {
    navButtons.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.section === nombreSeccion);
    });
    sections.forEach((sec) => {
      sec.classList.toggle('active', sec.id === `sec-${nombreSeccion}`);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function actualizarPanelDetalle({ tipo, titulo, htmlContenido, endpoint, jsonPayload }) {
    detailBadgeType.textContent = tipo;
    detailTitle.textContent = titulo;
    detailBody.innerHTML = htmlContenido;
    detailEndpointTag.textContent = `GET /api${endpoint}`;
    detailJsonViewer.textContent = JSON.stringify(jsonPayload, null, 2);
  }

  function restaurarPanelDetalle() {
    detailBadgeType.textContent = 'INSPECTOR DE DETALLE';
    detailTitle.textContent = 'Panel de Consulta Individual';
    detailBody.innerHTML = htmlDetalleInicial;
    detailEndpointTag.textContent = '/api/...';
    detailJsonViewer.textContent = '// Seleccione un elemento para inspeccionar el payload JSON de respuesta';
    vincularBotonesPruebaErrores();
  }

  // ==========================================================================
  // 0. VERIFICACIÓN DE SALUD (/api/health) Y SELECTORES
  // ==========================================================================

  async function comprobarEstadoServidor() {
    try {
      const res = await MediTurnosAPI.verificarSalud();
      healthIndicator.className = 'status-dot status-online';
      healthText.textContent = `API Online (${res.data.estado})`;
      ocultarAlertaGlobal();
      return true;
    } catch (error) {
      healthIndicator.className = 'status-dot status-offline';
      healthText.textContent = 'API Desconectada';
      mostrarAlertaGlobal(error.message);
      return false;
    }
  }

  function poblarSelectoresDinamicos() {
    // Selectores de Especialidades
    const selectsEsp = [
      document.getElementById('filtro-medico-especialidad'),
      document.getElementById('filtro-disp-especialidad')
    ];

    selectsEsp.forEach((select) => {
      if (!select) return;
      const valorActual = select.value;
      select.innerHTML = '<option value="">Todas las especialidades</option>';
      catalogoEspecialidades.forEach((esp) => {
        const opt = document.createElement('option');
        opt.value = esp.slug;
        opt.textContent = `${esp.nombre} (${esp.cantidadMedicos})`;
        select.appendChild(opt);
      });
      select.value = valorActual;
    });

    // Selectores de Médicos
    const selectsMed = [
      document.getElementById('filtro-disp-medico'),
      document.getElementById('filtro-cita-medico'),
      document.getElementById('filtro-consulta-medico')
    ];

    selectsMed.forEach((select) => {
      if (!select) return;
      const valorActual = select.value;
      select.innerHTML = '<option value="">Todos los profesionales</option>';
      catalogoMedicos.forEach((med) => {
        const opt = document.createElement('option');
        opt.value = med.id;
        opt.textContent = `#${med.id} - ${med.nombre} (${med.especialidad})`;
        select.appendChild(opt);
      });
      select.value = valorActual;
    });

    // Selector de Pacientes Demo en Consultas (extraído dinámicamente de la API)
    const selectPaciente = document.getElementById('filtro-consulta-paciente');
    if (selectPaciente && catalogoPacientesConsultas.length > 0) {
      const valorActual = selectPaciente.value;
      selectPaciente.innerHTML = '<option value="">Todos los pacientes demo</option>';
      catalogoPacientesConsultas.forEach((pac) => {
        const opt = document.createElement('option');
        opt.value = pac.pacienteId;
        opt.textContent = `PAC #${pac.pacienteId} - ${pac.paciente}`;
        selectPaciente.appendChild(opt);
      });
      selectPaciente.value = valorActual;
    }
  }

  // ==========================================================================
  // 1. CARGA DEL DASHBOARD Y CATÁLOGOS BASE
  // ==========================================================================

  async function cargarDashboard() {
    const kpiCont = document.getElementById('dashboard-kpis');
    const proxCitasCont = document.getElementById('dashboard-proximas-citas');
    const espResumenCont = document.getElementById('dashboard-especialidades-resumen');

    kpiCont.innerHTML = ComponentesUI.renderCargando('Calculando indicadores desde la API REST...');

    try {
      const [resEsp, resMed, resCitas] = await Promise.all([
        MediTurnosAPI.obtenerEspecialidades(),
        MediTurnosAPI.obtenerMedicos(),
        MediTurnosAPI.obtenerCitas()
      ]);

      catalogoEspecialidades = resEsp.data;
      catalogoMedicos = resMed.data;
      poblarSelectoresDinamicos();

      const citas = resCitas.data;
      const citasPendientes = citas.filter((c) => c.estado === 'pendiente').length;
      const medicosDisponibles = catalogoMedicos.filter((m) => m.disponible).length;

      // Render KPIs calculados dinámicamente con los datos de la API
      kpiCont.innerHTML = ComponentesUI.renderDashboardKPIs({
        totalMedicos: catalogoMedicos.length,
        medicosDisponibles,
        totalEspecialidades: catalogoEspecialidades.length,
        totalCitas: citas.length,
        citasPendientes
      });

      // Próximas citas (ordenadas por fecha y hora, primeras 6)
      const proximas = [...citas]
        .filter((c) => c.estado === 'pendiente' || c.estado === 'confirmada')
        .sort((a, b) => `${a.fecha} ${a.hora}`.localeCompare(`${b.fecha} ${b.hora}`))
        .slice(0, 6);

      proxCitasCont.innerHTML = ComponentesUI.renderTablaCitas(proximas, true);

      // Resumen de especialidades en el Dashboard
      espResumenCont.innerHTML = catalogoEspecialidades
        .map(
          (esp) => `
          <div class="summary-row">
            <div>
              <strong>${esp.nombre}</strong>
              <div style="font-size:0.78rem; color:var(--color-text-muted);">${esp.ubicacion}</div>
            </div>
            <div style="display:flex; align-items:center; gap:0.5rem;">
              <span class="badge badge-info">${esp.cantidadMedicos} médicos</span>
              <button type="button" class="btn btn-outline btn-sm" data-action="filtrar-medicos-esp" data-slug="${esp.slug}">
                Consultar
              </button>
            </div>
          </div>
        `
        )
        .join('');
    } catch (error) {
      kpiCont.innerHTML = ComponentesUI.renderError(error.message);
      proxCitasCont.innerHTML = ComponentesUI.renderError(error.message);
      espResumenCont.innerHTML = ComponentesUI.renderError(error.message);
    }
  }

  // ==========================================================================
  // 2. SECCIÓN ESPECIALIDADES
  // ==========================================================================

  async function cargarEspecialidades() {
    const grid = document.getElementById('especialidades-grid');
    grid.innerHTML = ComponentesUI.renderCargando('Consultando GET /api/especialidades...');

    try {
      const res = await MediTurnosAPI.obtenerEspecialidades();
      catalogoEspecialidades = res.data;
      grid.innerHTML = res.data.map((e) => ComponentesUI.renderTarjetaEspecialidad(e)).join('');
    } catch (error) {
      grid.innerHTML = ComponentesUI.renderError(error.message);
    }
  }

  // ==========================================================================
  // 3. SECCIÓN PROFESIONALES (MÉDICOS)
  // ==========================================================================

  async function cargarMedicos(filtros = {}) {
    const grid = document.getElementById('medicos-grid');
    const meta = document.getElementById('medicos-resultados-info');
    grid.innerHTML = ComponentesUI.renderCargando('Consultando GET /api/medicos...');

    try {
      const res = await MediTurnosAPI.obtenerMedicos(filtros);
      meta.innerHTML = `Mostrando <strong>${res.data.length}</strong> profesionales devueltos por <code>GET /api${res.endpoint}</code>`;

      if (res.data.length === 0) {
        grid.innerHTML = ComponentesUI.renderVacio('No se encontraron médicos que coincidan con los filtros.');
        return;
      }

      grid.innerHTML = res.data.map((m) => ComponentesUI.renderTarjetaMedico(m)).join('');
    } catch (error) {
      meta.textContent = '';
      grid.innerHTML = ComponentesUI.renderError(error.message);
    }
  }

  // ==========================================================================
  // 4. SECCIÓN DISPONIBILIDAD
  // ==========================================================================

  async function cargarDisponibilidad(filtros = {}) {
    const cont = document.getElementById('disponibilidad-contenedor');
    const meta = document.getElementById('disponibilidad-resultados-info');
    cont.innerHTML = ComponentesUI.renderCargando('Consultando GET /api/disponibilidad...');

    try {
      const res = await MediTurnosAPI.obtenerDisponibilidad(filtros);
      meta.innerHTML = `Mostrando <strong>${res.data.length}</strong> horarios disponibles desde <code>GET /api${res.endpoint}</code>`;

      if (res.data.length === 0) {
        cont.innerHTML = ComponentesUI.renderVacio(
          'No hay horarios disponibles para la combinación seleccionada. Pruebe con las fechas sugeridas (20, 21 o 22 de Noviembre de 2026).'
        );
        return;
      }

      cont.innerHTML = res.data.map((b) => ComponentesUI.renderTarjetaDisponibilidad(b)).join('');
    } catch (error) {
      meta.textContent = '';
      cont.innerHTML = ComponentesUI.renderError(error.message);
    }
  }

  // ==========================================================================
  // 5. SECCIÓN CITAS
  // ==========================================================================

  async function cargarCitas(filtros = {}) {
    const cont = document.getElementById('citas-tabla-contenedor');
    const meta = document.getElementById('citas-resultados-info');
    cont.innerHTML = ComponentesUI.renderCargando('Consultando GET /api/citas...');

    try {
      const res = await MediTurnosAPI.obtenerCitas(filtros);
      meta.innerHTML = `Mostrando <strong>${res.data.length}</strong> citas médicas obtenidas de <code>GET /api${res.endpoint}</code>`;
      cont.innerHTML = ComponentesUI.renderTablaCitas(res.data, false);
    } catch (error) {
      meta.textContent = '';
      cont.innerHTML = ComponentesUI.renderError(error.message);
    }
  }

  // ==========================================================================
  // 6. SECCIÓN CONSULTAS MÉDICAS
  // ==========================================================================

  async function cargarConsultas(filtros = {}) {
    const cont = document.getElementById('consultas-tabla-contenedor');
    const meta = document.getElementById('consultas-resultados-info');
    cont.innerHTML = ComponentesUI.renderCargando('Consultando GET /api/consultas...');

    try {
      const res = await MediTurnosAPI.obtenerConsultas(filtros);

      // Si es la carga sin filtro de paciente, actualizamos el catálogo dinámico de pacientes desde la API
      if (!filtros.pacienteId && catalogoPacientesConsultas.length === 0) {
        const mapaPacientes = new Map();
        res.data.forEach((c) => {
          if (!mapaPacientes.has(c.pacienteId)) {
            mapaPacientes.set(c.pacienteId, {
              pacienteId: c.pacienteId,
              paciente: c.paciente.replace(/^Paciente Demo\s*-\s*/i, '')
            });
          }
        });
        catalogoPacientesConsultas = Array.from(mapaPacientes.values()).sort(
          (a, b) => a.pacienteId - b.pacienteId
        );
        poblarSelectoresDinamicos();
      }

      meta.innerHTML = `Mostrando <strong>${res.data.length}</strong> registros demostrativos desde <code>GET /api${res.endpoint}</code>`;
      cont.innerHTML = ComponentesUI.renderTablaConsultas(res.data);
    } catch (error) {
      meta.textContent = '';
      cont.innerHTML = ComponentesUI.renderError(error.message);
    }
  }

  // ==========================================================================
  // 7. CONSULTAS INDIVIDUALES POR ID (PANEL LATERAL)
  // ==========================================================================

  async function consultarDetallePorId(tipo, id) {
    detailBody.innerHTML = ComponentesUI.renderCargando(`Consultando detalle ID #${id}...`);

    try {
      if (tipo === 'medico') {
        const res = await MediTurnosAPI.obtenerMedicoPorId(id);
        actualizarPanelDetalle({
          tipo: 'DETALLE DE PROFESIONAL',
          titulo: res.data.nombre,
          htmlContenido: ComponentesUI.renderDetalleMedico(res.data),
          endpoint: res.endpoint,
          jsonPayload: res.payload
        });
      } else if (tipo === 'especialidad') {
        const res = await MediTurnosAPI.obtenerEspecialidadPorId(id);
        actualizarPanelDetalle({
          tipo: 'DETALLE DE ESPECIALIDAD',
          titulo: res.data.nombre,
          htmlContenido: ComponentesUI.renderDetalleEspecialidad(res.data),
          endpoint: res.endpoint,
          jsonPayload: res.payload
        });
      } else if (tipo === 'cita') {
        const res = await MediTurnosAPI.obtenerCitaPorId(id);
        actualizarPanelDetalle({
          tipo: 'DETALLE DE CITA',
          titulo: `Cita ${res.data.codigo}`,
          htmlContenido: ComponentesUI.renderDetalleCita(res.data),
          endpoint: res.endpoint,
          jsonPayload: res.payload
        });
      } else if (tipo === 'consulta') {
        const res = await MediTurnosAPI.obtenerConsultaPorId(id);
        actualizarPanelDetalle({
          tipo: 'REGISTRO DE CONSULTA',
          titulo: `Consulta ${res.data.codigo}`,
          htmlContenido: ComponentesUI.renderDetalleConsulta(res.data),
          endpoint: res.endpoint,
          jsonPayload: res.payload
        });
      }
    } catch (error) {
      actualizarPanelDetalle({
        tipo: `ERROR HTTP ${error.status || 500}`,
        titulo: 'Respuesta de Error Controlado',
        htmlContenido: ComponentesUI.renderError(error.message),
        endpoint: error.endpoint || '/error',
        jsonPayload: error.payload || { success: false, message: error.message }
      });
    }
  }

  function vincularBotonesPruebaErrores() {
    const btn404 = document.getElementById('btn-test-404');
    const btn400 = document.getElementById('btn-test-400');

    if (btn404) {
      btn404.addEventListener('click', () => {
        consultarDetallePorId('especialidad', 999);
      });
    }

    if (btn400) {
      btn400.addEventListener('click', async () => {
        try {
          await MediTurnosAPI.obtenerMedicos({ disponible: 'valor_invalido' });
        } catch (error) {
          actualizarPanelDetalle({
            tipo: `PRUEBA HTTP ${error.status}`,
            titulo: 'Validación 400 Bad Request',
            htmlContenido: ComponentesUI.renderError(error.message),
            endpoint: error.endpoint,
            jsonPayload: error.payload
          });
        }
      });
    }
  }

  // ==========================================================================
  // EVENTOS DE NAVEGACIÓN, FORMULARIOS Y DELEGACIÓN DE CLICS
  // ==========================================================================

  navButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      cambiarSeccion(btn.dataset.section);
    });
  });

  document.getElementById('btn-close-detail').addEventListener('click', restaurarPanelDetalle);

  document.getElementById('btn-refresh-all').addEventListener('click', inicializarAplicacion);

  // Formulario: Filtros de Médicos
  document.getElementById('form-filtros-medicos').addEventListener('submit', (e) => {
    e.preventDefault();
    cargarMedicos({
      nombre: document.getElementById('filtro-medico-nombre').value,
      especialidad: document.getElementById('filtro-medico-especialidad').value,
      disponible: document.getElementById('filtro-medico-disponible').value
    });
  });

  document.getElementById('btn-limpiar-medicos').addEventListener('click', () => {
    document.getElementById('form-filtros-medicos').reset();
    cargarMedicos();
  });

  // Formulario: Filtros de Disponibilidad
  document.getElementById('form-filtros-disponibilidad').addEventListener('submit', (e) => {
    e.preventDefault();
    cargarDisponibilidad({
      medicoId: document.getElementById('filtro-disp-medico').value,
      especialidad: document.getElementById('filtro-disp-especialidad').value,
      fecha: document.getElementById('filtro-disp-fecha').value
    });
  });

  document.getElementById('btn-limpiar-disponibilidad').addEventListener('click', () => {
    document.getElementById('form-filtros-disponibilidad').reset();
    cargarDisponibilidad();
  });

  // Formulario: Filtros de Citas
  document.getElementById('form-filtros-citas').addEventListener('submit', (e) => {
    e.preventDefault();
    cargarCitas({
      estado: document.getElementById('filtro-cita-estado').value,
      medicoId: document.getElementById('filtro-cita-medico').value,
      fecha: document.getElementById('filtro-cita-fecha').value
    });
  });

  document.getElementById('btn-limpiar-citas').addEventListener('click', () => {
    document.getElementById('form-filtros-citas').reset();
    cargarCitas();
  });

  // Formulario: Filtros de Consultas
  document.getElementById('form-filtros-consultas').addEventListener('submit', (e) => {
    e.preventDefault();
    cargarConsultas({
      medicoId: document.getElementById('filtro-consulta-medico').value,
      pacienteId: document.getElementById('filtro-consulta-paciente').value,
      fecha: document.getElementById('filtro-consulta-fecha').value
    });
  });

  document.getElementById('btn-limpiar-consultas').addEventListener('click', () => {
    document.getElementById('form-filtros-consultas').reset();
    cargarConsultas();
  });

  // Delegación global de eventos para botones de tarjetas, tablas y chips rápidos
  document.body.addEventListener('click', (e) => {
    const target = e.target.closest('button');
    if (!target) return;

    // Enlaces rápidos entre secciones (Dashboard -> Citas / Especialidades)
    if (target.dataset.goto) {
      cambiarSeccion(target.dataset.goto);
      return;
    }

    // Chips rápidos de Disponibilidad
    if (target.dataset.dispFecha) {
      document.getElementById('filtro-disp-fecha').value = target.dataset.dispFecha;
      cargarDisponibilidad({
        medicoId: document.getElementById('filtro-disp-medico').value,
        especialidad: document.getElementById('filtro-disp-especialidad').value,
        fecha: target.dataset.dispFecha
      });
      return;
    }

    if (target.dataset.dispEjemplo === 'medico2') {
      document.getElementById('filtro-disp-medico').value = '2';
      document.getElementById('filtro-disp-especialidad').value = '';
      document.getElementById('filtro-disp-fecha').value = '2026-11-20';
      cargarDisponibilidad({ medicoId: 2, fecha: '2026-11-20' });
      return;
    }

    // Chips rápidos de Citas
    if (target.dataset.citaEstado) {
      document.getElementById('form-filtros-citas').reset();
      document.getElementById('filtro-cita-estado').value = target.dataset.citaEstado;
      cargarCitas({ estado: target.dataset.citaEstado });
      return;
    }

    if (target.dataset.citaMedico) {
      document.getElementById('form-filtros-citas').reset();
      document.getElementById('filtro-cita-medico').value = target.dataset.citaMedico;
      cargarCitas({ medicoId: target.dataset.citaMedico });
      return;
    }

    if (target.dataset.citaFecha) {
      document.getElementById('form-filtros-citas').reset();
      document.getElementById('filtro-cita-fecha').value = target.dataset.citaFecha;
      cargarCitas({ fecha: target.dataset.citaFecha });
      return;
    }

    // Acciones dinámicas (data-action)
    const action = target.dataset.action;
    if (!action) return;

    if (action === 'filtrar-medicos-esp') {
      const slug = target.dataset.slug;
      cambiarSeccion('medicos');
      document.getElementById('form-filtros-medicos').reset();
      document.getElementById('filtro-medico-especialidad').value = slug;
      cargarMedicos({ especialidad: slug });
    } else if (action === 'ver-agenda-medico') {
      const medicoId = target.dataset.id;
      cambiarSeccion('disponibilidad');
      document.getElementById('form-filtros-disponibilidad').reset();
      document.getElementById('filtro-disp-medico').value = medicoId;
      cargarDisponibilidad({ medicoId });
    } else if (action === 'detalle-especialidad') {
      consultarDetallePorId('especialidad', target.dataset.id);
    } else if (action === 'detalle-medico') {
      consultarDetallePorId('medico', target.dataset.id);
    } else if (action === 'detalle-cita') {
      consultarDetallePorId('cita', target.dataset.id);
    } else if (action === 'detalle-consulta') {
      consultarDetallePorId('consulta', target.dataset.id);
    }
  });

  // ==========================================================================
  // INICIALIZACIÓN COMPLETA
  // ==========================================================================

  async function inicializarAplicacion() {
    vincularBotonesPruebaErrores();
    const servidorActivo = await comprobarEstadoServidor();
    if (!servidorActivo) return;

    await Promise.all([
      cargarDashboard(),
      cargarEspecialidades(),
      cargarMedicos(),
      cargarDisponibilidad(),
      cargarCitas(),
      cargarConsultas()
    ]);
  }

  inicializarAplicacion();
});
