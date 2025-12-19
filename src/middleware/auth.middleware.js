// src/middleware/auth.middleware.js

const jwt = require('jsonwebtoken');
const JWT_SECRET = 'TU_CLAVE_SECRETA_SUPER_LARGA';

const verificarToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            message: 'Acceso denegado. No se proporcionó token.'
        });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        req.userId = decoded.id;
        next();
    } catch (error) {
        return res.status(403).json({ message: 'Token inválido o expirado.' });
    }
};

const verificarRol = (rolRequerido) => (req, res, next) => {
    if (req.user && req.user.rol === rolRequerido) {
        return next();
    }
    return res.status(403).json({
        message: 'Acceso prohibido. Permiso insuficiente.'
    });
};

module.exports = {
    verificarToken,
    verificarRol
};