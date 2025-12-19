// auth.js (VERSIÓN FINAL COMPLETA CON CAPTURA DE ROL)

const API_BASE_URL = 'http://localhost:3000/api/auth';

// Mostrar mensaje de sesión expirada si es necesario
document.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('session') === 'expired') {
        const mensajeDiv = document.getElementById('login-message');
        if (mensajeDiv) {
            mensajeDiv.textContent = 'Tu sesión ha expirado. Por favor, inicia sesión nuevamente.';
            mensajeDiv.style.color = 'orange';
        }
    }
});

// --- FUNCIÓN DE LOGIN ---
async function handleLogin(e) {
    e.preventDefault();
    const correo = document.getElementById('login-email').value;
    const contraseña = document.getElementById('login-password').value;
    const mensajeDiv = document.getElementById('login-message');

    mensajeDiv.textContent = 'Intentando iniciar sesión...';
    mensajeDiv.style.color = 'blue';

    try {
        const response = await fetch(`${API_BASE_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ correo, contraseña })
        });

        const data = await response.json();

        if (response.ok) {
            localStorage.setItem('jwtToken', data.token);
            localStorage.removeItem('token'); // Limpiar token legacy para evitar conflictos
            localStorage.setItem('userName', data.user.nombre);
            localStorage.setItem('userId', data.user.id_usuario);
            localStorage.setItem('userRol', data.user.rol); // Guardamos el rol

            mensajeDiv.textContent = `¡Bienvenido(a) ${data.user.nombre}! Redirigiendo...`;
            mensajeDiv.style.color = 'green';

            // Limpiar el parámetro de la URL si existe
            const url = new URL(window.location.href);
            url.searchParams.delete('session');
            window.history.replaceState({}, document.title, url);

            window.location.href = 'dashboard.html';

        } else {
            mensajeDiv.textContent = data.message || 'Credenciales incorrectas.';
            mensajeDiv.style.color = 'red';
        }
    } catch (error) {
        mensajeDiv.textContent = 'Error de conexión con el servidor.';
        mensajeDiv.style.color = 'red';
    }
}


// --- FUNCIÓN DE REGISTRO ---
async function handleRegister(e) {
    e.preventDefault();
    const nombre = document.getElementById('register-name').value;
    const correo = document.getElementById('register-email').value;
    const rol = document.getElementById('register-rol').value; // <--- CAPTURA DEL ROL
    const contraseña = document.getElementById('register-password').value;
    const confirmContraseña = document.getElementById('register-confirm-password').value;
    const mensajeDiv = document.getElementById('register-message');

    if (contraseña !== confirmContraseña) {
        mensajeDiv.textContent = 'Error: Las contraseñas no coinciden.';
        mensajeDiv.style.color = 'red';
        return;
    }

    mensajeDiv.textContent = 'Intentando registrar usuario...';
    mensajeDiv.style.color = 'blue';

    try {
        const response = await fetch(`${API_BASE_URL}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            // ENVIAMOS EL ROL AL BACKEND
            body: JSON.stringify({ nombre, correo, contraseña, rol })
        });

        const data = await response.json();

        if (response.ok) {
            mensajeDiv.textContent = '✅ Registro exitoso. Redirigiendo a Login...';
            mensajeDiv.style.color = 'green';
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 1500);
        } else {
            mensajeDiv.textContent = data.message || 'Error al registrar el usuario.';
            mensajeDiv.style.color = 'red';
        }
    } catch (error) {
        mensajeDiv.textContent = 'Error de conexión con el servidor.';
        mensajeDiv.style.color = 'red';
    }
}


// --- INICIALIZACIÓN ---
document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');

    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }
});