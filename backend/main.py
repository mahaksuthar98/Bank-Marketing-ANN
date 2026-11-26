from pathlib import Path
from datetime import datetime, timezone
from uuid import uuid4

import joblib
import pandas as pd
import tensorflow as tf

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy import select

from database import SessionLocal
from db_models import PredictionRecord


# 1. PROJECT PATHS-----------------------------

BASE_DIR = Path(__file__).resolve().parent

MODEL_PATH = BASE_DIR / "models" / "ann_model.keras"
PREPROCESSOR_PATH = BASE_DIR / "models" / "preprocessor.joblib"


# 2. LOAD TRAINED MODEL AND PREPROCESSOR-------------------------

if not MODEL_PATH.exists():
    raise FileNotFoundError(f"Model file not found: {MODEL_PATH}")

if not PREPROCESSOR_PATH.exists():
    raise FileNotFoundError(
        f"Preprocessor file not found: {PREPROCESSOR_PATH}"
    )

model = tf.keras.models.load_model(MODEL_PATH)
preprocessor = joblib.load(PREPROCESSOR_PATH)

print("ANN model loaded successfully!")
print("Preprocessor loaded successfully!")


# 3. CREATE FASTAPI APPLICATION---------------------

app = FastAPI(
    title="Bank Marketing ANN API",
    description="Predict whether a bank customer will subscribe to a term deposit.",
    version="1.0.0"
)


# 4. ENABLE CORS--------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# 5. CUSTOMER INPUT VALIDATION--------------------------

class CustomerData(BaseModel):
    age: int = Field(ge=18, le=100)
    job: str
    marital: str
    education: str
    balance: int
    housing: str
    loan: str
    month: str
    campaign: int = Field(ge=1)
    poutcome: str


# 6. CONVERT DATABASE RECORD TO API RESPONSE-----------------------------

def serialize_record(record):

    return {
        "id": record.id,
        "customer": record.customer,
        "prediction": record.prediction,
        "subscription_probability": record.subscription_probability,
        "confidence": record.confidence,
        "created_at": record.created_at,
        "updated_at": record.updated_at,
        "is_deleted": record.is_deleted,
        "deleted_at": record.deleted_at
    }


# 7. GENERATE ANN PREDICTION-----------------------

def generate_prediction(customer_data):

    customer_df = pd.DataFrame([customer_data])

    processed_data = preprocessor.transform(customer_df)
    processed_data = processed_data.astype("float32")

    probability = float(
        model.predict(processed_data, verbose=0)[0][0]
    )

    prediction = "Yes" if probability >= 0.5 else "No"

    confidence = (
        probability if prediction == "Yes"
        else 1 - probability
    ) * 100

    return {
        "prediction": prediction,
        "subscription_probability": round(probability * 100, 2),
        "confidence": round(confidence, 2)
    }


# 8. HOME ROUTE-----------------------------

@app.get("/")
def home():

    return {
        "message": "Welcome to Bank Marketing ANN API",
        "status": "Running",
        "documentation": "/docs"
    }


# 9. HEALTH CHECK ROUTE----------------------------

@app.get("/health")
def health_check():

    return {
        "status": "healthy",
        "model_loaded": model is not None,
        "preprocessor_loaded": preprocessor is not None
    }


# 10. CUSTOMER PREDICTION ROUTE--------------------------

@app.post("/predict")
def predict_subscription(customer: CustomerData):

    try:

        customer_data = customer.model_dump()

        prediction_data = generate_prediction(customer_data)

        record = PredictionRecord(
            id=str(uuid4()),
            customer=customer_data,
            prediction=prediction_data["prediction"],
            subscription_probability=prediction_data[
                "subscription_probability"
            ],
            confidence=prediction_data["confidence"],
            created_at=datetime.now(timezone.utc),
            is_deleted=False
        )

        with SessionLocal() as session:

            session.add(record)
            session.commit()
            session.refresh(record)

        return {
            "prediction": record.prediction,
            "subscription_probability": record.subscription_probability,
            "confidence": record.confidence,
            "message": (
                "Customer is likely to subscribe."
                if record.prediction == "Yes"
                else "Customer is unlikely to subscribe."
            )
        }

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=f"Prediction failed: {str(error)}"
        )


# 11. GET ACTIVE PREDICTION RECORDS--------------------------

@app.get("/records")
def get_records():

    try:

        with SessionLocal() as session:

            statement = (
                select(PredictionRecord)
                .where(PredictionRecord.is_deleted.is_(False))
                .order_by(PredictionRecord.created_at.desc())
            )

            records = session.scalars(statement).all()

            return [
                serialize_record(record)
                for record in records
            ]

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=f"Unable to load records: {str(error)}"
        )


