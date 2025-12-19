const API_BASE_URL = 'http://localhost:3000/api';

/**
 * Obtener el token JWT del localStorage
 */
function getAuthToken() {
    return localStorage.getItem('jwtToken') || localStorage.getItem('token');
}

/**
 * Manejar errores de la API
 */
async function handleApiError(response) {
    if (!response.ok) {
        let errorData;
        try {
            errorData = await response.json();
        } catch (e) {
            const text = await response.text();
            throw new Error(`Error en la petición: ${response.status} ${response.statusText} - ${text}`);
        }
        throw new Error(errorData.message || `Error en la petición: ${response.status} ${response.statusText}`);
    }
    return response;
}

/**
 * Obtener tareas de un proyecto
 */
export async function getTasks(projectId) {
    const token = getAuthToken();
    if (!token) {
        console.error('No se encontró el token de autenticación');
        throw new Error('No estás autenticado. Por favor, inicia sesión nuevamente.');
    }

    try {
        console.log(`[getTasks] Solicitando tareas para el proyecto ${projectId}`);
        const response = await fetch(`${API_BASE_URL}/tasks/${projectId}`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        // Manejar la respuesta
        const data = await response.json();
        console.log('[getTasks] Respuesta del servidor:', data);

        if (!response.ok) {
            throw new Error(data.message || 'Error al obtener las tareas');
        }

        // Manejar diferentes formatos de respuesta
        if (Array.isArray(data)) {
            return data;
        } else if (data.data && Array.isArray(data.data)) {
            return data.data;
        } else if (data.tareas && Array.isArray(data.tareas)) {
            return data.tareas;
        } else {
            console.warn('Formato de respuesta inesperado, devolviendo array vacío');
            return [];
        }
    } catch (error) {
        console.error('Error en getTasks:', error);
        throw error;
    }
}

/**
 * Crear nueva tarea
 */
export async function createTask(taskData) {
    const token = getAuthToken();
    if (!token) {
        console.error('No se encontró el token de autenticación');
        throw new Error('No estás autenticado. Por favor, inicia sesión nuevamente.');
    }

    try {
        console.log('[createTask] Creando tarea:', taskData);
        const response = await fetch(`${API_BASE_URL}/tasks`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(taskData)
        });

        const data = await response.json();
        console.log('[createTask] Respuesta del servidor:', data);

        if (!response.ok) {
            throw new Error(data.message || 'No se pudo crear la tarea');
        }

        // Manejar diferentes formatos de respuesta
        return data.data || data.tarea || data;
    } catch (error) {
        console.error('Error en createTask:', error);
        throw error;
    }
}

/**
 * Actualizar una tarea existente
 */
export async function updateTask(taskId, taskData) {
    const token = getAuthToken();
    if (!token) {
        throw new Error('No se encontró el token de autenticación');
    }

    try {
        const response = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(taskData)
        });

        const data = await handleApiError(response).then(res => res.json());
        
        if (!data.success) {
            throw new Error(data.message || 'Error al actualizar la tarea');
        }

        return data.data || data.tarea || data;
    } catch (error) {
        console.error('Error al actualizar tarea:', error);
        throw error;
    }
}

/**
 * Eliminar una tarea
 */
export async function deleteTask(taskId) {
    const token = getAuthToken();
    if (!token) {
        throw new Error('No se encontró el token de autenticación');
    }

    try {
        const response = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await handleApiError(response).then(res => res.json());
        
        if (!data.success) {
            throw new Error(data.message || 'Error al eliminar la tarea');
        }

        return true;
    } catch (error) {
        console.error('Error al eliminar tarea:', error);
        throw error;
    }
}