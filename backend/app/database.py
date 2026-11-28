"""Database connection and initialization module using SQLite with WAL mode."""

import sqlite3
import os
from contextlib import contextmanager
from typing import Generator
from app.config import settings


def get_db_path() -> str:
    """Return the absolute path to the SQLite database file."""
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    return os.path.join(base_dir, settings.DATABASE_PATH)


def init_db() -> None:
    """Initialize database tables with WAL mode and indices."""
    db_path = get_db_path()
    conn = sqlite3.connect(db_path)
    conn.execute("PRAGMA journal_mode = WAL;")
    conn.execute("PRAGMA foreign_keys = ON;")
    
    with conn:
        conn.executescript("""
        CREATE TABLE IF NOT EXISTS locations (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            state TEXT,
            country TEXT NOT NULL,
            latitude REAL NOT NULL,
            longitude REAL NOT NULL,
            timezone TEXT NOT NULL DEFAULT 'UTC',
            is_favorite BOOLEAN DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS aqi_records (
            id TEXT PRIMARY KEY,
            location_id TEXT NOT NULL,
            recorded_at TIMESTAMP NOT NULL,
            aqi_us INTEGER NOT NULL,
            aqi_category TEXT NOT NULL,
            pm2_5 REAL NOT NULL,
            pm10 REAL NOT NULL,
            no2 REAL,
            so2 REAL,
            o3 REAL,
            co REAL,
            temperature REAL,
            humidity REAL,
            wind_speed REAL,
            data_source TEXT NOT NULL,
            is_forecast BOOLEAN DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(location_id) REFERENCES locations(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS family_profiles (
            id TEXT PRIMARY KEY,
            profile_name TEXT NOT NULL,
            household_members INTEGER NOT NULL DEFAULT 1,
            has_children BOOLEAN DEFAULT 0,
            has_elderly BOOLEAN DEFAULT 0,
            has_respiratory_sensitivity BOOLEAN DEFAULT 0,
            has_outdoor_worker BOOLEAN DEFAULT 0,
            home_size_sqft REAL DEFAULT 850,
            has_air_purifier BOOLEAN DEFAULT 0,
            kitchen_ventilation_type TEXT DEFAULT 'exhaust_fan',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS daily_routines (
            id TEXT PRIMARY KEY,
            profile_id TEXT,
            target_date TEXT NOT NULL,
            location_name TEXT NOT NULL,
            commute_mode TEXT NOT NULL,
            commute_time_start TEXT NOT NULL,
            commute_distance_km REAL NOT NULL,
            outdoor_activity_type TEXT,
            outdoor_activity_time TEXT,
            exposure_risk_score REAL NOT NULL,
            routine_data JSON NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(profile_id) REFERENCES family_profiles(id) ON DELETE SET NULL
        );

        CREATE TABLE IF NOT EXISTS impact_simulations (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            baseline_mode TEXT NOT NULL,
            distance_km REAL NOT NULL,
            passengers INTEGER DEFAULT 1,
            frequency_per_week INTEGER DEFAULT 5,
            baseline_co2_kg REAL NOT NULL,
            baseline_pm25_g REAL NOT NULL,
            alternatives_json JSON NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS community_challenges (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            description TEXT NOT NULL,
            category TEXT NOT NULL,
            target_co2_kg REAL NOT NULL,
            current_co2_kg REAL DEFAULT 0.0,
            participant_count INTEGER DEFAULT 0,
            badge_name TEXT NOT NULL,
            is_active BOOLEAN DEFAULT 1,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS community_actions (
            id TEXT PRIMARY KEY,
            challenge_id TEXT,
            action_type TEXT NOT NULL,
            description TEXT NOT NULL,
            co2_saved_kg REAL NOT NULL,
            pm25_avoided_g REAL NOT NULL,
            user_pseudonym TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(challenge_id) REFERENCES community_challenges(id) ON DELETE SET NULL
        );

        CREATE INDEX IF NOT EXISTS idx_aqi_records_loc_time 
            ON aqi_records (location_id, recorded_at);
        CREATE INDEX IF NOT EXISTS idx_community_actions_time 
            ON community_actions (created_at DESC);
        """)
    conn.close()


@contextmanager
def get_db() -> Generator[sqlite3.Connection, None, None]:
    """Yield a database connection context with row factory enabled."""
    db_path = get_db_path()
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    try:
        yield conn
    finally:
        conn.close()
