const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const { validarCampos } = require('../middlewares/validar-campos');
const { validarJWT } = require('../middlewares/validar-jwt');
const {
    addMemberToProject,
    getProjectMembers,
    removeMemberFromProject
} = require('../controllers/projectMember.controller');

// Todas las rutas requieren autenticación
router.use(validarJWT);

/**
 * @swagger
 * /api/projects/{proyectoId}/members:
 *   post:
 *     summary: Agrega un miembro a un proyecto
 *     tags: [Proyectos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: proyectoId
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del proyecto
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Correo electrónico del usuario a agregar
 *     responses:
 *       200:
 *         description: Usuario agregado exitosamente
 *       400:
 *         description: Datos inválidos o el usuario ya es miembro
 *       403:
 *         description: No autorizado para agregar miembros
 *       404:
 *         description: Proyecto o usuario no encontrado
 */
router.post('/:proyectoId/members', [
    check('email', 'El correo es obligatorio').isEmail(),
    validarCampos
], addMemberToProject);

/**
 * @swagger
 * /api/projects/{proyectoId}/members:
 *   get:
 *     summary: Obtiene todos los miembros de un proyecto
 *     tags: [Proyectos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: proyectoId
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del proyecto
 *     responses:
 *       200:
 *         description: Lista de miembros del proyecto
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Usuario'
 *       403:
 *         description: No autorizado para ver los miembros
 *       404:
 *         description: Proyecto no encontrado
 */
router.get('/:proyectoId/members', getProjectMembers);

/**
 * @swagger
 * /api/projects/{proyectoId}/members/{usuarioId}:
 *   delete:
 *     summary: Elimina un miembro de un proyecto
 *     tags: [Proyectos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: proyectoId
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del proyecto
 *       - in: path
 *         name: usuarioId
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del usuario a eliminar
 *     responses:
 *       200:
 *         description: Usuario eliminado exitosamente
 *       400:
 *         description: No puedes eliminarte a ti mismo
 *       403:
 *         description: No autorizado para eliminar miembros
 *       404:
 *         description: Proyecto o usuario no encontrado
 */
router.delete('/:proyectoId/members/:usuarioId', removeMemberFromProject);

module.exports = router;
