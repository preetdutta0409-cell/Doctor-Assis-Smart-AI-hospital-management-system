import { useState, useEffect } from 'react';
import { Line, Bar } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend
} from 'chart.js';
import { analyticsAPI } from '../../services/api';

// Register Chart.js components
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend
);

const Analytics = () => {
    const [patientsPerDay, setPatientsPerDay] = useState([]);
    const [opdLoadByHour, setOpdLoadByHour] = useState([]);
    const [appointmentsPerDoctor, setAppointmentsPerDoctor] = useState([]);
    const [averageWaitingTime, setAverageWaitingTime] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        loadAnalytics();
    }, []);

    const loadAnalytics = async () => {
        try {
            const [patientsRes, opdRes, doctorsRes, waitRes] = await Promise.all([
                analyticsAPI.getPatientsPerDay(7),
                analyticsAPI.getOPDLoadByHour(),
                analyticsAPI.getAppointmentsPerDoctor(),
                analyticsAPI.getAverageWaitingTime(7)
            ]);

            setPatientsPerDay(patientsRes.data.data);
            setOpdLoadByHour(opdRes.data.data);
            setAppointmentsPerDoctor(doctorsRes.data.data);
            setAverageWaitingTime(waitRes.data.data);
            setError('');
        } catch (err) {
            setError('Failed to load analytics');
        } finally {
            setLoading(false);
        }
    };

    // Chart options
    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                labels: {
                    color: '#cbd5e1'
                }
            }
        },
        scales: {
            x: {
                ticks: { color: '#cbd5e1' },
                grid: { color: '#475569' }
            },
            y: {
                ticks: { color: '#cbd5e1' },
                grid: { color: '#475569' }
            }
        }
    };

    // Patients Per Day Chart Data
    const patientsChartData = {
        labels: patientsPerDay.map(d => d.date),
        datasets: [
            {
                label: 'Patients',
                data: patientsPerDay.map(d => d.count),
                borderColor: '#6366f1',
                backgroundColor: 'rgba(99, 102, 241, 0.2)',
                tension: 0.4
            }
        ]
    };

    // OPD Load By Hour Chart Data
    const opdChartData = {
        labels: opdLoadByHour.map(d => d.hour),
        datasets: [
            {
                label: 'Appointments',
                data: opdLoadByHour.map(d => d.count),
                backgroundColor: 'rgba(139, 92, 246, 0.8)',
                borderColor: '#8b5cf6',
                borderWidth: 1
            }
        ]
    };

    // Appointments Per Doctor Chart Data
    const doctorChartData = {
        labels: appointmentsPerDoctor.map(d => d.doctorName),
        datasets: [
            {
                label: 'Appointments',
                data: appointmentsPerDoctor.map(d => d.count),
                backgroundColor: 'rgba(16, 185, 129, 0.8)',
                borderColor: '#10b981',
                borderWidth: 1
            }
        ]
    };

    // Average Waiting Time Chart Data
    const waitTimeChartData = {
        labels: averageWaitingTime.map(d => d.date),
        datasets: [
            {
                label: 'Wait Time (minutes)',
                data: averageWaitingTime.map(d => d.averageWaitTime),
                borderColor: '#f59e0b',
                backgroundColor: 'rgba(245, 158, 11, 0.2)',
                tension: 0.4
            }
        ]
    };

    if (loading) {
        return <div className="loading">Loading...</div>;
    }

    return (
        <div className="container">
            <h1 className="page-title">📊 Analytics Dashboard</h1>

            {error && <div className="alert alert-error">{error}</div>}

            <div className="grid grid-2">
                {/* Patients Per Day */}
                <div className="card">
                    <h3>📈 Patients Per Day (Last 7 Days)</h3>
                    <div style={{ height: '300px', marginTop: '1rem' }}>
                        <Line data={patientsChartData} options={chartOptions} />
                    </div>
                </div>

                {/* OPD Load By Hour */}
                <div className="card">
                    <h3>⏰ OPD Load By Hour (Today)</h3>
                    <div style={{ height: '300px', marginTop: '1rem' }}>
                        <Bar data={opdChartData} options={chartOptions} />
                    </div>
                </div>

                {/* Appointments Per Doctor */}
                <div className="card">
                    <h3>👨‍⚕️ Appointments Per Doctor (Today)</h3>
                    <div style={{ height: '300px', marginTop: '1rem' }}>
                        <Bar data={doctorChartData} options={chartOptions} />
                    </div>
                </div>

                {/* Average Waiting Time */}
                <div className="card">
                    <h3>⏱️ Average Waiting Time (Last 7 Days)</h3>
                    <div style={{ height: '300px', marginTop: '1rem' }}>
                        <Line data={waitTimeChartData} options={chartOptions} />
                    </div>
                </div>
            </div>

            <div style={{ textAlign: 'center', marginTop: '2rem' }}>
                <button className="btn btn-secondary" onClick={loadAnalytics}>
                    🔄 Refresh Analytics
                </button>
            </div>
        </div>
    );
};

export default Analytics;
