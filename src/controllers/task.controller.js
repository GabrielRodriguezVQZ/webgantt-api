// src/controllers/task.controller.js
const TaskService = require('../services/task.service');
const { Proyecto } = require('../config/db.config');

const TaskController = {
    obtenerTareasPorProyecto: async (req, res) => {
        try {
            const { projectId } = req.params;
            const usuarioId = req.user ? req.user.id : 'no-autenticado';
            
            if (!projectId) {
                return res.status(400).json({
                    success: false,
                    message: 'El ID del proyecto es requerido.',
                    error: 'ID_PROYECTO_NO_PROVISTO'
                });
            }

            const projectIdNum = parseInt(projectId, 10);
            if (isNaN(projectIdNum)) {
                return res.status(400).json({
                    success: false,
                    message: 'El ID del proyecto debe ser un número válido.',
                    error: 'ID_PROYECTO_INVALIDO'
                });
            }

            console.log(`[${new Date().toISOString()}] [Usuario:${usuarioId}] Buscando tareas para proyecto ID: ${projectIdNum}`);
            
            const tareas = await TaskService.obtenerTareasPorProyecto(projectIdNum);
            
            const tareasData = Array.isArray(tareas) ? tareas : [];
            
            console.log(`[${new Date().toISOString()}] [Usuario:${usuarioId}] Tareas encontradas:`, tareasData.length);
            
            return res.status(200).json({
                success: true,
                data: tareasData,
                count: tareasData.length,
                message: tareasData.length > 0 
                    ? `Se encontraron ${tareasData.length} tareas.` 
                    : 'No se encontraron tareas para este proyecto.'
            });

        } catch (error) {
            console.error(`[${new Date().toISOString()}] Error en obtenerTareasPorProyecto:`, error);
            return res.status(500).json({
                success: false,
                message: 'Error al cargar las tareas.',
                error: 'ERROR_INTERNO_SERVIDOR'
            });
        }
    },

    crearTarea: async (req, res) => {
        try {
            const usuarioId = req.user ? req.user.id : null;
            if (!usuarioId) {
                return res.status(401).json({
                    success: false,
                    message: 'No autorizado. Debe iniciar sesión.',
                    error: 'NO_AUTORIZADO'
                });
            }

            const { nombre, descripcion, id_proyecto, fecha_inicio, fecha_fin_estimada, id_usuario_asignado, costo_estimado, estado } = req.body;

            if (!nombre || !id_proyecto) {
                return res.status(400).json({
                    success: false,
                    message: 'El nombre y el proyecto son campos obligatorios.',
                    error: 'CAMPOS_REQUERIDOS'
                });
            }

            const proyecto = await Proyecto.findByPk(id_proyecto);
            if (!proyecto) {
                return res.status(404).json({
                    success: false,
                    message: 'El proyecto especificado no existe.',
                    error: 'PROYECTO_NO_ENCONTRADO'
                });
            }

            const tareaCreada = await TaskService.crearTarea({
                nombre: nombre ? nombre.trim() : '',
                descripcion: descripcion ? descripcion.trim() : '',
                id_proyecto,
                fecha_inicio: fecha_inicio || new Date(),
                fecha_fin_estimada: fecha_fin_estimada || null,
                costo_estimado: parseFloat(costo_estimado) || 0,
                id_usuario_asignado: id_usuario_asignado || null,
                id_usuario_creador: usuarioId,
                estado: estado || 'Pendiente'
            });

            return res.status(201).json({
                success: true,
                message: 'Tarea creada exitosamente.',
                data: tareaCreada
            });

        } catch (error) {
            console.error(`[${new Date().toISOString()}] Error en crearTarea:`, error);
            return res.status(500).json({
                success: false,
                message: error.message || 'Error al crear la tarea',
                error: 'ERROR_CREAR_TAREA'
            });
        }
    },

    actualizarTarea: async (req, res) => {
        try {
            const { taskId } = req.params;
            const usuarioId = req.user ? req.user.id : null;

            if (!usuarioId) {
                return res.status(401).json({
                    success: false,
                    message: 'No autorizado.',
                    error: 'NO_AUTORIZADO'
                });
            }

            const tareaActualizada = await TaskService.actualizarTarea(taskId, req.body);

            return res.status(200).json({
                success: true,
                message: 'Tarea actualizada exitosamente.',
                data: tareaActualizada
            });

        } catch (error) {
            console.error(`[${new Date().toISOString()}] Error en actualizarTarea:`, error);
            return res.status(500).json({
                success: false,
                message: error.message || 'Error al actualizar la tarea',
                error: 'ERROR_ACTUALIZAR_TAREA'
            });
        }
    },

    eliminarTarea: async (req, res) => {
        try {
            const { taskId } = req.params;
            const usuarioId = req.user ? req.user.id : null;

            if (!usuarioId) {
                return res.status(401).json({
                    success: false,
                    message: 'No autorizado.',
                    error: 'NO_AUTORIZADO'
                });
            }

            await TaskService.eliminarTarea(taskId);

            return res.status(200).json({
                success: true,
                message: 'Tarea eliminada exitosamente.'
            });

        } catch (error) {
            console.error(`[${new Date().toISOString()}] Error en eliminarTarea:`, error);
            return res.status(500).json({
                success: false,
                message: error.message || 'Error al eliminar la tarea',
                error: 'ERROR_ELIMINAR_TAREA'
            });
        }
    }
};

module.exports = TaskController;