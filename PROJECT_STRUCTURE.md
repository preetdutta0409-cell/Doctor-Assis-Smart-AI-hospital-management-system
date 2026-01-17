# Project Structure - Doctor Assis

This document explains the purpose of each file and directory in the project.

## 📁 Root Directory

```
doctor-assis/
├── backend/          # Node.js + Express backend
├── frontend/         # React frontend
├── README.md         # Project overview
├── SETUP_GUIDE.md    # Setup instructions
└── PROJECT_STRUCTURE.md  # This file
```

---

## 🔙 Backend Structure

### `backend/config/`
**Purpose**: Configuration files for external services

- **`firestore.js`**: Initializes Firebase Admin SDK and connects to Firestore database
- **`serviceAccountKey.json`**: Firebase credentials (YOU MUST ADD THIS - see SETUP_GUIDE.md)

### `backend/services/`
**Purpose**: Business logic and reusable services

- **`symptomAnalyzer.js`**: Rule-based symptom analysis logic
  - Contains keyword matching rules for common conditions
  - Assigns severity levels (low/medium/high)
  - Returns medical advice based on symptoms
  - NO external API calls - all logic is local
  
- **`queueEstimator.js`**: Queue time calculation logic
  - Calculates wait time based on severity levels
  - Low: 5 min, Medium: 10 min, High: 20 min
  - Adds 5-minute buffer between patients
  - Recalculates queue when patients are added/removed

### `backend/controllers/`
**Purpose**: Handle HTTP requests and responses

- **`authController.js`**: User authentication
  - Patient registration
  - Login for all roles (patient/doctor/admin)
  - JWT token generation
  - Password hashing with bcrypt

- **`doctorController.js`**: Doctor operations
  - Get all doctors (for patient booking)
  - Get doctor's queue
  - Update appointment status
  - Add prescriptions and notes
  - Create/delete doctors (admin only)

- **`shiftController.js`**: Shift management
  - Create shifts with time slots
  - Shift types: morning/evening/night/custom
  - Get shifts by doctor or date
  - Update/delete shifts (admin only)

- **`appointmentController.js`**: Appointment management
  - Book appointments with symptom analysis
  - Get patient's appointments
  - Calculate estimated wait time
  - Update analytics when booking

- **`analyticsController.js`**: Analytics and reporting
  - Patients per day data
  - OPD load by hour
  - Appointments per doctor
  - Average waiting time
  - Live queue status
  - Patient reassignment (admin)

### `backend/routes/`
**Purpose**: Define API endpoints and route to controllers

- **`authRoutes.js`**: `/api/auth/*`
  - POST `/register` - Patient registration
  - POST `/login` - Login
  - GET `/profile` - Get user profile (protected)

- **`doctorRoutes.js`**: `/api/doctors/*`
  - GET `/` - Get all doctors
  - GET `/:id` - Get doctor by ID
  - GET `/queue` - Get doctor's queue (doctor only)
  - PUT `/appointment/:id` - Update appointment (doctor only)
  - POST `/` - Create doctor (admin only)
  - DELETE `/:id` - Delete doctor (admin only)

- **`shiftRoutes.js`**: `/api/shifts/*`
  - GET `/` - Get all shifts
  - GET `/doctor/:doctorId` - Get shifts by doctor
  - GET `/date/:date` - Get shifts by date
  - POST `/` - Create shift (admin only)
  - PUT `/:id` - Update shift (admin only)
  - DELETE `/:id` - Delete shift (admin only)

- **`appointmentRoutes.js`**: `/api/appointments/*`
  - POST `/` - Book appointment (patient only)
  - GET `/my-appointments` - Get patient's appointments
  - POST `/analyze-symptoms` - Analyze symptoms with AI
  - GET `/:id` - Get appointment by ID

- **`analyticsRoutes.js`**: `/api/analytics/*` (admin only)
  - GET `/patients-per-day`
  - GET `/opd-load-by-hour`
  - GET `/appointments-per-doctor`
  - GET `/average-waiting-time`
  - GET `/appointments` - Get all appointments
  - GET `/live-queue-status` - Get live queue per doctor
  - POST `/reassign-patient` - Reassign patient to different doctor

### `backend/middleware/`
**Purpose**: Request processing middleware

