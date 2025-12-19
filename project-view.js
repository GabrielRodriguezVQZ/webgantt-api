// project-view.js - Código actualizado

// Importar funciones de task.js
import { getTasks, createTask, updateTask, deleteTask } from '../task.js';

// Hacer las funciones disponibles globalmente para depuración
window.getTasks = getTasks;
window.createTask = createTask;
window.updateTask = updateTask;
window.deleteTask = deleteTask;

// Configuración básica de dhtmlxGantt
gantt.config.date_format = "%Y-%m-%d";
gantt.config.scale_unit = "day";
gantt.config.step = 1;
gantt.config.subscales = [
    { unit: "day", step: 1, date: "%d" }
];
gantt.config.scale_height = 50;
gantt.config.grid_width = 300;

gantt.config.show_links = true;
gantt.config.drag_links = false;

// Configuración de la línea de tiempo
gantt.config.scales = [
    { unit: "month", step: 1, format: "%F %Y" },
    { unit: "day", step: 1, format: "%d" }
];

// Estilos para las tareas
gantt.templates.task_class = function (start, end, task) {
    return task.status ? `status-${task.status.toLowerCase().replace(/\s+/g, '-')}` : '';
};

gantt.templates.task_text = function (start, end, task) {
    return `${task.text} (${task.progress || 0}%)`;
};

// Obtener el ID del proyecto de la URL
const urlParams = new URLSearchParams(window.location.search);
const projectId = urlParams.get('projectId');

// Elementos del DOM
const elements = {
    addTaskBtn: document.getElementById('add-task-btn'),
    taskForm: document.getElementById('task-form'),
    taskList: document.getElementById('tasks-list'),
    taskModal: document.getElementById('task-modal'),
    closeModal: document.querySelector('.close-modal'),
    saveTaskBtn: document.getElementById('save-task-btn'),
    cancelTaskBtn: document.getElementById('cancel-task-btn'),
    taskTitle: document.getElementById('task-title'),
    taskName: document.getElementById('task-name'),
    taskDescription: document.getElementById('task-description'),
    taskStatus: document.getElementById('task-status'),
    taskStartDate: document.getElementById('task-start-date'),
    taskEndDate: document.getElementById('task-end-date'),
    taskCost: document.getElementById('task-cost'),

    // Nuevos elementos para la gestión de proyectos
    editProjectBtn: document.getElementById('edit-project-btn'),
    deleteProjectBtn: document.getElementById('delete-project-btn'),
    projectModal: document.getElementById('project-modal'),
    closeProjectModal: document.getElementById('close-project-modal'),
    cancelProjectBtn: document.getElementById('cancel-project-btn'),
    saveProjectBtn: document.getElementById('save-project-btn'),
    projectForm: document.getElementById('project-form'),
    projectName: document.getElementById('project-name'),
    projectDescription: document.getElementById('project-description'),
    projectStartDate: document.getElementById('project-start-date'),
    projectEndDate: document.getElementById('project-end-date'),
    deleteProjectModal: document.getElementById('delete-project-modal'),
    confirmDeleteProject: document.getElementById('confirm-delete-project'),
    cancelDeleteProject: document.getElementById('cancel-delete-project')
};

// Estado de la aplicación
let currentTaskId = null;
let isEditing = false;

// Inicializar la aplicación
async function init() {
    console.log('Inicializando aplicación...');
    setupEventListeners();

    // Cargar la información del proyecto
    await loadProject();
    await loadTasks();

    // Configurar fecha mínima para los campos de fecha
    const today = new Date().toISOString().split('T')[0];
    if (elements.taskStartDate) elements.taskStartDate.min = today;
    if (elements.taskEndDate) elements.taskEndDate.min = today;
    if (elements.projectStartDate) elements.projectStartDate.min = today;

    // Inicializar el diagrama de Gantt
    initGanttChart();
}

