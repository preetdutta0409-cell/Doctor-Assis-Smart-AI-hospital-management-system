import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
    const { user, isAuthenticated, loading } = useAuth();

    if (loading) {
        return <div className="loading">Loading...</div>;
    }

    if (!isAuthenticated()) {
        return <Navigate to="/login" />;
    }

    if (allowedRoles && !allowedRoles.includes(user?.role)) {
        // Redirect to appropriate dashboard based on role
        if (user?.role === 'patient') {
            return <Navigate to="/patient/symptom-checker" />;
        } else if (user?.role === 'doctor') {
            return <Navigate to="/doctor/dashboard" />;
        } else if (user?.role === 'admin') {
            return <Navigate to="/admin/dashboard" />;
        }
        return <Navigate to="/login" />;
    }

    return children;
};

export default ProtectedRoute;
