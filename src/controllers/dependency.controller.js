// src/controllers/dependency.controller.js

const DependencyService = require('../services/dependency.service');

const DependencyController = {
    /**
     * Crear una dependencia entre tareas
     */
    crearDependencia: async (req, res) => {
        try {
            const { id_tarea_previa, id_tarea_siguiente } = req.body;

            if (!id_tarea_previa || !id_tarea_siguiente) {
                return res.status(400).json({
                    message: 'Se requieren ambas tareas para crear una dependencia.'
                });
            }

            const dependencia = await DependencyService.crearDependencia({
                id_tarea_previa,
                id_tarea_siguiente
            });

            return res.status(201).json({
                message: 'Dependencia creada exitosamente.',
                dependencia
            });

        } catch (error) {
            console.error('Error en crearDependencia:', error);
            return res.status(500).json({
                message: 'Error al crear dependencia.',
                error: error.message
            });
        }
    },

    /**
     * Obtener dependencias de una tarea
     */
    obtenerDependencias: async (req, res) => {
        try {
            const { taskId } = req.params;

            const dependencias = await DependencyService.obtenerDependencias(taskId);

            return res.status(200).json(dependencias);

        } catch (error) {
            console.error('Error en obtenerDependencias:', error);
            return res.status(500).json({
                message: 'Error al obtener dependencias.',
                error: error.message
            });
        }
    },

    /**
     * Eliminar una dependencia
     */
    eliminarDependencia: async (req, res) => {
        try {
            const { dependencyId } = req.params;

            await DependencyService.eliminarDependencia(dependencyId);

            return res.status(200).json({
                message: 'Dependencia eliminada exitosamente.'
            });

        } catch (error) {
            console.error('Error en eliminarDependencia:', error);
            return res.status(500).json({
                message: 'Error al eliminar dependencia.',
                error: error.message
            });
        }
    }
};

module.exports = DependencyController;
