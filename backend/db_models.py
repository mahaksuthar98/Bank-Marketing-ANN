from sqlalchemy import Column, String, Float, DateTime, Boolean, JSON
from database import Base


class PredictionRecord(Base):

    __tablename__ = "prediction_records"

    id = Column(String, primary_key=True, index=True)
    customer = Column(JSON, nullable=False)
    prediction = Column(String, nullable=False)
    subscription_probability = Column(Float, nullable=False)
    confidence = Column(Float, nullable=False)
    created_at = Column(DateTime(timezone=True), nullable=False)
    updated_at = Column(DateTime(timezone=True), nullable=True)
    is_deleted = Column(Boolean, default=False, nullable=False)
    deleted_at = Column(DateTime(timezone=True), nullable=True)
