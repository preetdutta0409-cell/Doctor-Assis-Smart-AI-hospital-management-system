/**
 * Rule-Based Queue Time Estimator
 * NO EXTERNAL API - Pure local logic
 * Calculates estimated wait time based on queue position and severity
 */

const { getConsultationTime } = require('./symptomAnalyzer');

/**
 * Calculate estimated wait time for a patient
 * @param {array} queueBefore - Array of appointments before current patient
 * @param {number} bufferTime - Buffer time between patients (default 5 minutes)
 * @returns {number} Estimated wait time in minutes
 */
function calculateWaitTime(queueBefore, bufferTime = 5) {
    if (!queueBefore || queueBefore.length === 0) {
        return 0; // First in queue, no wait time
    }

    let totalTime = 0;

    // Calculate time for each patient in queue before current patient
    for (const appointment of queueBefore) {
        const severity = appointment.severity || 'medium';
        const consultationTime = getConsultationTime(severity);

        // Add consultation time + buffer time
        totalTime += consultationTime + bufferTime;
    }

    return totalTime;
}

/**
 * Get queue position for a patient
 * @param {array} allAppointments - All appointments for the doctor/shift
 * @param {string} appointmentId - Current appointment ID
 * @returns {number} Queue position (1-indexed)
 */
function getQueuePosition(allAppointments, appointmentId) {
    const index = allAppointments.findIndex(apt => apt.id === appointmentId);
    return index === -1 ? 0 : index + 1;
}

/**
 * Recalculate wait times for all appointments in a queue
 * @param {array} appointments - All appointments sorted by creation time
 * @param {number} bufferTime - Buffer time between patients
 * @returns {array} Updated appointments with wait times
 */
function recalculateQueueTimes(appointments, bufferTime = 5) {
    const updated = [];

    for (let i = 0; i < appointments.length; i++) {
        const appointment = { ...appointments[i] };
        const queueBefore = appointments.slice(0, i);

        appointment.estimatedWaitTime = calculateWaitTime(queueBefore, bufferTime);
        appointment.queuePosition = i + 1;

        updated.push(appointment);
    }

    return updated;
}

/**
 * Get estimated completion time for current appointment
 * @param {string} severity - Severity level
 * @returns {object} Estimated start and end time
 */
function getEstimatedCompletionTime(severity) {
    const consultationTime = getConsultationTime(severity);
    const now = new Date();
    const endTime = new Date(now.getTime() + consultationTime * 60000);

    return {
        consultationMinutes: consultationTime,
        estimatedEndTime: endTime
    };
}

module.exports = {
    calculateWaitTime,
    getQueuePosition,
    recalculateQueueTimes,
    getEstimatedCompletionTime
};
