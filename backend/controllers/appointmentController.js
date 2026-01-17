const { db } = require('../config/firestore');
const { analyzeSymptoms, getConsultationTime } = require('../services/symptomAnalyzer');
const { calculateWaitTime } = require('../services/queueEstimator');

/**
 * Book appointment with symptom analysis
 */
const bookAppointment = async (req, res) => {
    try {
        const patientId = req.user.userId;
        const { doctorId, shiftId, symptoms } = req.body;

        // Validate input
        if (!doctorId || !shiftId || !symptoms) {
            return res.status(400).json({ message: 'Doctor, shift, and symptoms are required' });
        }

        // Get patient and doctor details
        const patientDoc = await db.collection('users').doc(patientId).get();
        const doctorDoc = await db.collection('users').doc(doctorId).get();

        if (!patientDoc.exists || !doctorDoc.exists) {
            return res.status(404).json({ message: 'Patient or doctor not found' });
        }

        const patientName = patientDoc.data().name;
        const doctorName = doctorDoc.data().name;

        // Analyze symptoms using rule-based AI
        const analysis = analyzeSymptoms(symptoms);

        // Get current queue for this doctor and shift
        const appointmentsRef = db.collection('appointments');
        const queueSnapshot = await appointmentsRef
            .where('doctorId', '==', doctorId)
            .where('shiftId', '==', shiftId)
            .where('status', 'in', ['waiting', 'in-progress'])
            .get();

        const queueBefore = [];
        queueSnapshot.forEach(doc => {
            queueBefore.push(doc.data());
        });

        // Calculate queue number and wait time
        const queueNumber = queueBefore.length + 1;
        const estimatedWaitTime = calculateWaitTime(queueBefore);

        // Create appointment document
        const appointmentDoc = {
            patientId,
            patientName,
            doctorId,
            doctorName,
            shiftId,
            symptoms,
            analyzedCondition: analysis.condition,
            severity: analysis.severity,
            advice: analysis.advice,
            estimatedTime: getConsultationTime(analysis.severity),
            estimatedWaitTime,
            queueNumber,
            status: 'waiting',
            prescription: '',
            notes: '',
            createdAt: new Date().toISOString()
        };

        const docRef = await appointmentsRef.add(appointmentDoc);

        // Update analytics
        await updateAnalytics(appointmentDoc);

        res.status(201).json({
            message: 'Appointment booked successfully',
            appointmentId: docRef.id,
            appointment: { id: docRef.id, ...appointmentDoc }
        });
    } catch (error) {
        console.error('Error booking appointment:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

/**
 * Helper function to update analytics
 */
const updateAnalytics = async (appointment) => {
    try {
        const date = appointment.createdAt.split('T')[0]; // YYYY-MM-DD
        const hour = new Date(appointment.createdAt).getHours();

        const analyticsRef = db.collection('analytics').doc(date);
        const analyticsDoc = await analyticsRef.get();

        if (analyticsDoc.exists) {
            const data = analyticsDoc.data();

            // Update counts
            await analyticsRef.update({
                patientsCount: (data.patientsCount || 0) + 1,
                appointmentsCount: (data.appointmentsCount || 0) + 1,
                totalWaitTime: (data.totalWaitTime || 0) + appointment.estimatedWaitTime,
                [`appointmentsByHour.${hour}`]: ((data.appointmentsByHour && data.appointmentsByHour[hour]) || 0) + 1,
                [`appointmentsByDoctor.${appointment.doctorId}`]: ((data.appointmentsByDoctor && data.appointmentsByDoctor[appointment.doctorId]) || 0) + 1
            });
        } else {
            // Create new analytics document
            await analyticsRef.set({
                date,
                patientsCount: 1,
                appointmentsCount: 1,
                totalWaitTime: appointment.estimatedWaitTime,
                appointmentsByHour: { [hour]: 1 },
                appointmentsByDoctor: { [appointment.doctorId]: 1 }
            });
        }
    } catch (error) {
        console.error('Error updating analytics:', error);
    }
};

/**
 * Get patient's appointments
 */
const getPatientAppointments = async (req, res) => {
    try {
        const patientId = req.user.userId;

        const appointmentsRef = db.collection('appointments');
        const snapshot = await appointmentsRef
            .where('patientId', '==', patientId)
            .get();

        const appointments = [];
        snapshot.forEach(doc => {
            appointments.push({ id: doc.id, ...doc.data() });
        });

        // Sort by creation date (newest first)
        appointments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        res.json({ appointments });
    } catch (error) {
        console.error('Error getting patient appointments:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

/**
 * Get appointment by ID
 */
const getAppointmentById = async (req, res) => {
    try {
        const { id } = req.params;

        const appointmentDoc = await db.collection('appointments').doc(id).get();

        if (!appointmentDoc.exists) {
            return res.status(404).json({ message: 'Appointment not found' });
        }

        const appointment = { id: appointmentDoc.id, ...appointmentDoc.data() };

        res.json({ appointment });
    } catch (error) {
        console.error('Error getting appointment:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

/**
 * Analyze symptoms (for chat interface)
 */
const analyzePatientSymptoms = async (req, res) => {
    try {
        const { symptoms } = req.body;

        if (!symptoms) {
            return res.status(400).json({ message: 'Symptoms are required' });
        }

        const analysis = analyzeSymptoms(symptoms);

        res.json({ analysis });
    } catch (error) {
        console.error('Error analyzing symptoms:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

/**
 * Book appointment from chatbot (simplified flow)
 */
const bookAppointmentFromChatbot = async (req, res) => {
    try {
        const patientId = req.user.userId;
        const { doctorId, shiftId, symptoms, analysis } = req.body;

        // Validate input
        if (!doctorId || !shiftId || !symptoms) {
            return res.status(400).json({ message: 'Doctor, shift, and symptoms are required' });
        }

        // Get patient and doctor details
        const patientDoc = await db.collection('users').doc(patientId).get();
        const doctorDoc = await db.collection('users').doc(doctorId).get();

        if (!patientDoc.exists || !doctorDoc.exists) {
            return res.status(404).json({ message: 'Patient or doctor not found' });
        }

        const patientName = patientDoc.data().name;
        const doctorName = doctorDoc.data().name;

        // Use provided analysis or analyze symptoms
        const symptomAnalysis = analysis || analyzeSymptoms(symptoms);

        // Get current queue for this doctor and shift
        const appointmentsRef = db.collection('appointments');
        const queueSnapshot = await appointmentsRef
            .where('doctorId', '==', doctorId)
            .where('shiftId', '==', shiftId)
            .where('status', 'in', ['waiting', 'in-progress'])
            .get();

        const queueBefore = [];
        queueSnapshot.forEach(doc => {
            queueBefore.push(doc.data());
        });

        // Calculate queue number and wait time
        const queueNumber = queueBefore.length + 1;
        const estimatedWaitTime = calculateWaitTime(queueBefore);

        // Create appointment document
        const appointmentDoc = {
            patientId,
            patientName,
            doctorId,
            doctorName,
            shiftId,
            symptoms,
            analyzedCondition: symptomAnalysis.condition,
            severity: symptomAnalysis.severity,
            advice: symptomAnalysis.advice,
            estimatedTime: getConsultationTime(symptomAnalysis.severity),
            estimatedWaitTime,
            queueNumber,
            status: 'waiting',
            prescription: '',
            notes: '',
            createdAt: new Date().toISOString()
        };

        const docRef = await appointmentsRef.add(appointmentDoc);

        // Update analytics
        await updateAnalytics(appointmentDoc);

        res.status(201).json({
            message: 'Appointment booked successfully',
            appointmentId: docRef.id,
            appointment: { id: docRef.id, ...appointmentDoc }
        });
    } catch (error) {
        console.error('Error booking appointment from chatbot:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = {
    bookAppointment,
    getPatientAppointments,
    getAppointmentById,
    analyzePatientSymptoms,
    bookAppointmentFromChatbot
};
