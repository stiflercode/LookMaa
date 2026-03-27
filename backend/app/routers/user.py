from fastapi import APIRouter, Depends, HTTPException
from app.middleware.auth import get_current_user
from app.database import users_collection
from app.models.user import UserCreate

router = APIRouter(prefix="/user", tags=["User"])


@router.get("/profile")
async def get_profile(user: dict = Depends(get_current_user)):
    """Get current user profile."""
    profile_complete = bool(user.get("nickname") and user.get("dob") and user.get("gender"))
    return {
        "id": user["id"],
        "google_id": user["google_id"],
        "email": user.get("email"),
        "display_name": user.get("display_name"),
        "photo_url": user.get("photo_url"),
        "nickname": user.get("nickname"),
        "dob": user.get("dob"),
        "gender": user.get("gender"),
        "subscription_plan": user.get("subscription_plan", "free"),
        "free_styles_used": user.get("free_styles_used", []),
        "role": user.get("role", "user"),
        "profile_complete": profile_complete,
    }


@router.put("/profile")
async def update_profile(profile: UserCreate, user: dict = Depends(get_current_user)):
    """Update user profile (nickname, DOB, gender)."""
    update_data = {
        "nickname": profile.nickname,
        "dob": profile.dob,
        "gender": profile.gender,
    }

    await users_collection.update_one(
        {"google_id": user["google_id"]},
        {"$set": update_data}
    )

    return {
        "message": "Profile updated successfully",
        "profile": {
            **update_data,
            "id": user["id"],
            "google_id": user["google_id"],
            "email": user.get("email"),
            "display_name": user.get("display_name"),
            "subscription_plan": user.get("subscription_plan", "free"),
            "role": user.get("role", "user"),
            "profile_complete": True,
        }
    }
