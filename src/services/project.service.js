// src/services/project.service.js

const { Proyecto, Tarea } = require('../config/db.config');

const ProjectService = {
    /**
     * Crea un nuevo proyecto en la base de datos.
     * @param {object} projectData - Datos del proyecto (nombre, fecha_inicio, fecha_fin_estimada)
     * @param {number} liderId - ID del usuario líder (obtenido del token)
     */
    crearProyecto: async (projectData, liderId) => {
        try {
            // Sequelize automáticamente asigna el id_lider gracias al objeto que le pasamos
            const nuevoProyecto = await Proyecto.create({
                nombre: projectData.nombre,
                fecha_inicio: projectData.fecha_inicio,
                fecha_fin_estimada: projectData.fecha_fin_estimada,
                id_lider: liderId, // Asignar el ID del líder
                estado: 'Activo',
                avance: 0
            });
            return nuevoProyecto;
        } catch (error) {
            console.error('Error en ProjectService.crearProyecto:', error);
            throw new Error('Error al guardar el proyecto en la base de datos.');
        }
    },

    /**
     * Obtiene proyectos liderados por un usuario
     * @param {number} liderId - ID del líder
     */
    obtenerProyectosLiderados: async (liderId) => {
        try {
            const proyectos = await Proyecto.findAll({
                where: { id_lider: liderId }
            });
            return proyectos;
        } catch (error) {
            console.error('Error en ProjectService.obtenerProyectosLiderados:', error);
            throw new Error('Error al obtener proyectos liderados.');
        }
    },

    /**
     * Obtiene proyectos asignados a un usuario (a través de tareas)
     * @param {number} usuarioId - ID del usuario
     */
    obtenerProyectosAsignados: async (usuarioId) => {
        try {
            // Obtener todas las tareas asignadas al usuario
            const tareas = await Tarea.findAll({
                where: { id_usuario_asignado: usuarioId },
                attributes: ['id_proyecto'],
                raw: true
            });

            // Extraer IDs únicos de proyectos
            const proyectoIds = [...new Set(tareas.map(t => t.id_proyecto))];

            // Si no hay proyectos, retornar array vacío
            if (proyectoIds.length === 0) {
                return [];
            }

            // Obtener los proyectos
            const proyectos = await Proyecto.findAll({
                where: { 
                    id: proyectoIds 
                }
            });

            return proyectos;
        } catch (error) {
            console.error('Error en ProjectService.obtenerProyectosAsignados:', error);
            throw new Error('Error al obtener proyectos asignados.');
        }
    },

    /**
     * Obtiene todos los proyectos: liderados + asignados
     * @param {number} usuarioId - ID del usuario
     */
    obtenerTodosLosProyectos: async (usuarioId) => {
        try {
            const liderados = await ProjectService.obtenerProyectosLiderados(usuarioId);
            const asignados = await ProjectService.obtenerProyectosAsignados(usuarioId);
            
            // Combinar y eliminar duplicados
            const todosLosProyectos = [...liderados];
            asignados.forEach(proyecto => {
                if (!todosLosProyectos.find(p => p.id === proyecto.id)) {
                    todosLosProyectos.push(proyecto);
                }
            });
            
            return todosLosProyectos;
        } catch (error) {
            console.error('Error en ProjectService.obtenerTodosLosProyectos:', error);
            throw new Error('Error al obtener todos los proyectos.');
        }
    },

    /**
     * Obtiene un proyecto por ID verificando que el usuario tenga acceso
     * @param {number} projectId - ID del proyecto
     * @param {number} usuarioId - ID del usuario
     */
    obtenerProyectoPorId: async (projectId, usuarioId) => {
        try {
            const proyecto = await Proyecto.findByPk(projectId);

            if (!proyecto) {
                const error = new Error('Proyecto no encontrado.');
                error.status = 404;
                throw error;
            }

            // Verificar que el usuario tenga acceso (es líder o tiene tareas asignadas)
            const esLider = proyecto.id_lider === usuarioId;
            
            if (!esLider) {
                // Verificar si tiene tareas asignadas en el proyecto
                const tarea = await Tarea.findOne({
                    where: { 
                        id_proyecto: projectId,
                        id_usuario_asignado: usuarioId 
                    }
                });

                if (!tarea) {
                    const error = new Error('No tienes acceso a este proyecto.');
                    error.status = 403;
                    throw error;
                }
            }

            return proyecto;
        } catch (error) {
            console.error('Error en ProjectService.obtenerProyectoPorId:', error);
            throw error;
        }
    },

    /**
     * Edita un proyecto (solo el líder puede editar)
     * @param {number} projectId - ID del proyecto
     * @param {number} liderId - ID del líder (para verificar permisos)
     * @param {object} datosActualizados - Datos a actualizar
     */
    editarProyecto: async (projectId, liderId, datosActualizados) => {
        try {
            const proyecto = await Proyecto.findByPk(projectId);

            if (!proyecto) {
                const error = new Error('Proyecto no encontrado.');
                error.status = 404;
                throw error;
            }

            // Verificar que el usuario sea el líder
            if (proyecto.id_lider !== liderId) {
                const error = new Error('No tienes permisos para editar este proyecto.');
                error.status = 403;
                throw error;
            }

            await proyecto.update(datosActualizados);
            return proyecto;
        } catch (error) {
            console.error('Error en ProjectService.editarProyecto:', error);
            throw error;
        }
    },

    /**
     * Elimina un proyecto y sus tareas asociadas (solo el líder puede eliminar)
     * @param {number} projectId - ID del proyecto
     * @param {number} liderId - ID del líder (para verificar permisos)
     */
    eliminarProyecto: async (projectId, liderId) => {
        try {
            const proyecto = await Proyecto.findByPk(projectId);

            if (!proyecto) {
                const error = new Error('Proyecto no encontrado.');
                error.status = 404;
                throw error;
            }

            // Verificar que el usuario sea el líder
            if (proyecto.id_lider !== liderId) {
                const error = new Error('No tienes permisos para eliminar este proyecto.');
                error.status = 403;
                throw error;
            }

            // Eliminar tareas asociadas (CASCADE se maneja en relaciones)
            await proyecto.destroy();
            return { message: 'Proyecto eliminado exitosamente.' };
        } catch (error) {
            console.error('Error en ProjectService.eliminarProyecto:', error);
            throw error;
        }
    },

    /**
     * Calcula el costo total del proyecto
     * @param {number} projectId - ID del proyecto
     */
    calcularCostoTotal: async (projectId) => {
        try {
            const tareas = await Tarea.findAll({
                where: { id_proyecto: projectId },
                attributes: ['costo_estimado']
            });

            const costoTotal = tareas.reduce((sum, tarea) => {
                return sum + (parseFloat(tarea.costo_estimado) || 0);
            }, 0);

            return costoTotal;
        } catch (error) {
            console.error('Error en ProjectService.calcularCostoTotal:', error);
            throw new Error('Error al calcular costo total.');
        }
    },

    /**
     * Calcula el porcentaje de avance del proyecto
     * @param {number} projectId - ID del proyecto
     */
    calcularAvance: async (projectId) => {
        try {
            const tareas = await Tarea.findAll({
                where: { id_proyecto: projectId },
                attributes: ['avance']
            });

            if (tareas.length === 0) return 0;

            const promedioAvance = tareas.reduce((sum, tarea) => {
                return sum + (tarea.avance || 0);
            }, 0) / tareas.length;

            return Math.round(promedioAvance);
        } catch (error) {
            console.error('Error en ProjectService.calcularAvance:', error);
            throw new Error('Error al calcular avance.');
        }
    }
};

module.exports = ProjectService;