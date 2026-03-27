from fastapi import APIRouter, Depends, HTTPException
from typing import Optional
from app.middleware.auth import require_admin
from app.database import prompts_collection, events_collection, users_collection, categories_collection
from app.models.prompt import PromptCreate, PromptUpdate
from app.models.event import EventCreate, EventUpdate
from app.models.category import CategoryCreate
from bson import ObjectId
from datetime import datetime

router = APIRouter(prefix="/admin", tags=["Admin"])


# ─── Prompt Management ───────────────────────────────────────

@router.get("/prompts")
async def list_prompts(category: Optional[str] = None, admin: dict = Depends(require_admin)):
    """List all prompts. Optionally filter by category."""
    query = {"category": category} if category else {}
    cursor = prompts_collection.find(query)

    prompts = []
    async for doc in cursor:
        prompts.append({
            "id": str(doc["_id"]),
            "category": doc.get("category"),
            "style_id": doc.get("style_id"),
            "style_name": doc.get("style_name"),
            "prompt_text": doc.get("prompt_text"),
            "sample_image_url": doc.get("sample_image_url"),
            "is_free": doc.get("is_free", False),
            "created_at": doc.get("created_at"),
        })

    return {"prompts": prompts}


@router.post("/prompts")
async def create_prompt(prompt: PromptCreate, admin: dict = Depends(require_admin)):
    """Add a new prompt/style."""
    doc = {
        **prompt.model_dump(),
        "created_at": datetime.utcnow(),
    }
    result = await prompts_collection.insert_one(doc)

    return {"id": str(result.inserted_id), "message": "Prompt created successfully"}


@router.put("/prompts/{prompt_id}")
async def update_prompt(prompt_id: str, update: PromptUpdate, admin: dict = Depends(require_admin)):
    """Update an existing prompt."""
    update_data = {k: v for k, v in update.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")

    result = await prompts_collection.update_one(
        {"_id": ObjectId(prompt_id)},
        {"$set": update_data}
    )

    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Prompt not found")

    return {"message": "Prompt updated successfully"}


@router.delete("/prompts/{prompt_id}")
async def delete_prompt(prompt_id: str, admin: dict = Depends(require_admin)):
    """Delete a prompt."""
    result = await prompts_collection.delete_one({"_id": ObjectId(prompt_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Prompt not found")

    return {"message": "Prompt deleted successfully"}


# ─── Event Management ────────────────────────────────────────

@router.get("/events")
async def list_events(admin: dict = Depends(require_admin)):
    """List all events."""
    cursor = events_collection.find()
    events = []
    async for doc in cursor:
        events.append({
            "id": str(doc["_id"]),
            "event_name": doc.get("event_name"),
            "category": doc.get("category"),
            "prompt_text": doc.get("prompt_text"),
            "sample_image_url": doc.get("sample_image_url"),
            "start_date": doc.get("start_date"),
            "end_date": doc.get("end_date"),
            "created_at": doc.get("created_at"),
        })
    return {"events": events}


@router.post("/events")
async def create_event(event: EventCreate, admin: dict = Depends(require_admin)):
    """Add a new event poster."""
    doc = {
        **event.model_dump(),
        "created_at": datetime.utcnow(),
    }
    result = await events_collection.insert_one(doc)
    return {"id": str(result.inserted_id), "message": "Event created successfully"}


@router.put("/events/{event_id}")
async def update_event(event_id: str, update: EventUpdate, admin: dict = Depends(require_admin)):
    """Update an event."""
    update_data = {k: v for k, v in update.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")

    result = await events_collection.update_one(
        {"_id": ObjectId(event_id)},
        {"$set": update_data}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Event not found")

    return {"message": "Event updated successfully"}


@router.delete("/events/{event_id}")
async def delete_event(event_id: str, admin: dict = Depends(require_admin)):
    """Delete an event."""
    result = await events_collection.delete_one({"_id": ObjectId(event_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Event not found")

    return {"message": "Event deleted successfully"}


# ─── Category Management ────────────────────────────────────

@router.get("/categories")
async def list_admin_categories(admin: dict = Depends(require_admin)):
    """List all categories."""
    cursor = categories_collection.find().sort("order", 1)
    categories = []
    async for doc in cursor:
        categories.append({
            "id": str(doc["_id"]),
            "category_id": doc.get("category_id"),
            "name": doc.get("name"),
            "icon": doc.get("icon"),
            "color": doc.get("color"),
            "order": doc.get("order", 0),
        })
    return {"categories": categories}


@router.post("/categories")
async def create_category(category: CategoryCreate, admin: dict = Depends(require_admin)):
    """Add a new category."""
    doc = category.model_dump()
    result = await categories_collection.insert_one(doc)
    return {"id": str(result.inserted_id), "message": "Category created successfully"}


@router.put("/categories/{cat_id}")
async def update_category(cat_id: str, update: CategoryCreate, admin: dict = Depends(require_admin)):
    """Update a category."""
    result = await categories_collection.update_one(
        {"_id": ObjectId(cat_id)},
        {"$set": update.model_dump()}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Category not found")
    return {"message": "Category updated successfully"}


@router.delete("/categories/{cat_id}")
async def delete_category(cat_id: str, admin: dict = Depends(require_admin)):
    """Delete a category."""
    result = await categories_collection.delete_one({"_id": ObjectId(cat_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Category not found")
    return {"message": "Category deleted successfully"}


# ─── Stats ────────────────────────────────────────────────────

@router.get("/stats")
async def get_stats(admin: dict = Depends(require_admin)):
    """Get dashboard statistics."""
    total_users = await users_collection.count_documents({})
    total_subscribers = await users_collection.count_documents({
        "subscription_plan": {"$ne": "free"}
    })
    total_prompts = await prompts_collection.count_documents({})
    total_events = await events_collection.count_documents({})

    return {
        "total_users": total_users,
        "total_subscribers": total_subscribers,
        "total_prompts": total_prompts,
        "total_events": total_events,
    }
