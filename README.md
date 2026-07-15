<<<<<<< HEAD
# Ember — Forest Fire Risk Prediction (Full Stack)

A production-style full-stack app that wraps the Random Forest fire-risk
model from *"Drivers of forest fires under fire management policies"*
(Tian et al., Ecological Informatics, 2026) in a React + Node/Express +
MongoDB application, exactly as scoped in the project PRD.

- **Frontend:** React (Vite)
- **Backend:** Node.js + Express.js — auth, APIs, MongoDB, and Python
  orchestration only. **No ML logic lives here.**
- **Machine learning:** Python, isolated entirely inside `python_scripts/`
- **Database:** MongoDB (via Mongoose)

## Why Random Forest?

Your original notebook (and the base paper it's built on) benchmarks four
models — **Random Forest, XGBoost, SVM, and ANN** — across five repeated
70/30 train/test splits. In both study periods the paper reports Random
Forest as the winner (accuracy ≥ 88.30%, AUC ≥ 0.953), beating the other
three on every metric. `python_scripts/train_model.py` reproduces that
exact benchmark on whatever dataset an admin uploads, and **automatically
selects the model with the highest average AUC** — not a hardcoded
choice — so if a future dataset ever favors a different model, the system
adapts. Today, with data resembling the paper's, that will be Random
Forest, and it is what serves live predictions via `predict.py`.

## Project structure

```
AI-ML-FullStack/
├── frontend/          React (Vite) app
├── backend/            Express API — auth, MongoDB, child_process → Python
├── python_scripts/      ALL machine learning code lives here, and only here
│   ├── preprocess.py    Shared cleaning / normalization helpers
│   ├── train_model.py   Trains + benchmarks RF/XGBoost/SVM/ANN, saves the best
│   ├── predict.py        Loads the saved model and scores one input sample
│   ├── evaluate.py       Re-evaluates the saved model against a dataset
│   └── requirements.txt
└── README.md (this file)
```

## Prerequisites

- Node.js 18+
- Python 3.9+
- A MongoDB connection string (local `mongod` or MongoDB Atlas)

## 1. Set up the Python ML environment

```bash
cd python_scripts
python3 -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

No dataset ships with this repo (fire-point data is proprietary /
research data). To get a working model, use the admin **Upload Dataset**
page to upload a `.csv` or `.xlsx` file containing these columns, then
use **Train Model**:

```
Tem, RH, Pre, WS, NDVI, Pop, GDP, DS, DCS, DNH, DPR, SF, Elevation, Y
```

(`Y` = 1 for an observed fire point, 0 for a non-fire point — see Table 1
and Section 2.2.2 of the base paper for how these were derived.)

## 2. Set up the backend

```bash
cd backend
npm install
cp .env.example .env
# edit .env: paste your MONGO_URI and a JWT_SECRET
npm run dev        # or: npm start
```

The API runs on `http://localhost:5000` by default. The first user you
want as an admin must be promoted manually — register normally, then in
MongoDB Compass (or `mongosh`) run:

```js
db.users.updateOne({ email: "you@example.com" }, { $set: { role: "admin" } })
```

## 3. Set up the frontend

```bash
cd frontend
npm install
cp .env.example .env   # defaults already point at localhost:5000/api
npm run dev
```

Visit `http://localhost:5173`.

## Typical first run

1. Start MongoDB, backend, and frontend.
2. Register an account, then promote it to `admin` in MongoDB as above.
3. Log back in as that admin → **Admin → Upload Dataset** → upload your
   fire-point spreadsheet.
4. **Admin → Train Model** → click "Start training". This runs all four
   models and saves the AUC-best one (`python_scripts/model.pkl` +
   `scaler.pkl`).
5. Any user (admin or regular) can now go to **Prediction**, enter the 13
   driver values, and get a fire-risk call with probability and a
   five-level risk grade (matching the paper's LY/T 1063–2008 zoning
   scale: Very Low → Very High).
6. **History** shows a user's own predictions; **Admin → Prediction
   Logs** shows everyone's.

## API summary

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | — | Create account |
| POST | `/api/auth/login` | — | Get JWT |
| GET/PUT | `/api/auth/profile` | user | View/update own profile |
| POST | `/api/predict` | user | Run a prediction (→ `predict.py`) |
| GET | `/api/predict/history` | user | Own prediction history |
| POST | `/api/admin/upload` | admin | Upload dataset file |
| POST | `/api/admin/train` | admin | Train + benchmark models (→ `train_model.py`) |
| GET | `/api/admin/models` | admin | Training run history |
| GET | `/api/admin/users` | admin | All users |
| GET | `/api/admin/predictions` | admin | All predictions, any user |

## Notes on fidelity to the PRD

- The backend **only** calls Python via `child_process.spawn` (see
  `backend/services/pythonService.js`) and never re-implements any
  ML logic.
- Every Python-related file (scripts, `model.pkl`, `scaler.pkl`, uploaded
  datasets) stays inside `python_scripts/`.
- Python scripts print progress to **stderr** and exactly one JSON object
  to **stdout**, which is the contract the Node backend parses.
- Passwords are hashed with bcrypt; routes are protected with JWT;
  admin-only routes are additionally gated by an `adminOnly` middleware.
=======
# Fire-predicton
Forest Fire Prediction System using MERN and Machine Learning
>>>>>>> b52173dc381116291ac0bf1b463e7493831d5223
