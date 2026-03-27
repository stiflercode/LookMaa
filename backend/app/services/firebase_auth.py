import firebase_admin
from firebase_admin import credentials, auth
from app.config import settings
import os

_firebase_app = None


def init_firebase():
    global _firebase_app
    if _firebase_app:
        return
    cred_path = settings.FIREBASE_CREDENTIALS_PATH
    if os.path.exists(cred_path):
        cred = credentials.Certificate(cred_path)
        _firebase_app = firebase_admin.initialize_app(cred)
    else:
        print(f"⚠️  Firebase credentials not found at {cred_path}. Auth will use mock mode.")


async def verify_firebase_token(id_token: str) -> dict:
    """Verify a Firebase ID token and return the decoded claims."""
    # Development bypass for the mock token from the mobile app
    if id_token == "mock-token-for-lookma-magic":
        return {
            "uid": "mock_user_123",
            "email": "shreyash@lookma.app",
            "name": "Shreyash",
            "picture": None,
        }

    try:
        init_firebase()
        decoded = auth.verify_id_token(id_token)
        return {
            "uid": decoded["uid"],
            "email": decoded.get("email"),
            "name": decoded.get("name"),
            "picture": decoded.get("picture"),
        }
    except Exception as e:
        # Fallback if Firebase initialization or token verification fails
        print(f"Auth error: {str(e)}")
        raise e