// Configurar manejadores de eventos
function setupEventListeners() {
    // Botones de editar y eliminar proyecto
    if (elements.editProjectBtn) {
        elements.editProjectBtn.addEventListener('click', openProjectModal);
    }

    if (elements.deleteProjectBtn) {
        elements.deleteProjectBtn.addEventListener('click', confirmDeleteProject);
    }

    // Cerrar modal de proyecto
    if (elements.closeProjectModal) {
        elements.closeProjectModal.addEventListener('click', closeProjectModal);
    }

    if (elements.cancelProjectBtn) {
        elements.cancelProjectBtn.addEventListener('click', closeProjectModal);
    }

    // Guardar cambios del proyecto
    if (elements.projectForm) {
        elements.projectForm.addEventListener('submit', saveProject);
    }

    // Manejar eliminación de proyecto
    if (elements.confirmDeleteProject) {
        elements.confirmDeleteProject.addEventListener('click', deleteProject);
    }

    if (elements.cancelDeleteProject) {
        elements.cancelDeleteProject.addEventListener('click', cancelDeleteProject);
    }

    // Cerrar modales al hacer clic fuera de ellos
    window.addEventListener('click', (e) => {
        if (elements.projectModal && e.target === elements.projectModal) {
            closeProjectModal();
        }
        if (elements.deleteProjectModal && e.target === elements.deleteProjectModal) {
            cancelDeleteProject();
        }
    });

    // Botón para agregar nueva tarea
    if (elements.addTaskBtn) {
        elements.addTaskBtn.addEventListener('click', (e) => {
            e.preventDefault();
            console.log('Botón de nueva tarea clickeado');
            openTaskModal();
        });
    } else {
        console.error('No se encontró el botón de agregar tarea');
    }

    // Formulario de tarea
    if (elements.taskForm) {
        elements.taskForm.addEventListener('submit', handleSaveTask);
    } else {
        console.error('No se encontró el formulario de tarea');
    }

    // Botón para guardar tarea
    if (elements.saveTaskBtn) {
        elements.saveTaskBtn.addEventListener('click', handleSaveTask);
    } else {
        console.error('No se encontró el botón de guardar tarea');
    }

    // Botón para cancelar
    if (elements.cancelTaskBtn) {
        elements.cancelTaskBtn.addEventListener('click', (e) => {
            e.preventDefault();
            closeTaskModal();
        });
    }

    // Cerrar modal al hacer clic en la X
    if (elements.closeModal) {
        elements.closeModal.addEventListener('click', closeTaskModal);
    }

    // Cerrar modal al hacer clic fuera del contenido
    if (elements.taskModal) {
        elements.taskModal.addEventListener('click', (e) => {
            if (e.target === elements.taskModal) {
                closeTaskModal();
            }
        });
    }

    // Manejar cambio de pestañas
    document.querySelectorAll('.tab-btn').forEach(tab => {
        tab.addEventListener('click', switchTab);
    });

    // Controles del diagrama de Gantt
    document.getElementById('zoom-in-btn')?.addEventListener('click', () => {
        gantt.ext.zoom.zoomIn();
    });

    document.getElementById('zoom-out-btn')?.addEventListener('click', () => {
        gantt.ext.zoom.zoomOut();
    });

    document.getElementById('fit-gantt-btn')?.addEventListener('click', () => {
        gantt.ext.zoom.fit();
    });

    // Botón para agregar miembro
    const addMemberBtn = document.getElementById('add-member-btn');
    if (addMemberBtn) {
        addMemberBtn.addEventListener('click', () => {
            document.getElementById('member-form-container').style.display = 'block';
            document.getElementById('member-email').focus();
        });
    }

    // Botón para cancelar el formulario de miembro
    const cancelMemberBtn = document.getElementById('cancel-member-btn');
    if (cancelMemberBtn) {
        cancelMemberBtn.addEventListener('click', () => {
            document.getElementById('member-form-container').style.display = 'none';
            document.getElementById('member-form').reset();
        });
    }

    // Envío del formulario de miembro
    const memberForm = document.getElementById('member-form');
    if (memberForm) {
        memberForm.addEventListener('submit', handleAddMember);
    }
}

// Cambiar entre pestañas
function switchTab(e) {
    const tabId = e.target.id;
    const tabPanes = document.querySelectorAll('.tab-panel');
    const tabButtons = document.querySelectorAll('.tab-btn');

    // Actualizar botones activos
    tabButtons.forEach(btn => {
        btn.classList.remove('active');
    });
    e.target.classList.add('active');

    // Mostrar el panel correspondiente
    tabPanes.forEach(panel => {
        panel.style.display = 'none';
    });

    if (tabId === 'tab-tasks') {
        document.getElementById('tasks-pane').style.display = 'block';
    } else if (tabId === 'tab-diagram') {
        document.getElementById('diagram-pane').style.display = 'block';
        // Asegurarse de que el Gantt se redimensione correctamente
        setTimeout(() => gantt.render(), 100);
    } else if (tabId === 'tab-members') {
        document.getElementById('members-pane').style.display = 'block';
        // Cargar la lista de miembros cuando se muestre la pestaña
        loadProjectMembers();
    }
}

