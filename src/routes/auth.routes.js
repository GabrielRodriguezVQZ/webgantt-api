// src/routes/auth.routes.js

const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/auth.controller');

// Ruta de registro (POST /api/auth/register)
router.post('/register', AuthController.register);

// Ruta de login (POST /api/auth/login)
router.post('/login', AuthController.login);

module.exports = router;