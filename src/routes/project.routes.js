// src/routes/project.routes.js

const express = require('express');
const router = express.Router();
const ProjectController = require('../controllers/project.controller');
const { verificarToken, verificarRol } = require('../middleware/auth.middleware');

// POST /api/projects - Crear proyecto (solo Líder)
router.post(
    '/',
    verificarToken,
    verificarRol('Líder de Proyecto'),
    ProjectController.crearProyecto
);

// GET /api/projects - Obtener todos los proyectos del usuario
router.get(
    '/',
    verificarToken,
    ProjectController.obtenerProyectos
);

// GET /api/projects/:projectId - Obtener un proyecto específico
router.get(
    '/:projectId',
    verificarToken,
    ProjectController.obtenerProyectoPorId
);

// PUT /api/projects/:projectId - Editar proyecto (solo Líder)
router.put(
    '/:projectId',
    verificarToken,
    verificarRol('Líder de Proyecto'),
    ProjectController.editarProyecto
);

// DELETE /api/projects/:projectId - Eliminar proyecto (solo Líder)
router.delete(
    '/:projectId',
    verificarToken,
    verificarRol('Líder de Proyecto'),
    ProjectController.eliminarProyecto
);

// GET /api/projects/:projectId/costo - Obtener costo total del proyecto
router.get(
    '/:projectId/costo',
    verificarToken,
    ProjectController.obtenerCostoTotal
);

// GET /api/projects/:projectId/avance - Obtener avance del proyecto
router.get(
    '/:projectId/avance',
    verificarToken,
    ProjectController.obtenerAvance
);

module.exports = router;