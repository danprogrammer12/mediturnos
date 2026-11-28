const fs = require('fs');
const path = require('path');
const { ApiError } = require('../middleware/error.middleware');

const DATA_DIR = path.join(__dirname, '..', 'data');

/**
 * Lee y parsea un archivo JSON local de la carpeta data/
 */
function leerArchivoJson(nombreArchivo) {
  try {
    const ruta = path.join(DATA_DIR, nombreArchivo);
    const contenido = fs.readFileSync(ruta, 'utf-8');
    return JSON.parse(contenido);
  } catch (error) {
    throw new ApiError(
      500,
      `Error al leer la fuente de datos local (${nombreArchivo})`,
      'DATA_READ_ERROR'
    );
  }
}

/**
 * Normaliza texto para búsquedas insensibles a mayúsculas y tildes
 */
function normalizarTexto(texto = '') {
  return String(texto)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Valida que un parámetro ID sea un entero positivo
 */
function validarIdNumerico(idParam, nombreRecurso = 'recurso') {
  const id = Number(idParam);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ApiError(
      400,
      `El identificador de ${nombreRecurso} ('${idParam}') no es válido. Debe ser un número entero positivo.`,
      'BAD_REQUEST'
    );
  }
  return id;
}

/**
 * Valida formato de fecha YYYY-MM-DD y que corresponda a una fecha real de calendario
 */
function validarFormatoFecha(fechaStr) {
  const regexFecha = /^(\d{4})-(\d{2})-(\d{2})$/;
  const match = regexFecha.exec(fechaStr);
  if (!match) {
    throw new ApiError(
      400,
      `El formato de fecha '${fechaStr}' es inválido. Utilice el formato YYYY-MM-DD (ejemplo: 2026-11-20).`,
      'BAD_REQUEST'
    );
  }

  const anio = Number(match[1]);
  const mes = Number(match[2]);
  const dia = Number(match[3]);
  const fechaObj = new Date(Date.UTC(anio, mes - 1, dia));

  if (
    fechaObj.getUTCFullYear() !== anio ||
    fechaObj.getUTCMonth() + 1 !== mes ||
    fechaObj.getUTCDate() !== dia
  ) {
    throw new ApiError(
      400,
      `La fecha '${fechaStr}' no corresponde a un día válido del calendario.`,
      'BAD_REQUEST'
    );
  }
}

// ============================================================================
// 1. SERVICIOS DE ESPECIALIDADES
// ============================================================================

function obtenerEspecialidades() {
  const especialidades = leerArchivoJson('especialidades.json');
  const medicos = leerArchivoJson('medicos.json');

  return especialidades.map((esp) => {
    const medicosAsociados = medicos.filter((m) => m.especialidadId === esp.id);
    const medicosDisponibles = medicosAsociados.filter((m) => m.disponible).length;
    return {
      ...esp,
      cantidadMedicos: medicosAsociados.length,
      medicosDisponibles
    };
  });
}

function obtenerEspecialidadPorId(idParam) {
  const id = validarIdNumerico(idParam, 'especialidad');
  const especialidades = obtenerEspecialidades();
  const especialidad = especialidades.find((e) => e.id === id);

  if (!especialidad) {
    throw new ApiError(
      404,
      `No se encontró la especialidad con ID ${id}`,
      'NOT_FOUND'
    );
  }

  const medicos = leerArchivoJson('medicos.json').filter(
    (m) => m.especialidadId === especialidad.id
  );

  return {
    ...especialidad,
    medicos
  };
}

// ============================================================================
// 2. SERVICIOS DE MÉDICOS
// ============================================================================

