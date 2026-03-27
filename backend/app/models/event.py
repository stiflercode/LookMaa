from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class EventCreate(BaseModel):
    event_name: str
    category: str
    prompt_text: str
    sample_image_url: Optional[str] = None
    start_date: str
    end_date: str


class EventUpdate(BaseModel):
    event_name: Optional[str] = None
    category: Optional[str] = None
    prompt_text: Optional[str] = None
    sample_image_url: Optional[str] = None
    start_date: Optional[str] = None
    end_date: Optional[str] = None


class EventResponse(BaseModel):
    id: str
    event_name: str
    category: str
    prompt_text: str
    sample_image_url: Optional[str] = None
    start_date: str
    end_date: str
    created_at: Optional[datetime] = None
