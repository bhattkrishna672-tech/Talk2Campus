from fastapi import FastAPI, HTTPException, Body
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import json
import datetime
from .mongo_db import get_db, init_mongo
from .ai_service import get_gemini_response

app = FastAPI()
print("DEBUG: main.py is starting up!")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Models
class UserAuth(BaseModel):
    username: str
    password: str

class FaqDoc(BaseModel):
    question: str
    answer: str
    category: str

class AdmissionDoc(BaseModel):
    course_name: str
    description: Optional[str] = None
    deadline: Optional[str] = None
    available_seats: Optional[int] = None
    fees: Optional[str] = None

class KnowledgeDoc(BaseModel):
    title: str
    content: str

class ChatLogDoc(BaseModel):
    user_id: Optional[str] = None
    user_query: str
    bot_response: str
    sentiment: Optional[str] = None

class HistoryMessage(BaseModel):
    sender: str  # 'user' or 'bot'
    text: str

class ChatRequest(BaseModel):
    message: str
    context: Optional[str] = None
    history: Optional[List[HistoryMessage]] = []

# Helper to serialize MongoDB docs
def serialize_doc(doc):
    if doc and "_id" in doc:
        doc["id"] = str(doc["_id"])
        del doc["_id"]
    return doc

def serialize_list(docs):
    return [serialize_doc(doc) for doc in docs]

# Auth Routes
@app.post("/api/auth/register")
async def register(user: UserAuth):
    from pymongo.errors import DuplicateKeyError
    db = get_db()
    existing_user = await db.users.find_one({"username": user.username})
    if existing_user:
        raise HTTPException(status_code=400, detail="Username already exists")
    
    try:
        result = await db.users.insert_one({
            "username": user.username,
            "password": user.password, # In real app, use hashing!
            "role": "user",
            "created_at": datetime.datetime.now()
        })
        return {"success": True, "userId": str(result.inserted_id)}
    except DuplicateKeyError:
        raise HTTPException(status_code=400, detail="Username already exists")

@app.post("/api/auth/login")
async def login(user: UserAuth):
    db = get_db()
    db_user = await db.users.find_one({
        "username": user.username,
        "password": user.password
    })
    if db_user:
        return {"success": True, "user": serialize_doc(db_user)}
    else:
        raise HTTPException(status_code=401, detail="Invalid credentials")

# FAQ Routes
@app.get("/api/faqs")
async def get_faqs():
    db = get_db()
    cursor = db.faqs.find().sort("updated_at", -1)
    faqs = await cursor.to_list(length=100)
    return serialize_list(faqs)

@app.post("/api/faqs")
async def add_faq(faq: FaqDoc):
    db = get_db()
    await db.faqs.insert_one({
        **faq.dict(),
        "updated_at": datetime.datetime.now()
    })
    return {"success": True}

@app.delete("/api/faqs/{faq_id}")
async def delete_faq(faq_id: str):
    from bson import ObjectId
    db = get_db()
    await db.faqs.delete_one({"_id": ObjectId(faq_id)})
    return {"success": True}

# Admission Routes
@app.get("/api/admissions")
async def get_admissions():
    db = get_db()
    cursor = db.admissions.find().sort("updated_at", -1)
    admissions = await cursor.to_list(length=100)
    return serialize_list(admissions)

@app.post("/api/admissions")
async def add_admission(adm: AdmissionDoc):
    db = get_db()
    await db.admissions.insert_one({
        **adm.dict(),
        "updated_at": datetime.datetime.now()
    })
    return {"success": True}

@app.delete("/api/admissions/{adm_id}")
async def delete_admission(adm_id: str):
    from bson import ObjectId
    db = get_db()
    await db.admissions.delete_one({"_id": ObjectId(adm_id)})
    return {"success": True}

# Knowledge Base Routes
@app.get("/api/knowledge")
async def get_knowledge():
    db = get_db()
    cursor = db.knowledge_base.find().sort("updated_at", -1)
    kb = await cursor.to_list(length=100)
    return serialize_list(kb)

@app.post("/api/knowledge")
async def add_knowledge(kb: KnowledgeDoc):
    db = get_db()
    await db.knowledge_base.insert_one({
        **kb.dict(),
        "updated_at": datetime.datetime.now()
    })
    return {"success": True}

@app.delete("/api/knowledge/{kb_id}")
async def delete_knowledge(kb_id: str):
    from bson import ObjectId
    db = get_db()
    await db.knowledge_base.delete_one({"_id": ObjectId(kb_id)})
    return {"success": True}

# Chat and Logs Routes
@app.post("/api/logs")
async def add_log(log: ChatLogDoc):
    db = get_db()
    await db.chat_logs.insert_one({
        **log.dict(),
        "timestamp": datetime.datetime.now()
    })
    return {"success": True}

@app.get("/api/analytics")
async def get_analytics():
    db = get_db()
    total_queries = await db.chat_logs.count_documents({})
    total_users = await db.users.count_documents({"role": "user"})
    
    # Sentiment stats aggregation
    pipeline = [
        {"$group": {"_id": "$sentiment", "count": {"$sum": 1}}}
    ]
    sentiment_cursor = db.chat_logs.aggregate(pipeline)
    sentiment_stats = []
    async for item in sentiment_cursor:
        sentiment_stats.append({"sentiment": item["_id"] or "neutral", "count": item["count"]})
    
    # Top FAQ categories (based on FAQ counts for now, or could be based on logs if categorized)
    cat_pipeline = [
        {"$group": {"_id": "$category", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
        {"$limit": 5}
    ]
    cat_cursor = db.faqs.aggregate(cat_pipeline)
    top_categories = []
    async for item in cat_cursor:
        top_categories.append({"name": item["_id"] or "General", "count": item["count"]})

    logs_cursor = db.chat_logs.find().sort("timestamp", -1).limit(10)
    recent_logs = await logs_cursor.to_list(length=10)
    
    return {
        "totalQueries": total_queries,
        "totalUsers": total_users,
        "sentimentStats": sentiment_stats,
        "topCategories": top_categories,
        "recentLogs": serialize_list(recent_logs)
    }

@app.post("/api/chat")
async def chat(req: ChatRequest):
    try:
        history_dicts = [{"sender": h.sender, "text": h.text} for h in (req.history or [])]
        response = await get_gemini_response(req.message, history=history_dicts)
        return response
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Initialize MongoDB and Model on startup
@app.on_event("startup")
async def startup_event():
    print("DEBUG: Initializing MongoDB...")
    await init_mongo()
    print("DEBUG: Pre-loading AI Model (this may take a few seconds)...")
    from .ai_service import get_model
    get_model()
    print("DEBUG: Startup complete!")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)
