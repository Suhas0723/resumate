import os
from dataclasses import dataclass
from dotenv import load_dotenv

load_dotenv()

def _csv_env(name: str, default: str = "") -> list[str]:
    raw = os.getenv(name, default)
    return [x.strip() for x in raw.split(",") if x.strip()]

@dataclass(frozen=True)
class Config:
    SECRET_KEY: str = os.getenv("SECRET_KEY", "dev-secret")
    SQLALCHEMY_DATABASE_URI: str = os.getenv("DATABASE_URL", "sqlite:///auto_resume.db")
    SQLALCHEMY_TRACK_MODIFICATIONS: bool = False
    CORS_ORIGINS: list[str] = None

    def __post_init__(self):
        object.__setattr__(
            self,
            "CORS_ORIGINS",
            _csv_env("CORS_ORIGINS", "http://localhost:5173"),
        )
