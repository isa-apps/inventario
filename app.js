/**
 * GramsPro V2.0 - Main Entry Point
 * Inicializa el sistema y gestiona el flujo de autenticación.
 */

import { Storage } from './modules/storage.js';
import { UIController } from './modules/uiController.js';

document.addEventListener('DOMContentLoaded', () => {
    // Inicializar almacenamiento
    Storage.init();

    const authOverlay = document.getElementById('authOverlay');
    const sidebar = document.getElementById('sidebar');
    const mainContent = document.getElementById('mainContent');
    const loginForm = document.getElementById('loginForm');

    // Verificar si ya hay sesión iniciada
    const checkAuth = () => {
        const user = Storage.getCurrentUser();
        if (user) {
            authOverlay.classList.add('hidden');
            sidebar.classList.remove('hidden');
            mainContent.classList.remove('hidden');
            
            document.getElementById('displayUsername').textContent = user.username || 'Admin';
            document.getElementById('userInitial').textContent = (user.username || 'A')[0].toUpperCase();
            document.getElementById('userPlan').textContent = `Plan ${user.plan}`;
            
            UIController.init();
        } else {
            authOverlay.classList.remove('hidden');
            sidebar.classList.add('hidden');
            mainContent.classList.add('hidden');
        }
    };

    // Manejar Login
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const user = document.getElementById('username').value;
        const pass = document.getElementById('password').value;

        if (Storage.login(user, pass)) {
            checkAuth();
            UIController.showToast('Bienvenido de nuevo');
        } else {
            alert('Credenciales inválidas. Prueba con admin / admin');
        }
    });

    // Manejar Logout
    document.getElementById('logoutBtn').addEventListener('click', () => {
        if (confirm('¿Cerrar sesión?')) {
            Storage.logout();
            location.reload();
        }
    });

    checkAuth();
});
