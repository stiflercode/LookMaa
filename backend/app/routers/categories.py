from fastapi import APIRouter, Depends
from app.middleware.auth import get_current_user
from app.database import prompts_collection, events_collection, categories_collection
from datetime import datetime
from typing import List, Optional

router = APIRouter(prefix="/categories", tags=["Categories"])

@router.get("/")
async def list_categories():
    """Return all categories from database."""
    cursor = categories_collection.find().sort("order", 1)
    db_categories = []
    async for cat in cursor:
        db_categories.append({
            "id": cat.get("category_id"),
            "name": cat.get("name"),
            "icon": cat.get("icon", "✨"),
            "color": cat.get("color", "#8B5CF6")
        })
    
    if not db_categories:
        # Fallback to predefined if DB is fresh
        return {"categories": [
            {"id": "all", "name": "All", "icon": "✨", "color": "#8B5CF6"},
            {"id": "motivational", "name": "Motivational", "icon": "💬", "color": "#3B82F6"},
            {"id": "trending", "name": "Trending Style", "icon": "🔥", "color": "#10B981"},
            {"id": "festive", "name": "Festival Special", "icon": "🎊", "color": "#EF4444"},
        ]}
        
    return {"categories": db_categories}


@router.get("/{category_id}/styles")
async def get_styles(category_id: str, user: dict = Depends(get_current_user)):
    """
    Get all styles for a category, with lock status based on user subscription.
    """
    query = {} if category_id == "all" else {"category": category_id}

    styles_cursor = prompts_collection.find(query)
    styles = []

    user_plan = user.get("subscription_plan", "free")
    free_used = user.get("free_styles_used", [])

    async for style in styles_cursor:
        style_id = style.get("style_id", str(style["_id"]))

        # Determine lock status
        if user_plan in ["199", "999"]:
            is_locked = False
        elif style.get("is_free", False):
            is_locked = False
        elif style_id in free_used:
            is_locked = False
        elif len(free_used) < 2:
            is_locked = False  # Can still use free styles
        else:
            is_locked = True

        styles.append({
            "id": style_id,
            "style_id": style.get("style_id", ""),
            "style_name": style.get("style_name", "Untitled"),
            "category": style.get("category", ""),
            "prompt_text": style.get("prompt_text", ""),
            "sample_image_url": style.get("sample_image_url"),
            "is_free": style.get("is_free", False),
            "is_locked": is_locked,
        })

    return {"styles": styles, "category_id": category_id}


@router.get("/events/active")
async def get_active_events():
    """Get currently active events (based on date range)."""
    now = datetime.utcnow().isoformat()

    events_cursor = events_collection.find({
        "start_date": {"$lte": now},
        "end_date": {"$gte": now},
    })

    events = []
    async for event in events_cursor:
        events.append({
            "id": str(event["_id"]),
            "event_name": event.get("event_name"),
            "category": event.get("category"),
            "prompt_text": event.get("prompt_text"),
            "sample_image_url": event.get("sample_image_url"),
            "start_date": event.get("start_date"),
            "end_date": event.get("end_date"),
        })

    return {"events": events}
