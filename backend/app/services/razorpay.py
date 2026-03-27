import razorpay
import hmac
import hashlib
from app.config import settings

_client = None


def _get_client():
    global _client
    if _client is None:
        if settings.RAZORPAY_KEY_ID and settings.RAZORPAY_KEY_ID != "your-razorpay-key-id":
            _client = razorpay.Client(auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET))
        else:
            return None
    return _client


async def create_order(amount_inr: int, user_id: str) -> dict:
    """Create a Razorpay order. Amount in INR (e.g., 199 or 999)."""
    client = _get_client()

    if client is None:
        return {
            "mock": True,
            "order_id": f"mock_order_{user_id}_{amount_inr}",
            "amount": amount_inr * 100,
            "currency": "INR",
            "message": "Razorpay not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env",
        }

    try:
        order = client.order.create({
            "amount": amount_inr * 100,  # Razorpay expects paise
            "currency": "INR",
            "receipt": f"lookma_{user_id}_{amount_inr}",
            "notes": {
                "user_id": user_id,
                "plan": str(amount_inr),
            },
        })
        return {
            "mock": False,
            "order_id": order["id"],
            "amount": order["amount"],
            "currency": order["currency"],
        }
    except Exception as e:
        return {"error": str(e)}


async def verify_payment(order_id: str, payment_id: str, signature: str) -> bool:
    """Verify Razorpay payment signature."""
    client = _get_client()

    if client is None:
        # Mock mode: accept any payment
        return True

    try:
        generated_signature = hmac.new(
            settings.RAZORPAY_KEY_SECRET.encode("utf-8"),
            f"{order_id}|{payment_id}".encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()
        return generated_signature == signature
    except Exception:
        return False
