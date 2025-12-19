// src/routes/dependency.routes.js

const express = require('express');
const router = express.Router();
const DependencyController = require('../controllers/dependency.controller');
const { verificarToken } = require('../middleware/auth.middleware');

// Todas las rutas requieren autenticación
router.use(verificarToken);

// POST /api/dependencies - Crear dependencia
router.post('/', DependencyController.crearDependencia);

// GET /api/dependencies/:taskId - Obtener dependencias de una tarea
router.get('/:taskId', DependencyController.obtenerDependencias);

// DELETE /api/dependencies/:dependencyId - Eliminar dependencia
router.delete('/:dependencyId', DependencyController.eliminarDependencia);

module.exports = router;
