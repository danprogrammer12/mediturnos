const express = require('express');
const router = express.Router();
const especialidadesController = require('../controllers/especialidades.controller');

// GET /api/especialidades
router.get('/', especialidadesController.listarEspecialidades);

// GET /api/especialidades/:id
router.get('/:id', especialidadesController.obtenerDetalleEspecialidad);

module.exports = router;
