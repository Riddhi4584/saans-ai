"""Application Configuration module using Pydantic Settings."""

from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import Field


class Settings(BaseSettings):
    """Application settings with environment variable fallbacks."""
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

    APP_NAME: str = "SAANS AI — Urban Air Quality Intelligence Assistant"
    VERSION: str = "1.0.0"
    ENVIRONMENT: str = "development"
    DEBUG: bool = False
    
    HOST: str = "127.0.0.1"
    PORT: int = 8000
    
    ALLOWED_ORIGINS: str = "http://localhost:3000,http://127.0.0.1:3000"
    
    # Database
    DATABASE_PATH: str = "saans.db"
    
    # External APIs
    OPEN_METEO_AQI_URL: str = "https://air-quality-api.open-meteo.com/v1/air-quality"
    OPEN_METEO_FORECAST_URL: str = "https://api.open-meteo.com/v1/forecast"
    OPEN_METEO_GEOCODING_URL: str = "https://geocoding-api.open-meteo.com/v1/search"
    
    WAQI_API_TOKEN: str = ""
    GEMINI_API_KEY: str = ""
    
    # Security
    RATE_LIMIT_REQUESTS_PER_MINUTE: int = 120
    
    @property
    def cors_origins(self) -> List[str]:
        """Parse comma-separated origins."""
        return [origin.strip() for origin in self.ALLOWED_ORIGINS.split(",") if origin.strip()]


settings = Settings()
