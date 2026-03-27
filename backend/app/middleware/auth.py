from fastapi import Depends, HTTPException, Header
from app.services.firebase_auth import verify_firebase_token
from app.database import users_collection


async def get_current_user(authorization: str = Header(None)):
    """Extract and verify Firebase token from Authorization header."""
    if not authorization:
        raise HTTPException(status_code=401, detail="Authorization header required")

    # Support both "Bearer <token>" and raw token
    token = authorization
    if authorization.startswith("Bearer "):
        token = authorization[7:]

    try:
        firebase_user = await verify_firebase_token(token)
    except Exception as e:
        raise HTTPException(status_code=401, detail=f"Invalid token: {str(e)}")

    # Get user from MongoDB
    user = await users_collection.find_one({"google_id": firebase_user["uid"]})
    if not user:
        # Auto-create user on first login
        user = {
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
        }
        result = await users_collection.insert_one(user)
        user["_id"] = result.inserted_id

    user["id"] = str(user["_id"])
    return user


async def require_admin(user: dict = Depends(get_current_user)):
    """Dependency that ensures the current user is an admin."""
    if user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return user
