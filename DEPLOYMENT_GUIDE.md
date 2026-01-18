# 🚀 Deploying Doctor Assis to Google Cloud Run

This guide walks you through deploying both the backend and frontend to Google Cloud Run with HTTPS.

## 📋 Prerequisites

1. **Google Cloud Account** with billing enabled
2. **Google Cloud CLI (gcloud)** installed: https://cloud.google.com/sdk/docs/install
3. **Docker Desktop** installed and running
4. **Firestore Database** already set up (you have this ✅)

---

## 🔧 Step 1: Install & Configure Google Cloud CLI

### Install gcloud CLI

**Windows:**
Download and install from: https://cloud.google.com/sdk/docs/install

**Verify installation:**
```bash
gcloud --version
```

### Login and Set Project

```bash
# Login to your Google account
gcloud auth login

# Set your project (replace with your project ID)
gcloud config set project doctorassisv3

# Enable required APIs
gcloud services enable run.googleapis.com
gcloud services enable containerregistry.googleapis.com
gcloud services enable cloudbuild.googleapis.com
```

---

> [!NOTE]
> **Dockerfiles Created**: Production-ready Dockerfiles have been created in both `backend/` and `frontend/` directories. These are required for Cloud Run deployment.

---

## 🔙 Step 2: Deploy Backend to Cloud Run

### 2.1 Prepare Backend

Navigate to backend directory:
```bash
cd doctor-assis/backend
```

### 2.2 Create Production Environment Variables

The Firestore credentials are already in your service account JSON file, so you just need to set the JWT secret:

### 2.3 Build and Deploy Backend

```bash
# Build the container image
gcloud builds submit --tag gcr.io/doctorassisv3/backend

# Deploy to Cloud Run
gcloud run deploy doctor-assis-backend \
  --image gcr.io/doctorassisv3/backend \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars="JWT_SECRET=your_production_secret_change_me_12345" \
  --port 5000 \
  --memory 512Mi \
  --max-instances 10
```

**Note the URL** that's returned (e.g., `https://doctor-assis-backend-xxx.run.app`)

---

## 🎨 Step 3: Deploy Frontend to Cloud Run

### 3.1 Update API URL in Frontend

Before deploying, update the frontend to use your backend URL:

Edit `frontend/src/services/api.js`:
```javascript
const api = axios.create({
  baseURL: 'https://doctor-assis-backend-xxx.run.app/api', // ← Your backend URL
  headers: {
    'Content-Type': 'application/json'
  }
});
```

### 3.2 Build and Deploy Frontend

```bash
cd ../frontend

# Build the container image
gcloud builds submit --tag gcr.io/doctorassisv3/frontend

# Deploy to Cloud Run
gcloud run deploy doctor-assis-frontend \
  --image gcr.io/doctorassisv3/frontend \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --port 8080 \
  --memory 256Mi \
  --max-instances 10
```

**Note the URL** (e.g., `https://doctor-assis-frontend-xxx.run.app`)

---

## 🌐 Step 4: Update CORS Settings

Update your backend's CORS configuration to allow requests from your frontend URL.

Edit `backend/server.js`:
```javascript
const cors = require('cors');

app.use(cors({
  origin: 'https://doctor-assis-frontend-xxx.run.app', // Your frontend URL
  credentials: true
}));
```

Then redeploy backend:
```bash
cd ../backend
gcloud builds submit --tag gcr.io/doctorassisv3/backend
gcloud run deploy doctor-assis-backend \
  --image gcr.io/doctorassisv3/backend \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars="JWT_SECRET=your_production_secret_change_me_12345"
```

---

## ✅ Step 5: Verify Deployment

1. **Open Frontend URL** in your browser: `https://doctor-assis-frontend-xxx.run.app`
2. **Login** with test credentials:
   - Admin: admin@test.com / password
   - Doctor: doctor@test.com / password
3. **Test all features** to ensure everything works

---

## 🔒 Step 6: Secure Your Application (Production)

### Update Firestore Security Rules

Go to: https://console.firebase.google.com/project/doctorassisv3/firestore/rules

Change from test mode to production rules:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Only authenticated users can read/write
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### Enable Cloud Run Authentication (Optional)

If you want to restrict access:
```bash
gcloud run services update doctor-assis-backend \
  --no-allow-unauthenticated

gcloud run services update doctor-assis-frontend \
  --no-allow-unauthenticated
```

---

## 💰 Step 7: Cost Optimization

Cloud Run pricing is pay-per-use:
- **Free tier**: 2 million requests/month
- **Costs**: ~$0.40 per million requests

**To minimize costs:**
```bash
# Set minimum instances to 0
gcloud run services update doctor-assis-backend --min-instances=0
gcloud run services update doctor-assis-frontend --min-instances=0

# Set timeout
gcloud run services update doctor-assis-backend --timeout=60
```

---

## 🔄 Step 8: Update & Redeploy

Whenever you make changes:

**Backend:**
```bash
cd backend
gcloud builds submit --tag gcr.io/doctorassisv3/backend
gcloud run deploy doctor-assis-backend --image gcr.io/doctorassisv3/backend
```

**Frontend:**
```bash
cd frontend
gcloud builds submit --tag gcr.io/doctorassisv3/frontend
gcloud run deploy doctor-assis-frontend --image gcr.io/doctorassisv3/frontend
```

---

## 🌍 Step 9: Custom Domain (Optional)

To use your own domain (e.g., `doctor-assis.com`):

```bash
# Map domain to frontend
gcloud run domain-mappings create \
  --service doctor-assis-frontend \
  --domain doctor-assis.com \
  --region us-central1

# Map domain to backend
gcloud run domain-mappings create \
  --service doctor-assis-backend \
  --domain api.doctor-assis.com \
  --region us-central1
```

Then update your domain's DNS records as instructed by Google Cloud.

---

## 📊 Monitoring & Logs

**View logs:**
```bash
# Backend logs
gcloud run services logs read doctor-assis-backend --region us-central1

# Frontend logs
gcloud run services logs read doctor-assis-frontend --region us-central1
```

**Cloud Console:**
- Logs: https://console.cloud.google.com/run/detail/us-central1/doctor-assis-backend/logs
- Metrics: https://console.cloud.google.com/run/detail/us-central1/doctor-assis-backend/metrics

---

## 🎯 Quick Reference Commands

```bash
# List all Cloud Run services
gcloud run services list

# Get service details
gcloud run services describe doctor-assis-backend --region us-central1

# Delete a service
gcloud run services delete doctor-assis-backend --region us-central1

# View all deployed revisions
gcloud run revisions list --service doctor-assis-backend --region us-central1
```

---

## ❗ Troubleshooting

### Backend returns 500 errors
- Check logs: `gcloud run services logs read doctor-assis-backend`
- Verify Firestore credentials are correct
- Check environment variables are set

### Frontend can't connect to backend
- Verify API URL in `api.js` is correct
- Check CORS settings in backend
- Ensure both services are `--allow-unauthenticated`

### Build fails
- Check Dockerfile syntax
- Verify all files are present
- Check `.dockerignore` isn't excluding needed files

---

## ✨ Summary

After deployment, you'll have:
- ✅ **Backend**: `https://doctor-assis-backend-xxx.run.app` (HTTPS!)
- ✅ **Frontend**: `https://doctor-assis-frontend-xxx.run.app` (HTTPS!)
- ✅ **Database**: Firestore (already set up)
- ✅ **Auto-scaling**: Scales to zero when not in use
- ✅ **Free tier**: 2M requests/month free
- ✅ **SSL/TLS**: Automatic HTTPS

**Your app is now production-ready!** 🚀
