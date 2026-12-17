
from pathlib import Path
from datetime import datetime, timedelta, timezone
from uuid import uuid4

import hashlib
import logging
import os
import secrets
import smtplib

import joblib
import pandas as pd
import tensorflow as tf

from email.message import EmailMessage

from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from database import SessionLocal
from db_models import LoginOTP, PasswordResetToken, PredictionRecord, User
from auth import (
    hash_password,
    verify_password,
    create_access_token,
    get_current_user,
    get_db
)


# =========================================================
# 1. PROJECT PATHS
# =========================================================

BASE_DIR = Path(__file__).resolve().parent

MODEL_PATH = BASE_DIR / "models" / "ann_model.keras"
PREPROCESSOR_PATH = BASE_DIR / "models" / "preprocessor.joblib"


# =========================================================
# 2. LOAD TRAINED ANN MODEL AND PREPROCESSOR
# =========================================================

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


# =========================================================
# 3. CREATE FASTAPI APPLICATION
# =========================================================

app = FastAPI(
    title="Bank Marketing ANN API",
    description=(
        "Predict whether a bank customer will subscribe "
        "to a term deposit."
    ),
    version="1.0.0"
)


# =========================================================
# 4. ENABLE CORS
# =========================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
        "https://bank-marketing-ann.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# =========================================================
# 5. REQUEST DATA VALIDATION
# =========================================================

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


class RegisterData(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: str = Field(min_length=5, max_length=255)
    password: str = Field(min_length=12, max_length=128)


class LoginData(BaseModel):
    email: str = Field(min_length=5, max_length=255)
    password: str = Field(min_length=1, max_length=128)


class ForgotPasswordData(BaseModel):
    email: str = Field(min_length=5, max_length=255)


class ResetPasswordData(BaseModel):
    token: str = Field(min_length=32, max_length=128)
    new_password: str = Field(min_length=12, max_length=128)


class VerifyOTPData(BaseModel):
    email: str = Field(min_length=5, max_length=255)
    otp: str = Field(pattern=r"^\d{6}$")


class ResendOTPData(BaseModel):
    email: str = Field(min_length=5, max_length=255)

# =========================================================
# 6. HELPER FUNCTIONS
# =========================================================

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


def send_password_reset_email(email: str, reset_link: str):

    smtp_email = os.getenv("SMTP_EMAIL")
    smtp_password = os.getenv("SMTP_APP_PASSWORD")
    smtp_host = os.getenv("SMTP_HOST", "smtp.gmail.com")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))

    if not smtp_email or not smtp_password:
        raise RuntimeError("SMTP email configuration is missing.")

    message = EmailMessage()
    message["Subject"] = "BankPredict - Password Reset"
    message["From"] = smtp_email
    message["To"] = email

    message.set_content(
        f"""Hello,

We received a request to reset your BankPredict account password.

Use the link below to create a new password:

{reset_link}

This link expires in 15 minutes and can only be used once.

If you did not request this reset, please ignore this email.

Regards,
BankPredict Team
"""
    )

    with smtplib.SMTP(smtp_host, smtp_port) as server:
        server.starttls()
        server.login(smtp_email, smtp_password)
        server.send_message(message)

def send_login_otp_email(email: str, otp: str):

    smtp_email = os.getenv("SMTP_EMAIL")
    smtp_password = os.getenv("SMTP_APP_PASSWORD")
    smtp_host = os.getenv("SMTP_HOST", "smtp.gmail.com")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))

    if not smtp_email or not smtp_password:
        raise RuntimeError("SMTP email configuration is missing.")

    message = EmailMessage()
    message["Subject"] = "BankPredict - Login Verification Code"
    message["From"] = smtp_email
    message["To"] = email

    message.set_content(
        f"""Hello,

Your BankPredict login verification code is:

{otp}

This code expires in 5 minutes and can only be used once.

If you did not attempt to log in, please ignore this email.

Regards,
BankPredict Team
"""
    )

    with smtplib.SMTP(smtp_host, smtp_port) as server:
        server.starttls()
        server.login(smtp_email, smtp_password)
        server.send_message(message)


