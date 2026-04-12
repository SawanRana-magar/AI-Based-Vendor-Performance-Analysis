# AI Vendor Performance System

A full-stack vendor performance analysis project with:
- Node/Express backend with JWT authentication and MongoDB integration
- React frontend for dashboard, vendor management, prediction, and recommendations
- ML module for vendor performance prediction

## Repository Structure

- `backend/` - Express server, API routes, controllers, models, and authentication
- `frontend/` - React app UI for login, dashboard, vendor list, prediction, and recommendation
- `ml_model/` - Python ML scripts for training and prediction
- `data/` - sample vendor data source

## Key Features

- User authentication with JWT
- Vendor CRUD and dashboard display
- ML-based performance prediction
- CSV-based vendor dataset for analytics

## Setup

### 1. Prerequisites

- Node.js and npm
- Python 3.x
- MongoDB (local or cloud)

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in `backend/` with values such as:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
PORT=5000
```

Start the backend:

```bash
npm start
```

### 3. Frontend Setup

```bash
cd frontend
npm install
npm start
```

If the frontend expects an API base URL, create `frontend/.env` or use existing configuration as needed.

### 4. ML Module

The `ml_model/` folder contains Python scripts for training and prediction. Use your preferred Python environment to run them.

## Git and Environment Safety

- Root `.gitignore` includes `.env` so local environment files are not pushed to GitHub
- Do not commit any secret credentials or API keys

## Push to GitHub

```bash
cd c:\Users\rosha\OneDrive\Desktop\AI-Vendor-Performance-System
git add README.md
git commit -m "Update project README"
git push
```

## Notes

- Make sure the repository remote is configured correctly
- If the remote contains existing commits, pull and merge before pushing
