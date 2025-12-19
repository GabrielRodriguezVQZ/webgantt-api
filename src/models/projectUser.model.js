// src/models/projectUser.model.js
module.exports = (sequelize, DataTypes) => {
  const ProjectUser = sequelize.define('ProjectUser', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      field: 'id_project_user'
    },
    id_proyecto: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Proyectos',
        key: 'id_proyecto'
      }
    },
    id_usuario: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Usuarios',
        key: 'id_usuario'
      }
    },
    rol: {
      type: DataTypes.ENUM('lider', 'miembro', 'lector'),
      defaultValue: 'miembro'
    },
    fecha_union: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  }, {
    tableName: 'ProjectUsers',
    timestamps: false,
    underscored: true
  });

  return ProjectUser;
};