def create_and_send_login_otp(user: User, db: Session):

    now = datetime.now(timezone.utc)

    # Prevent repeated OTP requests within 60 seconds
    latest_otp = (
        db.query(LoginOTP)
        .filter(LoginOTP.user_id == user.id)
        .order_by(LoginOTP.created_at.desc())
        .first()
    )

    if latest_otp:
        created_at = latest_otp.created_at
        if created_at.tzinfo is None:
            created_at = created_at.replace(tzinfo=timezone.utc)

        if (now - created_at).total_seconds() < 60:
            raise HTTPException(
                status_code=429,
                detail="Please wait 60 seconds before requesting another OTP."
            )

    otp = f"{secrets.randbelow(1000000):06d}"

    secret = os.getenv("JWT_SECRET_KEY")
    if not secret:
        raise RuntimeError("JWT_SECRET_KEY is missing.")

    otp_hash = hashlib.sha256(
        f"{otp}:{secret}".encode()
    ).hexdigest()

    # Invalidate previous unused OTPs
    db.query(LoginOTP).filter(
        LoginOTP.user_id == user.id,
        LoginOTP.used_at.is_(None)
    ).delete(synchronize_session=False)

    otp_record = LoginOTP(
        user_id=user.id,
        otp_hash=otp_hash,
        attempts=0,
        created_at=now,
        expires_at=now + timedelta(minutes=5)
    )

    db.add(otp_record)
    db.commit()

    try:
        send_login_otp_email(user.email, otp)
    except Exception:
        db.delete(otp_record)
        db.commit()
        logging.exception("Login OTP email could not be sent.")
        raise HTTPException(
            status_code=503,
            detail="Unable to send OTP email. Please try again later."
        )

# =========================================================
# 7. HOME API
# =========================================================

@app.get("/")
def home():

    return {
        "message": "Welcome to Bank Marketing ANN API",
        "status": "Running",
        "documentation": "/docs"
    }


# =========================================================
# 8. HEALTH CHECK API
# =========================================================

@app.get("/health")
def health_check():

    return {
        "status": "healthy",
        "model_loaded": model is not None,
        "preprocessor_loaded": preprocessor is not None
    }


# =========================================================
# 9. AUTHENTICATION APIs
# =========================================================

# 9.1 REGISTER USER

@app.post("/auth/register", status_code=201)
def register_user(
    data: RegisterData,
    db: Session = Depends(get_db)
):

    name = data.name.strip()
    email = data.email.strip().lower()

    if len(name) < 2:
        raise HTTPException(
            status_code=422,
            detail="Name must contain at least 2 characters."
        )

    if "@" not in email or "." not in email.split("@")[-1]:
        raise HTTPException(
            status_code=422,
            detail="Please enter a valid email address."
        )

    existing_user = db.query(User).filter(
        User.email == email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="Email is already registered."
        )

    user = User(
        name=name,
        email=email,
        hashed_password=hash_password(data.password),
        role="user",
        is_active=True,
        created_at=datetime.now(timezone.utc)
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    return {
        "message": "Registration successful.",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role
        }
    }


# 9.2 LOGIN USER

@app.post("/auth/login")
def login_user(
    data: LoginData,
    db: Session = Depends(get_db)
):

    email = data.email.strip().lower()

    user = db.query(User).filter(
        User.email == email
    ).first()

    if (
        user is None
        or not user.is_active
        or not verify_password(
            data.password,
            user.hashed_password
        )
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password."
        )

    create_and_send_login_otp(user, db)

    return {
        "message": "OTP sent successfully to your registered email.",
        "email": user.email
    }

@app.post("/auth/verify-otp")
def verify_login_otp(
    data: VerifyOTPData,
    db: Session = Depends(get_db)
):

    email = data.email.strip().lower()

    user = db.query(User).filter(
        User.email == email,
        User.is_active.is_(True)
    ).first()

    if user is None:
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired OTP."
        )

    otp_record = (
        db.query(LoginOTP)
        .filter(
            LoginOTP.user_id == user.id,
            LoginOTP.used_at.is_(None)
        )
        .order_by(LoginOTP.created_at.desc())
        .with_for_update()
        .first()
    )

    now = datetime.now(timezone.utc)

    if otp_record is None:
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired OTP."
        )

    expires_at = otp_record.expires_at
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)

    if expires_at <= now or otp_record.attempts >= 5:
        raise HTTPException(
            status_code=400,
            detail="OTP expired or maximum attempts reached. Please log in again."
        )

    secret = os.getenv("JWT_SECRET_KEY")
    submitted_hash = hashlib.sha256(
        f"{data.otp}:{secret}".encode()
    ).hexdigest()

    if not secrets.compare_digest(
        submitted_hash,
        otp_record.otp_hash
    ):
        otp_record.attempts += 1
        db.commit()

        raise HTTPException(
            status_code=400,
            detail="Incorrect OTP."
        )

    otp_record.used_at = now
    token = create_access_token(user.id)

    db.commit()

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role
        }
    }


