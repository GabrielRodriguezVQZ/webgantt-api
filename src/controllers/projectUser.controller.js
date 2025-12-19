// src/controllers/projectUser.controller.js
const { Op } = require('sequelize');
const db = require('../config/db.config');
const { Usuario, Proyecto, ProjectUser } = db;

module.exports = {
  /**
   * Agregar un miembro a un proyecto
   */
  async addMember(req, res) {
    try {
      const { projectId } = req.params;
      const { email, role = 'miembro' } = req.body;

      // Validar rol
      if (!['lider', 'miembro', 'lector'].includes(role)) {
        return res.status(400).json({ 
          success: false,
          message: 'Rol no válido. Los roles permitidos son: lider, miembro, lector' 
        });
      }

      // Buscar proyecto
      const proyecto = await Proyecto.findByPk(projectId);
      if (!proyecto) {
        return res.status(404).json({
          success: false,
          message: 'Proyecto no encontrado'
        });
      }

      // Buscar usuario por email
      const usuario = await Usuario.findOne({ 
        where: { correo: email } 
      });

      if (!usuario) {
        return res.status(404).json({
          success: false,
          message: 'Usuario no encontrado con el correo proporcionado'
        });
      }

      // Verificar si ya es miembro
      const existeMiembro = await ProjectUser.findOne({
        where: {
          id_proyecto: projectId,
          id_usuario: usuario.id_usuario
        }
      });

      if (existeMiembro) {
        return res.status(400).json({
          success: false,
          message: 'El usuario ya es miembro de este proyecto'
        });
      }

      // Crear la relación
      const miembro = await ProjectUser.create({
        id_proyecto: projectId,
        id_usuario: usuario.id_usuario,
        rol: role,
        fecha_union: new Date()
      });

      // Obtener datos del usuario para la respuesta
      const usuarioData = await Usuario.findByPk(usuario.id_usuario, {
        attributes: ['id_usuario', 'nombre', 'correo', 'rol']
      });

      return res.status(201).json({
        success: true,
        message: 'Usuario agregado al proyecto correctamente',
        data: {
          ...miembro.get({ plain: true }),
          usuario: usuarioData
        }
      });

    } catch (error) {
      console.error('Error al agregar miembro al proyecto:', error);
      return res.status(500).json({
        success: false,
        message: 'Error al agregar miembro al proyecto',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  },

  /**
   * Listar miembros de un proyecto
   */
  async listMembers(req, res) {
    try {
      const { projectId } = req.params;

      // Verificar si el proyecto existe
      const proyecto = await Proyecto.findByPk(projectId);
      if (!proyecto) {
        return res.status(404).json({
          success: false,
          message: 'Proyecto no encontrado'
        });
      }

      // Obtener miembros con información del usuario
      const miembros = await ProjectUser.findAll({
        where: { id_proyecto: projectId },
        include: [{
          model: Usuario,
          as: 'usuario',
          attributes: ['id_usuario', 'nombre', 'correo', 'rol'],
          required: true
        }],
        order: [['fecha_union', 'ASC']]
      });

      return res.json({
        success: true,
        data: miembros
      });

    } catch (error) {
      console.error('Error al listar miembros del proyecto:', error);
      return res.status(500).json({
        success: false,
        message: 'Error al listar miembros del proyecto',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  },

  /**
   * Eliminar miembro de un proyecto
   */
  async removeMember(req, res) {
    try {
      const { projectId, userId } = req.params;

      // Verificar si el proyecto existe
      const proyecto = await Proyecto.findByPk(projectId);
      if (!proyecto) {
        return res.status(404).json({
          success: false,
          message: 'Proyecto no encontrado'
        });
      }

      // Verificar si el usuario existe
      const usuario = await Usuario.findByPk(userId);
      if (!usuario) {
        return res.status(404).json({
          success: false,
          message: 'Usuario no encontrado'
        });
      }

      // Verificar si el usuario es el líder del proyecto
      if (proyecto.id_lider == userId) {
        return res.status(400).json({
          success: false,
          message: 'No se puede eliminar al líder del proyecto desde aquí'
        });
      }

      // Eliminar la relación
      const resultado = await ProjectUser.destroy({
        where: {
          id_proyecto: projectId,
          id_usuario: userId
        }
      });

      if (!resultado) {
        return res.status(404).json({
          success: false,
          message: 'El usuario no es miembro de este proyecto'
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Usuario eliminado del proyecto correctamente'
      });

    } catch (error) {
      console.error('Error al eliminar miembro del proyecto:', error);
      return res.status(500).json({
        success: false,
        message: 'Error al eliminar miembro del proyecto',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  },

  /**
   * Actualizar rol de un miembro
   */
  async updateMemberRole(req, res) {
    try {
      const { projectId, userId } = req.params;
      const { role } = req.body;

      // Validar rol
      if (!['lider', 'miembro', 'lector'].includes(role)) {
        return res.status(400).json({ 
          success: false,
          message: 'Rol no válido. Los roles permitidos son: lider, miembro, lector' 
        });
      }

      // Verificar si el proyecto existe
      const proyecto = await Proyecto.findByPk(projectId);
      if (!proyecto) {
        return res.status(404).json({
          success: false,
          message: 'Proyecto no encontrado'
        });
      }

      // Verificar si el usuario es miembro del proyecto
      const miembro = await ProjectUser.findOne({
        where: {
          id_proyecto: projectId,
          id_usuario: userId
        },
        include: [{
          model: Usuario,
          as: 'usuario',
          attributes: ['id_usuario', 'nombre', 'correo', 'rol']
        }]
      });

      if (!miembro) {
        return res.status(404).json({
          success: false,
          message: 'El usuario no es miembro de este proyecto'
        });
      }

      // Actualizar el rol
      await miembro.update({ rol: role });

      return res.json({
        success: true,
        message: 'Rol actualizado correctamente',
        data: miembro
      });

    } catch (error) {
      console.error('Error al actualizar rol del miembro:', error);
      return res.status(500).json({
        success: false,
        message: 'Error al actualizar rol del miembro',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
};
