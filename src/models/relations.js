// src/models/relations.js

/**
 * Define las asociaciones (relaciones) entre los modelos.
 * @param {object} models - Objeto que contiene todos los modelos inicializados.
 */
function defineRelations(models) {
    const { Usuario, Proyecto, Tarea, Dependencia, ProjectUser } = models;

    // --- Validación: Asegura que todos los modelos existan antes de usarlos ---
    if (!Usuario || !Proyecto || !Tarea || !Dependencia || !ProjectUser) {
        throw new Error("Error interno: No se pasaron todos los modelos inicializados a defineRelations.");
    }
    // --------------------------------------------------------------------------

    // RELACIÓN 1: Usuario (Líder) y Proyecto (1:N)
    Usuario.hasMany(Proyecto, { 
        foreignKey: 'id_lider', 
        as: 'proyectosLiderados' 
    });
    Proyecto.belongsTo(Usuario, { 
        foreignKey: 'id_lider', 
        as: 'lider' 
    });

    // RELACIÓN 2: Usuario y Tarea (Miembro Asignado) (1:N)
    Usuario.hasMany(Tarea, { 
        foreignKey: 'id_usuario_asignado', 
        as: 'tareasAsignadas' 
    });
    Tarea.belongsTo(Usuario, { 
        foreignKey: 'id_usuario_asignado', 
        as: 'miembro' 
    });

    // RELACIÓN 3: Proyecto y Tarea (1:N)
    Proyecto.hasMany(Tarea, { 
        foreignKey: 'id_proyecto', 
        as: 'tareas' 
    });
    Tarea.belongsTo(Proyecto, { 
        foreignKey: 'id_proyecto', 
        as: 'proyecto' 
    });

    // RELACIÓN 4: Dependencias entre Tareas (N:M a través de Dependencia)
    // Una tarea puede tener múltiples predecesoras (antes)
    Tarea.belongsToMany(Tarea, { 
        through: Dependencia, 
        as: 'predecesoras', 
        foreignKey: 'id_tarea_siguiente' 
    });
    // Una tarea puede tener múltiples sucesoras (después)
    Tarea.belongsToMany(Tarea, { 
        through: Dependencia, 
        as: 'sucesoras', 
        foreignKey: 'id_tarea_previa' 
    });

    // RELACIÓN 5: Usuarios y Proyectos (N:M a través de ProjectUser)
    Usuario.belongsToMany(Proyecto, {
        through: ProjectUser,
        foreignKey: 'id_usuario',
        as: 'proyectosColaborativos',
        otherKey: 'id_proyecto'
    });

    Proyecto.belongsToMany(Usuario, {
        through: ProjectUser,
        foreignKey: 'id_proyecto',
        as: 'miembros',
        otherKey: 'id_usuario'
    });

    // RELACIÓN 6: Usuario tiene muchos ProjectUser
    Usuario.hasMany(ProjectUser, {
        foreignKey: 'id_usuario',
        as: 'participaciones'
    });

    // RELACIÓN 7: Proyecto tiene muchos ProjectUser
    Proyecto.hasMany(ProjectUser, {
        foreignKey: 'id_proyecto',
        as: 'participaciones'
    });

    // RELACIÓN 8: ProjectUser pertenece a Usuario
    ProjectUser.belongsTo(Usuario, {
        foreignKey: 'id_usuario',
        as: 'usuario'
    });

    // RELACIÓN 9: ProjectUser pertenece a Proyecto
    ProjectUser.belongsTo(Proyecto, {
        foreignKey: 'id_proyecto',
        as: 'proyecto'
    });
}

module.exports = defineRelations; // <-- Exportación correcta