@app.post("/auth/resend-otp")
def resend_login_otp(
    data: ResendOTPData,
    db: Session = Depends(get_db)
):
    email = data.email.strip().lower()

    user = db.query(User).filter(
        User.email == email,
        User.is_active.is_(True)
    ).first()

    if user is None:
        return {
            "message": "If this account exists, a new OTP will be sent."
        }

    create_and_send_login_otp(user, db)

    return {
        "message": "A new OTP has been sent to your registered email."
    }



# 9.3 GET CURRENT LOGGED-IN USER

@app.get("/auth/me")
def get_logged_in_user(
    current_user: User = Depends(get_current_user)
):

    return {
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
        "role": current_user.role
    }


# 9.4 FORGOT PASSWORD

@app.post("/auth/forgot-password")
def forgot_password(
    data: ForgotPasswordData,
    db: Session = Depends(get_db)
):

    email = data.email.strip().lower()

    user = db.query(User).filter(
        User.email == email,
        User.is_active.is_(True)
    ).first()

    response = {
        "message": (
            "If this email is registered, "
            "a password reset link will be sent."
        )
    }

    if user is None:
        return response

    raw_token = secrets.token_urlsafe(32)

    token_hash = hashlib.sha256(
        raw_token.encode()
    ).hexdigest()

    reset_record = PasswordResetToken(
        user_id=user.id,
        token_hash=token_hash,
        expires_at=(
            datetime.now(timezone.utc) + timedelta(minutes=15)
        ),
        created_at=datetime.now(timezone.utc)
    )

    db.add(reset_record)
    db.commit()

    frontend_url = os.getenv(
        "FRONTEND_URL",
        "http://127.0.0.1:5174"
    ).rstrip("/")

    reset_link = (
        f"{frontend_url}/#reset-password?token={raw_token}"
    )

    try:
        send_password_reset_email(user.email, reset_link)

    except Exception:
        logging.exception(
            "Password reset email could not be sent."
        )

        db.delete(reset_record)
        db.commit()

    return response


# 9.5 RESET PASSWORD

@app.post("/auth/reset-password")
def reset_password(
    data: ResetPasswordData,
    db: Session = Depends(get_db)
):

    token_hash = hashlib.sha256(
        data.token.encode()
    ).hexdigest()

    reset_record = (
        db.query(PasswordResetToken)
        .filter(
            PasswordResetToken.token_hash == token_hash,
            PasswordResetToken.used_at.is_(None)
        )
        .with_for_update()
        .first()
    )

    now = datetime.now(timezone.utc)

    if reset_record is None:
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired password reset link."
        )

    expires_at = reset_record.expires_at

    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)

    if expires_at <= now:
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired password reset link."
        )

    user = db.query(User).filter(
        User.id == reset_record.user_id,
        User.is_active.is_(True)
    ).first()

    if user is None:
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired password reset link."
        )

    user.hashed_password = hash_password(data.new_password)

    db.query(PasswordResetToken).filter(
        PasswordResetToken.user_id == user.id,
        PasswordResetToken.used_at.is_(None)
    ).update(
        {"used_at": now},
        synchronize_session=False
    )

    db.commit()

    return {
        "message": (
            "Password reset successful. "
            "Please log in with your new password."
        )
    }


# =========================================================
# 10. ANN CUSTOMER PREDICTION API
# =========================================================

@app.post("/predict")
def predict_subscription(
    customer: CustomerData,
    current_user: User = Depends(get_current_user)
):

    try:
        customer_data = customer.model_dump()

        prediction_data = generate_prediction(customer_data)

        record = PredictionRecord(
            id=str(uuid4()),
            user_id=current_user.id,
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
            "subscription_probability": (
                record.subscription_probability
            ),
            "confidence": record.confidence,
            "message": (
                "Customer is likely to subscribe."
                if record.prediction == "Yes"
                else "Customer is unlikely to subscribe."
            )
        }

    except Exception as error:
        logging.exception("Prediction failed.")

        raise HTTPException(
            status_code=500,
            detail=f"Prediction failed: {str(error)}"
        )


