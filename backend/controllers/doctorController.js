const { db } = require('../config/firestore');
const bcrypt = require('bcryptjs');

/**
 * Get all doctors (for patient booking)
 */
const getAllDoctors = async (req, res) => {
    try {
        const doctorsRef = db.collection('users');
        const snapshot = await doctorsRef.where('role', '==', 'doctor').get();

        const doctors = [];
        snapshot.forEach(doc => {
            const { password, ...doctorData } = doc.data();
            doctors.push({ id: doc.id, ...doctorData });
        });

        res.json({ doctors });
    } catch (error) {
        console.error('Error getting doctors:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

/**
 * Get doctor by ID
 */
const getDoctorById = async (req, res) => {
    try {
        const { id } = req.params;

        const doctorDoc = await db.collection('users').doc(id).get();

        if (!doctorDoc.exists) {
            return res.status(404).json({ message: 'Doctor not found' });
        }

        const doctor = { id: doctorDoc.id, ...doctorDoc.data() };
        const { password, ...doctorWithoutPassword } = doctor;

        res.json({ doctor: doctorWithoutPassword });
    } catch (error) {
        console.error('Error getting doctor:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

/**
 * Get doctor's current queue (today's appointments)
 */
const getDoctorQueue = async (req, res) => {
    try {
        const doctorId = req.user.userId;
        const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

        const appointmentsRef = db.collection('appointments');
        const snapshot = await appointmentsRef
            .where('doctorId', '==', doctorId)
            .where('status', 'in', ['waiting', 'in-progress'])
            .get();

        const appointments = [];
        snapshot.forEach(doc => {
            const data = doc.data();
            // Filter by today's date
            if (data.createdAt && data.createdAt.startsWith(today)) {
                appointments.push({ id: doc.id, ...data });
            }
        });

        // Sort by queue number
        appointments.sort((a, b) => (a.queueNumber || 0) - (b.queueNumber || 0));

        res.json({ queue: appointments });
    } catch (error) {
        console.error('Error getting doctor queue:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

/**
 * Update appointment status (doctor marks patient)
 */
const updateAppointmentStatus = async (req, res) => {
    try {
        const { appointmentId } = req.params;
        const { status, prescription, notes } = req.body;

        const validStatuses = ['waiting', 'in-progress', 'done'];
        if (status && !validStatuses.includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        const updateData = {};
        if (status) updateData.status = status;
        if (prescription) updateData.prescription = prescription;
        if (notes) updateData.notes = notes;
        if (status === 'done') updateData.completedAt = new Date().toISOString();

        await db.collection('appointments').doc(appointmentId).update(updateData);

        res.json({ message: 'Appointment updated successfully' });
    } catch (error) {
        console.error('Error updating appointment:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

/**
 * Create doctor account (admin only)
 */
const createDoctor = async (req, res) => {
    try {
        const { email, password, name, phone, specialty } = req.body;

        // Validate input
        if (!email || !password || !name || !specialty) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        // Check if doctor already exists
        const usersRef = db.collection('users');
        const snapshot = await usersRef.where('email', '==', email).get();

        if (!snapshot.empty) {
            return res.status(400).json({ message: 'Doctor already exists with this email' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create doctor document
        const doctorDoc = {
            email,
            password: hashedPassword,
            name,
            phone: phone || '',
            specialty,
            role: 'doctor',
            createdAt: new Date().toISOString()
        };

        const docRef = await usersRef.add(doctorDoc);

        res.status(201).json({
            message: 'Doctor created successfully',
            doctorId: docRef.id
        });
    } catch (error) {
        console.error('Error creating doctor:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

/**
 * Delete doctor (admin only)
 */
const deleteDoctor = async (req, res) => {
    try {
        const { id } = req.params;

        await db.collection('users').doc(id).delete();

        res.json({ message: 'Doctor deleted successfully' });
    } catch (error) {
        console.error('Error deleting doctor:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = {
    getAllDoctors,
    getDoctorById,
    getDoctorQueue,
    updateAppointmentStatus,
    createDoctor,
    deleteDoctor
};
