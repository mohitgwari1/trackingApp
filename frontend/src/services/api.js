import api from '../utils/api';

const apiService = {
    // Auth
    login: (credentials) => api.post('/auth/login', credentials),
    getProfile: () => api.get('/auth/me'),

    // Check-in
    getClients: () => api.get('/checkin/clients'),
    checkIn: (data) => api.post('/checkin', data),
    checkOut: () => api.put('/checkin/checkout'),
    getHistory: (params) => api.get('/checkin/history', { params }),
    getActiveCheckin: () => api.get('/checkin/active'),

    // Dashboard
    getManagerStats: () => api.get('/dashboard/manager-stats'),
    getEmployeeStats: () => api.get('/dashboard/employee-stats'),

    // Reports
    getDailySummary: (date, employeeId) => {
        const params = { date };
        if (employeeId) params.employee_id = employeeId;
        return api.get('/reports/daily-summary', { params });
    },
};

export default apiService;
