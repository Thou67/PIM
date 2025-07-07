import os
from fastapi import FastAPI, HTTPException, Depends, File, UploadFile, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from motor.motor_asyncio import AsyncIOMotorClient
from contextlib import asynccontextmanager
from typing import List, Optional
import uvicorn
from dotenv import load_dotenv

# Import routers
from routes.products import router as products_router
from routes.categories import router as categories_router
from routes.suppliers import router as suppliers_router
from routes.dashboard import router as dashboard_router
from routes.import_export import router as import_export_router
from routes.auth import router as auth_router

# Load environment variables
load_dotenv()

# Database connection
client = None
database = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    global client, database
    client = AsyncIOMotorClient(os.getenv("MONGO_URL"))
    database = client.get_default_database()
    
    # Store database in app state
    app.state.db = database
    
    print("Connected to MongoDB")
    yield
    
    # Shutdown
    client.close()
    print("Disconnected from MongoDB")

# Create FastAPI app
app = FastAPI(
    title="PIM System API",
    description="Product Information Management System",
    version="1.0.0",
    lifespan=lifespan
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure this properly in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth_router, prefix="/api/auth", tags=["authentication"])
app.include_router(products_router, prefix="/api/products", tags=["products"])
app.include_router(categories_router, prefix="/api/categories", tags=["categories"])
app.include_router(suppliers_router, prefix="/api/suppliers", tags=["suppliers"])
app.include_router(dashboard_router, prefix="/api/dashboard", tags=["dashboard"])
app.include_router(import_export_router, prefix="/api/import-export", tags=["import-export"])

@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "message": "PIM System API is running"}

@app.get("/api/")
async def root():
    return {"message": "Welcome to PIM System API"}

if __name__ == "__main__":
    uvicorn.run("server:app", host="0.0.0.0", port=8001, reload=True)