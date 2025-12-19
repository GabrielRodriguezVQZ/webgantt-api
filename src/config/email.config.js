// Configuración del servicio de correo electrónico
module.exports = {
    // Configuración para el servicio de correo (ejemplo con Gmail)
    // Asegúrate de configurar las variables de entorno en tu archivo .env
    service: process.env.EMAIL_SERVICE || 'gmail',
    auth: {
        user: process.env.EMAIL_USER, // Tu dirección de correo
        pass: process.env.EMAIL_PASSWORD // Tu contraseña de aplicación (no la contraseña de tu cuenta)
    },
    from: `"WebGantt" <${process.env.EMAIL_USER}>`,
    // Configuración adicional
    tls: {
        rejectUnauthorized: false // Solo para desarrollo, en producción debe ser true
    }
};
