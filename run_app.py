"""SAANS AI - Master Application Runner Script.
Runs the unified FastAPI backend and serves the production-built React frontend.
"""

import os
import sys
import uvicorn

# Add backend directory to sys.path
backend_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "backend")
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from app.main import app as api_app

if __name__ == "__main__":
    print("=" * 70)
    print("SAANS AI: Urban Air Quality Intelligence Assistant")
    print("Breathe Smarter. Live Healthier. Build Cleaner Communities.")
    print("=" * 70)
    print("Server running at:  http://127.0.0.1:8000")
    print("Web Dashboard UI:   http://127.0.0.1:8000")
    print("API Documentation:  http://127.0.0.1:8000/docs")
    print("Health Status:      http://127.0.0.1:8000/api/v1/health")
    print("=" * 70)
    uvicorn.run("app.main:app", host="127.0.0.1", port=8000, reload=False)
