// server.js

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

// Importar la función de inicialización de la base de datos
const { sequelize, initializeDatabase } = require('./src/config/db.config');

// Importar rutas
const authRoutes = require('./src/routes/auth.routes');
const projectRoutes = require('./src/routes/project.routes');
const taskRoutes = require('./src/routes/task.routes');
const dependencyRoutes = require('./src/routes/dependency.routes');
const projectUserRoutes = require('./src/routes/projectUser.routes');
const projectMemberRoutes = require('./src/routes/projectMember.routes');

const app = express();
const PORT = 3000;

// Configuración de CORS
const corsOptions = {
    origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Content-Length', 'X-Requested-With'],
    credentials: true,
    optionsSuccessStatus: 200 // Algunos navegadores antiguos (IE11, varios SmartTVs) tienen problemas con 204
};
app.use(cors(corsOptions));

// Manejar preflight requests
app.options('*', cors(corsOptions));

// Logging middleware mejorado
app.use((req, res, next) => {
    console.log(`\n${new Date().toISOString()} - ${req.method} ${req.originalUrl}`);
    console.log('Headers:', JSON.stringify(req.headers, null, 2));
    if (req.body && Object.keys(req.body).length > 0) {
        console.log('Body:', JSON.stringify(req.body, null, 2));
    }
    next();
});

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Servir archivos estáticos (HTML, CSS, JS)
app.use(express.static(path.join(__dirname, './')));

// Ruta raíz redirige a login
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'login.html'));
});

// Rutas
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/dependencies', dependencyRoutes);
// Usar solo una ruta para la gestión de miembros
app.use('/api/projects', projectMemberRoutes); // Rutas de gestión de miembros del proyecto

// Middleware para manejo de errores global
app.use((err, req, res, next) => {
    console.error('\n❌ Error no manejado:', {
        message: err.message,
        stack: err.stack.split('\n').map(line => line.trim()).filter(line => line.length > 0)
    });
    
    res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: process.env.NODE_ENV === 'development' ? err.message : 'Error interno',
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
});

// Inicialización
const startServer = async () => {
    try {
        await sequelize.authenticate();
        console.log('✅ Conexión a la base de datos establecida correctamente.');

        // Sincronizar modelos con la base de datos
        await initializeDatabase();
        console.log('🔄 Modelos sincronizados con la base de datos');

        // Iniciar servidor
        const server = app.listen(PORT, () => {
            console.log(`🚀 WebGantt Pro API escuchando en http://localhost:${PORT}`);
            console.log('🛑 Presiona Ctrl+C para detener el servidor\n');
        });

        // Manejo de cierre elegante
        process.on('SIGTERM', () => {
            console.log('\n🛑 Recibida señal SIGTERM. Cerrando servidor...');
            server.close(() => {
                console.log('👋 Servidor cerrado correctamente');
                process.exit(0);
            });
        });

    } catch (error) {
        console.error('\n❌ Error crítico al iniciar la aplicación:', {
            message: error.message,
            stack: error.stack.split('\n').map(line => line.trim())
        });
        process.exit(1); // Salir con código de error
    }
};

startServer();