const express = require('express');
const router = express.Router();
const {
    getPatientsPerDay,
    getOPDLoadByHour,
    getAppointmentsPerDoctor,
    getAverageWaitingTime,
    getAllAppointments,
    getLiveQueueStatus,
    reassignPatient
} = require('../controllers/analyticsController');
const { authenticateToken, authorizeRole } = require('../middleware/authMiddleware');

// All analytics routes require admin authentication
router.use(authenticateToken);
router.use(authorizeRole('admin'));

// Chart data endpoints
router.get('/patients-per-day', getPatientsPerDay);
router.get('/opd-load-by-hour', getOPDLoadByHour);
router.get('/appointments-per-doctor', getAppointmentsPerDoctor);
router.get('/average-waiting-time', getAverageWaitingTime);

// Admin management endpoints
router.get('/appointments', getAllAppointments);
router.get('/live-queue-status', getLiveQueueStatus);
router.post('/reassign-patient', reassignPatient);

module.exports = router;
