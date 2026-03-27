from fastapi import APIRouter, Depends, HTTPException
from app.middleware.auth import get_current_user
from app.database import users_collection, prompts_collection, generated_images_collection
from app.services.gemini import generate_image_from_prompt
from app.models.generated_image import GenerateRequest
from datetime import datetime

router = APIRouter(prefix="/generate", tags=["Image Generation"])


@router.post("/free")
async def generate_free(request: GenerateRequest, user: dict = Depends(get_current_user)):
    """Generate a free image. Limited to 2 free styles per user."""
    free_used = user.get("free_styles_used", [])

    # Check if style already used (allow re-generation of same style)
    if request.style_id not in free_used and len(free_used) >= 2:
        raise HTTPException(
            status_code=403,
            detail={
                "message": "You've used all your free styles! Subscribe to unlock more.",
                "free_limit_reached": True,
                "used": free_used,
            }
        )

    # Get prompt from database
    prompt_doc = await prompts_collection.find_one({
        "category": request.category,
        "style_id": request.style_id,
    })

    if not prompt_doc:
        raise HTTPException(status_code=404, detail="Style not found")

    # Build user context for personalization
    user_context = {
        "nickname": user.get("nickname"),
        "gender": user.get("gender"),
    }

    # Generate image with LookMa Magic
    result = await generate_image_from_prompt(
        prompt_doc["prompt_text"], 
        user_context,
        request.user_image_data
    )

    # Track free style usage
    if request.style_id not in free_used:
        await users_collection.update_one(
            {"google_id": user["google_id"]},
            {"$addToSet": {"free_styles_used": request.style_id}}
        )

    # Save generated image record
    await generated_images_collection.insert_one({
        "user_id": user["id"],
        "category": request.category,
        "style_id": request.style_id,
        "prompt": prompt_doc["prompt_text"],
        "image_data": result.get("image_data"),
        "created_at": datetime.utcnow(),
    })

    return {
        "image_data": result.get("image_data"),
        "mime_type": result.get("mime_type", "image/png"),
        "mock": result.get("mock", False),
        "message": result.get("message"),
        "style_id": request.style_id,
        "category": request.category,
    }


@router.post("/premium")
async def generate_premium(request: GenerateRequest, user: dict = Depends(get_current_user)):
    """Generate a premium image. Requires active subscription."""
    plan = user.get("subscription_plan", "free")

    if plan == "free":
        raise HTTPException(
            status_code=403,
            detail={
                "message": "Premium styles require a subscription. Choose a plan to unlock!",
                "subscription_required": True,
            }
        )

    # Get prompt
    prompt_doc = await prompts_collection.find_one({
        "category": request.category,
        "style_id": request.style_id,
    })

    if not prompt_doc:
        raise HTTPException(status_code=404, detail="Style not found")

    user_context = {
        "nickname": user.get("nickname"),
        "gender": user.get("gender"),
    }

    # Generate premium image with LookMa Magic
    result = await generate_image_from_prompt(
        prompt_doc["prompt_text"], 
        user_context,
        request.user_image_data
    )

    await generated_images_collection.insert_one({
        "user_id": user["id"],
        "category": request.category,
        "style_id": request.style_id,
        "prompt": prompt_doc["prompt_text"],
        "image_data": result.get("image_data"),
        "created_at": datetime.utcnow(),
    })

    return {
        "image_data": result.get("image_data"),
        "mime_type": result.get("mime_type", "image/png"),
        "mock": result.get("mock", False),
        "message": result.get("message"),
        "style_id": request.style_id,
        "category": request.category,
    }