function obtenerMedicos(filtros = {}) {
  const medicos = leerArchivoJson('medicos.json');
  const especialidades = leerArchivoJson('especialidades.json');
  const disponibilidad = leerArchivoJson('disponibilidad.json');

  let resultado = medicos.map((medico) => {
    const detalleEspecialidad = especialidades.find((e) => e.id === medico.especialidadId) || null;
    const horariosDisponibles = disponibilidad.filter(
      (d) => d.medicoId === medico.id && d.disponible
    );
    return {
      ...medico,
      especialidadDetalle: detalleEspecialidad
        ? {
            id: detalleEspecialidad.id,
            codigo: detalleEspecialidad.codigo,
            nombre: detalleEspecialidad.nombre,
            slug: detalleEspecialidad.slug,
            ubicacion: detalleEspecialidad.ubicacion
          }
        : null,
      cuposDisponibles: horariosDisponibles.length,
      proximosHorarios: horariosDisponibles.slice(0, 3)
    };
  });

  // Filtro: especialidad (acepta slug como 'cardiologia', nombre como 'Cardiología' o ID numérico)
  if (filtros.especialidad !== undefined && String(filtros.especialidad).trim() !== '') {
    const espBuscada = normalizarTexto(filtros.especialidad);
    const idEsp = Number(filtros.especialidad);

    resultado = resultado.filter((m) => {
      if (Number.isInteger(idEsp) && idEsp > 0) {
        return m.especialidadId === idEsp;
      }
      return (
        normalizarTexto(m.especialidadSlug).includes(espBuscada) ||
        normalizarTexto(m.especialidad).includes(espBuscada)
      );
    });
  }

  // Filtro: nombre
  if (filtros.nombre !== undefined && String(filtros.nombre).trim() !== '') {
    const nombreBuscado = normalizarTexto(filtros.nombre);
    resultado = resultado.filter((m) =>
      normalizarTexto(m.nombre).includes(nombreBuscado)
    );
  }

  // Filtro: disponible ('true' | 'false')
  if (filtros.disponible !== undefined && String(filtros.disponible).trim() !== '') {
    const valorDisp = String(filtros.disponible).toLowerCase().trim();
    if (valorDisp !== 'true' && valorDisp !== 'false') {
      throw new ApiError(
        400,
        `El parámetro 'disponible' debe ser 'true' o 'false'. Valor recibido: '${filtros.disponible}'.`,
        'BAD_REQUEST'
      );
    }
    const booleano = valorDisp === 'true';
    resultado = resultado.filter((m) => m.disponible === booleano);
  }

  return resultado;
}

function obtenerMedicoPorId(idParam) {
  const id = validarIdNumerico(idParam, 'médico');
  const medicos = obtenerMedicos();
  const medico = medicos.find((m) => m.id === id);

  if (!medico) {
    throw new ApiError(
      404,
      `No se encontró el profesional médico con ID ${id}`,
      'NOT_FOUND'
    );
  }

  const disponibilidad = leerArchivoJson('disponibilidad.json').filter(
    (d) => d.medicoId === id
  );
  const citasProgramadas = leerArchivoJson('citas.json').filter(
    (c) => c.medicoId === id
  );

  return {
    ...medico,
    horarios: disponibilidad,
    totalCitasAsignadas: citasProgramadas.length
  };
}

// ============================================================================
// 3. SERVICIOS DE CITAS
// ============================================================================

function obtenerCitas(filtros = {}) {
  const citas = leerArchivoJson('citas.json');
  const medicos = leerArchivoJson('medicos.json');
  const especialidades = leerArchivoJson('especialidades.json');

  let resultado = citas.map((cita) => {
    const medico = medicos.find((m) => m.id === cita.medicoId);
    const especialidad = especialidades.find((e) => e.id === cita.especialidadId);

    return {
      ...cita,
      medicoNombre: medico ? medico.nombre : 'Médico no asignado',
      especialidadNombre: especialidad ? especialidad.nombre : 'Especialidad general',
      especialidadSlug: especialidad ? especialidad.slug : ''
    };
  });

  // Filtro: estado
  if (filtros.estado !== undefined && String(filtros.estado).trim() !== '') {
    const estadoNormalizado = normalizarTexto(filtros.estado);
    const estadosValidos = ['pendiente', 'confirmada', 'completada', 'cancelada'];
    if (!estadosValidos.includes(estadoNormalizado)) {
      throw new ApiError(
        400,
        `El estado '${filtros.estado}' no es válido. Valores permitidos: ${estadosValidos.join(', ')}.`,
        'BAD_REQUEST'
      );
    }
    resultado = resultado.filter(
      (c) => normalizarTexto(c.estado) === estadoNormalizado
    );
  }

  // Filtro: medicoId
  if (filtros.medicoId !== undefined && String(filtros.medicoId).trim() !== '') {
    const medicoId = validarIdNumerico(filtros.medicoId, 'medicoId');
    resultado = resultado.filter((c) => c.medicoId === medicoId);
  }

  // Filtro: fecha
  if (filtros.fecha !== undefined && String(filtros.fecha).trim() !== '') {
    const fecha = String(filtros.fecha).trim();
    validarFormatoFecha(fecha);
    resultado = resultado.filter((c) => c.fecha === fecha);
  }

  return resultado;
}

function obtenerCitaPorId(idParam) {
  const id = validarIdNumerico(idParam, 'cita');
  const citas = obtenerCitas();
  const cita = citas.find((c) => c.id === id);

  if (!cita) {
    throw new ApiError(
      404,
      `No se encontró la cita médica con ID ${id}`,
      'NOT_FOUND'
    );
  }

  return cita;
}

