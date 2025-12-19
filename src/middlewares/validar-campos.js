/**
 * Middleware para validar los campos de la solicitud
 * @param {import('express').Request} req - Objeto de solicitud
 * @param {import('express').Response} res - Objeto de respuesta
 * @param {import('express').NextFunction} next - Función para continuar con el siguiente middleware
 */
const validarCampos = (req, res, next) => {
    const errores = [];
    
    // Verificar si hay errores de validación
    if (req.errors && req.errors.length > 0) {
        req.errors.forEach(error => {
            errores.push({
                msg: error.msg,
                param: error.param,
                location: 'body',
                value: error.value
            });
        });
    }

    // Verificar errores de express-validator
    if (req.validationErrors) {
        const validationErrors = req.validationErrors();
        if (validationErrors) {
            validationErrors.forEach(error => {
                errores.push({
                    msg: error.msg,
                    param: error.param,
                    location: error.location,
                    value: error.value
                });
            });
        }
    }

    // Si hay errores, devolverlos
    if (errores.length > 0) {
        return res.status(400).json({
            success: false,
            message: 'Error de validación',
            errors: errores
        });
    }

    // Si no hay errores, continuar
    next();
};

module.exports = {
    validarCampos
};
