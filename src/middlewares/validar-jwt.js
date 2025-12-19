const jwt = require('jsonwebtoken');
const { Usuario } = require('../models/usuario.model');

/**
 * Middleware para validar el token JWT
 */
const validarJWT = async (req, res, next) => {
    const authHeader = req.header('Authorization');

    if (!authHeader) {
        return res.status(401).json({
            success: false,
            message: 'No hay token en la petición'
        });
    }

    // Extraer el token, manejando el prefijo "Bearer "
    const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : authHeader;

    try {
        // Verificar y decodificar el token
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'TU_CLAVE_SECRETA_SUPER_LARGA');
        const userId = decoded.id || decoded.uid; // Soportar ambos formatos
        
        // Buscar el usuario en la base de datos
        const usuario = await Usuario.findByPk(userId);

        if (!usuario) {
            return res.status(401).json({
                success: false,
                message: 'Token no válido - usuario no existe'
            });
        }

        // Verificar si el usuario está activo
        // Aquí puedes agregar lógica adicional si tienes un campo 'estado' o similar

        // Agregar el usuario al request para usarlo en los controladores
        req.usuario = usuario;
        req.uid = userId;
        // Agregar también req.user para compatibilidad con otros controladores
        req.user = {
            id: userId,
            id_usuario: usuario.id_usuario,
            rol: usuario.rol,
            nombre: usuario.nombre,
            correo: usuario.correo
        };

        next();
    } catch (error) {
        console.error('Error al validar el token:', error);
        
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: 'Token expirado',
                error: error.message
            });
        }

        res.status(401).json({
            success: false,
            message: 'Token no válido',
            error: error.message
        });
    }
};

module.exports = {
    validarJWT
};
