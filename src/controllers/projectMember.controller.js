const { Usuario } = require('../models/usuario.model');
const { Proyecto } = require('../models/proyecto.model');
const { ProjectUser } = require('../models/projectUser.model');
const { Op } = require('sequelize');
const { sendEmail } = require('../utils/emailService'); // Asumiré que tienes un servicio de correo

/**
 * Agrega un miembro a un proyecto
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 * @returns {Promise<void>}
 */
const addMemberToProject = async (req, res) => {
    console.log('Iniciando addMemberToProject');
    console.log('Params:', req.params);
    console.log('Body:', req.body);
    console.log('User:', req.user);
    
    try {
        const { proyectoId } = req.params;
        const { email, role = 'miembro' } = req.body; // Agregar role con valor por defecto
        const userId = req.user?.id_usuario;

        if (!userId) {
            console.error('No se pudo obtener el ID del usuario del token JWT');
            return res.status(401).json({
                success: false,
                message: 'No se pudo autenticar al usuario'
            });
        }

        console.log(`Buscando proyecto ${proyectoId} para el usuario ${userId}`);
        // 1. Verificar que el proyecto exista y que el usuario sea el líder
        const proyecto = await Proyecto.findOne({
            where: { id_proyecto: proyectoId },
            include: [{
                model: Usuario,
                as: 'lider',
                where: { id_usuario: userId },
                required: true
            }]
        });
        
        console.log('Proyecto encontrado:', proyecto ? 'Sí' : 'No');

        if (!proyecto) {
            return res.status(404).json({
                success: false,
                message: 'Proyecto no encontrado o no tienes permisos para agregar miembros.'
            });
        }

        // 2. Buscar al usuario por correo
        const usuario = await Usuario.findOne({
            where: { 
                correo: email,
                id_usuario: { [Op.ne]: userId } // No permitir agregarse a sí mismo
            }
        });

        if (!usuario) {
            return res.status(404).json({
                success: false,
                message: 'No se encontró ningún usuario con ese correo electrónico.'
            });
        }

        // 3. Verificar si el usuario ya es miembro del proyecto
        const existingMember = await ProjectUser.findOne({
            where: {
                id_proyecto: proyectoId,
                id_usuario: usuario.id_usuario
            }
        });

        if (existingMember) {
            return res.status(400).json({
                success: false,
                message: 'Este usuario ya es miembro del proyecto.'
            });
        }

        // 4. Agregar al usuario al proyecto
        await ProjectUser.create({
            id_proyecto: proyectoId,
            id_usuario: usuario.id_usuario,
            rol: 'miembro',
            fecha_union: new Date()
        });

        // 5. Enviar notificación por correo
        try {
            await sendEmail({
                to: usuario.correo,
                subject: `Has sido agregado al proyecto ${proyecto.nombre}`,
                html: `
                    <h1>¡Hola ${usuario.nombre}!</h1>
                    <p>Has sido agregado al proyecto <strong>${proyecto.nombre}</strong> como miembro del equipo.</p>
                    <p>Inicia sesión en la plataforma para ver los detalles del proyecto.</p>
                    <p>Saludos,<br>El equipo de WebGantt</p>
                `
            });
        } catch (emailError) {
            console.error('Error al enviar el correo de notificación:', emailError);
            // No fallar la operación si el correo no se puede enviar
        }

        res.status(200).json({
            success: true,
            message: 'Usuario agregado al proyecto exitosamente.',
            data: {
                usuario: {
                    id: usuario.id_usuario,
                    nombre: usuario.nombre,
                    correo: usuario.correo
                }
            }
        });

    } catch (error) {
        console.error('Error al agregar miembro al proyecto:', error);
        res.status(500).json({
            success: false,
            message: 'Error al procesar la solicitud.',
            error: error.message
        });
    }
};

/**
 * Obtiene todos los miembros de un proyecto
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 * @returns {Promise<void>}
 */
