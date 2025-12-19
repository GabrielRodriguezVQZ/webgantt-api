// src/models/dependencia.model.js (CORREGIDO PARA CONSISTENCIA)

// Exportamos una función que recibe 'sequelize' y 'DataTypes' (aunque se importe internamente)
module.exports = (sequelize, DataTypes) => { // <-- Aceptamos ambos argumentos por convención
    
    // Si bien DataTypes puede ser el argumento, es más seguro importarlo aquí
    // para evitar dependencias en cómo se llama desde db.config.js
    const { DataTypes: SequelizeDataTypes } = require('sequelize'); // Renombramos para usarlo internamente
    
    const Dependencia = sequelize.define('Dependencia', {
        id_dependencia: {
            // Usamos el DataTypes importado en la línea anterior
            type: SequelizeDataTypes.INTEGER, 
            primaryKey: true,
            autoIncrement: true
        },
        // Los campos de clave foránea (FKs) id_tarea_previa, id_tarea_dependiente 
        // son manejados automáticamente por las asociaciones belongsToMany en relations.js
    }, {
        tableName: 'Dependencias',
        timestamps: false // Las tablas pivot (dependencias) usualmente no necesitan timestamps
    });

    return Dependencia;
};