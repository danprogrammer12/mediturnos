const express = require('express');
const router = express.Router();
const consultasController = require('../controllers/consultas.controller');

// GET /api/consultas (?medicoId=&pacienteId=&fecha=)
router.get('/', consultasController.listarConsultas);

// GET /api/consultas/:id
router.get('/:id', consultasController.obtenerDetalleConsulta);

module.exports = router;
