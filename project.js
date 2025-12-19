// project.js

const API_BASE_URL = 'http://localhost:3000/api';

/**
 * Función para manejar la creación de un nuevo proyecto
 * @param {object} projectData - { nombre, fecha_inicio, fecha_fin_estimada }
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
                // Clave de seguridad: ENVIAMOS EL TOKEN JWT en la cabecera
                'Authorization': `Bearer ${token}` 
            },
            body: JSON.stringify(projectData)
        });

        const data = await response.json();

        if (response.ok) {
            alert('Proyecto creado con éxito!');
            // Aquí se llamaría a la función para recargar la lista de proyectos en el dashboard
            return data.proyecto;
        } else {
            // Esto capturará errores como "Permiso insuficiente" (si no es Líder)
            alert('Error al crear proyecto: ' + (data.message || 'Error desconocido.'));
            return null;
        }
    } catch (error) {
        alert('Error de conexión con el servidor.');
        console.error('Fetch error:', error);
        return null;
    }
}

// Exportamos esta función para que el dashboard.js la pueda usar
// (Nota: Esto requiere que el dashboard.js sea un módulo, lo ajustaremos si es necesario)