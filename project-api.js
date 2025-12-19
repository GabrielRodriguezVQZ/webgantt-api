// project.js - Funciones para gestionar proyectos

const API_BASE_URL = 'http://localhost:3000/api';

/**
 * Obtener todos los proyectos del usuario
 */
export async function getProjects() {
    const token = localStorage.getItem('jwtToken');

    try {
        const response = await fetch(`${API_BASE_URL}/projects`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Error al obtener proyectos');
        }

        return await response.json();
    } catch (error) {
        console.error('Error:', error);
        return [];
    }
}

/**
 * Crear nuevo proyecto
 */
export async function createProject(projectData) {
    const token = localStorage.getItem('jwtToken');
    
    if (!token) {
        alert('Sesión expirada. Por favor, inicie sesión de nuevo.');
        window.location.href = 'login.html';
        return null;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/projects`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}` 
            },
            body: JSON.stringify(projectData)
        });

        const data = await response.json();

        if (response.ok) {
            alert('✅ Proyecto creado con éxito!');
            return data.proyecto;
        } else {
            alert('❌ Error al crear proyecto: ' + (data.message || 'Error desconocido.'));
            return null;
        }
    } catch (error) {
        alert('❌ Error de conexión con el servidor.');
        console.error('Fetch error:', error);
        return null;
    }
}

/**
 * Editar proyecto
 */
export async function updateProject(projectId, projectData) {
    const token = localStorage.getItem('jwtToken');

    try {
        const response = await fetch(`${API_BASE_URL}/projects/${projectId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(projectData)
        });

        const data = await response.json();

        if (response.ok) {
            alert('✅ Proyecto actualizado exitosamente');
            return data.proyecto;
        } else {
            alert('❌ Error: ' + (data.message || 'No se pudo actualizar el proyecto'));
            return null;
        }
    } catch (error) {
        alert('❌ Error de conexión');
        console.error('Error:', error);
        return null;
    }
}

/**
 * Eliminar proyecto
 */
export async function deleteProject(projectId) {
    const token = localStorage.getItem('jwtToken');

    try {
        const response = await fetch(`${API_BASE_URL}/projects/${projectId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (response.ok) {
            alert('✅ Proyecto eliminado exitosamente');
            return true;
        } else {
            alert('❌ Error: ' + (data.message || 'No se pudo eliminar el proyecto'));
            return false;
        }
    } catch (error) {
        alert('❌ Error de conexión');
        console.error('Error:', error);
        return false;
    }
}

/**
 * Obtener costo total del proyecto
 */
export async function getProjectCost(projectId) {
    const token = localStorage.getItem('jwtToken');

    try {
        const response = await fetch(`${API_BASE_URL}/projects/${projectId}/costo`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Error al obtener costo');
        }

        const data = await response.json();
        return data.costoTotal || 0;
    } catch (error) {
        console.error('Error:', error);
        return 0;
    }
}

/**
 * Obtener avance del proyecto
 */
export async function getProjectProgress(projectId) {
    const token = localStorage.getItem('jwtToken');

    try {
        const response = await fetch(`${API_BASE_URL}/projects/${projectId}/avance`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Error al obtener avance');
        }

        const data = await response.json();
        return data.avance || 0;
    } catch (error) {
        console.error('Error:', error);
        return 0;
    }
}
