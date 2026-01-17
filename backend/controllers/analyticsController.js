const { db } = require('../config/firestore');

/**
 * Get analytics data for patients per day
 */
const getPatientsPerDay = async (req, res) => {
    try {
        const { days = 7 } = req.query; // Default to last 7 days

        const analyticsRef = db.collection('analytics');
        const snapshot = await analyticsRef.get();

        const data = [];
        snapshot.forEach(doc => {
            const docData = doc.data();
            data.push({
                date: doc.id,
                count: docData.patientsCount || 0
            });
        });

        // Sort by date and limit
        data.sort((a, b) => new Date(a.date) - new Date(b.date));
        const limitedData = data.slice(-parseInt(days));

        res.json({ data: limitedData });
    } catch (error) {
        console.error('Error getting patients per day:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

/**
 * Get OPD load by hour
 */
const getOPDLoadByHour = async (req, res) => {
    try {
        const { date } = req.query;
        const targetDate = date || new Date().toISOString().split('T')[0];

        const analyticsDoc = await db.collection('analytics').doc(targetDate).get();

        if (!analyticsDoc.exists) {
            return res.json({ data: [] });
        }

        const analyticsData = analyticsDoc.data();
        const hourlyData = analyticsData.appointmentsByHour || {};

        // Convert to array format
        const data = [];
        for (let hour = 0; hour < 24; hour++) {
            data.push({
                hour: `${hour}:00`,
                count: hourlyData[hour] || 0
            });
        }

        res.json({ data });
    } catch (error) {
        console.error('Error getting OPD load by hour:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

/**
 * Get appointments per doctor
 */
const getAppointmentsPerDoctor = async (req, res) => {
    try {
        const { date } = req.query;
        const targetDate = date || new Date().toISOString().split('T')[0];

        const analyticsDoc = await db.collection('analytics').doc(targetDate).get();

        if (!analyticsDoc.exists) {
            return res.json({ data: [] });
        }

        const analyticsData = analyticsDoc.data();
        const doctorData = analyticsData.appointmentsByDoctor || {};

        // Get doctor names
        const data = [];
        for (const [doctorId, count] of Object.entries(doctorData)) {
            try {
                const doctorDoc = await db.collection('users').doc(doctorId).get();
                const doctorName = doctorDoc.exists ? doctorDoc.data().name : 'Unknown';

                data.push({
                    doctorId,
                    doctorName,
                    count
                });
            } catch (err) {
                console.error('Error fetching doctor:', err);
            }
        }

        res.json({ data });
    } catch (error) {
        console.error('Error getting appointments per doctor:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

/**
 * Get average waiting time
 */
const getAverageWaitingTime = async (req, res) => {
    try {
        const { days = 7 } = req.query;

        const analyticsRef = db.collection('analytics');
        const snapshot = await analyticsRef.get();

        const data = [];
        snapshot.forEach(doc => {
            const docData = doc.data();
            const avgTime = docData.appointmentsCount > 0
                ? Math.round(docData.totalWaitTime / docData.appointmentsCount)
                : 0;

            data.push({
                date: doc.id,
                averageWaitTime: avgTime
            });
        });

        // Sort by date and limit
        data.sort((a, b) => new Date(a.date) - new Date(b.date));
        const limitedData = data.slice(-parseInt(days));

        res.json({ data: limitedData });
    } catch (error) {
        console.error('Error getting average waiting time:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

/**
 * Get all appointments (admin view)
 */
const getAllAppointments = async (req, res) => {
    try {
        const appointmentsRef = db.collection('appointments');
        const snapshot = await appointmentsRef.get();

        const appointments = [];
        snapshot.forEach(doc => {
            appointments.push({ id: doc.id, ...doc.data() });
        });

        // Sort by creation date (newest first)
        appointments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        res.json({ appointments });
    } catch (error) {
        console.error('Error getting all appointments:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

/**
 * Get live queue status for all doctors
 */
const getLiveQueueStatus = async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];

        // Get all doctors
        const doctorsRef = db.collection('users');
        const doctorsSnapshot = await doctorsRef.where('role', '==', 'doctor').get();

        const queueStatus = [];

        for (const doctorDoc of doctorsSnapshot.docs) {
            const doctorId = doctorDoc.id;
            const doctorData = doctorDoc.data();

            // Get waiting appointments for this doctor
            const appointmentsRef = db.collection('appointments');
            const appointmentsSnapshot = await appointmentsRef
                .where('doctorId', '==', doctorId)
                .where('status', 'in', ['waiting', 'in-progress'])
                .get();

            const queue = [];
            appointmentsSnapshot.forEach(doc => {
                const data = doc.data();
                if (data.createdAt && data.createdAt.startsWith(today)) {
                    queue.push({ id: doc.id, ...data });
                }
            });

            queueStatus.push({
                doctorId,
                doctorName: doctorData.name,
                specialty: doctorData.specialty,
                queueLength: queue.length,
                queue: queue.sort((a, b) => (a.queueNumber || 0) - (b.queueNumber || 0))
            });
        }

        res.json({ queueStatus });
    } catch (error) {
        console.error('Error getting live queue status:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

/**
 * Reassign patient to different doctor (admin)
 */
const reassignPatient = async (req, res) => {
    try {
        const { appointmentId, newDoctorId, newShiftId } = req.body;

        if (!appointmentId || !newDoctorId || !newShiftId) {
            return res.status(400).json({ message: 'Appointment ID, new doctor, and shift are required' });
        }

        // Get new doctor name
        const doctorDoc = await db.collection('users').doc(newDoctorId).get();
        if (!doctorDoc.exists) {
            return res.status(404).json({ message: 'Doctor not found' });
        }
        const doctorName = doctorDoc.data().name;

        // Update appointment
        await db.collection('appointments').doc(appointmentId).update({
            doctorId: newDoctorId,
            doctorName,
            shiftId: newShiftId
        });

        res.json({ message: 'Patient reassigned successfully' });
    } catch (error) {
        console.error('Error reassigning patient:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = {
    getPatientsPerDay,
    getOPDLoadByHour,
    getAppointmentsPerDoctor,
    getAverageWaitingTime,
    getAllAppointments,
    getLiveQueueStatus,
    reassignPatient
};
