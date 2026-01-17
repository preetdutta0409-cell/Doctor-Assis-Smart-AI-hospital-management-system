import { useState, useEffect } from 'react';
import { doctorAPI, shiftAPI } from '../../services/api';

const ManageShifts = () => {
    const [doctors, setDoctors] = useState([]);
    const [shifts, setShifts] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        doctorId: '',
        date: '',
        shiftType: 'morning',
        startTime: '',
        endTime: ''
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [doctorsRes, shiftsRes] = await Promise.all([
                doctorAPI.getAll(),
                shiftAPI.getAll()
            ]);
            setDoctors(doctorsRes.data.doctors);
            setShifts(shiftsRes.data.shifts);
            setError('');
        } catch (err) {
            setError('Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await shiftAPI.create(formData);
            alert('Shift created successfully');
            setFormData({
                doctorId: '',
                date: '',
                shiftType: 'morning',
                startTime: '',
                endTime: ''
            });
            setShowForm(false);
            await loadData();
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to create shift');
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this shift?')) return;

        try {
            await shiftAPI.delete(id);
            alert('Shift deleted successfully');
            await loadData();
        } catch (err) {
            alert('Failed to delete shift');
        }
    };

    if (loading) {
        return <div className="loading">Loading...</div>;
    }

    return (
        <div className="container">
            <h1 className="page-title">🕐 Manage Shifts</h1>

            {error && <div className="alert alert-error">{error}</div>}

            <div style={{ marginBottom: '2rem' }}>
                <button
                    className="btn btn-primary"
                    onClick={() => setShowForm(!showForm)}
                >
                    {showForm ? 'Cancel' : '+ Add New Shift'}
                </button>
            </div>

            {showForm && (
                <form onSubmit={handleSubmit} className="form">
                    <h3>Create New Shift</h3>

                    <div className="form-group">
                        <label>Doctor *</label>
                        <select
                            name="doctorId"
                            value={formData.doctorId}
                            onChange={handleChange}
                            required
                        >
                            <option value="">-- Select Doctor --</option>
                            {doctors.map(doctor => (
                                <option key={doctor.id} value={doctor.id}>
                                    {doctor.name} - {doctor.specialty}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Date *</label>
                        <input
                            type="date"
                            name="date"
                            value={formData.date}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Shift Type *</label>
                        <select
                            name="shiftType"
                            value={formData.shiftType}
                            onChange={handleChange}
                            required
                        >
                            <option value="morning">Morning (9:00 - 12:00)</option>
                            <option value="evening">Evening (12:00 - 17:00)</option>
                            <option value="night">Night (17:00 - 21:00)</option>
                            <option value="custom">Custom (specify times)</option>
                        </select>
                    </div>

                    {formData.shiftType === 'custom' && (
                        <>
                            <div className="form-group">
                                <label>Start Time *</label>
                                <input
                                    type="time"
                                    name="startTime"
                                    value={formData.startTime}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>End Time *</label>
                                <input
                                    type="time"
                                    name="endTime"
                                    value={formData.endTime}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </>
                    )}

                    <button type="submit" className="btn btn-success" style={{ width: '100%' }}>
                        Create Shift
                    </button>
                </form>
            )
            }

            <div className="card">
                <h3>All Shifts ({shifts.length})</h3>
                {shifts.length === 0 ? (
                    <p>No shifts found</p>
                ) : (
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Doctor</th>
                                <th>Date</th>
                                <th>Shift Type</th>
                                <th>Time</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {shifts.map(shift => (
                                <tr key={shift.id}>
                                    <td>{shift.doctorName}</td>
                                    <td>{shift.date}</td>
                                    <td>
                                        <span className="badge badge-info">
                                            {shift.shiftType.toUpperCase()}
                                        </span>
                                    </td>
                                    <td>{shift.startTime} - {shift.endTime}</td>
                                    <td>
                                        <button
                                            className="btn btn-danger btn-small"
                                            onClick={() => handleDelete(shift.id)}
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div >
    );
};

export default ManageShifts;
