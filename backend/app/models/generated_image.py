from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class GeneratedImageRecord(BaseModel):
    user_id: str
    category: str
    style_id: str
    prompt: str
    image_data: Optional[str] = None  # base64 data
    image_url: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)


class GenerateRequest(BaseModel):
    category: str
    style_id: str
    user_image_data: Optional[str] = None  # Base64 data of the user's photo
