
from datetime import datetime, timezone
from getpass import getpass
from uuid import uuid4

from sqlalchemy import inspect, text
from pwdlib import PasswordHash

from database import engine
from db_models import User


ADMIN_NAME = "Mahak Suthar"
ADMIN_EMAIL = "mahaksuthar1998@gmail.com"
ADMIN_ROLE = "admin"

password_hasher = PasswordHash.recommended()


def main():

    with engine.begin() as connection:

        database_name, database_user = connection.execute(
            text("SELECT current_database(), current_user")
        ).one()

        if database_name != "bankpredict_db":
            raise RuntimeError("Wrong database. Setup stopped.")

        if database_user != "bankpredict_user":
            raise RuntimeError("Wrong database user. Setup stopped.")

        # Create users table without modifying existing tables.
        User.__table__.create(connection, checkfirst=True)

        existing_user = connection.execute(
            text("SELECT id, role FROM users WHERE email = :email"),
            {"email": ADMIN_EMAIL}
        ).mappings().first()

        if existing_user:
            if existing_user["role"] != ADMIN_ROLE:
                raise RuntimeError(
                    "Admin email already exists with a different role."
                )

            admin_id = existing_user["id"]
            print("Existing Admin account found. Password unchanged.")

        else:
            password = getpass("Create Admin password: ")
            confirm_password = getpass("Confirm Admin password: ")

            if password != confirm_password:
                raise ValueError("Passwords do not match.")

            if len(password) < 12:
                raise ValueError(
                    "Password must contain at least 12 characters."
                )

            admin_id = str(uuid4())
            hashed_password = password_hasher.hash(password)

            connection.execute(
                text("""
                    INSERT INTO users
                    (id, name, email, hashed_password, role, is_active, created_at)
                    VALUES
                    (:id, :name, :email, :password, :role, :active, :created_at)
                """),
                {
                    "id": admin_id,
                    "name": ADMIN_NAME,
                    "email": ADMIN_EMAIL,
                    "password": hashed_password,
                    "role": ADMIN_ROLE,
                    "active": True,
                    "created_at": datetime.now(timezone.utc)
                }
            )

            print("Admin account created.")

        # Add user_id only if it does not already exist.
        inspector = inspect(connection)
        columns = {
            column["name"]
            for column in inspector.get_columns("prediction_records")
        }

        if "user_id" not in columns:
            connection.execute(
                text("""
                    ALTER TABLE prediction_records
                    ADD COLUMN user_id VARCHAR
                """)
            )

        # Add foreign key if it does not already exist.
        foreign_keys = {
            fk["name"]
            for fk in inspect(connection).get_foreign_keys(
                "prediction_records"
            )
        }

        if "fk_prediction_records_user_id_users" not in foreign_keys:
            connection.execute(
                text("""
                    ALTER TABLE prediction_records
                    ADD CONSTRAINT fk_prediction_records_user_id_users
                    FOREIGN KEY (user_id) REFERENCES users(id)
                """)
            )

        connection.execute(
            text("""
                CREATE INDEX IF NOT EXISTS ix_prediction_records_user_id
                ON prediction_records(user_id)
            """)
        )

        # Assign existing unowned records to Admin.
        result = connection.execute(
            text("""
                UPDATE prediction_records
                SET user_id = :admin_id
                WHERE user_id IS NULL
            """),
            {"admin_id": admin_id}
        )

        remaining = connection.execute(
            text("""
                SELECT COUNT(*)
                FROM prediction_records
                WHERE user_id IS NULL
            """)
        ).scalar_one()

        if remaining:
            raise RuntimeError(
                "Some prediction records remain unassigned."
            )

        total_records = connection.execute(
            text("SELECT COUNT(*) FROM prediction_records")
        ).scalar_one()

        print("Database:", database_name)
        print("Admin email:", ADMIN_EMAIL)
        print("Records assigned in this run:", result.rowcount)
        print("Total prediction records:", total_records)
        print("Unassigned records:", remaining)

    print("Admin setup and migration completed successfully!")


if __name__ == "__main__":
    main()
