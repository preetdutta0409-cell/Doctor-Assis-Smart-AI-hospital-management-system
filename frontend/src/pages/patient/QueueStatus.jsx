import { useState, useEffect } from 'react';
import { appointmentAPI } from '../../services/api';

const QueueStatus = () => {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        loadAppointments();
        // Auto-refresh every 30 seconds
        const interval = setInterval(loadAppointments, 30000);
        return () => clearInterval(interval);
    }, []);

    const loadAppointments = async () => {
        try {
            const response = await appointmentAPI.getMyAppointments();
            setAppointments(response.data.appointments);
            setError('');
        } catch (err) {
            setError('Failed to load appointments');
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status) => {
        const badges = {
            waiting: 'badge-warning',
            'in-progress': 'badge-info',
            done: 'badge-success'
        };
        return `badge ${badges[status] || 'badge-info'}`;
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
            <h1 className="page-title">📊 Queue Status & Appointments</h1>

            {error && <div className="alert alert-error">{error}</div>}

            {appointments.length === 0 ? (
                <div className="alert alert-info">
                    No appointments found. Book your first appointment through the symptom checker!
                </div>
            ) : (
                <div className="grid grid-2">
                    {appointments.map(appointment => (
                        <div key={appointment.id} className="card">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                <h3>Dr. {appointment.doctorName}</h3>
                                <span className={getStatusBadge(appointment.status)}>
                                    {appointment.status}
                                </span>
                            </div>

                            <div style={{ marginBottom: '0.5rem' }}>
                                <strong>Queue Number:</strong> #{appointment.queueNumber || 0}
                            </div>

                            {appointment.status === 'waiting' && (
                                <div style={{ marginBottom: '0.5rem', color: 'var(--warning)' }}>
                                    <strong>Estimated Wait Time:</strong> ~{appointment.estimatedWaitTime || 0} minutes
                                </div>
                            )}

                            <div style={{ marginBottom: '0.5rem' }}>
                                <strong>Condition:</strong> {appointment.analyzedCondition}
                            </div>

                            <div style={{ marginBottom: '0.5rem' }}>
                                <strong>Severity:</strong> <span className={getSeverityBadge(appointment.severity)}>{appointment.severity}</span>
                            </div>

                            <div style={{ marginBottom: '0.5rem' }}>
                                <strong>Symptoms:</strong>
                                <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                                    {appointment.symptoms}
                                </p>
                            </div>

                            {appointment.status === 'done' && appointment.prescription && (
                                <div style={{ marginTop: '1rem', padding: '1rem', background: 'var(--bg-tertiary)', borderRadius: '8px' }}>
                                    <strong>📝 Prescription:</strong>
                                    <p style={{ marginTop: '0.5rem' }}>{appointment.prescription}</p>
                                    {appointment.notes && (
                                        <>
                                            <strong style={{ marginTop: '0.5rem', display: 'block' }}>Notes:</strong>
                                            <p style={{ marginTop: '0.25rem', color: 'var(--text-secondary)' }}>{appointment.notes}</p>
                                        </>
                                    )}
                                </div>
                            )}

                            <div style={{ marginTop: '1rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                Booked: {new Date(appointment.createdAt).toLocaleString()}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <div style={{ textAlign: 'center', marginTop: '2rem' }}>
                <button className="btn btn-secondary" onClick={loadAppointments}>
                    🔄 Refresh
                </button>
            </div>
        </div>
    );
};

export default QueueStatus;
