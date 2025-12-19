// dashboard.js

// Función para verificar si el token ha expirado
function isTokenExpired(token) {
    if (!token) return true;
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const payload = JSON.parse(atob(base64));
        const currentTime = Math.floor(Date.now() / 1000);
        return payload.exp < currentTime;
    } catch (e) {
        console.error('Error al verificar el token:', e);
        return true;
    }
}

// Función para manejar respuestas de la API
async function manejarRespuestaAPI(respuesta) {
    if (respuesta.status === 401) {
        // Token inválido o expirado
        localStorage.removeItem('jwtToken');
        localStorage.removeItem('userName');
        localStorage.removeItem('userId');
        localStorage.removeItem('userRol');
        window.location.href = 'login.html?session=expired';
        return null;
    }
    return await respuesta.json();
}

// Función para hacer peticiones a la API
async function peticionAPI(url, opciones = {}) {
    const token = localStorage.getItem('jwtToken');
    if (!token || isTokenExpired(token)) {
        window.location.href = 'login.html?session=expired';
        return null;
    }

    const opcionesPorDefecto = {
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        credentials: 'include'
    };

    try {
        const respuesta = await fetch(url, {
            ...opcionesPorDefecto,
            ...opciones,
            headers: {
                ...opcionesPorDefecto.headers,
                ...(opciones.headers || {})
            }
        });
        return await manejarRespuestaAPI(respuesta);
    } catch (error) {
        console.error('Error en la petición:', error);
        return null;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('jwtToken');
    const userRol = localStorage.getItem('userRol');
    const createProjectBtn = document.getElementById('create-project-btn');
    const projectFormContainer = document.getElementById('project-form-container');
    const projectForm = document.getElementById('create-project-form');
    const cancelProjectBtn = document.getElementById('cancel-project-btn');
    const logoutBtn = document.getElementById('logout-btn');

    // Verificación de seguridad mejorada
    if (!token || isTokenExpired(token)) {
        // Limpiar datos de sesión
        localStorage.removeItem('jwtToken');
        localStorage.removeItem('userName');
        localStorage.removeItem('userId');
        localStorage.removeItem('userRol');
        
        // Redirigir a login con mensaje de sesión expirada
        window.location.href = 'login.html?session=expired';
        return; 
    }
    
    // Control de visibilidad del botón 'CREAR PROYECTO'
    if (userRol !== 'Líder de Proyecto') {
        if (createProjectBtn) createProjectBtn.style.display = 'none';
    } else {
        if (createProjectBtn) {
            createProjectBtn.addEventListener('click', () => {
                projectFormContainer.style.display = 'block';
                createProjectBtn.style.display = 'none';
            });
        }

        if (cancelProjectBtn) {
            cancelProjectBtn.addEventListener('click', () => {
                projectFormContainer.style.display = 'none';
                projectForm.reset();
                createProjectBtn.style.display = 'block';
            });
        }
    }

    // Manejo del envío del formulario de proyecto
    if (projectForm) {
        projectForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const projectName = document.getElementById('project-name')?.value;
            const startDate = document.getElementById('start-date')?.value;
            const endDateEstimated = document.getElementById('end-date-estimated')?.value;

            const newProject = {
                nombre: projectName,
                fecha_inicio: startDate,
                fecha_fin_estimada: endDateEstimated || null
            };

            try {
                const response = await fetch('http://localhost:3000/api/projects', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify(newProject)
                });

                const data = await response.json();
                if (response.ok) {
                    alert('✅ Proyecto creado exitosamente');
                    projectFormContainer.style.display = 'none';
                    projectForm.reset();
                    createProjectBtn.style.display = 'block';
                    loadProjects();
                } else {
                    alert('❌ Error: ' + (data.message || 'Error desconocido'));
                }
            } catch (error) {
                alert('❌ Error de conexión');
                console.error('Error:', error);
            }
        });
    }
    
    // Logout
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.clear(); 
            window.location.href = 'login.html';
        });
    }

    // Cargar proyectos al iniciar
    loadProjects();

    /**
     * Cargar proyectos desde la API
     */
    async function loadProjects() {
        const list = document.getElementById('projects-list');
        if (!list) return;
        
        // Mostrar indicador de carga
        list.innerHTML = '<div class="loading">Cargando proyectos...</div>';
        
        try {
            console.log('Iniciando solicitud de proyectos...');
            const response = await fetch('http://localhost:3000/api/projects', {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                credentials: 'include' // Importante para cookies de autenticación
            });

            console.log('Respuesta recibida:', response.status, response.statusText);
            
            // Verificar si la respuesta es JSON
            const contentType = response.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
                const text = await response.text();
                throw new Error(`Respuesta no es JSON: ${text}`);
            }
            
            const data = await response.json();
            console.log('Datos recibidos:', data);

            if (!response.ok) {
                throw new Error(data.message || `Error ${response.status}: ${response.statusText}`);
            }

            if (!data.success) {
                throw new Error(data.message || 'Error al cargar los proyectos');
            }

            if (!data.data || !Array.isArray(data.data)) {
                throw new Error('Formato de datos inválido');
            }

            if (data.data.length === 0) {
                list.innerHTML = `
                    <div class="no-projects">
                        <p>No tienes proyectos asignados.</p>
                        ${userRol === 'Líder de Proyecto' ? 
                            '<button id="create-first-project" class="btn btn-primary">Crear mi primer proyecto</button>' : 
                            ''}
                    </div>
                `;
                
                // Agregar manejador de eventos al botón de crear primer proyecto
                const createFirstBtn = document.getElementById('create-first-project');
                if (createFirstBtn) {
                    createFirstBtn.addEventListener('click', () => {
                        const createBtn = document.getElementById('create-project-btn');
                        if (createBtn) createBtn.click();
                    });
                }
                return;
            }

            displayProjects(data.data);
            
        } catch (error) {
            console.error('Error al cargar proyectos:', error);
            let errorMessage = 'Error al cargar los proyectos';
            
            if (error.message.includes('401')) {
                errorMessage = 'Sesión expirada. Por favor, inicia sesión nuevamente.';
                // Redirigir al login después de 2 segundos
                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 2000);
            } else if (error.message.includes('NetworkError')) {
                errorMessage = 'Error de conexión. Verifica tu conexión a internet.';
            }
            
            if (list) {
                list.innerHTML = `
                    <div class="error-message">
                        <p>❌ ${errorMessage}</p>
                        <button onclick="window.location.reload()" class="btn btn-secondary">Reintentar</button>
                    </div>
                `;
            }
        }
    }

    /**
     * Mostrar proyectos en el DOM
     */
    async function displayProjects(projects) {
        const projectsList = document.getElementById('projects-list');
        if (!projectsList) return;

        projectsList.innerHTML = '';

        if (projects.length === 0) {
            projectsList.innerHTML = '<p>📭 No hay proyectos asignados.</p>';
            return;
        }

        for (const project of projects) {
            // Obtener costo y avance
            let costoTotal = 0;
            let avance = project.avance || 0;

            try {
                const costoRes = await fetch(`http://localhost:3000/api/projects/${project.id}/costo`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (costoRes.ok) {
                    const costoData = await costoRes.json();
                    costoTotal = costoData.costoTotal || 0;
                }

                const avanceRes = await fetch(`http://localhost:3000/api/projects/${project.id}/avance`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (avanceRes.ok) {
                    const avanceData = await avanceRes.json();
                    avance = avanceData.avance || 0;
                }
            } catch (error) {
                console.error('Error obteniendo datos del proyecto:', error);
            }

            const projectDiv = document.createElement('div');
            projectDiv.className = 'project-card';
            
            // Formatear fechas
            const fechaInicio = project.fecha_inicio ? new Date(project.fecha_inicio).toLocaleDateString() : 'No definida';
            const fechaFin = project.fecha_fin_estimada ? new Date(project.fecha_fin_estimada).toLocaleDateString() : 'No definida';
            
            projectDiv.innerHTML = `
                <div class="project-card-header">
                    <h3>${project.nombre || 'Sin nombre'}</h3>
                    <div class="project-actions">
                        <button class="btn-icon edit-btn" onclick="event.stopPropagation(); editProject('${project.id}', '${(project.nombre || '').replace(/'/g, "\\'")}', '${project.fecha_inicio || ''}', '${project.fecha_fin_estimada || ''}')">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-icon delete-btn" onclick="event.stopPropagation(); deleteProjectHandler('${project.id}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                <div class="project-details">
                    <div class="project-meta">
                        <div class="meta-item">
                            <i class="fas fa-calendar-day"></i>
                            <span>Inicio: ${fechaInicio}</span>
                        </div>
                        <div class="meta-item">
                            <i class="fas fa-flag-checkered"></i>
                            <span>Fin estimado: ${fechaFin}</span>
                        </div>
                        <div class="meta-item">
                            <i class="fas fa-tag"></i>
                            <span class="status-badge">${project.estado || 'Sin estado'}</span>
                        </div>
                    </div>
                    <div class="project-stats">
                        <div class="cost-display">
                            <i class="fas fa-dollar-sign"></i>
                            <span>${parseFloat(costoTotal).toFixed(2)}</span>
                        </div>
                        <div class="progress-container">
                            <div class="progress-bar">
                                <div class="progress" style="width: ${avance}%;"></div>
                            </div>
                            <span class="progress-text">${avance}% completado</span>
                        </div>
                    </div>
                </div>
            `;

            // Agregar manejador de clic para ver detalles del proyecto
            projectDiv.addEventListener('click', () => {
                window.location.href = `project_view.html?projectId=${project.id}`;
            });

            projectsList.appendChild(projectDiv);
        }
    }

    /**
     * Ver tareas de un proyecto
     */
    window.viewProjectTasks = (projectId) => {
        window.location.href = `tasks.html?projectId=${projectId}`;
    };

    /**
     * Editar proyecto
     */
    window.editProject = (projectId, nombre, fechaInicio, fechaFin) => {
        const newNombre = prompt('Nombre del proyecto:', nombre);
        if (!newNombre) return;

        const newFechaInicio = prompt('Fecha de inicio (YYYY-MM-DD):', fechaInicio);
        if (!newFechaInicio) return;

        const newFechaFin = prompt('Fecha fin estimada (YYYY-MM-DD, opcional):', fechaFin || '');

        const updatedData = {
            nombre: newNombre,
            fecha_inicio: newFechaInicio,
            fecha_fin_estimada: newFechaFin || null
        };

        fetch(`http://localhost:3000/api/projects/${projectId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(updatedData)
        })
        .then(res => res.json())
        .then(data => {
            if (data.message) {
                alert('✅ Proyecto actualizado');
                loadProjects();
            }
        })
        .catch(err => console.error('Error:', err));
    };

    /**
     * Eliminar proyecto
     */
    window.deleteProjectHandler = (projectId) => {
        if (confirm('⚠️ ¿Estás seguro de que deseas eliminar este proyecto? Se eliminarán todas sus tareas.')) {
            fetch(`http://localhost:3000/api/projects/${projectId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })
            .then(res => res.json())
            .then(data => {
                if (data.message) {
                    alert('✅ Proyecto eliminado');
                    loadProjects();
                }
            })
            .catch(err => console.error('Error:', err));
        }
    };
});