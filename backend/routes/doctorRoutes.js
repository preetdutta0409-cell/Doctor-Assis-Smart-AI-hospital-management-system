const express = require('express');
const router = express.Router();
const {
    getAllDoctors,
    getDoctorById,
    getDoctorQueue,
    updateAppointmentStatus,
    createDoctor,
    deleteDoctor
} = require('../controllers/doctorController');
const { authenticateToken, authorizeRole } = require('../middleware/authMiddleware');

// Public routes
router.get('/', getAllDoctors); // For patient booking

// Doctor-only routes
router.get('/queue', authenticateToken, authorizeRole('doctor'), getDoctorQueue);
router.put('/appointment/:appointmentId', authenticateToken, authorizeRole('doctor'), updateAppointmentStatus);

// Admin-only routes
router.post('/', authenticateToken, authorizeRole('admin'), createDoctor);
router.delete('/:id', authenticateToken, authorizeRole('admin'), deleteDoctor);

// Common routes
router.get('/:id', getDoctorById);

module.exports = router;
