from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from typing import Optional
import os

class DatabaseManager:
    client: Optional[AsyncIOMotorClient] = None
    database: Optional[AsyncIOMotorDatabase] = None

db_manager = DatabaseManager()

async def get_database() -> AsyncIOMotorDatabase:
    if db_manager.database is None:
        raise Exception("Database not initialized")
    return db_manager.database

async def connect_to_mongo():
    """Create database connection"""
    db_manager.client = AsyncIOMotorClient(os.getenv("MONGO_URL"))
    db_manager.database = db_manager.client.get_default_database()

async def close_mongo_connection():
    """Close database connection"""
    if db_manager.client:
        db_manager.client.close()