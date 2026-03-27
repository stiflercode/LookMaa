from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings

client = AsyncIOMotorClient(settings.MONGO_URI)
db = client[settings.DB_NAME]

# Collection references
users_collection = db["users"]
prompts_collection = db["prompts"]
events_collection = db["events"]
categories_collection = db["categories"]
generated_images_collection = db["generated_images"]