# 12. UPDATE EXISTING PREDICTION RECORD-----------------------

@app.put("/records/{record_id}")
def update_record(record_id: str, customer: CustomerData):

    try:

        customer_data = customer.model_dump()
        prediction_data = generate_prediction(customer_data)

        with SessionLocal() as session:

            statement = select(PredictionRecord).where(
                PredictionRecord.id == record_id,
                PredictionRecord.is_deleted.is_(False)
            )

            record = session.scalar(statement)

            if record is None:
                raise HTTPException(
                    status_code=404,
                    detail="Prediction record not found"
                )

            record.customer = customer_data
            record.prediction = prediction_data["prediction"]
            record.subscription_probability = prediction_data[
                "subscription_probability"
            ]
            record.confidence = prediction_data["confidence"]
            record.updated_at = datetime.now(timezone.utc)

            session.commit()
            session.refresh(record)

            return {
                "message": "Record updated successfully",
                **serialize_record(record)
            }

    except HTTPException:
        raise

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=f"Unable to update record: {str(error)}"
        )


# 13. MOVE RECORD TO TRASH------------------------

@app.delete("/records/{record_id}")
def delete_record(record_id: str):

    try:

        with SessionLocal() as session:

            statement = select(PredictionRecord).where(
                PredictionRecord.id == record_id,
                PredictionRecord.is_deleted.is_(False)
            )

            record = session.scalar(statement)

            if record is None:
                raise HTTPException(
                    status_code=404,
                    detail="Active prediction record not found"
                )

            record.is_deleted = True
            record.deleted_at = datetime.now(timezone.utc)

            session.commit()

            return {
                "message": "Record moved to trash successfully",
                "id": record_id
            }

    except HTTPException:
        raise

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=f"Unable to move record to trash: {str(error)}"
        )


# 14. GET TRASH RECORDS-----------------------------

@app.get("/trash")
def get_trash_records():

    try:

        with SessionLocal() as session:

            statement = (
                select(PredictionRecord)
                .where(PredictionRecord.is_deleted.is_(True))
                .order_by(PredictionRecord.deleted_at.desc())
            )

            records = session.scalars(statement).all()

            return [
                serialize_record(record)
                for record in records
            ]

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=f"Unable to load trash records: {str(error)}"
        )


# 15. RESTORE RECORD FROM TRASH------------------------

@app.post("/trash/{record_id}/restore")
def restore_record(record_id: str):

    try:

        with SessionLocal() as session:

            statement = select(PredictionRecord).where(
                PredictionRecord.id == record_id,
                PredictionRecord.is_deleted.is_(True)
            )

            record = session.scalar(statement)

            if record is None:
                raise HTTPException(
                    status_code=404,
                    detail="Trash record not found"
                )

            record.is_deleted = False
            record.deleted_at = None

            session.commit()

            return {
                "message": "Record restored successfully",
                "id": record_id
            }

    except HTTPException:
        raise

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=f"Unable to restore record: {str(error)}"
        )


# 16. PERMANENTLY DELETE TRASH RECORD----------------------

@app.delete("/trash/{record_id}")
def permanently_delete_record(record_id: str):

    try:

        with SessionLocal() as session:

            statement = select(PredictionRecord).where(
                PredictionRecord.id == record_id,
                PredictionRecord.is_deleted.is_(True)
            )

            record = session.scalar(statement)

            if record is None:
                raise HTTPException(
                    status_code=404,
                    detail="Trash record not found"
                )

            session.delete(record)
            session.commit()

            return {
                "message": "Record permanently deleted",
                "id": record_id
            }

    except HTTPException:
        raise

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=f"Unable to permanently delete record: {str(error)}"
        )


# 17. DASHBOARD ANALYTICS ROUTE-----------------

@app.get("/analytics")
def get_analytics():

    try:

        with SessionLocal() as session:

            statement = select(PredictionRecord).where(
                PredictionRecord.is_deleted.is_(False)
            )

            records = session.scalars(statement).all()

            total = len(records)

            subscribed = sum(
                1 for record in records
                if record.prediction == "Yes"
            )

            not_subscribed = total - subscribed

            subscription_rate = (
                round((subscribed / total) * 100, 1)
                if total > 0 else 0
            )

            return {
                "total_predictions": total,
                "subscribed": subscribed,
                "not_subscribed": not_subscribed,
                "subscription_rate": subscription_rate
            }

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=f"Analytics failed: {str(error)}"
        )
