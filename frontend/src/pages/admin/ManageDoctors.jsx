import { useState, useEffect } from 'react';
import { doctorAPI } from '../../services/api';

const ManageDoctors = () => {
    const [doctors, setDoctors] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        phone: '',
        specialty: ''
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        loadDoctors();
    }, []);

    const loadDoctors = async () => {
        try {
            const response = await doctorAPI.getAll();
            setDoctors(response.data.doctors);
            setError('');
        } catch (err) {
            setError('Failed to load doctors');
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
            await doctorAPI.create(formData);
            alert('Doctor created successfully');
            setFormData({ name: '', email: '', password: '', phone: '', specialty: '' });
            setShowForm(false);
            await loadDoctors();
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to create doctor');
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this doctor?')) return;

        try {
            await doctorAPI.delete(id);
            alert('Doctor deleted successfully');
            await loadDoctors();
        } catch (err) {
            alert('Failed to delete doctor');
        }
    };

    if (loading) {
        return <div className="loading">Loading...</div>;
    }

    return (
        <div className="container">
            <h1 className="page-title">👨‍⚕️ Manage Doctors</h1>

            {error && <div className="alert alert-error">{error}</div>}

            <div style={{ marginBottom: '2rem' }}>
                <button
                    className="btn btn-primary"
                    onClick={() => setShowForm(!showForm)}
                >
                    {showForm ? 'Cancel' : '+ Add New Doctor'}
                </button>
            </div>

            {showForm && (
                <form onSubmit={handleSubmit} className="form">
                    <h3>Create New Doctor</h3>

                    <div className="form-group">
                        <label>Name *</label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Email *</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Password *</label>
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Phone</label>
                        <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="form-group">
                        <label>Specialty *</label>
                        <input
                            type="text"
                            name="specialty"
                            value={formData.specialty}
                            onChange={handleChange}
                            required
                            placeholder="e.g., General Medicine, Cardiology"
                        />
                    </div>

                    <button type="submit" className="btn btn-success" style={{ width: '100%' }}>
                        Create Doctor
                    </button>
                </form>
            )}

            <div className="card">
                <h3>All Doctors ({doctors.length})</h3>
                {doctors.length === 0 ? (
                    <p>No doctors found</p>
                ) : (
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Specialty</th>
                                <th>Phone</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {doctors.map(doctor => (
                                <tr key={doctor.id}>
                                    <td>{doctor.name}</td>
                                    <td>{doctor.email}</td>
                                    <td>{doctor.specialty}</td>
                                    <td>{doctor.phone || 'N/A'}</td>
                                    <td>
                                        <button
                                            className="btn btn-danger btn-small"
                                            onClick={() => handleDelete(doctor.id)}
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
        </div>
    );
};

export default ManageDoctors;
