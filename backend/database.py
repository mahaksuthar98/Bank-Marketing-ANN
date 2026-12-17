
import os
import ssl
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.engine import make_url
from sqlalchemy.orm import declarative_base, sessionmaker

# Load local environment variables
BASE_DIR = Path(__file__).resolve().parent
ENV_PATH = BASE_DIR.parent / ".env"
load_dotenv(ENV_PATH)

# Read Neon connection URL
DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise ValueError("DATABASE_URL is missing. Check environment variables.")

# Use pg8000 driver
database_url = make_url(DATABASE_URL).set(
    drivername="postgresql+pg8000",
    query={}
)

# Secure SSL connection
ssl_context = ssl.create_default_context()

engine = create_engine(
    database_url,
    connect_args={"ssl_context": ssl_context},
    pool_pre_ping=True
)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

Base = declarative_base()
