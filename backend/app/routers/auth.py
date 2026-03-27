from fastapi import APIRouter, HTTPException
from app.services.firebase_auth import verify_firebase_token
from app.database import users_collection
from datetime import datetime

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/google")
async def google_login(payload: dict):
    """
    Verify Firebase ID token and upsert user.
    Expects: { "id_token": "..." }
    """
    id_token = payload.get("id_token")
    if not id_token:
        raise HTTPException(status_code=400, detail="id_token is required")

    try:
        firebase_user = await verify_firebase_token(id_token)
    except Exception as e:
        raise HTTPException(status_code=401, detail=f"Token verification failed: {str(e)}")

    # Upsert user in MongoDB
    existing = await users_collection.find_one({"google_id": firebase_user["uid"]})

    if existing:
        # Update last login info
        await users_collection.update_one(
            {"google_id": firebase_user["uid"]},
            {"$set": {
                "email": firebase_user.get("email"),
                "display_name": firebase_user.get("name"),
                "photo_url": firebase_user.get("picture"),
                "last_login": datetime.utcnow(),
            }}
        )
        existing["id"] = str(existing["_id"])
        profile_complete = bool(existing.get("nickname") and existing.get("dob") and existing.get("gender"))
        return {
            "user": {
                "id": existing["id"],
                "google_id": existing["google_id"],
                "email": existing.get("email"),
                "display_name": existing.get("display_name"),
                "photo_url": existing.get("photo_url"),
                "nickname": existing.get("nickname"),
                "dob": existing.get("dob"),
                "gender": existing.get("gender"),
                "subscription_plan": existing.get("subscription_plan", "free"),
                "free_styles_used": existing.get("free_styles_used", []),
                "role": existing.get("role", "user"),
                "profile_complete": profile_complete,
            },
            "is_new": False,
        }
    else:
        # Create new user
        new_user = {
            "google_id": firebase_user["uid"],
            "email": firebase_user.get("email"),
            "display_name": firebase_user.get("name"),
            "photo_url": firebase_user.get("picture"),
            "nickname": None,
            "dob": None,
            "gender": None,
            "subscription_plan": "free",
            "free_styles_used": [],
            "role": "user",
            "created_at": datetime.utcnow(),
            "last_login": datetime.utcnow(),
        }
        result = await users_collection.insert_one(new_user)
        new_user["id"] = str(result.inserted_id)
        return {
            "user": {
                "id": new_user["id"],
                "google_id": new_user["google_id"],
                "email": new_user.get("email"),
                "display_name": new_user.get("display_name"),
                "photo_url": new_user.get("photo_url"),
                "nickname": None,
                "subscription_plan": "free",
                "free_styles_used": [],
                "role": "user",
                "profile_complete": False,
            },
            "is_new": True,
        }
