const nodemailer = require('nodemailer');
const emailConfig = require('../config/email.config');

// Crear un transportador reutilizable
const transporter = nodemailer.createTransport({
    service: emailConfig.service,
    auth: emailConfig.auth,
    tls: emailConfig.tls
});

/**
 * Envía un correo electrónico
 * @param {Object} options - Opciones del correo
 * @param {string|Array} options.to - Dirección o direcciones de correo electrónico del destinatario
 * @param {string} options.subject - Asunto del correo
 * @param {string} options.text - Contenido del correo en texto plano
 * @param {string} options.html - Contenido del correo en HTML
 * @returns {Promise<Object>} - Resultado del envío
 */
const sendEmail = async ({ to, subject, text, html }) => {
    try {
        // Si no hay configuración de correo, solo registrar en consola
        if (!emailConfig.auth.user || !emailConfig.auth.pass) {
            console.warn('No se ha configurado el servicio de correo. Correo simulado:');
            console.log('Para:', to);
            console.log('Asunto:', subject);
            console.log('Contenido:', html || text);
            return { success: true, message: 'Correo simulado (sin configuración de correo)' };
        }

        // Configuración del correo
        const mailOptions = {
            from: emailConfig.from,
            to: Array.isArray(to) ? to.join(', ') : to,
            subject: subject,
            text: text,
            html: html
        };

        // Enviar el correo
        const info = await transporter.sendMail(mailOptions);
        
        return {
            success: true,
            message: 'Correo enviado correctamente',
            messageId: info.messageId
        };
    } catch (error) {
        console.error('Error al enviar el correo:', error);
        throw new Error('Error al enviar el correo electrónico');
    }
};

module.exports = {
    sendEmail
};
