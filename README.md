# 🏥 Doctor Assis - Smart OPD & Healthcare Management System

A complete, working MVP of a Smart OPD (Outpatient Department) & Healthcare Management System with **Patient, Doctor, and Admin roles**, featuring **rule-based AI** symptom checking, queue management, shift scheduling, and analytics.

![Status](https://img.shields.io/badge/status-MVP%20Ready-success)
![Node](https://img.shields.io/badge/node-%3E%3D16.0.0-brightgreen)
![React](https://img.shields.io/badge/react-18.2.0-blue)
![Firestore](https://img.shields.io/badge/database-Firestore-orange)

---

## 🎯 Features

### 👤 Patient Features
- ✅ Register and login
- ✅ **AI Symptom Checker** (rule-based, chat interface)
- ✅ Book appointments with doctors
- ✅ View queue status and estimated wait time
- ✅ View prescriptions after consultation

### 🧑⚕️ Doctor Features
- ✅ Login and view today's queue
- ✅ See patient symptoms and analyzed conditions
- ✅ Mark patients as "in-progress" or "done"
- ✅ Add prescriptions and notes
- ✅ Real-time queue updates

### 🏥 Admin Features
- ✅ Create and manage doctor accounts
- ✅ Assign doctor shifts (Morning/Evening/Night/Custom)
- ✅ **OPD Flow Control Dashboard**
- ✅ Live queue monitoring per doctor
- ✅ Reassign patients between doctors
- ✅ **Analytics Dashboard with 4 Charts:**
  - Patients per day
  - OPD load by hour
  - Appointments per doctor
  - Average waiting time

### 🤖 "AI" Features (Rule-Based, NO API Keys)
- ✅ **Symptom Analyzer**: Keyword matching logic for conditions and severity
- ✅ **Queue Time Estimator**: Calculates wait time based on severity levels
  - Low severity → 5 min
  - Medium severity → 10 min
  - High severity → 20 min
  - +5 min buffer between patients

---

## 🧱 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18 + Vite |
| **Backend** | Node.js + Express |
| **Database** | Google Cloud Firestore |
| **Authentication** | JWT (JSON Web Tokens) |
| **Charts** | Chart.js + react-chartjs-2 |
| **Styling** | Custom CSS (Dark theme with gradients) |

---

## 📁 Project Structure

```
doctor-assis/
├── backend/
│   ├── config/
│   │   ├── firestore.js              # Firestore connection
│   │   └── serviceAccountKey.json    # ← Your Firebase credentials (YOU ADD THIS)
│   ├── services/
│   │   ├── symptomAnalyzer.js        # Rule-based symptom analysis
│   │   └── queueEstimator.js         # Queue time calculation
│   ├── controllers/
│   │   ├── authController.js         # Authentication logic
│   │   ├── doctorController.js       # Doctor operations
│   │   ├── shiftController.js        # Shift management
│   │   ├── appointmentController.js  # Appointment booking
│   │   └── analyticsController.js    # Charts & analytics
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── doctorRoutes.js
│   │   ├── shiftRoutes.js
│   │   ├── appointmentRoutes.js
│   │   └── analyticsRoutes.js
│   ├── middleware/
│   │   └── authMiddleware.js         # JWT verification & role checks
│   ├── .env.example
│   ├── package.json
│   └── server.js                     # Main server file
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── PatientRegister.jsx
│   │   │   ├── patient/
│   │   │   │   ├── SymptomChecker.jsx
│   │   │   │   ├── BookAppointment.jsx
│   │   │   │   └── QueueStatus.jsx
│   │   │   ├── doctor/
│   │   │   │   └── DoctorDashboard.jsx
│   │   │   └── admin/
│   │   │       ├── AdminDashboard.jsx
│   │   │       ├── ManageDoctors.jsx
│   │   │       ├── ManageShifts.jsx
│   │   │       ├── OPDControl.jsx
│   │   │       └── Analytics.jsx
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── services/
│   │   │   └── api.js                # Axios API client
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css                 # Modern dark theme styling
│   ├── package.json
│   ├── vite.config.js
│   └── index.html
│
├── SETUP_GUIDE.md                    # ← START HERE!
├── README.md                         # This file
└── PROJECT_STRUCTURE.md              # Detailed file explanations
```

---

## 🚀 Quick Start

### 1️⃣ **Setup Firestore** (REQUIRED)
Follow the detailed instructions in **[SETUP_GUIDE.md](SETUP_GUIDE.md)**

### 2️⃣ **Install & Run Backend**
```bash
cd backend
npm install
npm start
```

### 3️⃣ **Install & Run Frontend**
```bash
cd frontend
npm install
npm run dev
```

### 4️⃣ **Access the Application**
Open your browser: **http://localhost:5173**

---

## 📊 Firestore Collections

| Collection | Purpose |
|-----------|---------|
| `users` | Patient, Doctor, Admin accounts |
| `shifts` | Doctor shift schedules |
| `appointments` | Patient appointments with queue info |
| `analytics` | Daily statistics for charts |

---

## 🔐 API Endpoints

### Authentication
- `POST /api/auth/register` - Register patient
- `POST /api/auth/login` - Login (all roles)
- `GET /api/auth/profile` - Get user profile

### Doctors
- `GET /api/doctors` - Get all doctors
- `POST /api/doctors` - Create doctor (admin)
- `GET /api/doctors/queue` - Get doctor's queue
- `PUT /api/doctors/appointment/:id` - Update appointment status

### Shifts
- `POST /api/shifts` - Create shift (admin)
- `GET /api/shifts` - Get all shifts
- `GET /api/shifts/doctor/:doctorId` - Get shifts by doctor
- `DELETE /api/shifts/:id` - Delete shift (admin)

### Appointments
- `POST /api/appointments` - Book appointment
- `GET /api/appointments/my-appointments` - Get patient's appointments
- `POST /api/appointments/analyze-symptoms` - Analyze symptoms (rule-based AI)

### Analytics (Admin)
- `GET /api/analytics/patients-per-day`
- `GET /api/analytics/opd-load-by-hour`
- `GET /api/analytics/appointments-per-doctor`
- `GET /api/analytics/average-waiting-time`
- `GET /api/analytics/live-queue-status`
- `POST /api/analytics/reassign-patient`

---

## 🎨 Screenshots

*(Coming soon - Add screenshots of your running app)*

---

## ✅ What Makes This Special

1. **✅ Complete MVP** - All features working, not just stubs
2. **✅ No External AI APIs** - Rule-based logic, runs entirely locally
3. **✅ Real Database** - Uses Google Firestore for persistence
4. **✅ Role-Based Access** - Proper auth and authorization
5. **✅ Modern UI** - Dark theme with gradients and animations
6. **✅ Charts & Analytics** - Real-time data visualization
7. **✅ Student-Friendly** - Clear code structure and documentation

---

## 🛠️ Development

### Backend Development
```bash
cd backend
npm run dev  # Uses nodemon for auto-restart
```

### Frontend Development
```bash
cd frontend
npm run dev  # Vite hot-reload
```

### Build for Production
```bash
cd frontend
npm run build
```

---

## 📝 Environment Variables

### Backend `.env`
```
PORT=5000
JWT_SECRET=your_secret_key_change_in_production
GOOGLE_APPLICATION_CREDENTIALS=./config/serviceAccountKey.json
```

---

## 🐛 Troubleshooting

See [SETUP_GUIDE.md](SETUP_GUIDE.md) → Common Errors & Fixes section

---

## 📚 Further Reading

- [SETUP_GUIDE.md](SETUP_GUIDE.md) - Step-by-step setup instructions
- [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) - Detailed file-by-file explanation

---

## 👨‍💻 Created By

Built as a complete MVP for Smart OPD & Healthcare Management System

---

## 📄 License

MIT License - Feel free to use this for learning and development

---

## 🙏 Acknowledgments

- React team for the awesome library
- Google Cloud for Firestore
- Chart.js for beautiful charts
- Express.js for the robust backend framework

---

**🏥 Doctor Assis - Making Healthcare Management Smart & Simple**
