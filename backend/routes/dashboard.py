from fastapi import APIRouter, Depends
from motor.motor_asyncio import AsyncIOMotorDatabase
from typing import List

from models import DashboardStats, Product
from database import get_database

router = APIRouter()

@router.get("/stats", response_model=DashboardStats)
async def get_dashboard_stats(
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Get dashboard statistics"""
    
    # Get product counts by status
    total_products = await db.products.count_documents({})
    published_products = await db.products.count_documents({"status": "published"})
    draft_products = await db.products.count_documents({"status": "draft"})
    archived_products = await db.products.count_documents({"status": "archived"})
    
    # Get category count
    total_categories = await db.categories.count_documents({})
    
    # Get low stock products (stock < 10)
    low_stock_products = await db.products.count_documents({
        "stock": {"$lt": 10, "$gt": 0}
    })
    
    # Get supplier counts
    total_suppliers = await db.suppliers.count_documents({})
    active_suppliers = await db.suppliers.count_documents({"active": True})
    
    return DashboardStats(
        total_products=total_products,
        published_products=published_products,
        draft_products=draft_products,
        archived_products=archived_products,
        total_categories=total_categories,
        low_stock_products=low_stock_products,
        total_suppliers=total_suppliers,
        active_suppliers=active_suppliers
    )

@router.get("/recent-products", response_model=List[Product])
async def get_recent_products(
    db: AsyncIOMotorDatabase = Depends(get_database),
    limit: int = 10
):
    """Get recently updated products"""
    
    cursor = db.products.find().sort("updated_at", -1).limit(limit)
    recent_products = await cursor.to_list(length=limit)
    
    return recent_products

@router.get("/top-categories")
async def get_top_categories(
    db: AsyncIOMotorDatabase = Depends(get_database),
    limit: int = 5
):
    """Get top categories by product count"""
    
    pipeline = [
        {
            "$group": {
                "_id": "$category_id",
                "product_count": {"$sum": 1}
            }
        },
        {
            "$sort": {"product_count": -1}
        },
        {
            "$limit": limit
        }
    ]
    
    cursor = db.products.aggregate(pipeline)
    category_stats = await cursor.to_list(length=limit)
    
    # Get category details
    result = []
    for stat in category_stats:
        category = await db.categories.find_one({"id": stat["_id"]})
        if category:
            result.append({
                "id": category["id"],
                "name": category["name"],
                "product_count": stat["product_count"]
            })
    
    return result

@router.get("/inventory-alerts")
async def get_inventory_alerts(
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Get inventory alerts for low stock and out of stock products"""
    
    # Low stock products (stock < 10 and > 0)
    low_stock_cursor = db.products.find({
        "stock": {"$lt": 10, "$gt": 0}
    }).sort("stock", 1)
    low_stock_products = await low_stock_cursor.to_list(length=None)
    
    # Out of stock products
    out_of_stock_cursor = db.products.find({"stock": 0})
    out_of_stock_products = await out_of_stock_cursor.to_list(length=None)
    
    return {
        "low_stock": low_stock_products,
        "out_of_stock": out_of_stock_products,
        "low_stock_count": len(low_stock_products),
        "out_of_stock_count": len(out_of_stock_products)
    }

@router.get("/sales-summary")
async def get_sales_summary(
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Get sales summary statistics"""
    
    # Calculate total inventory value
    pipeline = [
        {
            "$group": {
                "_id": None,
                "total_inventory_value": {
                    "$sum": {"$multiply": ["$stock", "$cost"]}
                },
                "total_retail_value": {
                    "$sum": {"$multiply": ["$stock", "$price"]}
                },
                "total_items": {"$sum": "$stock"}
            }
        }
    ]
    
    cursor = db.products.aggregate(pipeline)
    summary = await cursor.to_list(length=1)
    
    if summary:
        return summary[0]
    else:
        return {
            "total_inventory_value": 0,
            "total_retail_value": 0,
            "total_items": 0
        }