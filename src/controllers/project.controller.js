// src/controllers/project.controller.js

const ProjectService = require('../services/project.service');

const ProjectController = {

    crearProyecto: async (req, res) => {
        const liderId = req.user.id; 
        const { nombre, fecha_inicio, fecha_fin_estimada } = req.body;

        if (!nombre || !fecha_inicio) {
            return res.status(400).json({
                message: 'El nombre y la fecha de inicio son obligatorios.'
            });
        }

        try {
            const nuevoProyecto = await ProjectService.crearProyecto(
                { nombre, fecha_inicio, fecha_fin_estimada },
                liderId
            );

            return res.status(201).json({
                message: 'Proyecto creado exitosamente.',
                proyecto: nuevoProyecto
            });

        } catch (error) {
            console.error('Error en crearProyecto:', error);
            return res.status(500).json({
                success: false,
                message: 'Error interno del servidor al crear proyecto',
                error: process.env.NODE_ENV === 'development' ? error.message : undefined
            });
        }
    },

    obtenerProyectos: async (req, res) => {
        try {
            // Verificar si el usuario está autenticado
            if (!req.user || !req.user.id) {
                console.warn('Intento de acceso no autorizado - Usuario no autenticado');
                return res.status(401).json({
                    success: false,
                    message: 'No autorizado. Por favor, inicia sesión nuevamente.'
                });
            }

            const usuarioId = req.user.id;
            console.log(`Solicitando proyectos para el usuario ID: ${usuarioId}`);
            
            const projects = await ProjectService.obtenerTodosLosProyectos(usuarioId);
            
            console.log(`Se encontraron ${projects.length} proyectos para el usuario ID: ${usuarioId}`);
            
            return res.status(200).json({
                success: true,
                data: projects
            });

        } catch (error) {
            console.error('Error en obtenerProyectos:', error);
            return res.status(500).json({
                success: false,
                message: 'Error interno del servidor al obtener proyectos',
                error: process.env.NODE_ENV === 'development' ? error.message : undefined
            });
        }
    },

    obtenerProyectoPorId: async (req, res) => {
        try {
            const { projectId } = req.params;
            const usuarioId = req.user.id;

            console.log(`Solicitando proyecto ID: ${projectId} para usuario ID: ${usuarioId}`);

            const proyecto = await ProjectService.obtenerProyectoPorId(projectId, usuarioId);

            return res.status(200).json(proyecto);

        } catch (error) {
            console.error('Error en obtenerProyectoPorId:', error);
            return res.status(error.status || 500).json({
                success: false,
                message: error.message || 'Error al obtener el proyecto'
            });
        }
    },

    editarProyecto: async (req, res) => {
        try {
            const { projectId } = req.params;
            const liderId = req.user.id;
            const { nombre, fecha_inicio, fecha_fin_estimada, descripcion, estado } = req.body;

            const proyectoActualizado = await ProjectService.editarProyecto(projectId, liderId, {
                nombre,
                fecha_inicio,
                fecha_fin_estimada,
                descripcion,
                estado
            });

            return res.status(200).json({
                message: 'Proyecto actualizado exitosamente.',
                proyecto: proyectoActualizado
            });

        } catch (error) {
            return res.status(error.status || 500).json({ message: error.message });
        }
    },

    eliminarProyecto: async (req, res) => {
        try {
            const { projectId } = req.params;
            const liderId = req.user.id;

            await ProjectService.eliminarProyecto(projectId, liderId);

            return res.status(200).json({
                message: 'Proyecto eliminado exitosamente.'
            });

        } catch (error) {
            return res.status(error.status || 500).json({ message: error.message });
        }
    },

    obtenerCostoTotal: async (req, res) => {
        try {
            const { projectId } = req.params;

            const costoTotal = await ProjectService.calcularCostoTotal(projectId);

            return res.status(200).json({
                projectId,
                costoTotal
            });

        } catch (error) {
            return res.status(500).json({ message: error.message });
        }
    },

    obtenerAvance: async (req, res) => {
        try {
            const { projectId } = req.params;

            const avance = await ProjectService.calcularAvance(projectId);

            return res.status(200).json({
                projectId,
                avance
            });

        } catch (error) {
            return res.status(500).json({ message: error.message });
        }
    }
};

module.exports = ProjectController;