import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Auth Pages
import Login from './pages/Login';
import PatientRegister from './pages/PatientRegister';

// Patient Pages
import SymptomChecker from './pages/patient/SymptomChecker';
import BookAppointment from './pages/patient/BookAppointment';
import QueueStatus from './pages/patient/QueueStatus';

// Doctor Pages
import DoctorDashboard from './pages/doctor/DoctorDashboard';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageDoctors from './pages/admin/ManageDoctors';
import ManageShifts from './pages/admin/ManageShifts';
import OPDControl from './pages/admin/OPDControl';
import Analytics from './pages/admin/Analytics';

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <div>
                    <Navbar />
                    <Routes>
                        {/* Public Routes */}
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<PatientRegister />} />

                        {/* Patient Routes */}
                        <Route
                            path="/patient/symptom-checker"
                            element={
                                <ProtectedRoute allowedRoles={['patient']}>
                                    <SymptomChecker />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/patient/book-appointment"
                            element={
                                <ProtectedRoute allowedRoles={['patient']}>
                                    <BookAppointment />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/patient/queue-status"
                            element={
                                <ProtectedRoute allowedRoles={['patient']}>
                                    <QueueStatus />
                                </ProtectedRoute>
                            }
                        />

                        {/* Doctor Routes */}
                        <Route
                            path="/doctor/dashboard"
                            element={
                                <ProtectedRoute allowedRoles={['doctor']}>
                                    <DoctorDashboard />
                                </ProtectedRoute>
                            }
                        />

                        {/* Admin Routes */}
                        <Route
                            path="/admin/dashboard"
                            element={
                                <ProtectedRoute allowedRoles={['admin']}>
                                    <AdminDashboard />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/admin/manage-doctors"
                            element={
                                <ProtectedRoute allowedRoles={['admin']}>
                                    <ManageDoctors />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/admin/manage-shifts"
                            element={
                                <ProtectedRoute allowedRoles={['admin']}>
                                    <ManageShifts />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/admin/opd-control"
                            element={
                                <ProtectedRoute allowedRoles={['admin']}>
                                    <OPDControl />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/admin/analytics"
                            element={
                                <ProtectedRoute allowedRoles={['admin']}>
                                    <Analytics />
                                </ProtectedRoute>
                            }
                        />

                        {/* Default Route */}
                        <Route path="/" element={<Navigate to="/login" />} />
                        <Route path="*" element={<Navigate to="/login" />} />
                    </Routes>
                </div>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;
