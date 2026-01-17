import { useState, useEffect } from 'react';
import { analyticsAPI, doctorAPI, shiftAPI } from '../../services/api';

const OPDControl = () => {
    const [queueStatus, setQueueStatus] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [shifts, setShifts] = useState([]);
    const [selectedPatient, setSelectedPatient] = useState('');
    const [newDoctor, setNewDoctor] = useState('');
    const [newShift, setNewShift] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        loadData();
        // Auto-refresh every 15 seconds
        const interval = setInterval(loadData, 15000);
        return () => clearInterval(interval);
    }, []);

    const loadData = async () => {
        try {
            const [queueRes, doctorsRes, shiftsRes] = await Promise.all([
                analyticsAPI.getLiveQueueStatus(),
                doctorAPI.getAll(),
                shiftAPI.getAll()
            ]);
            setQueueStatus(queueRes.data.queueStatus);
            setDoctors(doctorsRes.data.doctors);
            setShifts(shiftsRes.data.shifts);
            setError('');
        } catch (err) {
            setError('Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    const handleReassign = async () => {
        if (!selectedPatient || !newDoctor || !newShift) {
            alert('Please select patient, new doctor, and shift');
            return;
        }

        try {
            await analyticsAPI.reassignPatient({
                appointmentId: selectedPatient,
                newDoctorId: newDoctor,
                newShiftId: newShift
            });
            alert('Patient reassigned successfully');
            setSelectedPatient('');
            setNewDoctor('');
            setNewShift('');
            await loadData();
        } catch (err) {
            alert('Failed to reassign patient');
        }
    };

    if (loading) {
        return <div className="loading">Loading...</div>;
    }

    return (
        <div className="container">
            <h1 className="page-title">🎛️ OPD Flow Control</h1>

            {error && <div className="alert alert-error">{error}</div>}

            <div className="stats-grid">
                <div className="stat-card">
                    <h3>{queueStatus.length}</h3>
                    <p>Active Doctors</p>
                </div>
                <div className="stat-card">
                    <h3>{queueStatus.reduce((sum, d) => sum + d.queueLength, 0)}</h3>
                    <p>Total Patients in Queue</p>
                </div>
                <div className="stat-card">
                    <h3>{Math.round(queueStatus.reduce((sum, d) => sum + d.queueLength, 0) / (queueStatus.length || 1))}</h3>
                    <p>Avg Queue per Doctor</p>
                </div>
            </div>

            <div className="card" style={{ marginBottom: '2rem' }}>
                <h3>🔄 Reassign Patient</h3>
                <div className="grid grid-3">
                    <div className="form-group">
                        <label>Select Patient</label>
                        <select value={selectedPatient} onChange={(e) => setSelectedPatient(e.target.value)}>
                            <option value="">-- Select Patient --</option>
                            {queueStatus.map(doctor =>
                                doctor.queue.map(appointment => (
                                    <option key={appointment.id} value={appointment.id}>
                                        {appointment.patientName} (Dr. {doctor.doctorName})
                                    </option>
                                ))
                            )}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>New Doctor</label>
                        <select value={newDoctor} onChange={(e) => setNewDoctor(e.target.value)}>
                            <option value="">-- Select Doctor --</option>
                            {doctors.map(doctor => (
                                <option key={doctor.id} value={doctor.id}>
                                    {doctor.name} - {doctor.specialty}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>New Shift</label>
                        <select value={newShift} onChange={(e) => setNewShift(e.target.value)}>
                            <option value="">-- Select Shift --</option>
                            {shifts.map(shift => (
                                <option key={shift.id} value={shift.id}>
                                    {shift.date} - {shift.shiftType}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
                <button className="btn btn-primary" onClick={handleReassign}>
                    Reassign Patient
                </button>
            </div>

            <div className="card">
                <h3>📋 Live Queue Status by Doctor</h3>
                {queueStatus.length === 0 ? (
                    <p>No active queues</p>
                ) : (
                    <div className="grid grid-2">
                        {queueStatus.map(doctor => (
                            <div key={doctor.doctorId} className="card" style={{ background: 'var(--bg-tertiary)' }}>
                                <h3>{doctor.doctorName}</h3>
                                <p style={{ color: 'var(--text-secondary)' }}>{doctor.specialty}</p>
                                <div style={{ marginTop: '1rem' }}>
                                    <strong>Queue Length:</strong> {doctor.queueLength}
                                </div>

                                {doctor.queue.length > 0 && (
                                    <div style={{ marginTop: '1rem' }}>
                                        <strong>Patients:</strong>
                                        <ul style={{ marginTop: '0.5rem', paddingLeft: '1.5rem' }}>
                                            {doctor.queue.map((appointment, idx) => (
                                                <li key={appointment.id} style={{ marginBottom: '0.5rem' }}>
                                                    #{idx + 1} - {appointment.patientName}
                                                    <span className={`badge ${appointment.status === 'waiting' ? 'badge-warning' : 'badge-info'}`} style={{ marginLeft: '0.5rem' }}>
                                                        {appointment.status}
                                                    </span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div style={{ textAlign: 'center', marginTop: '2rem' }}>
                <button className="btn btn-secondary" onClick={loadData}>
                    🔄 Refresh
                </button>
            </div>
        </div>
    );
};

export default OPDControl;
