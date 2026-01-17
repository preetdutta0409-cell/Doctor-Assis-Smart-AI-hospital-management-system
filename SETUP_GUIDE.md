# 🏥 Doctor Assis - Setup Guide

## 🔥 Google Cloud Firestore Setup (CRITICAL)

Before running this application, you **MUST** set up Google Cloud Firestore. Follow these steps carefully:

### Step 1: Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click **"Create Project"** (or select an existing project)
3. Give your project a name (e.g., "doctor-assis")
4. Click **"Create"**

### Step 2: Enable Firestore Database

1. In your Google Cloud Console, navigate to **"Firestore Database"** from the left sidebar
2. Click **"Create Database"**
3. Choose **"Production mode"** or **"Test mode"** (Test mode is easier for development)
4. Select a location (choose one closest to you)
5. Click **"Create"**

### Step 3: Create a Service Account

1. In Google Cloud Console, go to **"IAM & Admin"** → **"Service Accounts"**
2. Click **"Create Service Account"**
3. Enter a name (e.g., "doctor-assis-service")
4. Click **"Create and Continue"**
5. For role, select **"Cloud Datastore User"** or **"Firebase Admin"**
6. Click **"Continue"** and then **"Done"**

### Step 4: Download JSON Credentials

1. Find your newly created service account in the list
2. Click on it to open details
3. Go to the **"Keys"** tab
4. Click **"Add Key"** → **"Create New Key"**
5. Select **"JSON"** format
6. Click **"Create"**
7. A JSON file will be downloaded automatically

### Step 5: Place the JSON File

1. Rename the downloaded JSON file to **`serviceAccountKey.json`**
2. Place it in the **`backend/config/`** directory of this project
   ```
   doctor-assis/
   └── backend/
       └── config/
           └── serviceAccountKey.json  ← PUT IT HERE
   ```

### Step 6: Configure Environment Variables

1. Copy the `.env.example` file to `.env`:
   ```bash
   cd backend
   copy .env.example .env
   ```

2. The `.env` file should contain:
   ```
   PORT=5000
   JWT_SECRET=your_jwt_secret_change_this_in_production
   GOOGLE_APPLICATION_CREDENTIALS=./config/serviceAccountKey.json
   ```

✅ **That's it!** Firestore is now configured.

---

## 📦 Backend Setup

### Prerequisites
- Node.js (v16 or higher)
- npm

### Installation Steps

1. Navigate to backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create `.env` file (see Step 6 above)

4. Start the server:
   ```bash
   npm start
   ```

   For development with auto-restart:
   ```bash
   npm run dev
   ```

5. Backend should be running on **http://localhost:5000**

You should see:
```
🏥 ===================================
   Doctor Assis Backend Server
   ===================================
   🚀 Server running on port 5000
   📡 API: http://localhost:5000/api
   💚 Health: http://localhost:5000/api/health
   ===================================
```

---

## 🎨 Frontend Setup

### Prerequisites
- Node.js (v16 or higher)
- npm

### Installation Steps

1. Open a **NEW terminal** (keep backend running)

2. Navigate to frontend directory:
   ```bash
   cd frontend
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Frontend should be running on **http://localhost:5173**

Open your browser and go to: **http://localhost:5173**

---

## 👥 Default Test Accounts

Since this is a fresh setup, you'll need to create accounts:

### Admin Account
You need to manually create an admin account in Firestore:

1. Go to [Firestore Console](https://console.firebase.google.com/)
2. Select your project
3. Go to **Firestore Database**
4. Click **"Start collection"**
5. Collection ID: `users`
6. Add a document with these fields:
   ```json
   {
     "email": "admin@test.com",
     "password": "$2a$10$XqKQvQwJZDqG8VzGJ0qJNO7rYZQXY3ZiGgqXV7.jD0mQSQvZqG8Ca",
     "name": "Admin User",
     "role": "admin",
     "createdAt": "2026-01-17T14:00:00.000Z"
   }
   ```
   (Password hash is for "password")

### Or Use the Seed Script (Easier)

We've included a seed script. Create `backend/seed.js`:
```javascript
// See the seed script provided in the backend folder
```

Run it:
```bash
cd backend
node seed.js
```

Then login with:
- **Admin**: admin@test.com / password
- **Doctor**: doctor@test.com / password  
- **Patient**: Register through the app

---

## ❓ Common Errors & Fixes

### Error: "Could not find serviceAccountKey.json"
**Fix**: Make sure you placed the JSON file in `backend/config/serviceAccountKey.json`

### Error: "permission-denied" in Firestore
**Fix**: 
- Check your Firestore rules
- Make sure your service account has correct permissions
- If using test mode, ensure rules allow read/write

### Frontend shows "Network Error"
**Fix**:
- Make sure backend is running on port 5000
- Check that you're accessing frontend on http://localhost:5173

### Port already in use
**Fix**:
- Backend (5000): Kill the process using port 5000
- Frontend (5173): Kill the process or change port in vite.config.js

---

## 🚀 Quick Start Summary

```bash
# Terminal 1 - Backend
cd doctor-assis/backend
npm install
npm start

# Terminal 2 - Frontend
cd doctor-assis/frontend
npm install
npm run dev
```

Then open: **http://localhost:5173**

---

## 📝 Notes

- ✅ **NO external AI API keys needed** - All "AI" features are rule-based
- ✅ **Only Firestore credentials required**
- ✅ **Run both backend and frontend simultaneously**
- ✅ **Backend API runs on port 5000**
- ✅ **Frontend runs on port 5173**

For more details, see [README.md](README.md) and [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md)
