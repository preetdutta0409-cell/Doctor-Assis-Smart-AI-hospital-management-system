# Docker Setup for Doctor Assis

This guide explains how to run the Doctor Assis application using Docker.

## Prerequisites

- Docker Desktop installed ([Download here](https://www.docker.com/products/docker-desktop))
- Docker Compose (included with Docker Desktop)

## Quick Start

### 1. Set Up Environment Variables

Make sure you have a `.env` file in the `backend` directory with your configuration:

```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env` with your actual credentials (Firebase, Gemini API, etc.)

### 2. Build and Run with Docker Compose

```bash
# Build and start all services
docker-compose up --build

# Or run in detached mode (background)
docker-compose up -d --build
```

### 3. Access the Application

- **Frontend**: http://localhost:8080
- **Backend API**: http://localhost:5000

### 4. Stop the Application

```bash
# Stop services
docker-compose down

# Stop and remove volumes
docker-compose down -v
```

## Individual Service Commands

### Build Individual Services

```bash
# Build backend only
docker-compose build backend

# Build frontend only
docker-compose build frontend
```

### Run Individual Services

```bash
# Run only backend
docker-compose up backend

# Run only frontend
docker-compose up frontend
```

## Development Mode

For development with hot-reload, you can modify the docker-compose.yml to mount your source code:

```yaml
volumes:
  - ./backend:/app
  - /app/node_modules
```

Then run:

```bash
docker-compose up
```

## Production Deployment

### Build Production Images

```bash
docker-compose build --no-cache
```

### Tag and Push to Registry

```bash
# Tag images
docker tag doctor-assis-backend:latest your-registry/doctor-assis-backend:latest
docker tag doctor-assis-frontend:latest your-registry/doctor-assis-frontend:latest

# Push to registry
docker push your-registry/doctor-assis-backend:latest
docker push your-registry/doctor-assis-frontend:latest
```

## Troubleshooting

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
```

### Rebuild from Scratch

```bash
docker-compose down -v
docker-compose build --no-cache
docker-compose up
```

### Check Running Containers

```bash
docker-compose ps
```

### Execute Commands Inside Containers

```bash
# Backend shell
docker-compose exec backend sh

# Frontend shell
docker-compose exec frontend sh
```

## Environment Variables

### Backend (.env)

Required environment variables for the backend:

```env
PORT=5000
NODE_ENV=production

# Firebase
GOOGLE_APPLICATION_CREDENTIALS=./config/serviceAccountKey.json

# Gemini API (optional)
GEMINI_API_KEY=your_gemini_api_key_here
```

### Frontend

The frontend uses build-time environment variables defined in `vite.config.js`:

```env
VITE_API_URL=http://localhost:5000
```

## Clean Up

Remove all containers, networks, and images:

```bash
# Stop and remove containers
docker-compose down

# Remove all unused images
docker image prune -a

# Remove all unused volumes
docker volume prune
```

## Notes

- The backend runs on port 5000
- The frontend runs on port 8080 (using nginx)
- Both services are connected via a custom Docker network
- Firestore is used as the database (no MongoDB container needed)
- Make sure `serviceAccountKey.json` exists in `backend/config/` before building
