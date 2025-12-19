// src/models/tarea.model.js
module.exports = (sequelize, DataTypes) => {
    const Tarea = sequelize.define('Tarea', {
        id_tarea: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            field: 'id_tarea'
        },
        nombre: {
            type: DataTypes.STRING(255),
            allowNull: false
        },
        descripcion: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        id_proyecto: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'Proyectos',
                key: 'id_proyecto'
            },
            index: false
        },
        id_usuario_asignado: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: 'Usuarios',
                key: 'id_usuario'
            },
            index: false
        },
        id_usuario_creador: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'Usuarios',
                key: 'id_usuario'
            },
            index: false
        },
        fecha_inicio: {
            type: DataTypes.DATEONLY,
            allowNull: false
        },
        fecha_fin_estimada: {
            type: DataTypes.DATEONLY,
            allowNull: true
        },
        estado: {
            type: DataTypes.ENUM('Pendiente', 'En Curso', 'Completada'),
            defaultValue: 'Pendiente'
        },
        avance: {
            type: DataTypes.INTEGER,
            defaultValue: 0,
            validate: { min: 0, max: 100 }
        },
        costo_estimado: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true,
            defaultValue: 0.00,
            get() {
                const value = this.getDataValue('costo_estimado');
                return value === null ? null : parseFloat(value);
            }
        },
        duracion: {
            type: DataTypes.INTEGER, 
            allowNull: true
        },
        // Agregar campos de timestamp manualmente
        fecha_creacion: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW
        },
        fecha_actualizacion: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW,
            onUpdate: DataTypes.NOW
        }
    }, {
        tableName: 'Tareas',
        timestamps: false, // Desactivamos los timestamps automáticos ya que los manejamos manualmente
        underscored: true,
        paranoid: false,
        // Eliminamos las referencias a createdAt y updatedAt ya que las manejamos manualmente
        indexes: [
            {
                name: 'idx_tareas_proyecto',
                fields: ['id_proyecto']
            },
            {
                name: 'idx_tareas_usuario_asignado',
                fields: ['id_usuario_asignado']
            },
            {
                name: 'idx_tareas_estado',
                fields: ['estado']
            },
            {
                name: 'idx_tareas_proyecto_estado',
                fields: ['id_proyecto', 'estado']
            }
        ]
    });

    return Tarea;
};