- **`authMiddleware.js`**: Authentication and authorization
  - `authenticateToken`: Verifies JWT token
  - `authorizeRole`: Checks if user has required role
  - Protects routes based on user role

### Root Backend Files

- **`server.js`**: Main Express server
  - Sets up middleware (CORS, JSON parser)
  - Mounts all routes
  - Error handling
  - Starts server on port 5000

- **`package.json`**: Dependencies and scripts
  - Dependencies: express, cors, firebase-admin, bcryptjs, jsonwebtoken, dotenv
  - Scripts: `npm start`, `npm run dev`

- **`.env`**: Environment variables
  - PORT, JWT_SECRET, GOOGLE_APPLICATION_CREDENTIALS

- **`.env.example`**: Template for .env file

- **`seed.js`**: Database seeding script
  - Creates test users (admin, doctors, patient)
  - Creates initial shifts
  - Sets up analytics collection

---

## 🎨 Frontend Structure

### `frontend/src/pages/`
**Purpose**: Main application pages

#### Authentication Pages
- **`Login.jsx`**: Universal login for all roles, redirects based on role
- **`PatientRegister.jsx`**: Patient registration form

#### Patient Pages (`patient/`)
- **`SymptomChecker.jsx`**: Chat-like symptom analysis interface
  - Interactive chat UI
  - Calls rule-based symptom analyzer
  - Shows condition, severity, and advice
  - Button to book appointment

- **`BookAppointment.jsx`**: Appointment booking
  - Select doctor from list
  - Select available shift
  - Automatically uses symptoms from symptom checker
  - Shows estimated wait time after booking

- **`QueueStatus.jsx`**: View appointments and queue status
  - Shows current queue number
  - Estimated wait time
  - View prescriptions (after consultation)
  - Auto-refreshes every 30 seconds

#### Doctor Pages (`doctor/`)
- **`DoctorDashboard.jsx`**: Doctor's queue management
  - Today's queue with patient details
  - Mark patients as "in-progress" or "done"
  - Add prescriptions and notes
  - View patient symptoms and analysis
  - Auto-refreshes every 30 seconds

#### Admin Pages (`admin/`)
- **`AdminDashboard.jsx`**: Admin home with navigation cards
  - Links to all admin features
  - Quick overview

- **`ManageDoctors.jsx`**: Doctor account management
  - Create new doctor accounts
  - View all doctors
  - Delete doctors
  - Form with name, email, password, specialty

- **`ManageShifts.jsx`**: Shift scheduling
  - Create shifts for doctors
  - Morning/Evening/Night/Custom time slots
  - View all shifts in table
  - Delete shifts

- **`OPDControl.jsx`**: OPD flow control dashboard
  - Live queue status per doctor
  - Reassign patients between doctors
  - Statistics (total patients, avg queue length)
  - Auto-refreshes every 15 seconds

- **`Analytics.jsx`**: Analytics dashboard with charts
  - **4 Charts using Chart.js:**
    1. Patients per day (Line chart)
    2. OPD load by hour (Bar chart)
    3. Appointments per doctor (Bar chart)
    4. Average waiting time (Line chart)
  - All charts styled for dark theme

### `frontend/src/components/`
**Purpose**: Reusable UI components

- **`Navbar.jsx`**: Navigation bar
  - Shows user name and role
  - Role-based navigation links
  - Logout button
  - Hidden on auth pages

- **`ProtectedRoute.jsx`**: Route protection component
  - Checks if user is authenticated
  - Verifies user has required role
  - Redirects to appropriate page if unauthorized

### `frontend/src/context/`
**Purpose**: React context for global state

- **`AuthContext.jsx`**: Authentication state management
  - Stores user data and token
  - Login/logout functions
  - Role checking utilities
  - Persists auth to localStorage

### `frontend/src/services/`
**Purpose**: External service integrations

- **`api.js`**: Axios API client
  - Axios instance with base URL
  - Request interceptor: adds JWT token to headers
  - Response interceptor: handles 401 errors
  - Organized API functions for all endpoints

### Root Frontend Files

- **`App.jsx`**: Main application component
  - React Router setup
  - All route definitions
  - Protected routes for each role
  - Wraps everything in AuthProvider

- **`main.jsx`**: React entry point
  - Renders App component to DOM

- **`index.css`**: Global styles
  - Modern dark theme with gradients
  - CSS variables for colors
  - Reusable component styles (buttons, cards, forms)
  - Responsive design
  - Chat interface styles
  - Chart container styles

