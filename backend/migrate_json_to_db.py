import json
from pathlib import Path
from datetime import datetime

from sqlalchemy import text

from database import engine, SessionLocal
from db_models import PredictionRecord


JSON_PATH = Path(__file__).resolve().parent / "data" / "predictions.json"


def parse_datetime(value):
    if not value:
        return None

    return datetime.fromisoformat(value.replace("Z", "+00:00"))


# Verify the exact database and user before migration
with engine.connect() as connection:
    database_name, database_user = connection.execute(
        text("SELECT current_database(), current_user")
    ).one()

    if database_name != "bankpredict_db" or database_user != "bankpredict_user":
        raise RuntimeError("Wrong database or user. Migration stopped.")


# Read original JSON without modifying it
with open(JSON_PATH, "r", encoding="utf-8") as file:
    records = json.load(file)


session = SessionLocal()

try:
    inserted_count = 0
    skipped_count = 0

    with session.begin():

        existing_ids = {
            record_id
            for (record_id,) in session.query(PredictionRecord.id).all()
        }

        for record in records:

            if record["id"] in existing_ids:
                skipped_count += 1
                continue

            new_record = PredictionRecord(
                id=record["id"],
                customer=record["customer"],
                prediction=record["prediction"],
                subscription_probability=record["subscription_probability"],
                confidence=record["confidence"],
                created_at=parse_datetime(record["created_at"]),
                updated_at=parse_datetime(record.get("updated_at")),
                is_deleted=record.get("is_deleted", False),
                deleted_at=parse_datetime(record.get("deleted_at"))
            )

            session.add(new_record)
            existing_ids.add(record["id"])
            inserted_count += 1

    print("Migration completed successfully!")
    print("Database:", database_name)
    print("Records inserted:", inserted_count)
    print("Duplicate records skipped:", skipped_count)

except Exception:
    print("Migration failed. Transaction rolled back.")
    raise

finally:
    session.close()