# =========================================================
# 11. PREDICTION RECORD APIs
# =========================================================

# 11.1 GET ACTIVE RECORDS

@app.get("/records")
def get_records(
    current_user: User = Depends(get_current_user)
):

    try:
        with SessionLocal() as session:

            statement = (
                select(PredictionRecord)
                .where(
                    PredictionRecord.is_deleted.is_(False),
                    PredictionRecord.user_id == current_user.id
                )
                .order_by(
                    PredictionRecord.created_at.desc()
                )
            )

            records = session.scalars(statement).all()

            return [
                serialize_record(record)
                for record in records
            ]

    except Exception as error:
        logging.exception("Unable to load records.")

        raise HTTPException(
            status_code=500,
            detail=f"Unable to load records: {str(error)}"
        )


# 11.2 UPDATE RECORD

@app.put("/records/{record_id}")
def update_record(
    record_id: str,
    customer: CustomerData,
    current_user: User = Depends(get_current_user)
):

    try:
        customer_data = customer.model_dump()
        prediction_data = generate_prediction(customer_data)

        with SessionLocal() as session:

            statement = select(PredictionRecord).where(
                PredictionRecord.id == record_id,
                PredictionRecord.user_id == current_user.id,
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
            record.subscription_probability = (
                prediction_data["subscription_probability"]
            )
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
        logging.exception("Unable to update record.")

        raise HTTPException(
            status_code=500,
            detail=f"Unable to update record: {str(error)}"
        )


# 11.3 MOVE RECORD TO TRASH

@app.delete("/records/{record_id}")
def delete_record(
    record_id: str,
    current_user: User = Depends(get_current_user)
):

    try:
        with SessionLocal() as session:

            statement = select(PredictionRecord).where(
                PredictionRecord.id == record_id,
                PredictionRecord.user_id == current_user.id,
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
        logging.exception("Unable to move record to trash.")

        raise HTTPException(
            status_code=500,
            detail=f"Unable to move record to trash: {str(error)}"
        )


# =========================================================
# 12. TRASH APIs
# =========================================================

# 12.1 GET TRASH RECORDS

@app.get("/trash")
def get_trash_records(
    current_user: User = Depends(get_current_user)
):

    try:
        with SessionLocal() as session:

            statement = (
                select(PredictionRecord)
                .where(
                    PredictionRecord.is_deleted.is_(True),
                    PredictionRecord.user_id == current_user.id
                )
                .order_by(
                    PredictionRecord.deleted_at.desc()
                )
            )

            records = session.scalars(statement).all()

            return [
                serialize_record(record)
                for record in records
            ]

    except Exception as error:
        logging.exception("Unable to load trash records.")

        raise HTTPException(
            status_code=500,
            detail=f"Unable to load trash records: {str(error)}"
        )


# 12.2 RESTORE RECORD

@app.post("/trash/{record_id}/restore")
def restore_record(
    record_id: str,
    current_user: User = Depends(get_current_user)
):

    try:
        with SessionLocal() as session:

            statement = select(PredictionRecord).where(
                PredictionRecord.id == record_id,
                PredictionRecord.user_id == current_user.id,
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
        logging.exception("Unable to restore record.")

        raise HTTPException(
            status_code=500,
            detail=f"Unable to restore record: {str(error)}"
        )


# 12.3 PERMANENTLY DELETE RECORD

@app.delete("/trash/{record_id}")
def permanently_delete_record(
    record_id: str,
    current_user: User = Depends(get_current_user)
):

    try:
        with SessionLocal() as session:

            statement = select(PredictionRecord).where(
                PredictionRecord.id == record_id,
                PredictionRecord.user_id == current_user.id,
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
        logging.exception("Unable to permanently delete record.")

        raise HTTPException(
            status_code=500,
            detail=(
                "Unable to permanently delete record: "
                f"{str(error)}"
            )
        )


# =========================================================
# 13. DASHBOARD ANALYTICS API
# =========================================================

@app.get("/analytics")
def get_analytics(
    current_user: User = Depends(get_current_user)
):

    try:
        with SessionLocal() as session:

            statement = select(PredictionRecord).where(
                PredictionRecord.is_deleted.is_(False),
                PredictionRecord.user_id == current_user.id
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
        logging.exception("Analytics failed.")

        raise HTTPException(
            status_code=500,
            detail=f"Analytics failed: {str(error)}"
        )
