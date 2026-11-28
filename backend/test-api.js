/**
 * Script de verificación automatizada de todos los endpoints, filtros y errores de MediTurnos API
 */
const app = require('./app');
const http = require('http');

const server = http.createServer(app);

// Si API_URL está definida se prueba ese despliegue; si no, un servidor local temporal.
const API_URL = (process.env.API_URL || '').trim().replace(/\/+$/, '');

async function ejecutarPruebas() {
  return new Promise((resolve) => {
    const correr = async () => {
      const baseUrl = API_URL || `http://localhost:${server.address().port}/api`;
      console.log(API_URL ? `\nModo: REMOTO (${API_URL})` : '\nModo: LOCAL');
      console.log(`\nIniciando batería completa de pruebas en ${baseUrl}...\n`);

      const casos = [
        {
          num: 1,
          nombre: 'Consultar todas las especialidades',
          endpoint: '/especialidades',
          expectedStatus: 200,
          check: (body) => body.success === true && Array.isArray(body.data) && body.data.length >= 6
        },
        {
          num: 2,
          nombre: 'Consultar una especialidad inexistente (404)',
          endpoint: '/especialidades/999',
          expectedStatus: 404,
          check: (body) => body.success === false && body.error === 'NOT_FOUND'
        },
        {
          num: 3,
          nombre: 'Consultar todos los médicos',
          endpoint: '/medicos',
          expectedStatus: 200,
          check: (body) => body.success === true && Array.isArray(body.data) && body.data.length >= 10
        },
        {
          num: 4,
          nombre: 'Filtrar médicos por especialidad (cardiologia)',
          endpoint: '/medicos?especialidad=cardiologia',
          expectedStatus: 200,
          check: (body) => body.success === true && body.data.length === 2 && body.data.every((m) => m.especialidadSlug === 'cardiologia')
        },
        {
          num: 5,
          nombre: 'Buscar médicos por nombre (andres)',
          endpoint: '/medicos?nombre=andres',
          expectedStatus: 200,
          check: (body) => body.success === true && body.data.length >= 2
        },
        {
          num: 6,
          nombre: 'Consultar detalle de un médico (ID 1)',
          endpoint: '/medicos/1',
          expectedStatus: 200,
          check: (body) => body.success === true && body.data.id === 1 && body.data.especialidadDetalle !== null
        },
        {
          num: 7,
          nombre: 'Consultar todas las citas',
          endpoint: '/citas',
          expectedStatus: 200,
          check: (body) => body.success === true && Array.isArray(body.data) && body.data.length >= 15
        },
        {
          num: 8,
          nombre: 'Filtrar citas por estado (pendiente)',
          endpoint: '/citas?estado=pendiente',
          expectedStatus: 200,
          check: (body) => body.success === true && body.data.length > 0 && body.data.every((c) => c.estado === 'pendiente')
        },
        {
          num: 9,
          nombre: 'Filtrar citas por fecha (2026-11-20)',
          endpoint: '/citas?fecha=2026-11-20',
          expectedStatus: 200,
          check: (body) => body.success === true && body.data.length > 0 && body.data.every((c) => c.fecha === '2026-11-20')
        },
        {
          num: 10,
          nombre: 'Consultar disponibilidad filtrada (medicoId=2&fecha=2026-11-20)',
          endpoint: '/disponibilidad?medicoId=2&fecha=2026-11-20',
          expectedStatus: 200,
          check: (body) => body.success === true && body.data.length === 3 && body.data.every((d) => d.medicoId === 2 && d.fecha === '2026-11-20' && d.disponible === true)
        },
        {
          num: 11,
          nombre: 'Consultar consultas médicas',
          endpoint: '/consultas',
          expectedStatus: 200,
          check: (body) => body.success === true && Array.isArray(body.data) && body.data.length >= 10
        },
        {
          num: 12,
          nombre: 'Consultar un registro de consulta inexistente (404)',
          endpoint: '/consultas/999',
          expectedStatus: 404,
          check: (body) => body.success === false && body.error === 'NOT_FOUND'
        },
        {
          num: 13,
          nombre: 'Comprobar endpoint de salud (/api/health)',
          endpoint: '/health',
          expectedStatus: 200,
          check: (body) => body.success === true && body.data.estado === 'ONLINE'
        },
        {
          num: 14,
          nombre: 'Filtrar médicos por disponibilidad (disponible=true)',
          endpoint: '/medicos?disponible=true',
          expectedStatus: 200,
          check: (body) => body.success === true && body.data.length > 0 && body.data.every((m) => m.disponible === true)
        },
        {
          num: 15,
          nombre: 'Filtrar citas por profesional (medicoId=3)',
          endpoint: '/citas?medicoId=3',
          expectedStatus: 200,
          check: (body) => body.success === true && body.data.length === 2 && body.data.every((c) => c.medicoId === 3)
        },
        {
          num: 16,
          nombre: 'Consultar detalle de una cita existente (ID 1)',
          endpoint: '/citas/1',
          expectedStatus: 200,
          check: (body) => body.success === true && body.data.id === 1 && body.data.codigo === 'CIT-2026-001'
        },
        {
          num: 17,
          nombre: 'Filtrar consultas por paciente demo (pacienteId=101)',
          endpoint: '/consultas?pacienteId=101',
          expectedStatus: 200,
          check: (body) => body.success === true && body.data.length === 2 && body.data.every((c) => c.pacienteId === 101)
        },
        {
          num: 18,
          nombre: 'Consultar detalle de una consulta médica (ID 1)',
          endpoint: '/consultas/1',
          expectedStatus: 200,
          check: (body) => body.success === true && body.data.id === 1 && body.data.codigo === 'CON-2026-101'
        },
        {
          num: 19,
          nombre: 'Validar parámetro inválido (400 Bad Request en formato de fecha)',
          endpoint: '/citas?fecha=20-11-2026',
          expectedStatus: 400,
          check: (body) => body.success === false && body.error === 'BAD_REQUEST'
        },
        {
          num: 20,
          nombre: 'Validar fecha inexistente en calendario (400 Bad Request en 2026-13-45)',
          endpoint: '/citas?fecha=2026-13-45',
          expectedStatus: 400,
          check: (body) => body.success === false && body.error === 'BAD_REQUEST'
        }
      ];

      let aprobadas = 0;

      for (const caso of casos) {
        let res;
        let body;
        try {
          res = await fetch(`${baseUrl}${caso.endpoint}`);
          body = await res.json();
        } catch (error) {
          console.error(`[FALLO] #${caso.num} ${res ? `(${res.status}) respuesta no JSON` : 'sin respuesta'}: ${error.message}`);
          continue;
        }
        const statusOk = res.status === caso.expectedStatus;
        const bodyOk = statusOk && caso.check(body);

        if (statusOk && bodyOk) {
          aprobadas++;
          console.log(`[OK] #${caso.num} (${res.status}) ${caso.nombre} -> GET /api${caso.endpoint}`);
        } else {
          console.error(`[FALLO] #${caso.num} Esperado ${caso.expectedStatus}, recibido ${res.status}`, body);
        }
      }

      console.log(`\nResumen: ${aprobadas}/${casos.length} pruebas superadas exitosamente.\n`);
      const exito = aprobadas === casos.length;
      if (API_URL) resolve(exito);
      else server.close(() => resolve(exito));
    };

    if (API_URL) correr();
    else server.listen(0, correr);
  });
}

ejecutarPruebas().then((exito) => {
  process.exitCode = exito ? 0 : 1;
});
