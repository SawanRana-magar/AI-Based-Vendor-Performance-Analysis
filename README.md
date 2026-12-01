# AI Vendor Performance Analysis

A React frontend and Express API for managing vendor records and comparing two trained regression models. Vendor records and users are stored in MongoDB through Mongoose. Python loads, validates, trains, evaluates, saves, and reuses the ML pipelines.

## Project folders

- `frontend/` — React app (login, dashboard, vendor list, vendor entry, predictions, recommendations)
- `backend/` — Express API, JWT authentication, MongoDB schemas and routes
- `ml_model/` — dataset loader, model training and prediction scripts
- `data/vendor_dataset.csv` — 1,100 rows of vendor data
- `ml_model/artifacts/` — generated model file (created by training and ignored by Git)

## Stack and models

- Frontend: React, Axios, React Router, Chart.js
- Backend: Node.js, Express, Mongoose, MongoDB, JWT
- ML: Python, pandas, scikit-learn, joblib
- **Random Forest Regressor** and **Histogram Gradient Boosting Regressor** predict `vendor_score`.
- Features are nine vendor metrics plus categorical `location`. Vendor names and IDs are excluded from training. Dataset `delivery_time` is represented in days (2–12); the app uses the same units for `leadTime`.
- Each model is evaluated on a held-out 20% split using MAE, RMSE, and R². Both fitted pipelines are then retrained on all valid rows and saved to `ml_model/artifacts/vendor_models.joblib` for API reuse.

The CSV has 1,100 rows, no missing values, and no duplicate rows at the time of this audit. Its provenance is not documented, so the holdout metrics describe this file only and do not prove accuracy on real future vendor outcomes. The unused `ml_model/generate_dataset.py` script creates a separate synthetic demo file at `data/vendors.csv`; the application trains from `vendor_dataset.csv`.

## Requirements

- Node.js and npm
- Python 3.10 or newer
- MongoDB Atlas, or MongoDB Server running locally

## 1. Configure MongoDB and the backend

In MongoDB Atlas, create a database user, allow this computer's IP address in Network Access, and copy the driver's connection string. Or start a local MongoDB Server and use the local URI shown below.

From the project folder, create the backend environment file:

```powershell
Copy-Item backend/.env.example backend/.env
```

Edit `backend/.env` and set `MONGO_URI` and a long random `JWT_SECRET`. The example's local URI is:

```env
MONGO_URI=mongodb://127.0.0.1:27017/vendor-analysis
JWT_SECRET=replace-with-a-long-random-secret
PORT=5000
```

Keep `.env` private. Do not commit it. This project can connect to Atlas without installing MongoDB Server locally.

Install backend packages:

```powershell
cd backend
npm install
```

## 2. Install Python dependencies and train the models

From the project root:

```powershell
python -m pip install -r ml_model/requirements.txt
python ml_model/train.py
```

The training command validates the CSV, reports rows used and dropped, prints holdout MAE/RMSE/R² for both models, and saves the pipelines. Run it again after changing the dataset. The Prediction page also has a protected **Train / retrain models** action.

## 3. Start the backend

Open a terminal in `backend/` and run:

```powershell
npm start
```

The API listens on `http://localhost:5000`. Check `http://localhost:5000/health` for the actual MongoDB connection state. If Python is not named `python` on PATH, add `PYTHON_PATH` to `backend/.env`.

## 4. Start the frontend

Open another terminal at the project root:

```powershell
cd frontend
npm install
npm start
```

Open `http://localhost:3000`, register, and log in. The Prediction page shows MongoDB and dataset status, compares both models, lets an authenticated user retrain, and imports the bundled CSV records into MongoDB. Import is repeatable: stable CSV IDs update existing imported records instead of adding duplicates. Imported rows have no email or business category in the source file, so those fields remain empty/default.

## API endpoints

- `GET /health` — backend and MongoDB connection state
- `POST /auth/signup`, `POST /auth/login` — account registration and login
- `GET /vendor/all`, `GET /vendor/stats`, `GET /vendor/:id` — read vendor data
- `POST /vendor/add`, `PUT /vendor/:id`, `DELETE /vendor/:id` — vendor management
- `POST /ml/predict` — both model predictions and stored holdout metrics
- `GET /ml/status` — dataset validation and saved-model status
- `POST /ml/retrain` — retrain and save models (JWT required)
- `POST /ml/dataset/import` — import valid CSV records into MongoDB (JWT required)
- `GET /ml/recommend` — highest-scoring vendor per category

## Troubleshooting

- **Backend reports MongoDB disconnected:** confirm `MONGO_URI` in `backend/.env`, Atlas IP access/database credentials, or that the local MongoDB Server service is running. Check `/health` without sharing credentials.
- **Model files are missing or stale:** run `python ml_model/train.py` from the project root, or log in and use the retrain button. The API will not retrain silently on every prediction.
- **Python cannot start:** run `python --version`; install the requirements above; set `PYTHON_PATH` if the executable has a different name.
- **Dataset validation fails:** confirm `data/vendor_dataset.csv` exists and includes the expected target and feature columns. The API returns a validation error rather than inventing a score.
- **Import or retrain returns 401:** log in first; those operations require the JWT created at login.
- **Port 5000 is busy:** change `PORT` in `backend/.env`. Set `REACT_APP_API_URL` in the frontend environment if the backend is moved to another host or port.

## Checks

Run these from the project root after dependencies are installed and the models have been trained:

```powershell
python -m unittest discover -s ml_model -p "test_*.py" -v
cd backend
npm test
cd ../frontend
npm run build
```

The automated backend tests exercise the saved-model status, two-model prediction, and invalid-input behavior. The live `/health`, MongoDB import, vendor CRUD, and auth flows can be checked while the backend is running.
