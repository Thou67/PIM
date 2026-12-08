from fastapi import APIRouter, HTTPException, Depends
from typing import List, Optional
from motor.motor_asyncio import AsyncIOMotorDatabase
from datetime import datetime
import uuid

from models import Category, CategoryCreate, CategoryUpdate
from database import get_database

router = APIRouter()

@router.get("/", response_model=List[Category])
async def get_categories(
    db: AsyncIOMotorDatabase = Depends(get_database),
    parent_id: Optional[str] = None
):
    """Get all categories or categories by parent_id"""
    if parent_id is not None:
        if parent_id == "root":
            query = {"parent_id": None}
        else:
            query = {"parent_id": parent_id}
    else:
        query = {}
    
    cursor = db.categories.find(query)
    categories = await cursor.to_list(length=None)
    
    # Update product counts
    for category in categories:
        product_count = await db.products.count_documents({"category_id": category["id"]})
        category["product_count"] = product_count
        await db.categories.update_one(
            {"id": category["id"]},
            {"$set": {"product_count": product_count}}
        )
    
    return categories

@router.post("/", response_model=Category)
async def create_category(
    category: CategoryCreate,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Create a new category"""
    
    # Check if category name already exists at the same level
    existing_category = await db.categories.find_one({
        "name": category.name,
        "parent_id": category.parent_id
    })
    if existing_category:
        raise HTTPException(status_code=400, detail="Category with this name already exists at this level")
    
    # Generate path
    path = category.name.lower().replace(" ", "-")
    if category.parent_id:
        parent = await db.categories.find_one({"id": category.parent_id})
        if not parent:
            raise HTTPException(status_code=400, detail="Parent category not found")
        path = f"{parent['path']}/{path}"
    
    # Create category document
    category_dict = category.dict()
    category_dict["id"] = str(uuid.uuid4())
    category_dict["path"] = path
    category_dict["product_count"] = 0
    category_dict["created_at"] = datetime.utcnow()
    category_dict["updated_at"] = datetime.utcnow()
    
    # Insert into database
    await db.categories.insert_one(category_dict)
    
    return category_dict

@router.get("/tree/", response_model=List[Category])
async def get_category_tree(
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Get the complete category tree structure"""
    
    # Get all categories
    cursor = db.categories.find({})
    all_categories = await cursor.to_list(length=None)
    
    # Update product counts
    for category in all_categories:
        product_count = await db.products.count_documents({"category_id": category["id"]})
        category["product_count"] = product_count
    
    # Build tree structure (for simplicity, returning flat list with parent_id)
    # Frontend can build the tree structure
    return all_categories

@router.get("/{category_id}", response_model=Category)
async def get_category(
    category_id: str,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Get a specific category by ID"""
    category = await db.categories.find_one({"id": category_id})
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    
    # Update product count
    product_count = await db.products.count_documents({"category_id": category_id})
    category["product_count"] = product_count
    
    return category

@router.put("/{category_id}", response_model=Category)
async def update_category(
    category_id: str,
    category_update: CategoryUpdate,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Update a category"""
    
    # Check if category exists
    existing_category = await db.categories.find_one({"id": category_id})
    if not existing_category:
        raise HTTPException(status_code=404, detail="Category not found")
    
    # Prepare update data
    update_data = {k: v for k, v in category_update.dict().items() if v is not None}
    update_data["updated_at"] = datetime.utcnow()
    
    # Update path if name is being changed
    if "name" in update_data:
        new_path = update_data["name"].lower().replace(" ", "-")
        if update_data.get("parent_id", existing_category["parent_id"]):
            parent = await db.categories.find_one({"id": update_data.get("parent_id", existing_category["parent_id"])})
            if parent:
                new_path = f"{parent['path']}/{new_path}"
        update_data["path"] = new_path
    
    # Update category
    await db.categories.update_one(
        {"id": category_id},
        {"$set": update_data}
    )
    
    # Return updated category
    updated_category = await db.categories.find_one({"id": category_id})
    return updated_category

@router.delete("/{category_id}")
async def delete_category(
    category_id: str,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Delete a category"""
    
    # Check if category exists
    category = await db.categories.find_one({"id": category_id})
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    
    # Check if category has products
    product_count = await db.products.count_documents({"category_id": category_id})
    if product_count > 0:
        raise HTTPException(
            status_code=400,
            detail=f"Cannot delete category with {product_count} products. Move products to another category first."
        )
    
    # Check if category has subcategories
    subcategory_count = await db.categories.count_documents({"parent_id": category_id})
    if subcategory_count > 0:
        raise HTTPException(
            status_code=400,
            detail=f"Cannot delete category with {subcategory_count} subcategories. Delete subcategories first."
        )
    
    # Delete category
    result = await db.categories.delete_one({"id": category_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Category not found")
    
    return {"message": "Category deleted successfully"}

@router.get("/{category_id}/products")
async def get_category_products(
    category_id: str,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Get all products in a category"""
    
    # Check if category exists
    category = await db.categories.find_one({"id": category_id})
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    
    # Get products
    cursor = db.products.find({"category_id": category_id})
    products = await cursor.to_list(length=None)
    
    return products

@router.get("/{category_id}/children", response_model=List[Category])
async def get_category_children(
    category_id: str,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Get all child categories of a category"""
    
    # Check if category exists
    category = await db.categories.find_one({"id": category_id})
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    
    # Get child categories
    cursor = db.categories.find({"parent_id": category_id})
    children = await cursor.to_list(length=None)
    
    return children
