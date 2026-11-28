const express = require('express');
const cors = require('cors');
const path = require('path');

const especialidadesRoutes = require('./routes/especialidades.routes');
const medicosRoutes = require('./routes/medicos.routes');
const citasRoutes = require('./routes/citas.routes');
const disponibilidadRoutes = require('./routes/disponibilidad.routes');
const consultasRoutes = require('./routes/consultas.routes');
const { notFoundHandler, errorHandler } = require('./middleware/error.middleware');

const app = express();

// Configuración de Middlewares globales
app.use(cors());
app.use(express.json());

// Servir archivos estáticos del frontend para facilitar pruebas directas en navegador
// (También funciona de forma independiente con Live Server gracias a CORS)
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// Endpoint de comprobación de estado (Health Check)
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Servidor MediTurnos API operativo correctamente',
    data: {
      servicio: 'MediTurnos API REST',
      version: '1.0.0',
      estado: 'ONLINE',
      fuenteDatos: 'Archivos JSON locales (Simulación académica)',
      timestamp: new Date().toISOString(),
      uptimeSegundos: Math.floor(process.uptime())
    }
  });
});

// Registro de rutas de la API REST
app.use('/api/especialidades', especialidadesRoutes);
app.use('/api/medicos', medicosRoutes);
app.use('/api/citas', citasRoutes);
app.use('/api/disponibilidad', disponibilidadRoutes);
app.use('/api/consultas', consultasRoutes);

// Manejo de rutas no encontradas y errores globales
app.use('/api', notFoundHandler);
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
