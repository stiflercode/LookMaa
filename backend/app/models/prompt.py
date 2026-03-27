from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class PromptCreate(BaseModel):
    category: str
    style_id: str
    style_name: str
    prompt_text: str
    sample_image_url: Optional[str] = None
    is_free: bool = False


class PromptUpdate(BaseModel):
    category: Optional[str] = None
    style_id: Optional[str] = None
    style_name: Optional[str] = None
    prompt_text: Optional[str] = None
    sample_image_url: Optional[str] = None
    is_free: Optional[bool] = None


class PromptResponse(BaseModel):
    id: str
    category: str
    style_id: str
    style_name: str
    prompt_text: str
    sample_image_url: Optional[str] = None
    is_free: bool = False
    created_at: Optional[datetime] = None
