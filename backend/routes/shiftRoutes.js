const express = require('express');
const router = express.Router();
const {
    createShift,
    getShiftsByDoctor,
    getShiftsByDate,
    getAllShifts,
    updateShift,
    deleteShift
} = require('../controllers/shiftController');
const { authenticateToken, authorizeRole } = require('../middleware/authMiddleware');

// All shift routes require authentication
router.use(authenticateToken);

// Get shifts
router.get('/', getAllShifts);
router.get('/doctor/:doctorId', getShiftsByDoctor);
router.get('/date/:date', getShiftsByDate);

// Admin-only routes
router.post('/', authorizeRole('admin'), createShift);
router.put('/:id', authorizeRole('admin'), updateShift);
router.delete('/:id', authorizeRole('admin'), deleteShift);

module.exports = router;
