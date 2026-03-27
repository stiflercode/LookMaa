from fastapi import APIRouter, Depends, HTTPException
from app.middleware.auth import get_current_user
from app.database import users_collection
from app.services.razorpay import create_order, verify_payment
from app.config import settings
from pydantic import BaseModel

router = APIRouter(prefix="/subscription", tags=["Subscription"])

PLANS = {
    "199": {"name": "Basic Plan", "amount": 199, "description": "Access to limited premium styles"},
    "999": {"name": "Premium Plan", "amount": 999, "description": "Full access to all styles"},
}


class SubscribeRequest(BaseModel):
    plan: str  # "199" or "999"


class VerifyPaymentRequest(BaseModel):
    order_id: str
    payment_id: str
    signature: str
    plan: str


@router.get("/plans")
async def get_plans():
    """Get available subscription plans."""
    return {"plans": PLANS}


@router.post("/subscribe")
async def subscribe(request: SubscribeRequest, user: dict = Depends(get_current_user)):
    """Create a Razorpay order for subscription."""
    if request.plan not in PLANS:
        raise HTTPException(status_code=400, detail="Invalid plan. Choose '199' or '999'.")

    plan = PLANS[request.plan]
    order = await create_order(plan["amount"], user["id"])

    if "error" in order:
        raise HTTPException(status_code=500, detail=order["error"])

    return {
        "order_id": order["order_id"],
        "amount": order["amount"],
        "currency": order["currency"],
        "plan_name": plan["name"],
        "razorpay_key": settings.RAZORPAY_KEY_ID if settings.RAZORPAY_KEY_ID != "your-razorpay-key-id" else None,
        "mock": order.get("mock", False),
    }


@router.post("/verify")
async def verify(request: VerifyPaymentRequest, user: dict = Depends(get_current_user)):
    """Verify Razorpay payment and activate subscription."""
    is_valid = await verify_payment(request.order_id, request.payment_id, request.signature)

    if not is_valid:
        raise HTTPException(status_code=400, detail="Payment verification failed")

    # Update user subscription
    await users_collection.update_one(
        {"google_id": user["google_id"]},
        {"$set": {"subscription_plan": request.plan}}
    )

    return {
        "message": "Subscription activated successfully!",
        "plan": request.plan,
        "plan_name": PLANS[request.plan]["name"],
    }