// Inicializar el diagrama de Gantt
function initGanttChart() {
    try {
        gantt.init('gantt-container');

        // Configurar el tooltip
        gantt.tooltip = {
            trigger: 'custom',
            show_required_attribute: false,
            formatter: function (task, type) {
                if (type === 'task') {
                    return `
                        <div class="gantt-tooltip">
                            <h4>${task.text}</h4>
                            <p><strong>Estado:</strong> ${task.status || 'Pendiente'}</p>
                            <p><strong>Inicio:</strong> ${gantt.templates.tooltip_date_format(task.start_date)}</p>
                            <p><strong>Fin:</strong> ${gantt.templates.tooltip_date_format(task.end_date)}</p>
                            <p><strong>Progreso:</strong> ${task.progress || 0}%</p>
                            ${task.descripcion ? `<p><strong>Descripción:</strong> ${task.descripcion}</p>` : ''}
                        </div>
                    `;
                }
                return '';
            }
        };

        // Configurar formato de fechas para el tooltip
        gantt.templates.tooltip_date_format = function (date) {
            return date ? gantt.date.date_to_str("%d %b %Y")(date) : "";
        };

        // Configurar el zoom
        gantt.ext.zoom.init({
            levels: [
                { name: "Día", scale_height: 50, min_column_width: 30 },
                { name: "Semana", scale_height: 50, min_column_width: 50 },
                { name: "Mes", scale_height: 50, min_column_width: 100 }
            ]
        });

        // Ajustar automáticamente al cargar
        gantt.ext.zoom.setLevel('month');

    } catch (error) {
        console.error('Error al inicializar el diagrama de Gantt:', error);
    }
}

// Actualizar el diagrama de Gantt con las tareas
function updateGanttChart(tasks) {
    if (!tasks || !tasks.length) {
        gantt.clearAll();
        return;
    }

    try {
        // Convertir las tareas al formato que espera dhtmlxGantt
        const ganttData = tasks.map(task => ({
            id: task.id,
            text: task.nombre || 'Tarea sin nombre',
            start_date: task.fecha_inicio ? new Date(task.fecha_inicio) : new Date(),
            duration: task.fecha_inicio && task.fecha_fin_estimada
                ? Math.ceil((new Date(task.fecha_fin_estimada) - new Date(task.fecha_inicio)) / (1000 * 60 * 60 * 24)) + 1
                : 1,
            progress: task.avance || 0
        }));

        // Limpiar y cargar los datos
        gantt.clearAll();
        gantt.parse({ data: ganttData });

    } catch (error) {
        console.error('Error al actualizar el diagrama de Gantt:', error);
    }
}

// Función para formatear el título de la semana
function formatWeekTitle(date) {
    const startDate = new Date(date);
    const endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + 6);

    return `${startDate.getDate()} ${getMonthName(startDate)} - ${endDate.getDate()} ${getMonthName(endDate)}`;
}

// Función para obtener el nombre del mes
function getMonthName(date) {
    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    return months[date.getMonth()];
}

// Función para renderizar un elemento de tarea en la lista
function renderTaskItem(task, container, level) {
    const taskElement = document.createElement('div');
    taskElement.className = 'task-item';
    taskElement.style.paddingLeft = `${level * 20 + 16}px`;

    let statusClass = '';
    if (task.status === 'Completada') statusClass = 'status-completed';
    else if (task.status === 'En Progreso') statusClass = 'status-in-progress';
    else statusClass = 'status-pending';

    taskElement.innerHTML = `
        <div class="task-name" title="${escapeHtml(task.text)}">
            ${escapeHtml(task.text)}
        </div>
        <div class="task-status">
            <span class="status-dot ${statusClass}"></span>
            <span>${task.status || 'Pendiente'}</span>
        </div>
    `;

    container.appendChild(taskElement);

    // Si la tarea tiene subtareas, renderizarlas
    if (task.children && task.children.length > 0) {
        task.children.forEach(child => {
            renderTaskItem(child, container, level + 1);
        });
    }
}

