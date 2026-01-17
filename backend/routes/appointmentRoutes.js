const express = require('express');
const router = express.Router();
const {
    bookAppointment,
    getPatientAppointments,
    getAppointmentById,
    analyzePatientSymptoms,
    bookAppointmentFromChatbot
} = require('../controllers/appointmentController');
const { authenticateToken, authorizeRole } = require('../middleware/authMiddleware');

// All appointment routes require authentication
router.use(authenticateToken);

// Patient routes
router.post('/', authorizeRole('patient'), bookAppointment);
router.get('/my-appointments', authorizeRole('patient'), getPatientAppointments);
router.post('/analyze-symptoms', authorizeRole('patient'), analyzePatientSymptoms);
router.post('/chatbot-book', authorizeRole('patient'), bookAppointmentFromChatbot);

// Common routes
router.get('/:id', getAppointmentById);

module.exports = router;

