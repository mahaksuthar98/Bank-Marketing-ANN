# BankPredict - Bank Marketing Subscription Prediction

BankPredict is a full-stack web application that uses an Artificial Neural Network (ANN) to predict whether a bank customer is likely to subscribe to a term deposit.

## Features

- Customer subscription prediction using ANN
- Interactive dashboard and analytics
- View and manage prediction records
- Edit prediction records
- Move records to Trash
- Restore deleted records
- Permanently delete records
- User authentication and password reset
- PostgreSQL database integration

## Tech Stack

**Backend:** Python, FastAPI, TensorFlow/Keras, SQLAlchemy, PostgreSQL

**Frontend:** React, JavaScript, Vite, CSS

**Machine Learning:** ANN, NumPy, Pandas, Scikit-learn, Matplotlib, Seaborn

## Model Training and Prediction Workflow

1. Load and explore the bank marketing dataset.
2. Perform data cleaning and preprocessing.
3. Split the dataset into training and testing sets.
4. Train an Artificial Neural Network (ANN) using TensorFlow/Keras.
5. Evaluate the model using Accuracy, Precision, Recall, F1-Score, ROC-AUC and Confusion Matrix.
6. Save the trained ANN model as `ann_model.keras`.
7. Save the fitted preprocessing pipeline as `preprocessor.joblib`.
8. Load the saved model and preprocessor in FastAPI for real-time customer predictions.
9. Store prediction records in PostgreSQL.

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
│   ├── auth.py
│   ├── database.py
│   ├── db_models.py
│   ├── main.py
│   ├── requirements.txt
│   └── setup_admin.py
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

```cmd
cd backend
```

Activate the existing virtual environment on Windows:

```cmd
venv\Scripts\activate
```

Install dependencies if setting up on a new system:

```cmd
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

```cmd
uvicorn main:app --host 127.0.0.1 --port 44683
```

Backend URL: http://127.0.0.1:44683

API documentation: http://127.0.0.1:44683/docs

## Frontend Setup

Open another terminal:

```cmd
cd frontend
```

Install dependencies if needed:

```cmd
npm install
```

Start the frontend:

```cmd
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

```cmd
jupyter notebook bank_marketing_ann.ipynb
```

The notebook uses the dataset stored in `backend/data/bank.csv`.

## Important Notes

- Keep your `.env` file private.
- Prediction records are stored in PostgreSQL.
- The trained model and preprocessor are stored in `backend/models/`.
- The frontend API URL is configured in `frontend/src/services/api.js`.