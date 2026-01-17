import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
    const { user, logout, isAuthenticated } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    if (!isAuthenticated()) {
        return null; // Don't show navbar on auth pages
    }

    return (
        <nav className="navbar">
            <h1>🏥 Doctor Assis</h1>

            <div className="navbar-right">
                <span>Welcome, {user?.name}</span>
                <span className="badge badge-info" style={{ marginLeft: '0.5rem' }}>
                    {user?.role?.toUpperCase()}
                </span>

                {/* Role-based navigation */}
                {user?.role === 'patient' && (
                    <>
                        <Link to="/patient/symptom-checker" className="btn btn-secondary btn-small">
                            Symptom Checker
                        </Link>
                        <Link to="/patient/book-appointment" className="btn btn-secondary btn-small">
                            Book Appointment
                        </Link>
                        <Link to="/patient/queue-status" className="btn btn-secondary btn-small">
                            Queue Status
                        </Link>
                    </>
                )}

                {user?.role === 'doctor' && (
                    <Link to="/doctor/dashboard" className="btn btn-secondary btn-small">
                        Dashboard
                    </Link>
                )}

                {user?.role === 'admin' && (
                    <>
                        <Link to="/admin/dashboard" className="btn btn-secondary btn-small">
                            Dashboard
                        </Link>
                        <Link to="/admin/analytics" className="btn btn-secondary btn-small">
                            Analytics
                        </Link>
                    </>
                )}

                <button onClick={handleLogout} className="btn btn-danger btn-small">
                    Logout
                </button>
            </div>
        </nav>
    );
};

export default Navbar;
