import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { appointmentAPI, doctorAPI, shiftAPI } from '../../services/api';

const SymptomChecker = () => {
    const navigate = useNavigate();

    // Conversation state
    const [stage, setStage] = useState('symptom_input'); // symptom_input, analysis_shown, doctor_selection, shift_selection, booking_confirmation
    const [messages, setMessages] = useState([
        { type: 'ai', text: '👋 Hello! I\'m your health assistant. Please describe your symptoms in detail.' }
    ]);
    const [inputText, setInputText] = useState('');
    const [loading, setLoading] = useState(false);

    // Data state
    const [symptoms, setSymptoms] = useState('');
    const [analysis, setAnalysis] = useState(null);
    const [suggestedSpecialty, setSuggestedSpecialty] = useState('');
    const [doctors, setDoctors] = useState([]);
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [shifts, setShifts] = useState([]);
    const [selectedShift, setSelectedShift] = useState(null);
    const [bookedAppointment, setBookedAppointment] = useState(null);

    // Helper to add AI message
    const addAIMessage = (text, data = null) => {
        setMessages(prev => [...prev, { type: 'ai', text, data }]);
    };

    // Helper to add user message
    const addUserMessage = (text) => {
        setMessages(prev => [...prev, { type: 'user', text }]);
    };

    // Stage 1: Analyze symptoms
    const handleSendMessage = async () => {
        if (!inputText.trim()) return;

        const userSymptoms = inputText;
        addUserMessage(userSymptoms);
        setSymptoms(userSymptoms);
        setInputText('');
        setLoading(true);

        try {
            const response = await appointmentAPI.analyzeSymptoms(userSymptoms);
            const analysisData = response.data.analysis;
            setAnalysis(analysisData);

            // Get suggested specialty
            const specialty = getSuggestedSpecialty(analysisData.condition);
            setSuggestedSpecialty(specialty);

            const aiMessage = `📋 **Analysis:**

**Condition:** ${analysisData.condition}
**Severity:** ${analysisData.severity.toUpperCase()}
**Advice:** ${analysisData.advice}

💡 **Suggested Specialty:** ${specialty}

✅ Would you like to see available doctors for this condition?`;

            addAIMessage(aiMessage);
            setStage('analysis_shown');
        } catch (error) {
            addAIMessage('❌ Sorry, I couldn\'t analyze your symptoms. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    // Stage 2: Show doctors
    const handleShowDoctors = async () => {
        setLoading(true);
        addAIMessage('🔍 Finding available doctors for you...');

        try {
            const response = await doctorAPI.getAll();
            const allDoctors = response.data.doctors;

            // Filter doctors by specialty
            const matchingDoctors = allDoctors.filter(doc =>
                doc.specialty.toLowerCase().includes(suggestedSpecialty.toLowerCase()) ||
                suggestedSpecialty.toLowerCase().includes(doc.specialty.toLowerCase()) ||
                suggestedSpecialty === 'General Physician'
            );

            if (matchingDoctors.length === 0) {
                addAIMessage('❌ Sorry, no doctors are currently available for this specialty. Please try booking through the regular appointment system.');
                setStage('symptom_input');
            } else {
                setDoctors(matchingDoctors);
                addAIMessage('👨‍⚕️ Here are the available doctors. Please select one:', { type: 'doctors', doctors: matchingDoctors });
                setStage('doctor_selection');
            }
        } catch (error) {
            addAIMessage('❌ Sorry, I couldn\'t load the doctors. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    // Stage 3: Handle doctor selection
    const handleSelectDoctor = async (doctor) => {
        setSelectedDoctor(doctor);
        addUserMessage(`Selected: Dr. ${doctor.name} (${doctor.specialty})`);
        setLoading(true);
        addAIMessage('📅 Loading available shifts for Dr. ' + doctor.name + '...');

        try {
            const response = await shiftAPI.getByDoctor(doctor.id);
            const availableShifts = response.data.shifts;

            if (availableShifts.length === 0) {
                addAIMessage('❌ Sorry, no shifts are currently available for this doctor. Would you like to choose another doctor?');
                setStage('doctor_selection');
            } else {
                setShifts(availableShifts);
                addAIMessage('🕐 Here are the available shifts. Please select one:', { type: 'shifts', shifts: availableShifts });
                setStage('shift_selection');
            }
        } catch (error) {
            addAIMessage('❌ Sorry, I couldn\'t load the shifts. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    // Stage 4: Handle shift selection
    const handleSelectShift = (shift) => {
        setSelectedShift(shift);
        addUserMessage(`Selected: ${shift.date} - ${shift.shiftType.toUpperCase()} (${shift.startTime} - ${shift.endTime})`);
        addAIMessage('✅ Great! Ready to book your appointment. Please confirm to proceed.');
        setStage('booking_confirmation');
    };

    // Stage 5: Book appointment
    const handleConfirmBooking = async () => {
        setLoading(true);
        addAIMessage('⏳ Booking your appointment...');

        try {
            const response = await appointmentAPI.chatbotBook({
                doctorId: selectedDoctor.id,
                shiftId: selectedShift.id,
                symptoms: symptoms,
                analysis: analysis
            });

            const appointment = response.data.appointment;
            setBookedAppointment(appointment);

            const confirmMessage = `🎉 **Appointment Booked Successfully!**

**Doctor:** Dr. ${appointment.doctorName}
**Date:** ${selectedShift.date}
**Shift:** ${selectedShift.shiftType.toUpperCase()} (${selectedShift.startTime} - ${selectedShift.endTime})
**Queue Number:** ${appointment.queueNumber}
**Estimated Wait Time:** ${appointment.estimatedWaitTime} minutes

Your appointment has been confirmed. You can view your queue status anytime.`;

            addAIMessage(confirmMessage, { type: 'confirmation' });
            setStage('booked');
        } catch (error) {
            addAIMessage('❌ Sorry, I couldn\'t book the appointment. Please try again or use the regular booking system.');
        } finally {
            setLoading(false);
        }
    };

    // Helper: Get suggested specialty
    const getSuggestedSpecialty = (condition) => {
        const specialtyMap = {
            'Common Cold / Flu': 'General Physician',
            'Possible Cardiac Issue': 'Cardiologist',
            'Headache': 'General Physician',
            'Gastrointestinal Issue': 'Gastroenterologist',
            'Respiratory Distress': 'Pulmonologist',
            'Diabetes Related': 'Endocrinologist',
            'Hypertension': 'Cardiologist',
            'Physical Injury': 'General Physician',
            'Joint Pain / Arthritis': 'Orthopedic',
            'Back Pain': 'Orthopedic',
            'Skin Allergy / Rash': 'Dermatologist',
            'Dizziness / Vertigo': 'Neurologist',
            'General Health Concern': 'General Physician'
        };
        return specialtyMap[condition] || 'General Physician';
    };

    // Reset conversation
    const handleStartOver = () => {
        setStage('symptom_input');
        setMessages([
            { type: 'ai', text: '👋 Hello! I\'m your health assistant. Please describe your symptoms in detail.' }
        ]);
        setSymptoms('');
        setAnalysis(null);
        setSuggestedSpecialty('');
        setDoctors([]);
        setSelectedDoctor(null);
        setShifts([]);
        setSelectedShift(null);
        setBookedAppointment(null);
    };

    return (
        <div className="container">
            <h1 className="page-title">🤖 AI Symptom Checker & Booking</h1>

            <div className="alert alert-info">
                <strong>Note:</strong> This provides suggestions only, not diagnosis. Always consult a doctor for proper medical advice.
            </div>

            <div className="chat-container">
                <div className="chat-messages">
                    {messages.map((message, index) => (
                        <div key={index} className={`chat-message ${message.type}`}>
                            {message.text.split('\n').map((line, i) => (
                                <p key={i} style={{ marginBottom: i < message.text.split('\n').length - 1 ? '0.5rem' : 0 }}>
                                    {line}
                                </p>
                            ))}

                            {/* Render doctor cards inline */}
                            {message.data?.type === 'doctors' && (
                                <div style={{ marginTop: '1rem' }}>
                                    {message.data.doctors.map((doctor) => (
                                        <div
                                            key={doctor.id}
                                            onClick={() => handleSelectDoctor(doctor)}
                                            style={{
                                                border: '1px solid var(--border)',
                                                borderRadius: '8px',
                                                padding: '0.75rem',
                                                marginBottom: '0.5rem',
                                                cursor: 'pointer',
                                                backgroundColor: 'var(--surface)',
                                                transition: 'all 0.2s'
                                            }}
                                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--primary-light)'}
                                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--surface)'}
                                        >
                                            <strong>Dr. {doctor.name}</strong>
                                            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                                                {doctor.specialty}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Render shift cards inline */}
                            {message.data?.type === 'shifts' && (
                                <div style={{ marginTop: '1rem' }}>
                                    {message.data.shifts.map((shift) => (
                                        <div
                                            key={shift.id}
                                            onClick={() => handleSelectShift(shift)}
                                            style={{
                                                border: '1px solid var(--border)',
                                                borderRadius: '8px',
                                                padding: '0.75rem',
                                                marginBottom: '0.5rem',
                                                cursor: 'pointer',
                                                backgroundColor: 'var(--surface)',
                                                transition: 'all 0.2s'
                                            }}
                                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--primary-light)'}
                                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--surface)'}
                                        >
                                            <strong>{shift.date}</strong>
                                            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                                                {shift.shiftType.toUpperCase()}: {shift.startTime} - {shift.endTime}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                    {loading && (
                        <div className="chat-message ai">
                            <p>⏳ Processing...</p>
                        </div>
                    )}
                </div>

                <div className="chat-input-container">
                    {stage === 'symptom_input' && (
                        <>
                            <input
                                type="text"
                                placeholder="Describe your symptoms..."
                                value={inputText}
                                onChange={(e) => setInputText(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                                disabled={loading}
                            />
                            <button className="btn btn-primary" onClick={handleSendMessage} disabled={loading}>
                                Send
                            </button>
                        </>
                    )}

                    {stage === 'analysis_shown' && (
                        <div style={{ display: 'flex', gap: '0.5rem', width: '100%' }}>
                            <button
                                className="btn btn-primary"
                                onClick={handleShowDoctors}
                                disabled={loading}
                                style={{ flex: 1 }}
                            >
                                👨‍⚕️ Show Doctors
                            </button>
                            <button
                                className="btn btn-secondary"
                                onClick={handleStartOver}
                                disabled={loading}
                                style={{ flex: 1 }}
                            >
                                🔄 Start Over
                            </button>
                        </div>
                    )}

                    {stage === 'doctor_selection' && (
                        <div style={{ display: 'flex', gap: '0.5rem', width: '100%' }}>
                            <button
                                className="btn btn-secondary"
                                onClick={() => {
                                    addAIMessage('Please select a doctor from the list above.');
                                }}
                                disabled={loading}
                                style={{ flex: 1 }}
                            >
                                ↑ Select from above
                            </button>
                            <button
                                className="btn btn-secondary"
                                onClick={handleStartOver}
                                disabled={loading}
                                style={{ flex: 1 }}
                            >
                                🔄 Start Over
                            </button>
                        </div>
                    )}

                    {stage === 'shift_selection' && (
                        <div style={{ display: 'flex', gap: '0.5rem', width: '100%' }}>
                            <button
                                className="btn btn-secondary"
                                onClick={() => {
                                    setStage('doctor_selection');
                                    addAIMessage('Please choose a different doctor:', { type: 'doctors', doctors });
                                }}
                                disabled={loading}
                                style={{ flex: 1 }}
                            >
                                ← Choose Another Doctor
                            </button>
                            <button
                                className="btn btn-secondary"
                                onClick={handleStartOver}
                                disabled={loading}
                                style={{ flex: 1 }}
                            >
                                🔄 Start Over
                            </button>
                        </div>
                    )}

                    {stage === 'booking_confirmation' && (
                        <div style={{ display: 'flex', gap: '0.5rem', width: '100%' }}>
                            <button
                                className="btn btn-success"
                                onClick={handleConfirmBooking}
                                disabled={loading}
                                style={{ flex: 2 }}
                            >
                                ✅ Confirm Booking
                            </button>
                            <button
                                className="btn btn-secondary"
                                onClick={() => {
                                    setStage('shift_selection');
                                    addAIMessage('Please choose a different shift:', { type: 'shifts', shifts });
                                }}
                                disabled={loading}
                                style={{ flex: 1 }}
                            >
                                ← Back
                            </button>
                        </div>
                    )}

                    {stage === 'booked' && (
                        <div style={{ display: 'flex', gap: '0.5rem', width: '100%' }}>
                            <button
                                className="btn btn-primary"
                                onClick={() => navigate('/patient/queue-status')}
                                style={{ flex: 1 }}
                            >
                                📊 View Queue Status
                            </button>
                            <button
                                className="btn btn-secondary"
                                onClick={handleStartOver}
                                style={{ flex: 1 }}
                            >
                                🔄 New Consultation
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SymptomChecker;