const getProjectMembers = async (req, res) => {
    try {
        const { proyectoId } = req.params;
        const userId = req.user.id_usuario;

        // Verificar que el proyecto exista y que el usuario sea miembro
        const proyecto = await Proyecto.findByPk(proyectoId, {
            include: [
                {
                    model: Usuario,
                    as: 'lider',
                    attributes: ['id_usuario', 'nombre', 'correo', 'rol'],
                    required: false
                },
                {
                    model: Usuario,
                    as: 'miembros',
                    attributes: ['id_usuario', 'nombre', 'correo', 'rol'],
                    through: {
                        attributes: ['rol', 'fecha_union'],
                        as: 'participacion',
                        where: {
                            id_usuario: userId
                        },
                        required: false
                    },
                    required: false
                }
            ]
        });

        if (!proyecto) {
            return res.status(404).json({
                success: false,
                message: 'Proyecto no encontrado.'
            });
        }

        // Verificar que el usuario sea miembro del proyecto o líder
        const isMember = proyecto.miembros.some(m => m.id_usuario === userId) || 
                        (proyecto.lider && proyecto.lider.id_usuario === userId);

        if (!isMember) {
            return res.status(403).json({
                success: false,
                message: 'No tienes permiso para ver los miembros de este proyecto.'
            });
        }

        // Obtener todos los miembros del proyecto (incluyendo al líder)
        const [members] = await Promise.all([
            proyecto.getMiembros({
                attributes: ['id_usuario', 'nombre', 'correo', 'rol'],
                joinTableAttributes: ['rol', 'fecha_union']
            })
        ]);

        // Agregar el líder a la lista de miembros si no está ya incluido
        if (proyecto.lider) {
            const isLeaderInMembers = members.some(m => m.id_usuario === proyecto.lider.id_usuario);
            if (!isLeaderInMembers) {
                members.unshift({
                    ...proyecto.lider.toJSON(),
                    participacion: {
                        rol: 'lider',
                        fecha_union: proyecto.fecha_creacion
                    }
                });
            }
        }

        res.status(200).json({
            success: true,
            data: members
        });

    } catch (error) {
        console.error('Error al obtener los miembros del proyecto:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener los miembros del proyecto.',
            error: error.message
        });
    }
};

/**
 * Elimina un miembro de un proyecto
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 * @returns {Promise<void>}
 */
const removeMemberFromProject = async (req, res) => {
    try {
        const { proyectoId, usuarioId } = req.params;
        const userId = req.user.id_usuario;

        // Verificar que el proyecto exista y que el usuario sea el líder
        const proyecto = await Proyecto.findOne({
            where: { id_proyecto: proyectoId },
            include: [{
                model: Usuario,
                as: 'lider',
                where: { id_usuario: userId },
                required: true
            }]
        });

        if (!proyecto) {
            return res.status(404).json({
                success: false,
                message: 'Proyecto no encontrado o no tienes permisos para eliminar miembros.'
            });
        }

        // No permitir eliminarse a sí mismo
        if (parseInt(usuarioId) === userId) {
            return res.status(400).json({
                success: false,
                message: 'No puedes eliminarte a ti mismo del proyecto.'
            });
        }

        // Eliminar la relación
        const result = await ProjectUser.destroy({
            where: {
                id_proyecto: proyectoId,
                id_usuario: usuarioId
            }
        });

        if (result === 0) {
            return res.status(404).json({
                success: false,
                message: 'El usuario no es miembro de este proyecto.'
            });
        }

        // Opcional: Enviar notificación al usuario eliminado
        try {
            const usuarioEliminado = await Usuario.findByPk(usuarioId);
            if (usuarioEliminado) {
                await sendEmail({
                    to: usuarioEliminado.correo,
                    subject: `Has sido eliminado del proyecto ${proyecto.nombre}`,
                    html: `
                        <h1>Hola ${usuarioEliminado.nombre},</h1>
                        <p>Has sido eliminado del proyecto <strong>${proyecto.nombre}</strong>.</p>
                        <p>Si crees que esto es un error, por favor contacta al líder del proyecto.</p>
                        <p>Saludos,<br>El equipo de WebGantt</p>
                    `
                });
            }
        } catch (emailError) {
            console.error('Error al enviar el correo de notificación:', emailError);
            // No fallar la operación si el correo no se puede enviar
        }

        res.status(200).json({
            success: true,
            message: 'Usuario eliminado del proyecto exitosamente.'
        });

    } catch (error) {
        console.error('Error al eliminar miembro del proyecto:', error);
        res.status(500).json({
            success: false,
            message: 'Error al procesar la solicitud.',
            error: error.message
        });
    }
};

module.exports = {
    addMemberToProject,
    getProjectMembers,
    removeMemberFromProject
};
