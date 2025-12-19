// src/models/proyecto.model.js (CORREGIDO PARA CONSISTENCIA)

// Exportamos una función que recibe 'sequelize' y 'DataTypes'
module.exports = (sequelize, DataTypes) => { // <-- Se agrega 'DataTypes' como argumento

    // Si tu db.config.js le pasa la clase Sequelize completa, puedes usar:
    // const { DataTypes } = Sequelize; 
    
    // Asumiendo que el segundo argumento es directamente DataTypes (por convención)
    
    const Proyecto = sequelize.define('Proyecto', {
        id_proyecto: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        nombre: {
            type: DataTypes.STRING(255),
            allowNull: false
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
            type: DataTypes.ENUM('Activo', 'Completado', 'Archivado'),
            defaultValue: 'Activo'
        },
        avance: {
            type: DataTypes.FLOAT,
            defaultValue: 0.0 // RF-07
        },
        // id_lider (FK) se define en relations.js
    }, {
        tableName: 'Proyectos'
    });

    return Proyecto;
};