// Cargar tareas del proyecto
async function loadTasks() {
    console.log(`Cargando tareas para el proyecto ${projectId}...`);
    const taskList = document.getElementById('tasks-list-content');
    if (!taskList) {
        console.error('No se encontró el contenedor de tareas');
        return;
    }

    try {
        taskList.innerHTML = '<div class="no-tasks">Cargando tareas...</div>';
        const tasks = await getTasks(projectId);
        console.log('Tareas cargadas:', tasks);

        if (!tasks || tasks.length === 0) {
            taskList.innerHTML = '<div class="no-tasks">No hay tareas en este proyecto.</div>';
            updateGanttChart([]);
            return;
        }

        // Actualizar el diagrama de Gantt
        updateGanttChart(tasks);

        // Limpiar el contenedor
        taskList.innerHTML = '';

        // Agregar cada tarea a la lista
        tasks.forEach(task => {
            const taskElement = document.createElement('div');
            taskElement.className = 'task-item';
            taskElement.dataset.taskId = task.id;

            // Formatear fechas
            const startDate = formatDate(task.fecha_inicio);
            const endDate = formatDate(task.fecha_fin_estimada);
            const status = task.estado || 'Pendiente';
            const statusClass = getStatusClass(status).toLowerCase().replace(/\s+/g, '-');

            taskElement.innerHTML = `
                <div class="task-col task-col-status">
                    <span class="task-status status-${statusClass}">${status}</span>
                </div>
                <div class="task-col task-col-name">
                    <div class="task-name">${escapeHtml(task.nombre || 'Tarea sin nombre')}</div>
                    ${task.descripcion ? `<div class="task-description">${escapeHtml(task.descripcion)}</div>` : ''}
                </div>
                <div class="task-col task-col-dates">
                    <div class="task-dates">
                        <span class="task-date"><strong>Inicio:</strong> ${startDate || 'No definido'}</span>
                        <span class="task-date"><strong>Fin estimado:</strong> ${endDate || 'No definido'}</span>
                    </div>
                </div>
                <div class="task-col task-col-cost">
                    <div class="task-cost">$${task.costo_estimado ? parseFloat(task.costo_estimado).toFixed(2) : '0.00'}</div>
                </div>
                <div class="task-col task-col-actions">
                    <div class="task-actions">
                        <button class="btn-icon btn-edit" data-task-id="${task.id}" title="Editar tarea">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-icon btn-delete" data-task-id="${task.id}" title="Eliminar tarea">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;

            taskList.appendChild(taskElement);
        });

        // Agregar manejadores de eventos a los botones
        document.querySelectorAll('.btn-edit').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const taskId = btn.dataset.taskId;
                const task = tasks.find(t => t.id == taskId);
                if (task) {
                    openTaskModal(task);
                }
            });
        });

        document.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const taskId = btn.dataset.taskId;
                if (confirm('¿Estás seguro de que deseas eliminar esta tarea?')) {
                    deleteTask(taskId).then(() => {
                        loadTasks();
                    }).catch(error => {
                        console.error('Error al eliminar tarea:', error);
                        showError('No se pudo eliminar la tarea');
                    });
                }
            });
        });

    } catch (error) {
        console.error('Error al cargar tareas:', error);
        taskList.innerHTML = `
            <div class="error-message">
                Error al cargar las tareas: ${error.message}
            </div>
        `;
    }
}

// Abrir formulario para agregar/editar tarea
function openTaskModal(task = null) {
    console.log('Abriendo formulario para tarea:', task);
    const formContainer = document.getElementById('task-form-container');
    const formTitle = formContainer.querySelector('h4');

    if (!formContainer) {
        console.error('No se encontró el contenedor del formulario');
        return;
    }

    // Configurar el formulario según si es edición o creación
    if (task) {
        formTitle.textContent = 'Editar Tarea';
        elements.taskName.value = task.nombre || '';
        elements.taskDescription.value = task.descripcion || '';
        elements.taskStartDate.value = task.fecha_inicio ? task.fecha_inicio.split('T')[0] : '';
        elements.taskEndDate.value = task.fecha_fin_estimada ? task.fecha_fin_estimada.split('T')[0] : '';
        elements.taskCost.value = task.costo_estimado || '';
        currentTaskId = task.id;
        isEditing = true;
    } else {
        formTitle.textContent = 'Agregar Nueva Tarea';
        elements.taskForm.reset();
        currentTaskId = null;
        isEditing = false;
    }

    // Mostrar el formulario
    formContainer.style.display = 'block';

    // Desplazarse al formulario para mejor experiencia de usuario
    formContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Cerrar formulario de tarea
function closeTaskModal() {
    const formContainer = document.getElementById('task-form-container');
    if (formContainer) {
        formContainer.style.display = 'none';
        elements.taskForm.reset();
        currentTaskId = null;
        isEditing = false;
    }
}

// Manejar el envío del formulario de tarea
async function handleSaveTask(e) {
    e.preventDefault();
    console.log('Guardando tarea...');

    // Mostrar mensaje de carga
    const saveButton = elements.saveTaskBtn;
    const originalButtonText = saveButton.innerHTML;
    saveButton.disabled = true;
    saveButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Guardando...';

    try {
        // Validar campos requeridos
        if (!elements.taskName.value.trim()) {
            throw new Error('El nombre de la tarea es obligatorio');
        }

        const taskData = {
            nombre: elements.taskName.value.trim(),
            descripcion: elements.taskDescription.value.trim(),
            estado: elements.taskStatus.value || 'Pendiente',
            fecha_inicio: elements.taskStartDate.value || new Date().toISOString().split('T')[0],
            fecha_fin_estimada: elements.taskEndDate.value || null,
            costo_estimado: parseFloat(elements.taskCost.value) || 0,
            id_proyecto: parseInt(projectId, 10)
        };

        console.log('Datos de la tarea a guardar:', taskData);

        // Verificar que el ID del proyecto sea válido
        if (isNaN(taskData.id_proyecto)) {
            throw new Error('ID de proyecto no válido');
        }

        if (isEditing && currentTaskId) {
            // Actualizar tarea existente
            console.log('Actualizando tarea existente:', currentTaskId);
            const updatedTask = await updateTask(currentTaskId, taskData);
            console.log('Tarea actualizada:', updatedTask);
            showSuccess('Tarea actualizada correctamente');
        } else {
            // Crear nueva tarea
            console.log('Creando nueva tarea');
            const newTask = await createTask(taskData);
            console.log('Nueva tarea creada:', newTask);
            showSuccess('Tarea creada correctamente');
        }

        // Cerrar el formulario y actualizar la lista
        closeTaskModal();
        await loadTasks();
    } catch (error) {
        console.error('Error al guardar la tarea:', error);
        showError(error.message || 'Error al guardar la tarea. Por favor, inténtalo de nuevo.');
    } finally {
        // Restaurar el botón
        saveButton.disabled = false;
        saveButton.innerHTML = originalButtonText;
    }
}

// Manejar el envío del formulario de agregar miembro
async function handleAddMember(e) {
    e.preventDefault();

    const emailInput = document.getElementById('member-email');
    const roleSelect = document.getElementById('member-role');
    const submitBtn = document.querySelector('#member-form button[type="submit"]');

    const email = emailInput.value.trim();
    const role = roleSelect.value;

    // Validar el correo electrónico
    if (!email) {
        showError('Por favor ingresa un correo electrónico');
        emailInput.focus();
        return;
    }

    // Validar formato de correo electrónico simple
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showError('Por favor ingresa un correo electrónico válido');
        emailInput.focus();
        return;
    }

    // Mostrar indicador de carga
    const originalBtnText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Agregando...';

    try {
        const token = localStorage.getItem('token') || localStorage.getItem('jwtToken');
        if (!token) {
            throw new Error('No se encontró el token de autenticación');
        }

        const response = await fetch(`/api/projects/${projectId}/members`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                email: email,
                role: role
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Error al agregar miembro');
        }

        // Mostrar mensaje de éxito
        showSuccess(`Se ha enviado una invitación a ${email}`);

        // Cerrar el formulario y limpiar los campos
        document.getElementById('member-form-container').style.display = 'none';
        document.getElementById('member-form').reset();

        // Recargar la lista de miembros
        if (typeof loadProjectMembers === 'function') {
            loadProjectMembers();
        }

    } catch (error) {
        console.error('Error al agregar miembro:', error);
        showError(error.message || 'No se pudo agregar al miembro. Inténtalo de nuevo.');
    } finally {
        // Restaurar el botón
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnText || 'Agregar Miembro';
        }
    }
}

// Función para formatear fechas
function formatDate(dateString) {
    if (!dateString) return 'No definido';
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    } catch (e) {
        console.error('Error formateando fecha:', e);
        return 'Fecha inválida';
    }
}

function getStatusClass(status) {
    const statusMap = {
        'Pendiente': 'status-pending',
        'En Progreso': 'status-in-progress',
        'Completada': 'status-completed'
    };
    return statusMap[status] || 'status-pending';
}

function escapeHtml(unsafe) {
    if (!unsafe) return '';
    return unsafe
        .toString()
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function showError(message) {
    console.error('Error:', message);
    
    // Crear o actualizar un elemento de notificación de error
    let notification = document.getElementById('error-notification');
    if (!notification) {
        notification = document.createElement('div');
        notification.id = 'error-notification';
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background-color: #ef4444;
            color: white;
            padding: 16px 24px;
            border-radius: 8px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            z-index: 10000;
            display: flex;
            align-items: center;
            gap: 12px;
            font-size: 14px;
            max-width: 400px;
        `;
        document.body.appendChild(notification);
    }
    
    notification.innerHTML = `
        <i class="fas fa-exclamation-circle" style="font-size: 18px;"></i>
        <span>${message}</span>
    `;
    notification.style.display = 'flex';
    
    // Ocultar después de 5 segundos
    setTimeout(() => {
        notification.style.display = 'none';
    }, 5000);
}

function showSuccess(message) {
    // Crear o actualizar un elemento de notificación
    let notification = document.getElementById('success-notification');
    if (!notification) {
        notification = document.createElement('div');
        notification.id = 'success-notification';
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background-color: #10b981;
            color: white;
            padding: 16px 24px;
            border-radius: 8px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            z-index: 10000;
            display: flex;
            align-items: center;
            gap: 12px;
            font-size: 14px;
            max-width: 400px;
        `;
        document.body.appendChild(notification);
    }
    
    notification.innerHTML = `
        <i class="fas fa-check-circle" style="font-size: 18px;"></i>
        <span>${message}</span>
    `;
    notification.style.display = 'flex';
    
    // Ocultar después de 3 segundos
    setTimeout(() => {
        notification.style.display = 'none';
    }, 3000);
}

// Cargar la lista de miembros del proyecto
async function loadProjectMembers() {
    try {
        const token = localStorage.getItem('token') || localStorage.getItem('jwtToken');
        if (!token) {
            throw new Error('No se encontró el token de autenticación');
        }

        console.log('Cargando miembros del proyecto...');
        const response = await fetch(`/api/projects/${projectId}/members`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Error al cargar los miembros del proyecto');
        }

        const members = await response.json();
        const membersList = document.getElementById('members-list-body');

        if (!membersList) {
            console.error('No se encontró el elemento members-list-body');
            return;
        }

        // Limpiar la lista actual
        membersList.innerHTML = '';

        if (!members || members.length === 0) {
            membersList.innerHTML = `
                <tr>
                    <td colspan="4" style="text-align: center; padding: 16px; color: #666;">
                        No hay miembros en este proyecto.
                    </td>
                </tr>
            `;
            return;
        }

        // Agregar cada miembro a la lista
        members.forEach(member => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td style="padding: 12px; border-bottom: 1px solid #eee;">${escapeHtml(member.usuario?.nombre || 'N/A')}</td>
                <td style="padding: 12px; border-bottom: 1px solid #eee;">${escapeHtml(member.usuario?.correo || 'N/A')}</td>
                <td style="padding: 12px; border-bottom: 1px solid #eee;">
                    <span style="padding: 4px 8px; border-radius: 12px; font-size: 12px; font-weight: 500; 
                        background-color: ${member.rol === 'lider' ? '#dbeafe' : '#f3f4f6'}; 
                        color: ${member.rol === 'lider' ? '#1e40af' : '#4b5563'};">
                        ${member.rol === 'lider' ? 'Líder' : 'Miembro'}
                    </span>
                </td>
                <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: right;">
                    ${member.rol !== 'lider' ? `
                        <button class="remove-member" data-user-id="${member.usuario?.id_usuario}" 
                                style="background: none; border: none; color: #ef4444; cursor: pointer; padding: 4px 8px;">
                            <i class="fas fa-user-minus"></i> Eliminar
                        </button>
                    ` : ''}
                </td>
            `;
            membersList.appendChild(row);
        });

        // Agregar manejadores de eventos a los botones de eliminar
        document.querySelectorAll('.remove-member').forEach(button => {
            button.addEventListener('click', (e) => {
                const userId = e.currentTarget.getAttribute('data-user-id');
                if (userId && confirm('¿Estás seguro de que deseas eliminar a este miembro del proyecto?')) {
                    removeProjectMember(userId);
                }
            });
        });

    } catch (error) {
        console.error('Error al cargar miembros del proyecto:', error);
        const membersList = document.getElementById('members-list-body');
        if (membersList) {
            membersList.innerHTML = `
                <tr>
                    <td colspan="4" style="text-align: center; padding: 16px; color: #ef4444;">
                        Error al cargar los miembros: ${error.message}
                    </td>
                </tr>
            `;
        }
    }
}

