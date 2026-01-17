import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { doctorAPI, shiftAPI, appointmentAPI } from '../../services/api';

const BookAppointment = () => {
    const navigate = useNavigate();
    const [doctors, setDoctors] = useState([]);
    const [shifts, setShifts] = useState([]);
    const [selectedDoctor, setSelectedDoctor] = useState('');
    const [selectedShift, setSelectedShift] = useState('');
    const [symptoms, setSymptoms] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        loadDoctors();

        // Load previous analysis if coming from symptom checker
        const savedAnalysis = sessionStorage.getItem('lastAnalysis');
        const savedSymptoms = sessionStorage.getItem('symptoms');
        if (savedSymptoms) {
            setSymptoms(savedSymptoms);
        }
    }, []);

    const loadDoctors = async () => {
        try {
            const response = await doctorAPI.getAll();
            setDoctors(response.data.doctors);
        } catch (err) {
            setError('Failed to load doctors');
        }
    };

    const handleDoctorChange = async (doctorId) => {
        setSelectedDoctor(doctorId);
        setSelectedShift('');

        if (doctorId) {
            try {
                const response = await shiftAPI.getByDoctor(doctorId);
                setShifts(response.data.shifts);
            } catch (err) {
                setError('Failed to load shifts');
            }
        } else {
            setShifts([]);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await appointmentAPI.book({
                doctorId: selectedDoctor,
                shiftId: selectedShift,
                symptoms
            });

            sessionStorage.removeItem('lastAnalysis');
            sessionStorage.removeItem('symptoms');

            alert('Appointment booked successfully! Check your queue status.');
            navigate('/patient/queue-status');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to book appointment');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container">
            <h1 className="page-title">📅 Book Appointment</h1>

            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleSubmit} className="form">
                <div className="form-group">
                    <label>Symptoms *</label>
                    <textarea
                        value={symptoms}
                        onChange={(e) => setSymptoms(e.target.value)}
                        required
                        placeholder="Describe your symptoms in detail..."
                    />
                </div>

                <div className="form-group">
                    <label>Select Doctor *</label>
                    <select
                        value={selectedDoctor}
                        onChange={(e) => handleDoctorChange(e.target.value)}
                        required
                    >
                        <option value="">-- Choose a doctor --</option>
                        {doctors.map(doctor => (
                            <option key={doctor.id} value={doctor.id}>
                                {doctor.name} - {doctor.specialty}
                            </option>
                        ))}
                    </select>
                </div>

                {selectedDoctor && (
                    <div className="form-group">
                        <label>Select Shift *</label>
                        <select
                            value={selectedShift}
                            onChange={(e) => setSelectedShift(e.target.value)}
                            required
                        >
                            <option value="">-- Choose a shift --</option>
                            {shifts.map(shift => (
                                <option key={shift.id} value={shift.id}>
                                    {shift.date} - {shift.shiftType.toUpperCase()} ({shift.startTime} - {shift.endTime})
                                </option>
                            ))}
                        </select>
                        {shifts.length === 0 && (
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.5rem' }}>
                                No shifts available for this doctor
                            </p>
                        )}
                    </div>
                )}

                <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={loading}
                    style={{ width: '100%' }}
                >
                    {loading ? 'Booking...' : 'Book Appointment'}
                </button>
            </form>
        </div>
    );
};

export default BookAppointment;
