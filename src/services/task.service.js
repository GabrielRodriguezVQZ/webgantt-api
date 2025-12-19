// src/services/task.service.js
const { Tarea, Usuario, Proyecto } = require('../config/db.config');

const TaskService = {
    obtenerTareasPorProyecto: async (id_proyecto) => {
        try {
            console.log(`[${new Date().toISOString()}] Buscando tareas para proyecto ID:`, id_proyecto);
            
            const tareas = await Tarea.findAll({
                where: { id_proyecto },
                include: [
                    {
                        model: Usuario,
                        as: 'miembro',
                        attributes: ['id_usuario', 'nombre', 'correo'],
                        required: false
                    }
                ],
                order: [['fecha_creacion', 'DESC']]
            });

            const tareasJson = JSON.parse(JSON.stringify(tareas));

            const formattedTasks = tareasJson.map(tarea => ({
                id: tarea.id_tarea,
                nombre: tarea.nombre,
                descripcion: tarea.descripcion,
                estado: tarea.estado,
                avance: tarea.avance,
                fecha_inicio: tarea.fecha_inicio,
                fecha_fin_estimada: tarea.fecha_fin_estimada,
                costo_estimado: tarea.costo_estimado,
                id_proyecto: tarea.id_proyecto,
                id_usuario_asignado: tarea.id_usuario_asignado,
                miembro: tarea.miembro ? {
                    id: tarea.miembro.id_usuario,
                    nombre: tarea.miembro.nombre,
                    email: tarea.miembro.correo
                } : null
            }));

            console.log(`Se encontraron ${formattedTasks.length} tareas para el proyecto ${id_proyecto}`);
            return formattedTasks;
            
        } catch (error) {
            console.error(`[${new Date().toISOString()}] Error en obtenerTareasPorProyecto:`, error);
            throw error;
        }
    },

    crearTarea: async (datosTarea) => {
        try {
            console.log(`[${new Date().toISOString()}] Datos recibidos para crear tarea:`, datosTarea);

            const estadoMap = {
                'Pendiente': 'Pendiente',
                'En Progreso': 'En Curso',
                'En Curso': 'En Curso',
                'Completada': 'Completada'
            };

            const estadoFrontend = datosTarea.estado || 'Pendiente';
            const estadoDB = estadoMap[estadoFrontend] || 'Pendiente';

            const tareaData = {
                nombre: datosTarea.nombre,
                descripcion: datosTarea.descripcion || '',
                id_proyecto: datosTarea.id_proyecto,
                fecha_inicio: datosTarea.fecha_inicio || new Date(),
                fecha_fin_estimada: datosTarea.fecha_fin_estimada || null,
                costo_estimado: datosTarea.costo_estimado || 0,
                id_usuario_asignado: datosTarea.id_usuario_asignado || null,
                id_usuario_creador: datosTarea.id_usuario_creador,
                estado: estadoDB,
                avance: 0
            };

            const nuevaTarea = await Tarea.create(tareaData);
            
            const tareaConRelaciones = await Tarea.findByPk(nuevaTarea.id_tarea, {
                include: [
                    {
                        model: Usuario,
                        as: 'miembro',
                        attributes: ['id_usuario', 'nombre', 'correo']
                    }
                ],
                raw: true,
                nest: true
            });

            const miembro = tareaConRelaciones.miembro || {};
            const tareaFormateada = {
                ...tareaConRelaciones,
                id: tareaConRelaciones.id_tarea,
                email: miembro.correo || null,
                ...(miembro && {
                    miembro: {
                        id: miembro.id_usuario,
                        nombre: miembro.nombre,
                        email: miembro.correo
                    }
                })
            };

            return tareaFormateada;

        } catch (error) {
            console.error('Error en crearTarea:', error);
            throw new Error('Error al crear la tarea: ' + error.message);
        }
    },

    actualizarTarea: async (taskId, datosActualizacion) => {
        try {
            const tarea = await Tarea.findByPk(taskId);
            
            if (!tarea) {
                throw new Error('Tarea no encontrada');
            }

            if (datosActualizacion.estado) {
                const estadoMap = {
                    'Pendiente': 'Pendiente',
                    'En Progreso': 'En Curso',
                    'En Curso': 'En Curso',
                    'Completada': 'Completada'
                };
                datosActualizacion.estado = estadoMap[datosActualizacion.estado] || datosActualizacion.estado;
            }

            await tarea.update(datosActualizacion);
            
            return tarea;
        } catch (error) {
            console.error('Error en actualizarTarea:', error);
            throw error;
        }
    },

    eliminarTarea: async (taskId) => {
        try {
            const tarea = await Tarea.findByPk(taskId);
            
            if (!tarea) {
                throw new Error('Tarea no encontrada');
            }

            await tarea.destroy();
            
            return true;
        } catch (error) {
            console.error('Error en eliminarTarea:', error);
            throw error;
        }
    }
};

module.exports = TaskService;