// src/controllers/auth.controller.js (CÓDIGO CORREGIDO)

const AuthService = require('../services/auth.service');

const AuthController = {
    
    // Función para manejar el REGISTRO
    register: async (req, res) => {
        try {
            const { nombre, correo, contraseña, rol } = req.body;

            // Llama a la función 'register' del servicio
            const newUser = await AuthService.register({ nombre, correo, contraseña, rol });
            
            return res.status(201).json({ message: 'Usuario registrado exitosamente.', user: newUser });
        } catch (error) {
            // Muestra el mensaje de error de la lógica del servicio (ej: correo ya existe)
            return res.status(error.status || 500).json({ message: error.message });
        }
    },

    // Función para manejar el INICIO DE SESIÓN
    login: async (req, res) => {
        try {
            const { correo, contraseña } = req.body;
            
            // Llama a la función 'login' del servicio
            const { token, user } = await AuthService.login(correo, contraseña); 
            
            return res.status(200).json({ token, user });
        } catch (error) {
            return res.status(error.status || 500).json({ message: error.message });
        }
    }
};

module.exports = AuthController; // Exportar el objeto completo