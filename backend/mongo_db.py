import os
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv

# Load environment variables
load_dotenv(os.path.join(os.path.dirname(__file__), "..", ".env"))

MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
DB_NAME = "talk2campus"

client = AsyncIOMotorClient(MONGODB_URI)
db = client[DB_NAME]

async def init_mongo():
    # Collections will be created automatically upon first use, 
    # but we can create indexes here for performance.
    await db.users.create_index("username", unique=True)
    
    # Check if admin exists
    admin = await db.users.find_one({"username": "admin"})
    if not admin:
        try:
            await db.users.insert_one({
                "username": "admin",
                "password": "admin123", # In a real app, use hashing (done in main.py)
                "role": "admin"
            })
            print("Admin user created in MongoDB.")
        except Exception as e:
            print(f"Note: Admin user might have been created by another process: {e}")

def get_db():
    return db
