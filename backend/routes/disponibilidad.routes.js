const express = require('express');
const router = express.Router();
const disponibilidadController = require('../controllers/disponibilidad.controller');

// GET /api/disponibilidad (?medicoId=&fecha=&especialidad=)
router.get('/', disponibilidadController.listarDisponibilidad);

module.exports = router;
