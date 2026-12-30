from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from app.database import engine
from app.routers import organizations, divisions, roles, me, users, contacts

app = FastAPI(
    title="PulseCore ERP API",
    description="Backend API for PulseCore Technologies",
    version="0.2.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API routers
app.include_router(
    organizations.router,
    prefix="/api/v1",
)

app.include_router(
    divisions.router,
    prefix="/api/v1",
)

app.include_router(
    roles.router,
    prefix="/api/v1",
)

app.include_router(
    me.router,
    prefix="/api/v1",
)

app.include_router(
    users.router,
    prefix="/api/v1",
)

app.include_router(
    contacts.router,
    prefix="/api/v1",
)


@app.get("/")
def root():
    return {
        "message": "Welcome to PulseCore ERP API"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "application": "PulseCore ERP",
    }


@app.get("/api/v1/")
def api_home():
    return {
        "message": "PulseCore ERP API is running",
        "version": "v1",
    }


@app.get("/health/db")
def database_health():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "status": "healthy",
            "database": "connected",
        }

    except SQLAlchemyError:
        raise HTTPException(
            status_code=503,
            detail="Database connection failed",
        )