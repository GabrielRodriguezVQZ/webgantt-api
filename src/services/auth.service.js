// src/services/auth.service.js (CÓDIGO CORREGIDO Y HOMOGENEIZADO)

const UsuarioDAO = require('../dao/user.dao'); 
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// Clave secreta para firmar los JWT (¡Cámbiala por una más larga y segura!)
const JWT_SECRET = 'TU_CLAVE_SECRETA_SUPER_LARGA'; 

const AuthService = {
    
    // Método para crear un nuevo usuario (Antes: registrarUsuario)
    register: async (userData) => { // Usamos userData para pasar el objeto completo
        
        // Validación: Verifica si el correo ya existe
        const usuarioExistente = await UsuarioDAO.encontrarPorCorreo(userData.correo);
        if (usuarioExistente) {
            const error = new Error('El correo electrónico ya está registrado.');
            error.status = 409; // Conflict
            throw error;
        }

        // Crea el usuario
        const nuevoUsuario = await UsuarioDAO.crear(userData); 

        // Devuelve una versión limpia sin la contraseña hasheada
        const { contraseña: _, ...usuarioLimpio } = nuevoUsuario.get({ plain: true });
        return usuarioLimpio;
    },

    // Método para iniciar sesión (Antes: iniciarSesion)
    login: async (correo, contraseña) => { 
        // 1. Encontrar al usuario por correo
        const usuario = await UsuarioDAO.encontrarPorCorreo(correo);

        if (!usuario) {
            const error = new Error('Credenciales incorrectas.');
            error.status = 401; // Unauthorized
            throw error;
        }

        // 2. Comparar la contraseña ingresada con el hash almacenado
        const esValido = await bcrypt.compare(contraseña, usuario.contraseña);

        if (!esValido) {
            const error = new Error('Credenciales incorrectas.');
            error.status = 401; // Unauthorized
            throw error;
        }

        // 3. Generar el Token de Seguridad (JWT)
        const token = jwt.sign(
            { id: usuario.id_usuario, rol: usuario.rol }, 
            JWT_SECRET, 
            { expiresIn: '1d' } // Expira en 1 día
        );

        // 4. Devolver token y datos del usuario sin contraseña
        const { contraseña: _, ...usuarioLimpio } = usuario.get({ plain: true });
        
        return { token, user: usuarioLimpio };
    }
};

module.exports = AuthService;