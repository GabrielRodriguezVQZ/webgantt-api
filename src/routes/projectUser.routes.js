const express = require('express');
const router = express.Router();
const ProjectUserController = require('../controllers/projectUser.controller');
const { verificarToken, verificarRol } = require('../middleware/auth.middleware');

// Todas las rutas requieren autenticación
router.use(verificarToken);

// Agregar miembro a un proyecto
router.post('/:projectId/members', 
  verificarRol('lider'), // Solo el líder puede agregar miembros
  ProjectUserController.addMember
);

// Listar miembros de un proyecto
router.get('/:projectId/members', 
  ProjectUserController.listMembers
);

// Actualizar rol de un miembro
router.put('/:projectId/members/:userId/role',
  verificarRol('lider'), // Solo el líder puede actualizar roles
  ProjectUserController.updateMemberRole
);

// Eliminar miembro de un proyecto
router.delete('/:projectId/members/:userId',
  verificarRol('lider'), // Solo el líder puede eliminar miembros
  ProjectUserController.removeMember
);

module.exports = router;