// ============================================================================
// 4. SERVICIOS DE DISPONIBILIDAD
// ============================================================================

function obtenerDisponibilidad(filtros = {}) {
  const disponibilidad = leerArchivoJson('disponibilidad.json').filter(
    (bloque) => bloque.disponible === true
  );
  const medicos = leerArchivoJson('medicos.json');
  const especialidades = leerArchivoJson('especialidades.json');

  let resultado = disponibilidad.map((bloque) => {
    const medico = medicos.find((m) => m.id === bloque.medicoId);
    const esp = especialidades.find((e) => e.id === bloque.especialidadId);
    return {
      ...bloque,
      medicoNombre: medico ? medico.nombre : 'Profesional no encontrado',
      especialidadNombre: esp ? esp.nombre : bloque.especialidad,
      especialidadSlug: esp ? esp.slug : bloque.especialidad
    };
  });

  // Filtro: medicoId
  if (filtros.medicoId !== undefined && String(filtros.medicoId).trim() !== '') {
    const medicoId = validarIdNumerico(filtros.medicoId, 'medicoId');
    resultado = resultado.filter((d) => d.medicoId === medicoId);
  }

  // Filtro: fecha
  if (filtros.fecha !== undefined && String(filtros.fecha).trim() !== '') {
    const fecha = String(filtros.fecha).trim();
    validarFormatoFecha(fecha);
    resultado = resultado.filter((d) => d.fecha === fecha);
  }

  // Filtro: especialidad
  if (filtros.especialidad !== undefined && String(filtros.especialidad).trim() !== '') {
    const espBuscada = normalizarTexto(filtros.especialidad);
    const idEsp = Number(filtros.especialidad);
    resultado = resultado.filter((d) => {
      if (Number.isInteger(idEsp) && idEsp > 0) {
        return d.especialidadId === idEsp;
      }
      return (
        normalizarTexto(d.especialidadSlug).includes(espBuscada) ||
        normalizarTexto(d.especialidadNombre).includes(espBuscada)
      );
    });
  }

  return resultado;
}

// ============================================================================
// 5. SERVICIOS DE CONSULTAS MÉDICAS
// ============================================================================

function obtenerConsultas(filtros = {}) {
  const consultas = leerArchivoJson('consultas.json');
  const medicos = leerArchivoJson('medicos.json');
  const especialidades = leerArchivoJson('especialidades.json');

  let resultado = consultas.map((consulta) => {
    const medico = medicos.find((m) => m.id === consulta.medicoId);
    const especialidad = especialidades.find((e) => e.id === consulta.especialidadId);

    return {
      ...consulta,
      medicoNombre: medico ? medico.nombre : 'Profesional asignado',
      especialidadNombre: especialidad ? especialidad.nombre : 'Medicina General'
    };
  });

  // Filtro: medicoId
  if (filtros.medicoId !== undefined && String(filtros.medicoId).trim() !== '') {
    const medicoId = validarIdNumerico(filtros.medicoId, 'medicoId');
    resultado = resultado.filter((c) => c.medicoId === medicoId);
  }

  // Filtro: pacienteId
  if (filtros.pacienteId !== undefined && String(filtros.pacienteId).trim() !== '') {
    const pacienteId = validarIdNumerico(filtros.pacienteId, 'pacienteId');
    resultado = resultado.filter((c) => c.pacienteId === pacienteId);
  }

  // Filtro: fecha
  if (filtros.fecha !== undefined && String(filtros.fecha).trim() !== '') {
    const fecha = String(filtros.fecha).trim();
    validarFormatoFecha(fecha);
    resultado = resultado.filter((c) => c.fecha === fecha);
  }

  return resultado;
}

function obtenerConsultaPorId(idParam) {
  const id = validarIdNumerico(idParam, 'consulta médica');
  const consultas = obtenerConsultas();
  const consulta = consultas.find((c) => c.id === id);

  if (!consulta) {
    throw new ApiError(
      404,
      `No se encontró el registro de consulta con ID ${id}`,
      'NOT_FOUND'
    );
  }

  return consulta;
}

module.exports = {
  obtenerEspecialidades,
  obtenerEspecialidadPorId,
  obtenerMedicos,
  obtenerMedicoPorId,
  obtenerCitas,
  obtenerCitaPorId,
  obtenerDisponibilidad,
  obtenerConsultas,
  obtenerConsultaPorId
};
