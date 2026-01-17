import { useState, useEffect } from 'react';
import { doctorAPI } from '../../services/api';

const DoctorDashboard = () => {
    const [queue, setQueue] = useState([]);
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [prescription, setPrescription] = useState('');
    const [notes, setNotes] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        loadQueue();
        // Auto-refresh every 30 seconds
        const interval = setInterval(loadQueue, 30000);
        return () => clearInterval(interval);
    }, []);

    const loadQueue = async () => {
        try {
            const response = await doctorAPI.getQueue();
            setQueue(response.data.queue);
            setError('');
        } catch (err) {
            setError('Failed to load queue');
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (appointmentId, status) => {
        try {
            await doctorAPI.updateAppointment(appointmentId, { status });
            await loadQueue();
            alert('Status updated successfully');
        } catch (err) {
            alert('Failed to update status');
        }
    };

    const handleAddPrescription = async () => {
        if (!selectedPatient) return;

        try {
            await doctorAPI.updateAppointment(selectedPatient.id, {
                status: 'done',
                prescription,
                notes
            });

            setSelectedPatient(null);
            setPrescription('');
            setNotes('');
            await loadQueue();
            alert('Prescription added and patient marked as done');
        } catch (err) {
            alert('Failed to add prescription');
        }
    };

    const getSeverityBadge = (severity) => {
        const badges = {
            low: 'badge-success',
            medium: 'badge-warning',
            high: 'badge-danger'
        };
        return `badge ${badges[severity] || 'badge-info'}`;
    };

    if (loading) {
        return <div className="loading">Loading...</div>;
    }

    return (
        <div className="container">
            <h1 className="page-title">👨‍⚕️ Doctor Dashboard</h1>

            {error && <div className="alert alert-error">{error}</div>}

            <div className="stats-grid">
                <div className="stat-card">
                    <h3>{queue.filter(a => a.status === 'waiting').length}</h3>
                    <p>Waiting</p>
                </div>
                <div className="stat-card">
                    <h3>{queue.filter(a => a.status === 'in-progress').length}</h3>
                    <p>In Progress</p>
                </div>
                <div className="stat-card">
                    <h3>{queue.length}</h3>
                    <p>Total in Queue</p>
                </div>
            </div>

            {queue.length === 0 ? (
                <div className="alert alert-info">
                    No patients in queue today
                </div>
            ) : (
                <div className="card">
                    <h3>📋 Today's Queue</h3>
                    <table className="table">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Patient Name</th>
                                <th>Condition</th>
                                <th>Severity</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {queue.map((appointment, index) => (
                                <tr key={appointment.id}>
                                    <td>{appointment.queueNumber || index + 1}</td>
                                    <td>{appointment.patientName}</td>
                                    <td>{appointment.analyzedCondition}</td>
                                    <td>
                                        <span className={getSeverityBadge(appointment.severity)}>
                                            {appointment.severity}
                                        </span>
                                    </td>
                                    <td>
                                        <span className={`badge ${appointment.status === 'waiting' ? 'badge-warning' : 'badge-info'}`}>
                                            {appointment.status}
                                        </span>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            {appointment.status === 'waiting' && (
                                                <button
                                                    className="btn btn-primary btn-small"
                                                    onClick={() => handleStatusUpdate(appointment.id, 'in-progress')}
                                                >
                                                    Start
                                                </button>
                                            )}
                                            {appointment.status === 'in-progress' && (
                                                <button
                                                    className="btn btn-success btn-small"
                                                    onClick={() => setSelectedPatient(appointment)}
                                                >
                                                    Add Prescription
                                                </button>
                                            )}
                                            <button
                                                className="btn btn-secondary btn-small"
                                                onClick={() => setSelectedPatient(appointment)}
                                            >
                                                View Details
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {selectedPatient && (
                <div className="card" style={{ marginTop: '2rem', border: '2px solid var(--primary)' }}>
                    <h3>Patient Details: {selectedPatient.patientName}</h3>

                    <div style={{ marginBottom: '1rem' }}>
                        <strong>Symptoms:</strong>
                        <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                            {selectedPatient.symptoms}
                        </p>
                    </div>

                    <div style={{ marginBottom: '1rem' }}>
                        <strong>Analyzed Condition:</strong> {selectedPatient.analyzedCondition}
                    </div>

                    <div style={{ marginBottom: '1rem' }}>
                        <strong>Severity:</strong> <span className={getSeverityBadge(selectedPatient.severity)}>{selectedPatient.severity}</span>
                    </div>

                    <div className="form-group">
                        <label>Prescription</label>
                        <textarea
                            value={prescription}
                            onChange={(e) => setPrescription(e.target.value)}
                            placeholder="Enter prescription details..."
                        />
                    </div>

                    <div className="form-group">
                        <label>Notes (Optional)</label>
                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Additional notes..."
                        />
                    </div>

                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <button className="btn btn-success" onClick={handleAddPrescription}>
                            Save & Mark as Done
                        </button>
                        <button className="btn btn-secondary" onClick={() => setSelectedPatient(null)}>
                            Close
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DoctorDashboard;