// Función para eliminar un miembro del proyecto
async function removeProjectMember(userId) {
    try {
        const token = localStorage.getItem('jwtToken') || localStorage.getItem('token');
        if (!token) {
            throw new Error('No se encontró el token de autenticación');
        }

        const response = await fetch(`/api/projects/${projectId}/members/${userId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Error al eliminar al miembro del proyecto');
        }

        // Recargar la lista de miembros
        loadProjectMembers();
        showSuccess('Miembro eliminado correctamente');

    } catch (error) {
        console.error('Error al eliminar miembro:', error);
        showError(error.message || 'No se pudo eliminar al miembro');
    }
    return null;
}

// Función para cargar los datos del proyecto
async function loadProject() {
    try {
        // Obtener el token
        const token = localStorage.getItem('jwtToken') || localStorage.getItem('token');

        if (!token) {
            console.error('No se encontró token de autenticación');
            window.location.href = 'login.html';
            return null;
        }

        // Verificar el formato del token
        try {
            const tokenParts = token.split('.');
            if (tokenParts.length === 3) {
                const payload = JSON.parse(atob(tokenParts[1]));
                const now = Math.floor(Date.now() / 1000);
                if (payload.exp && payload.exp < now) {
                    console.error('Token expirado');
                    localStorage.removeItem('token');
                    localStorage.removeItem('jwtToken');
                    window.location.href = 'login.html?session=expired';
                    return null;
                }
            }
        } catch (e) {
            console.error('Error al verificar token:', e);
        }

        // Realizar la petición con el token
        console.log('Realizando petición a /api/projects/' + projectId);
        const response = await fetch(`/api/projects/${projectId}`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            credentials: 'include'
        });

        console.log('Respuesta del servidor:', {
            status: response.status,
            statusText: response.statusText
        });

        if (response.status === 401) {
            // Token inválido o expirado
            console.error('Error 401: No autorizado - Token inválido o expirado');
            localStorage.removeItem('token');
            localStorage.removeItem('jwtToken');
            window.location.href = 'login.html?session=expired';
            return null;
        }

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Error en la respuesta:', errorText);
            let errorData;
            try {
                errorData = JSON.parse(errorText);
            } catch (e) {
                errorData = { message: errorText };
            }
            throw new Error(errorData.message || 'Error al cargar el proyecto');
        }

        const project = await response.json();
        console.log('Proyecto cargado con éxito:', project);

        const titleElement = document.getElementById('project-title');
        if (titleElement) {
            // Preservar los botones de acción si existen
            let actionsHTML = '';
            const existingActions = titleElement.querySelector('.project-actions');
            if (existingActions) {
                actionsHTML = existingActions.outerHTML;
            } else {
                // Si no existen, crear los botones
                actionsHTML = `
                    <div class="project-actions" style="display: inline-block; margin-left: 10px;">
                        <button id="edit-project-btn" class="btn-icon" title="Editar proyecto">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button id="delete-project-btn" class="btn-icon" title="Eliminar proyecto" style="color: #dc3545;">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                `;
            }
            titleElement.innerHTML = `${project.nombre || 'Proyecto'} ${actionsHTML}`;
            
            // Re-conectar los event listeners después de actualizar el HTML
            const editBtn = document.getElementById('edit-project-btn');
            const deleteBtn = document.getElementById('delete-project-btn');
            if (editBtn && !editBtn.hasAttribute('data-listener-attached')) {
                editBtn.addEventListener('click', openProjectModal);
                editBtn.setAttribute('data-listener-attached', 'true');
            }
            if (deleteBtn && !deleteBtn.hasAttribute('data-listener-attached')) {
                deleteBtn.addEventListener('click', confirmDeleteProject);
                deleteBtn.setAttribute('data-listener-attached', 'true');
            }
        }

        document.title = `${project.nombre} - WebGantt Pro`;
        return project;

    } catch (error) {
        console.error('Error en loadProject:', error);
        showError(`No se pudo cargar la información del proyecto: ${error.message}`);
        return null;
    }
}

// Función para abrir el modal de edición de proyecto
async function openProjectModal() {
    try {
        const project = await loadProject();
        if (!project) return;

        elements.projectName.value = project.nombre || '';
        elements.projectDescription.value = project.descripcion || '';
        elements.projectStartDate.value = project.fecha_inicio ? project.fecha_inicio.split('T')[0] : '';
        elements.projectEndDate.value = project.fecha_fin_estimada ? project.fecha_fin_estimada.split('T')[0] : '';

        elements.projectModal.style.display = 'block';
    } catch (error) {
        console.error('Error al abrir el modal de proyecto:', error);
        showError('Error al cargar la información del proyecto');
    }
}

// Función para cerrar el modal de proyecto
function closeProjectModal() {
    if (elements.projectModal) {
        elements.projectModal.style.display = 'none';
    }
}

// Función para guardar los cambios del proyecto
async function saveProject(e) {
    e.preventDefault();

    const token = localStorage.getItem('jwtToken') || localStorage.getItem('token');
    if (!token) {
        showError('No se encontró el token de autenticación');
        return;
    }

    // Validar campos requeridos
    if (!elements.projectName.value.trim()) {
        showError('El nombre del proyecto es obligatorio');
        return;
    }

    if (!elements.projectStartDate.value) {
        showError('La fecha de inicio es obligatoria');
        return;
    }

    const projectData = {
        nombre: elements.projectName.value.trim(),
        descripcion: elements.projectDescription.value.trim(),
        fecha_inicio: elements.projectStartDate.value,
        fecha_fin_estimada: elements.projectEndDate.value || null
    };

    // Mostrar indicador de carga
    const saveButton = elements.saveProjectBtn;
    const originalButtonText = saveButton.innerHTML;
    saveButton.disabled = true;
    saveButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Guardando...';

    try {
        const response = await fetch(`/api/projects/${projectId}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(projectData)
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Error al actualizar el proyecto');
        }

        const responseData = await response.json();
        const updatedProject = responseData.proyecto || responseData;
        
        const titleElement = document.getElementById('project-title');
        if (titleElement) {
            // Preservar los botones de acción si existen
            let actionsHTML = '';
            const existingActions = titleElement.querySelector('.project-actions');
            if (existingActions) {
                actionsHTML = existingActions.outerHTML;
            } else {
                // Si no existen, crear los botones
                actionsHTML = `
                    <div class="project-actions" style="display: inline-block; margin-left: 10px;">
                        <button id="edit-project-btn" class="btn-icon" title="Editar proyecto">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button id="delete-project-btn" class="btn-icon" title="Eliminar proyecto" style="color: #dc3545;">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                `;
            }
            titleElement.innerHTML = `${updatedProject.nombre} ${actionsHTML}`;
            
            // Re-conectar los event listeners después de actualizar el HTML
            const editBtn = document.getElementById('edit-project-btn');
            const deleteBtn = document.getElementById('delete-project-btn');
            if (editBtn && !editBtn.hasAttribute('data-listener-attached')) {
                editBtn.addEventListener('click', openProjectModal);
                editBtn.setAttribute('data-listener-attached', 'true');
            }
            if (deleteBtn && !deleteBtn.hasAttribute('data-listener-attached')) {
                deleteBtn.addEventListener('click', confirmDeleteProject);
                deleteBtn.setAttribute('data-listener-attached', 'true');
            }
        }

        document.title = `${updatedProject.nombre} - WebGantt Pro`;

        closeProjectModal();
        showSuccess('Proyecto actualizado exitosamente');
    } catch (error) {
        console.error('Error al guardar el proyecto:', error);
        showError(error.message || 'Error al actualizar el proyecto');
    } finally {
        // Restaurar el botón
        saveButton.disabled = false;
        saveButton.innerHTML = originalButtonText;
    }
}

