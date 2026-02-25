/**
 * GramsPro V2.0 - Storage Module
 * Gestiona la persistencia de datos con soporte multiusuario simulado.
 */

const STORAGE_KEY = 'gramspro_v2_data';

const defaultState = {
    currentUser: null,
    users: {
        'admin': {
            password: 'admin',
            plan: 'Pro',
            inventory: {},
            sales: [],
            config: {
                marginGlobal: 40,
                valuationMethod: 'weighted_average', // weighted_average or fifo
                lowStockAlert: 500
            }
        }
    }
};

export const Storage = {
    init() {
        if (!localStorage.getItem(STORAGE_KEY)) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultState));
        }
    },

    getData() {
        return JSON.parse(localStorage.getItem(STORAGE_KEY));
    },

    saveData(data) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    },

    getCurrentUser() {
        const data = this.getData();
        if (data.currentUser) {
            const user = data.users[data.currentUser];
            user.username = data.currentUser;
            return user;
        }
        return null;
    },

    updateCurrentUser(userData) {
        const data = this.getData();
        if (data.currentUser) {
            data.users[data.currentUser] = userData;
            this.saveData(data);
        }
    },

    login(username, password) {
        const data = this.getData();
        if (data.users[username] && data.users[username].password === password) {
            data.currentUser = username;
            this.saveData(data);
            return true;
        }
        return false;
    },

    logout() {
        const data = this.getData();
        data.currentUser = null;
        this.saveData(data);
    }
};
