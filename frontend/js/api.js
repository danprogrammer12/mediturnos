/**
 * MEDITURNOS — CLIENTE HTTP (api.js)
 * Centraliza todas las solicitudes HTTP mediante Fetch API hacia el backend Express.
 */

// En local con otro servidor (Live Server o file:) se usa el backend del puerto 3000;
// en el despliegue y en el propio backend, la API vive en el mismo origen.
const ES_LOCAL_EXTERNO =
  window.location.protocol === 'file:' ||
  (['localhost', '127.0.0.1'].includes(window.location.hostname) && window.location.port !== '3000');

const API_BASE_URL =
  window.MEDITURNOS_API_URL || (ES_LOCAL_EXTERNO ? 'http://localhost:3000/api' : '/api');

/**
 * Construye una cadena de query params omitiendo valores vacíos o nulos
 */
function construirQueryParams(filtros = {}) {
  const params = new URLSearchParams();
  Object.entries(filtros).forEach(([clave, valor]) => {
    if (valor !== undefined && valor !== null && String(valor).trim() !== '') {
      params.append(clave, String(valor).trim());
    }
  });
  const queryString = params.toString();
  return queryString ? `?${queryString}` : '';
}

/**
 * Actualiza la barra superior de trazabilidad HTTP para demostrar las consultas en vivo
 */
function registrarTrazaHttp(endpoint, status, ok) {
  const urlEl = document.getElementById('last-endpoint-url');
  const statusEl = document.getElementById('last-endpoint-status');

  if (urlEl) {
    urlEl.textContent = `${API_BASE_URL}${endpoint}`;
  }
  if (statusEl) {
    statusEl.textContent = `${status} ${ok ? 'OK' : 'ERROR'}`;
    statusEl.className = `trace-status ${ok ? '' : 'error'}`;
  }
}

/**
 * Función base para realizar peticiones GET a la API REST y validar el formato JSON
 */
async function peticionGet(endpoint) {
  const urlCompleta = `${API_BASE_URL}${endpoint}`;

  let response;
  try {
    response = await fetch(urlCompleta, {
      method: 'GET',
      headers: {
        Accept: 'application/json'
      }
    });
  } catch (networkError) {
    registrarTrazaHttp(endpoint, 'ERR_CONNECTION', false);
    const err = new Error(
      `No fue posible conectar con el servidor backend en ${API_BASE_URL}. Verifique que el servidor Node.js esté en ejecución.`
    );
    err.status = 0;
    err.endpoint = endpoint;
    err.payload = {
      success: false,
      message: err.message,
      error: 'NETWORK_ERROR'
    };
    throw err;
  }

  let jsonPayload;
  try {
    jsonPayload = await response.json();
  } catch (parseError) {
    registrarTrazaHttp(endpoint, response.status, false);
    throw new Error('La respuesta del servidor no contiene un formato JSON válido.');
  }

  registrarTrazaHttp(endpoint, response.status, response.ok);

  if (!response.ok || jsonPayload.success === false) {
    const errorApi = new Error(
      jsonPayload.message || `Error HTTP ${response.status} al consultar ${endpoint}`
    );
    errorApi.status = response.status;
    errorApi.code = jsonPayload.error || 'API_ERROR';
    errorApi.endpoint = endpoint;
    errorApi.payload = jsonPayload;
    throw errorApi;
  }

  return {
    endpoint,
    status: response.status,
    payload: jsonPayload,
    data: jsonPayload.data
  };
}

/**
 * Objeto público que expone todos los servicios de consulta hacia el Backend
 */
const MediTurnosAPI = {
  baseUrl: API_BASE_URL,

  // 0. Health Check
  async verificarSalud() {
    return await peticionGet('/health');
  },

  // 1. Especialidades
  async obtenerEspecialidades() {
    return await peticionGet('/especialidades');
  },

  async obtenerEspecialidadPorId(id) {
    return await peticionGet(`/especialidades/${encodeURIComponent(id)}`);
  },

  // 2. Médicos
  async obtenerMedicos(filtros = {}) {
    const query = construirQueryParams(filtros);
    return await peticionGet(`/medicos${query}`);
  },

  async obtenerMedicoPorId(id) {
    return await peticionGet(`/medicos/${encodeURIComponent(id)}`);
  },

  // 3. Citas
  async obtenerCitas(filtros = {}) {
    const query = construirQueryParams(filtros);
    return await peticionGet(`/citas${query}`);
  },

  async obtenerCitaPorId(id) {
    return await peticionGet(`/citas/${encodeURIComponent(id)}`);
  },

  // 4. Disponibilidad
  async obtenerDisponibilidad(filtros = {}) {
    const query = construirQueryParams(filtros);
    return await peticionGet(`/disponibilidad${query}`);
  },

  // 5. Consultas médicas
  async obtenerConsultas(filtros = {}) {
    const query = construirQueryParams(filtros);
    return await peticionGet(`/consultas${query}`);
  },

  async obtenerConsultaPorId(id) {
    return await peticionGet(`/consultas/${encodeURIComponent(id)}`);
  }
};

window.MediTurnosAPI = MediTurnosAPI;
