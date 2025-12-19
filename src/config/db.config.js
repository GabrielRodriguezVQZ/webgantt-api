// src/config/db.config.js

const { Sequelize } = require('sequelize');
const path = require('path');

// Selección del dialecto mediante variable de entorno. Por defecto usa MySQL.
const DIALECT = (process.env.DB_DIALECT || 'mysql').toLowerCase();

let sequelize;

if (DIALECT === 'mysql') {
  // Opciones para MySQL (leer desde variables de entorno)
  const DB_NAME = process.env.DB_NAME || 'webganttpro_db';
  const DB_USER = process.env.DB_USER || 'root';
  const DB_PASS = process.env.DB_PASS || 'gabo1515';
  const DB_HOST = process.env.DB_HOST || 'localhost';
  const DB_PORT = process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306;

  sequelize = new Sequelize(DB_NAME, DB_USER, DB_PASS, {
    host: DB_HOST,
    port: DB_PORT,
    dialect: 'mysql',
    dialectModule: require('mysql2'),
    logging: false,
    define: {
      timestamps: true,
      underscored: true
    }
  });

} else {
  // Fallback: SQLite en archivo local
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: path.join(__dirname, '../../database.sqlite'),
    logging: false,
    define: {
      timestamps: true,
      underscored: true
    }
  });
}

// --- Importar Modelos y Relaciones ---
const Usuario = require('../models/usuario.model')(sequelize, Sequelize);
const Proyecto = require('../models/proyecto.model')(sequelize, Sequelize);
const Tarea = require('../models/tarea.model')(sequelize, Sequelize);
const Dependencia = require('../models/dependencia.model')(sequelize, Sequelize);
const ProjectUser = require('../models/projectUser.model')(sequelize, Sequelize);

const defineAssociations = require('../models/relations');
defineAssociations({ 
  Usuario, 
  Proyecto, 
  Tarea, 
  Dependencia,
  ProjectUser 
});

// --- Función de Inicialización ---
async function initializeDatabase() {
  await sequelize.sync({ alter: true });
  console.log(`✅ Modelos sincronizados: Tablas listas en ${DIALECT.toUpperCase()}.`);
}

module.exports = {
  sequelize,
  initializeDatabase,
  Usuario,
  Proyecto,
  Tarea,
  Dependencia,
  ProjectUser
};