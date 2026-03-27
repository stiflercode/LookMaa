from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class UserCreate(BaseModel):
    nickname: str
    dob: str
    gender: str


class UserProfile(BaseModel):
    google_id: str
    email: Optional[str] = None
    display_name: Optional[str] = None
    photo_url: Optional[str] = None
    nickname: Optional[str] = None
    dob: Optional[str] = None
    gender: Optional[str] = None
    subscription_plan: str = "free"
    free_styles_used: List[str] = []
    role: str = "user"
    created_at: datetime = Field(default_factory=datetime.utcnow)


class UserResponse(BaseModel):
    id: str
    google_id: str
    email: Optional[str] = None
    display_name: Optional[str] = None
    photo_url: Optional[str] = None
    nickname: Optional[str] = None
    dob: Optional[str] = None
    gender: Optional[str] = None
    subscription_plan: str = "free"
    free_styles_used: List[str] = []
    role: str = "user"
    profile_complete: bool = False
