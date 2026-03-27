from fastapi import APIRouter, Depends
from app.middleware.auth import get_current_user
from datetime import datetime
import random

router = APIRouter(prefix="/quotes", tags=["Quotes"])

# Mock quotes if DB is empty
DEFAULT_QUOTES = {
    "young": [
        "The future belongs to those who believe in the beauty of their dreams. ✨",
        "Dream big, stay humble. LookMa makes it happen! 🚀",
        "Your unique magic is what the world needs. 🎨",
    ],
    "adult": [
        "Success is not final, failure is not fatal: it is the courage to continue that counts. 💼",
        "Keep shining with LookMa Magic. You're doing great! 🌟",
        "Balance is not something you find, it's something you create. 🧘",
    ],
    "senior": [
        "Age is an opportunity no less than youth itself. 🕰️",
        "Wisdom and magic go hand in hand. ✨",
        "Gratitude is the memory of the heart. ❤️",
    ]
}

@router.get("/daily")
async def get_daily_quote(user: dict = Depends(get_current_user)):
    """Fetch a motivational quote based on user age."""
    dob_str = user.get("dob")
    if not dob_str:
        return {"quote": "Stay magical with LookMa! ✨", "category": "general"}
    
    try:
        dob = datetime.fromisoformat(dob_str.replace("Z", ""))
        today = datetime.now()
        age = today.year - dob.year - ((today.month, today.day) < (dob.month, dob.day))
        
        if age < 20:
            cat = "young"
        elif age < 50:
            cat = "adult"
        else:
            cat = "senior"
            
        quotes = DEFAULT_QUOTES.get(cat, DEFAULT_QUOTES["adult"])
        return {
            "quote": random.choice(quotes),
            "category": cat,
            "age": age
        }
    except Exception:
        return {"quote": "Believe in LookMa Magic! ✨", "category": "general"}
