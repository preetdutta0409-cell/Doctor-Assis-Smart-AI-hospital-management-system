import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
    baseURL: 'https://doctor-assis-backend-829040836836.us-central1.run.app/api',
    headers: {
        'Content-Type': 'application/json'
    }
});

// Request interceptor to add JWT token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Unauthorized - clear token and redirect to login
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Auth API
export const authAPI = {
    register: (data) => api.post('/auth/register', data),
    login: (data) => api.post('/auth/login', data),
    getProfile: () => api.get('/auth/profile')
};

// Doctor API
export const doctorAPI = {
    getAll: () => api.get('/doctors'),
    getById: (id) => api.get(`/doctors/${id}`),
    getQueue: () => api.get('/doctors/queue'),
    updateAppointment: (appointmentId, data) => api.put(`/doctors/appointment/${appointmentId}`, data),
    create: (data) => api.post('/doctors', data),
    delete: (id) => api.delete(`/doctors/${id}`)
};

// Shift API
export const shiftAPI = {
    getAll: () => api.get('/shifts'),
    getByDoctor: (doctorId) => api.get(`/shifts/doctor/${doctorId}`),
    getByDate: (date) => api.get(`/shifts/date/${date}`),
    create: (data) => api.post('/shifts', data),
    update: (id, data) => api.put(`/shifts/${id}`, data),
    delete: (id) => api.delete(`/shifts/${id}`)
};

// Appointment API
export const appointmentAPI = {
    book: (data) => api.post('/appointments', data),
    getMyAppointments: () => api.get('/appointments/my-appointments'),
    getById: (id) => api.get(`/appointments/${id}`),
    analyzeSymptoms: (symptoms) => api.post('/appointments/analyze-symptoms', { symptoms }),
    chatbotBook: (data) => api.post('/appointments/chatbot-book', data)
};

// Analytics API
export const analyticsAPI = {
    getPatientsPerDay: (days) => api.get(`/analytics/patients-per-day?days=${days || 7}`),
    getOPDLoadByHour: (date) => api.get(`/analytics/opd-load-by-hour?date=${date || ''}`),
    getAppointmentsPerDoctor: (date) => api.get(`/analytics/appointments-per-doctor?date=${date || ''}`),
    getAverageWaitingTime: (days) => api.get(`/analytics/average-waiting-time?days=${days || 7}`),
    getAllAppointments: () => api.get('/analytics/appointments'),
    getLiveQueueStatus: () => api.get('/analytics/live-queue-status'),
    reassignPatient: (data) => api.post('/analytics/reassign-patient', data)
};

export default api;
