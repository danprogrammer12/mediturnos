const express = require('express');
const router = express.Router();
const medicosController = require('../controllers/medicos.controller');

// GET /api/medicos (?especialidad=&nombre=&disponible=)
router.get('/', medicosController.listarMedicos);

// GET /api/medicos/:id
router.get('/:id', medicosController.obtenerDetalleMedico);

module.exports = router;
