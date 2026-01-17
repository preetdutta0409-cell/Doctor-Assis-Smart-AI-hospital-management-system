import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const AdminDashboard = () => {
    const { user } = useAuth();

    return (
        <div className="container">
            <h1 className="page-title">🏥 Admin Dashboard</h1>

            <div className="alert alert-info">
                Welcome, {user?.name}! Manage your OPD operations from here.
            </div>

            <div className="grid grid-3">
                <Link to="/admin/manage-doctors" className="card" style={{ textDecoration: 'none', cursor: 'pointer', transition: 'transform 0.2s' }}>
                    <h3 style={{ fontSize: '3rem', textAlign: 'center' }}>👨‍⚕️</h3>
                    <h3 style={{ textAlign: 'center' }}>Manage Doctors</h3>
                    <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
                        Create, view, and manage doctor accounts
                    </p>
                </Link>

                <Link to="/admin/manage-shifts" className="card" style={{ textDecoration: 'none', cursor: 'pointer', transition: 'transform 0.2s' }}>
                    <h3 style={{ fontSize: '3rem', textAlign: 'center' }}>🕐</h3>
                    <h3 style={{ textAlign: 'center' }}>Manage Shifts</h3>
                    <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
                        Assign and manage doctor shifts
                    </p>
                </Link>

                <Link to="/admin/opd-control" className="card" style={{ textDecoration: 'none', cursor: 'pointer', transition: 'transform 0.2s' }}>
                    <h3 style={{ fontSize: '3rem', textAlign: 'center' }}>🎛️</h3>
                    <h3 style={{ textAlign: 'center' }}>OPD Flow Control</h3>
                    <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
                        Monitor live queues and reassign patients
                    </p>
                </Link>

                <Link to="/admin/analytics" className="card" style={{ textDecoration: 'none', cursor: 'pointer', transition: 'transform 0.2s' }}>
                    <h3 style={{ fontSize: '3rem', textAlign: 'center' }}>📊</h3>
                    <h3 style={{ textAlign: 'center' }}>Analytics</h3>
                    <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
                        View charts and performance metrics
                    </p>
                </Link>
            </div>
        </div>
    );
};

export default AdminDashboard;
