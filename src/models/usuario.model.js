// src/models/usuario.model.js (CORREGIDO PARA CONSISTENCIA)

// const { DataTypes } = require('sequelize'); 
const bcrypt = require('bcrypt'); // Necesario para el hash de contraseña

// Exportamos una función que recibe 'sequelize' y 'DataTypes'
module.exports = (sequelize, DataTypes) => { // <-- Se agrega 'DataTypes' como argumento

    // Definición del modelo
    const Usuario = sequelize.define('Usuario', {
        id_usuario: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        nombre: {
            type: DataTypes.STRING(255),
            allowNull: false
        },
        correo: {
            type: DataTypes.STRING(255),
            allowNull: false,
            unique: true,
            validate: {
                isEmail: true
            }
        },
        contraseña: {
            type: DataTypes.STRING(255),
            allowNull: false
        },
        rol: {
            type: DataTypes.ENUM('Líder de Proyecto', 'Miembro de Equipo'),
            defaultValue: 'Miembro de Equipo'
        }
    }, {
        tableName: 'Usuarios',
        hooks: {
            // Hook para hashear la contraseña antes de guardar
            beforeCreate: async (usuario) => {
                if (usuario.contraseña) {
                    const salt = await bcrypt.genSalt(10);
                    usuario.contraseña = await bcrypt.hash(usuario.contraseña, salt);
                }
            },
            beforeUpdate: async (usuario) => {
                if (usuario.changed('contraseña')) {
                    const salt = await bcrypt.genSalt(10);
                    usuario.contraseña = await bcrypt.hash(usuario.contraseña, salt);
                }
            }
        }
    });

    // Añadir método para comparar contraseñas (muy útil para el login)
    Usuario.prototype.validPassword = function(password) {
        return bcrypt.compareSync(password, this.contraseña);
    };

    return Usuario;
};