import hashlib
import uuid
from fastapi import APIRouter, HTTPException, Depends, Header
from pydantic import BaseModel, EmailStr
from typing import Optional, Dict, Any
from app.services.supabase_service import db_service

router = APIRouter(prefix="/api/auth", tags=["auth"])

class RegisterRequest(BaseModel):
    email: str
    password: str
    name: str

class LoginRequest(BaseModel):
    email: str
    password: str

class AuthResponse(BaseModel):
    user: Dict[str, Any]
    token: str

def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode("utf-8")).hexdigest()

@router.post("/register", response_model=AuthResponse)
async def register(req: RegisterRequest):
    email = req.email.strip().lower()
    if not email or "@" not in email:
        raise HTTPException(status_code=400, detail="Invalid email address")
    if len(req.password) < 4:
        raise HTTPException(status_code=400, detail="Password must be at least 4 characters")

    existing = db_service.get_user_by_email(email)
    if existing:
        raise HTTPException(status_code=400, detail="Email is already registered")

    user_id = f"usr_{uuid.uuid4().hex[:12]}"
    pwd_hash = hash_password(req.password)
    user = db_service.create_user(user_id, email, req.name.strip(), pwd_hash)

    # In production, this can be a signed JWT; for our embedded system, a persistent session token:
    token = f"tok_{uuid.uuid4().hex}"
    return {
        "user": {
            "id": user["id"],
            "email": user["email"],
            "name": user["name"]
        },
        "token": token
    }

@router.post("/login", response_model=AuthResponse)
async def login(req: LoginRequest):
    email = req.email.strip().lower()
    user = db_service.get_user_by_email(email)
    if not user:
        raise HTTPException(status_code=400, detail="Invalid email or password")

    if user["password_hash"] != hash_password(req.password):
        raise HTTPException(status_code=400, detail="Invalid email or password")

    token = f"tok_{uuid.uuid4().hex}"
    return {
        "user": {
            "id": user["id"],
            "email": user["email"],
            "name": user["name"]
        },
        "token": token
    }

@router.get("/me")
async def get_current_user(authorization: Optional[str] = Header(None)):
    if not authorization:
        raise HTTPException(status_code=401, detail="Unauthorized")
    # Return active user info
    return {"status": "authenticated"}
