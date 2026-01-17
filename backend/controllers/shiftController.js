const { db } = require('../config/firestore');

/**
 * Create shift for doctor (admin only)
 */
const createShift = async (req, res) => {
    try {
        const { doctorId, date, shiftType, startTime, endTime } = req.body;

        // Validate input
        if (!doctorId || !date || !shiftType) {
            return res.status(400).json({ message: 'Doctor ID, date, and shift type are required' });
        }

        // Get doctor name
        const doctorDoc = await db.collection('users').doc(doctorId).get();
        if (!doctorDoc.exists) {
            return res.status(404).json({ message: 'Doctor not found' });
        }
        const doctorName = doctorDoc.data().name;

        // Define shift times based on type
        const shiftTimes = {
            morning: { start: '09:00', end: '12:00' },
            evening: { start: '12:00', end: '17:00' },
            night: { start: '17:00', end: '21:00' },
            custom: { start: startTime, end: endTime }
        };

        const times = shiftTimes[shiftType];
        if (!times || !times.start || !times.end) {
            return res.status(400).json({ message: 'Invalid shift type or missing custom times' });
        }

        // Create shift document
        const shiftDoc = {
            doctorId,
            doctorName,
            date, // YYYY-MM-DD format
            shiftType,
            startTime: times.start,
            endTime: times.end,
            createdAt: new Date().toISOString()
        };

        const docRef = await db.collection('shifts').add(shiftDoc);

        res.status(201).json({
            message: 'Shift created successfully',
            shiftId: docRef.id,
            shift: { id: docRef.id, ...shiftDoc }
        });
    } catch (error) {
        console.error('Error creating shift:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

/**
 * Get shifts by doctor ID
 */
const getShiftsByDoctor = async (req, res) => {
    try {
        const { doctorId } = req.params;

        const shiftsRef = db.collection('shifts');
        const snapshot = await shiftsRef.where('doctorId', '==', doctorId).get();

        const shifts = [];
        snapshot.forEach(doc => {
            shifts.push({ id: doc.id, ...doc.data() });
        });

        // Sort by date
        shifts.sort((a, b) => new Date(b.date) - new Date(a.date));

        res.json({ shifts });
    } catch (error) {
        console.error('Error getting shifts:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

/**
 * Get shifts by date
 */
const getShiftsByDate = async (req, res) => {
    try {
        const { date } = req.params;

        const shiftsRef = db.collection('shifts');
        const snapshot = await shiftsRef.where('date', '==', date).get();

        const shifts = [];
        snapshot.forEach(doc => {
            shifts.push({ id: doc.id, ...doc.data() });
        });

        res.json({ shifts });
    } catch (error) {
        console.error('Error getting shifts by date:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

/**
 * Get all shifts (admin)
 */
const getAllShifts = async (req, res) => {
    try {
        const shiftsRef = db.collection('shifts');
        const snapshot = await shiftsRef.get();

        const shifts = [];
        snapshot.forEach(doc => {
            shifts.push({ id: doc.id, ...doc.data() });
        });

        // Sort by date
        shifts.sort((a, b) => new Date(b.date) - new Date(a.date));

        res.json({ shifts });
    } catch (error) {
        console.error('Error getting all shifts:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

/**
 * Update shift (admin only)
 */
const updateShift = async (req, res) => {
    try {
        const { id } = req.params;
        const { shiftType, startTime, endTime } = req.body;

        const updateData = {};
        if (shiftType) updateData.shiftType = shiftType;
        if (startTime) updateData.startTime = startTime;
        if (endTime) updateData.endTime = endTime;

        await db.collection('shifts').doc(id).update(updateData);

        res.json({ message: 'Shift updated successfully' });
    } catch (error) {
        console.error('Error updating shift:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

/**
 * Delete shift (admin only)
 */
const deleteShift = async (req, res) => {
    try {
        const { id } = req.params;

        await db.collection('shifts').doc(id).delete();

        res.json({ message: 'Shift deleted successfully' });
    } catch (error) {
        console.error('Error deleting shift:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = {
    createShift,
    getShiftsByDoctor,
    getShiftsByDate,
    getAllShifts,
    updateShift,
    deleteShift
};
