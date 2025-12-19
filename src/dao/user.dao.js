// src/dao/user.dao.js

// 1. Importamos el Modelo Usuario y bcrypt
// El modelo Usuario se exporta desde db.config.js después de su inicialización
const { Usuario } = require('../config/db.config'); 
const bcrypt = require('bcrypt'); // Necesario para la función de comparación de hash

const UsuarioDAO = {
    /**
     * Busca un usuario por su correo electrónico.
     * Requerido por AuthService para verificar existencia (registro) o para obtener datos (login).
     * @param {string} correo - Correo electrónico del usuario.
     */
    encontrarPorCorreo: async (correo) => {
        // Sequelize: SELECT * FROM Usuarios WHERE correo = :correo LIMIT 1;
        return Usuario.findOne({ where: { correo } });
    },

    /**
     * Crea un nuevo usuario en la base de datos.
     * Requerido por AuthService para el registro.
     * Nota: El hasheo de la contraseña ocurre automáticamente gracias al hook 'beforeCreate' 
     * que definimos en src/models/usuario.model.js.
     * @param {object} datosUsuario - Objeto con los datos del nuevo usuario.
     */
    crear: async (datosUsuario) => {
        return Usuario.create(datosUsuario);
    },

    /**
     * Compara la contraseña ingresada por el usuario con la contraseña hasheada guardada en la DB.
     * Requerido por AuthService para el login.
     * @param {string} contraseñaIngresada - Contraseña en texto plano.
     * @param {string} contraseñaHasheada - Contraseña hasheada de la DB.
     */
    compararContraseña: async (contraseñaIngresada, contraseñaHasheada) => {
        return bcrypt.compare(contraseñaIngresada, contraseñaHasheada);
    }
};

module.exports = UsuarioDAO;