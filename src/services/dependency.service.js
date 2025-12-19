// src/services/dependency.service.js

const { Dependencia } = require('../config/db.config');

const DependencyService = {
    /**
     * Crear una dependencia entre tareas
     */
    crearDependencia: async (datosDepencia) => {
        try {
            const nuevaDependencia = await Dependencia.create({
                id_tarea_previa: datosDepencia.id_tarea_previa,
                id_tarea_siguiente: datosDepencia.id_tarea_siguiente
            });
            return nuevaDependencia;
        } catch (error) {
            console.error('Error en DependencyService.crearDependencia:', error);
            throw new Error('Error al crear la dependencia.');
        }
    },

    /**
     * Obtener dependencias de una tarea (tareas que dependen de esta)
     */
    obtenerDependencias: async (id_tarea) => {
        try {
            const dependencias = await Dependencia.findAll({
                where: { id_tarea_previa: id_tarea }
            });
            return dependencias;
        } catch (error) {
            console.error('Error en DependencyService.obtenerDependencias:', error);
            throw new Error('Error al obtener dependencias.');
        }
    },

    /**
     * Eliminar una dependencia
     */
    eliminarDependencia: async (id_dependencia) => {
        try {
            const dependencia = await Dependencia.findByPk(id_dependencia);

            if (!dependencia) {
                throw new Error('Dependencia no encontrada.');
            }

            await dependencia.destroy();
            return { message: 'Dependencia eliminada exitosamente.' };
        } catch (error) {
            console.error('Error en DependencyService.eliminarDependencia:', error);
            throw new Error('Error al eliminar la dependencia.');
        }
    }
};

module.exports = DependencyService;
