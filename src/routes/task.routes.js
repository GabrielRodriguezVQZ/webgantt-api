// src/routes/task.routes.js
const express = require('express');
const router = express.Router();
const TaskController = require('../controllers/task.controller');
const { verificarToken } = require('../middleware/auth.middleware');

// Aplicar middleware de autenticación a todas las rutas
router.use(verificarToken);

// GET /api/tasks/:projectId - Obtener tareas de un proyecto
router.get('/:projectId', TaskController.obtenerTareasPorProyecto);

// POST /api/tasks - Crear una nueva tarea
router.post('/', TaskController.crearTarea);

// PUT /api/tasks/:taskId - Actualizar una tarea
router.put('/:taskId', TaskController.actualizarTarea);

// DELETE /api/tasks/:taskId - Eliminar una tarea
router.delete('/:taskId', TaskController.eliminarTarea);

module.exports = router;