- **`index.html`**: HTML entry point

- **`vite.config.js`**: Vite configuration
  - React plugin
  - Dev server on port 5173
  - Proxy `/api` to backend (port 5000)

- **`package.json`**: Frontend dependencies
  - Dependencies: react, react-router-dom, axios, chart.js, react-chartjs-2
  - Dev dependencies: vite, @vitejs/plugin-react

---

## 🗄️ Firestore Collections

### `users`
**Structure**:
```javascript
{
  id: auto-generated,
  email: string,
  password: hashed string,
  name: string,
  role: 'patient' | 'doctor' | 'admin',
  phone: string,
  // Patient-specific:
  age: number,
  gender: string,
  // Doctor-specific:
  specialty: string,
  createdAt: timestamp
}
```

### `shifts`
**Structure**:
```javascript
{
  id: auto-generated,
  doctorId: string,
  doctorName: string,
  date: string (YYYY-MM-DD),
  shiftType: 'morning' | 'evening' | 'night' | 'custom',
  startTime: string (HH:MM),
  endTime: string (HH:MM),
  createdAt: timestamp
}
```

### `appointments`
**Structure**:
```javascript
{
  id: auto-generated,
  patientId: string,
  patientName: string,
  doctorId: string,
  doctorName: string,
  shiftId: string,
  symptoms: string,
  analyzedCondition: string,
  severity: 'low' | 'medium' | 'high',
  estimatedTime: number (minutes),
  estimatedWaitTime: number (minutes),
  queueNumber: number,
  status: 'waiting' | 'in-progress' | 'done',
  prescription: string,
  notes: string,
  createdAt: timestamp,
  completedAt: timestamp (optional)
}
```

### `analytics`
**Structure**:
```javascript
{
  id: date string (YYYY-MM-DD),
  date: string,
  patientsCount: number,
  appointmentsCount: number,
  totalWaitTime: number,
  appointmentsByHour: {
    [hour]: count
  },
  appointmentsByDoctor: {
    [doctorId]: count
  }
}
```

---

## 🔄 Data Flow

### Patient Booking Flow
1. Patient describes symptoms in **SymptomChecker**
2. Frontend calls `POST /api/appointments/analyze-symptoms`
3. Backend uses **symptomAnalyzer.js** (keyword matching)
4. Returns condition, severity, advice
5. Patient clicks "Book Appointment"
6. Frontend navigates to **BookAppointment** with symptoms
7. Patient selects doctor and shift
8. Frontend calls `POST /api/appointments`
9. Backend:
   - Analyzes symptoms again
   - Calculates queue position
   - Estimates wait time using **queueEstimator.js**
   - Saves to Firestore `appointments` collection
   - Updates `analytics` collection
10. Patient can view queue in **QueueStatus**

### Doctor Workflow
1. Doctor logs in, sees **DoctorDashboard**
2. Frontend calls `GET /api/doctors/queue`
3. Backend fetches today's appointments for this doctor
4. Doctor marks patient as "in-progress"
5. Doctor adds prescription and notes
6. Doctor marks as "done"
7. Frontend calls `PUT /api/doctors/appointment/:id`
8. Patient can now see prescription in **QueueStatus**

### Admin Analytics Flow
1. Admin navigates to **Analytics** page
2. Frontend makes 4 parallel API calls:
   - `GET /api/analytics/patients-per-day`
   - `GET /api/analytics/opd-load-by-hour`
   - `GET /api/analytics/appointments-per-doctor`
   - `GET /api/analytics/average-waiting-time`
3. Backend queries `analytics` collection
4. Returns formatted data for charts
5. Frontend renders charts using Chart.js

---

## 🛡️ Security

- **Password Hashing**: bcrypt with salt rounds
- **JWT Tokens**: Signed with secret, 24-hour expiry
- **Role-Based Access**: Middleware checks user role for each protected route
- **Protected Routes**: Frontend checks auth before rendering pages
- **Firestore Rules**: Should be configured in Firebase console

---

## 📝 Notes

- All "AI" features are **rule-based** - no external API calls
- Frontend and backend must run **simultaneously**
- Backend must have Firestore credentials to start
- Auto-refresh intervals prevent stale data
- Dark theme optimized for medical environment (reduced eye strain)
