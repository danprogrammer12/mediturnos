const express = require('express');
const router = express.Router();
const citasController = require('../controllers/citas.controller');

// GET /api/citas (?estado=&medicoId=&fecha=)
router.get('/', citasController.listarCitas);

// GET /api/citas/:id
router.get('/:id', citasController.obtenerDetalleCita);

module.exports = router;
