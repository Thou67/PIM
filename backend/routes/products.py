from fastapi import APIRouter, HTTPException, Depends, Query
from typing import List, Optional
from motor.motor_asyncio import AsyncIOMotorDatabase
from datetime import datetime
import uuid

from models import Product, ProductCreate, ProductUpdate, FilterOptions
from database import get_database

router = APIRouter()

@router.get("/", response_model=List[Product])
async def get_products(
    db: AsyncIOMotorDatabase = Depends(get_database),
    search: Optional[str] = Query(None),
    category_id: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    limit: int = Query(100, ge=1, le=1000),
    skip: int = Query(0, ge=0)
):
    """Get all products with optional filtering"""
    query = {}
    
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"sku": {"$regex": search, "$options": "i"}},
            {"description": {"$regex": search, "$options": "i"}}
        ]
    
    if category_id:
        query["category_id"] = category_id
    
    if status:
        query["status"] = status
    
    cursor = db.products.find(query).skip(skip).limit(limit)
    products = await cursor.to_list(length=limit)
    
    return products

@router.post("/", response_model=Product)
async def create_product(
    product: ProductCreate,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Create a new product"""
    
    # Check if SKU already exists
    existing_product = await db.products.find_one({"sku": product.sku})
    if existing_product:
        raise HTTPException(status_code=400, detail="Product with this SKU already exists")
    
    # Create product document
    product_dict = product.dict()
    product_dict["id"] = str(uuid.uuid4())
    product_dict["created_at"] = datetime.utcnow()
    product_dict["updated_at"] = datetime.utcnow()
    
    # Insert into database
    await db.products.insert_one(product_dict)
    
    return product_dict

@router.get("/low-stock/", response_model=List[Product])
async def get_low_stock_products(
    db: AsyncIOMotorDatabase = Depends(get_database),
    threshold: int = Query(10, ge=0),
    limit: int = Query(50, ge=1, le=200)
):
    """Get products with low stock"""
    cursor = db.products.find({
        "stock": {"$lt": threshold, "$gt": 0}
    }).limit(limit)
    
    low_stock_products = await cursor.to_list(length=limit)
    return low_stock_products

@router.get("/out-of-stock/", response_model=List[Product])
async def get_out_of_stock_products(
    db: AsyncIOMotorDatabase = Depends(get_database),
    limit: int = Query(50, ge=1, le=200)
):
    """Get products that are out of stock"""
    cursor = db.products.find({"stock": 0}).limit(limit)
    
    out_of_stock_products = await cursor.to_list(length=limit)
    return out_of_stock_products

@router.get("/{product_id}", response_model=Product)
async def get_product(
    product_id: str,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Get a specific product by ID"""
    product = await db.products.find_one({"id": product_id})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

@router.put("/{product_id}", response_model=Product)
async def update_product(
    product_id: str,
    product_update: ProductUpdate,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Update a product"""
    
    # Check if product exists
    existing_product = await db.products.find_one({"id": product_id})
    if not existing_product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    # Prepare update data
    update_data = {k: v for k, v in product_update.dict().items() if v is not None}
    update_data["updated_at"] = datetime.utcnow()
    
    # Check if SKU is being updated and if it already exists
    if "sku" in update_data and update_data["sku"] != existing_product["sku"]:
        sku_exists = await db.products.find_one({"sku": update_data["sku"]})
        if sku_exists:
            raise HTTPException(status_code=400, detail="Product with this SKU already exists")
    
    # Update product
    await db.products.update_one(
        {"id": product_id},
        {"$set": update_data}
    )
    
    # Return updated product
    updated_product = await db.products.find_one({"id": product_id})
    return updated_product

@router.delete("/{product_id}")
async def delete_product(
    product_id: str,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Delete a product"""
    result = await db.products.delete_one({"id": product_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    return {"message": "Product deleted successfully"}

@router.get("/{product_id}/similar", response_model=List[Product])
async def get_similar_products(
    product_id: str,
    db: AsyncIOMotorDatabase = Depends(get_database),
    limit: int = Query(5, ge=1, le=20)
):
    """Get similar products based on category"""
    
    # Get the product
    product = await db.products.find_one({"id": product_id})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    # Find similar products in the same category
    cursor = db.products.find({
        "category_id": product["category_id"],
        "id": {"$ne": product_id}
    }).limit(limit)
    
    similar_products = await cursor.to_list(length=limit)
    return similar_products

@router.post("/bulk", response_model=List[Product])
async def bulk_create_products(
    products: List[ProductCreate],
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Create multiple products in bulk"""
    
    # Check for duplicate SKUs in the input
    skus = [p.sku for p in products]
    if len(skus) != len(set(skus)):
        raise HTTPException(status_code=400, detail="Duplicate SKUs found in input")
    
    # Check for existing SKUs in database
    existing_products = await db.products.find({"sku": {"$in": skus}}).to_list(length=None)
    existing_skus = {p["sku"] for p in existing_products}
    
    if existing_skus:
        raise HTTPException(
            status_code=400,
            detail=f"Products with these SKUs already exist: {', '.join(existing_skus)}"
        )
    
    # Prepare products for insertion
    products_to_insert = []
    for product in products:
        product_dict = product.dict()
        product_dict["id"] = str(uuid.uuid4())
        product_dict["created_at"] = datetime.utcnow()
        product_dict["updated_at"] = datetime.utcnow()
        products_to_insert.append(product_dict)
    
    # Insert all products
    await db.products.insert_many(products_to_insert)
    
    return products_to_insert