// Función para confirmar la eliminación del proyecto
function confirmDeleteProject() {
    if (elements.deleteProjectModal) {
        elements.deleteProjectModal.style.display = 'block';
    }
}

// Función para cancelar la eliminación del proyecto
function cancelDeleteProject() {
    if (elements.deleteProjectModal) {
        elements.deleteProjectModal.style.display = 'none';
    }
}

// Función para eliminar el proyecto
async function deleteProject() {
    const confirmButton = elements.confirmDeleteProject;
    const originalButtonText = confirmButton.innerHTML;
    confirmButton.disabled = true;
    confirmButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Eliminando...';

    try {
        const token = localStorage.getItem('jwtToken') || localStorage.getItem('token');
        if (!token) {
            throw new Error('No se encontró el token de autenticación');
        }

        const response = await fetch(`/api/projects/${projectId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Error al eliminar el proyecto');
        }

        showSuccess('Proyecto eliminado exitosamente');
        // Redirigir al dashboard después de 1.5 segundos
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1500);
    } catch (error) {
        console.error('Error al eliminar el proyecto:', error);
        showError(error.message || 'Error al eliminar el proyecto');
        cancelDeleteProject();
    } finally {
        // Restaurar el botón
        confirmButton.disabled = false;
        confirmButton.innerHTML = originalButtonText;
    }
}

// Hacer las funciones disponibles globalmente para depuración
window.loadProjectMembers = loadProjectMembers;
window.removeProjectMember = removeProjectMember;
window.loadProject = loadProject;

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', init);