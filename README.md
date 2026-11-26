cd ~/Mahak/Bank-Marketing-ANN

cat > README.md <<'EOF'
# BankPredict – Bank Marketing Subscription Prediction

BankPredict is a full-stack web application that uses an Artificial Neural Network (ANN) to predict whether a bank customer is likely to subscribe to a term deposit.

## Features

- Customer subscription prediction using ANN
- Interactive dashboard and analytics
- View and manage prediction records
- Edit prediction records
- Move records to Trash
- Restore deleted records
- Permanently delete records
- PostgreSQL database integration

## Tech Stack

**Backend:** Python, FastAPI, TensorFlow/Keras, SQLAlchemy, PostgreSQL

**Frontend:** React, JavaScript, Vite, CSS

**Machine Learning:** ANN, NumPy, Pandas, Scikit-learn, Matplotlib, Seaborn

## Project Structure

```text
Bank-Marketing-ANN/
├── backend/
│   ├── data/
│   │   └── bank.csv
│   ├── models/
│   │   ├── ann_model.keras
│   │   └── preprocessor.joblib
│   ├── bank_marketing_ann.ipynb
│   ├── database.py
│   ├── db_models.py
│   ├── main.py
│   ├── migrate_json_to_db.py
│   └── requirements.txt
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── index.html
├── .env.example
├── .gitignore
└── README.md

```
## Requirements

- Python 3.12
- Node.js 20 or later
- npm
- PostgreSQL

## Backend Setup

Open the backend folder:

```bash
cd backend
```

Activate the existing virtual environment:

```bash
source .venv/bin/activate
```

Install dependencies if setting up on a new system:

```bash
pip install -r requirements.txt
```

### Database Configuration

Create a `.env` file in the project root using `.env.example` as a reference.

Configure your PostgreSQL credentials:

```env
DB_NAME=bankpredict_db
DB_USER=bankpredict_user
DB_PASSWORD=your_database_password
DB_HOST=localhost
DB_PORT=5432
```

Never upload your actual `.env` file or database password to GitHub.

### Start Backend

Run from the backend folder:

```bash
uvicorn main:app --host 127.0.0.1 --port 44683
```

Backend URL: http://127.0.0.1:44683

API documentation: http://127.0.0.1:44683/docs

## Frontend Setup

Open another terminal:

```bash
cd frontend
```

Install dependencies if needed:

```bash
npm install
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed in the terminal.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /health | Check backend status |
| POST | /predict | Predict customer subscription |
| GET | /analytics | Get dashboard analytics |
| GET | /records | Get prediction records |
| PUT | /records/{record_id} | Update a record |
| DELETE | /records/{record_id} | Move a record to Trash |
| GET | /trash | Get deleted records |
| POST | /trash/{record_id}/restore | Restore a record |
| DELETE | /trash/{record_id} | Permanently delete a record |

## Jupyter Notebook

From the backend folder, activate the virtual environment and run:

```bash
jupyter notebook bank_marketing_ann.ipynb
```

The notebook uses the dataset stored in `backend/data/bank.csv`.

## Important Notes

- Keep your `.env` file private.
- Local prediction records are excluded from Git.
- The trained model and preprocessor are stored in `backend/models/`.
- The frontend API URL is configured in `frontend/src/services/api.js`.
