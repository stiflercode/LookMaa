from pydantic import BaseModel
from typing import Optional

class CategoryCreate(BaseModel):
    category_id: str
    name: str
    icon: Optional[str] = "✨"
    color: Optional[str] = "#8B5CF6"
    order: Optional[int] = 0

class CategoryResponse(CategoryCreate):
    id: str
