from motor.motor_asyncio import AsyncIOMotorDatabase
from datetime import datetime
import uuid

# Sample categories data
sample_categories = [
    {
        "id": "cat1",
        "name": "Electronics",
        "description": "Electronic devices and accessories",
        "parent_id": None,
        "path": "electronics",
        "product_count": 5,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    },
    {
        "id": "cat2",
        "name": "Clothing",
        "description": "Apparel and fashion items",
        "parent_id": None,
        "path": "clothing",
        "product_count": 3,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    },
    {
        "id": "cat3",
        "name": "Home & Kitchen",
        "description": "Products for home and kitchen",
        "parent_id": None,
        "path": "home-kitchen",
        "product_count": 2,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    },
    {
        "id": "cat4",
        "name": "Smartphones",
        "description": "Mobile phones and accessories",
        "parent_id": "cat1",
        "path": "electronics/smartphones",
        "product_count": 2,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    },
    {
        "id": "cat5",
        "name": "Laptops",
        "description": "Laptop computers and accessories",
        "parent_id": "cat1",
        "path": "electronics/laptops",
        "product_count": 3,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
]

# Sample products data
sample_products = [
    {
        "id": "prod1",
        "name": "Premium Smartphone X",
        "sku": "PHONE-X-001",
        "description": "The latest premium smartphone with advanced features and high performance.",
        "price": 999.99,
        "cost": 650.0,
        "stock": 45,
        "category_id": "cat4",
        "attributes": [
            {"id": "attr1", "name": "Color", "value": "Midnight Black"},
            {"id": "attr2", "name": "Storage", "value": "256GB"},
            {"id": "attr3", "name": "RAM", "value": "12GB"}
        ],
        "images": [
            "https://images.pexels.com/photos/7974/pexels-photo.jpg",
            "https://images.pexels.com/photos/404280/pexels-photo-404280.jpeg"
        ],
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
        "status": "published"
    },
    {
        "id": "prod2",
        "name": "Ultra-Slim Laptop Pro",
        "sku": "LAPTOP-PRO-002",
        "description": "Powerful and lightweight laptop for professionals and creatives.",
        "price": 1499.99,
        "cost": 980.0,
        "stock": 28,
        "category_id": "cat5",
        "attributes": [
            {"id": "attr4", "name": "Color", "value": "Silver"},
            {"id": "attr5", "name": "Storage", "value": "1TB SSD"},
            {"id": "attr6", "name": "RAM", "value": "16GB"},
            {"id": "attr7", "name": "Processor", "value": "Intel i9"}
        ],
        "images": [
            "https://images.pexels.com/photos/18105/pexels-photo.jpg",
            "https://images.pexels.com/photos/7974/pexels-photo.jpg"
        ],
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
        "status": "published"
    },
    {
        "id": "prod3",
        "name": "Smart Coffee Maker",
        "sku": "HOME-CM-005",
        "description": "Wi-Fi enabled coffee maker with smartphone control and scheduling.",
        "price": 199.99,
        "cost": 85.0,
        "stock": 15,
        "category_id": "cat3",
        "attributes": [
            {"id": "attr14", "name": "Color", "value": "Matte Black"},
            {"id": "attr15", "name": "Capacity", "value": "12 Cups"},
            {"id": "attr16", "name": "Connectivity", "value": "Wi-Fi, Bluetooth"}
        ],
        "images": [
            "https://images.pexels.com/photos/6802982/pexels-photo-6802982.jpeg",
            "https://images.pexels.com/photos/4350061/pexels-photo-4350061.jpeg"
        ],
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
        "status": "published"
    },
    {
        "id": "prod4",
        "name": "Designer Denim Jacket",
        "sku": "APPRL-DJ-004",
        "description": "Premium denim jacket with modern cut and stylish design.",
        "price": 129.99,
        "cost": 45.0,
        "stock": 38,
        "category_id": "cat2",
        "attributes": [
            {"id": "attr11", "name": "Size", "value": "M, L, XL"},
            {"id": "attr12", "name": "Color", "value": "Blue Wash"},
            {"id": "attr13", "name": "Material", "value": "100% Cotton"}
        ],
        "images": [
            "https://images.pexels.com/photos/1927259/pexels-photo-1927259.jpeg",
            "https://images.pexels.com/photos/6770026/pexels-photo-6770026.jpeg"
        ],
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
        "status": "published"
    },
    {
        "id": "prod5",
        "name": "Modern Kitchen Blender",
        "sku": "KTCHN-BLND-008",
        "description": "High-powered kitchen blender with multiple speed settings and modes.",
        "price": 149.99,
        "cost": 65.0,
        "stock": 3,
        "category_id": "cat3",
        "attributes": [
            {"id": "attr23", "name": "Power", "value": "1200W"},
            {"id": "attr24", "name": "Capacity", "value": "64 oz"},
            {"id": "attr25", "name": "Speeds", "value": "10"}
        ],
        "images": [
            "https://images.pexels.com/photos/4108674/pexels-photo-4108674.jpeg",
            "https://images.pexels.com/photos/6996085/pexels-photo-6996085.jpeg"
        ],
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
        "status": "published"
    }
]

# Sample suppliers data
sample_suppliers = [
    {
        "id": "sup1",
        "name": "Tech Distributors",
        "code": "TECHDIST",
        "sftp_config": {
            "host": "sftp.techdist.com",
            "port": 22,
            "username": "user1",
            "remote_path": "/catalogs"
        },
        "file_format": "csv",
        "mapping": {
            "sku": "product_code",
            "name": "product_name",
            "description": "description",
            "price": "wholesale_price",
            "stock": "inventory"
        },
        "active": True,
        "last_sync": datetime.utcnow(),
        "sync_schedule": "0 0 * * *",
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
]

async def seed_database(db: AsyncIOMotorDatabase):
    """Seed the database with sample data"""
    
    # Check if data already exists
    existing_categories = await db.categories.count_documents({})
    if existing_categories > 0:
        print("Database already seeded")
        return
    
    # Insert categories
    await db.categories.insert_many(sample_categories)
    print(f"Inserted {len(sample_categories)} categories")
    
    # Insert products
    await db.products.insert_many(sample_products)
    print(f"Inserted {len(sample_products)} products")
    
    # Insert suppliers
    await db.suppliers.insert_many(sample_suppliers)
    print(f"Inserted {len(sample_suppliers)} suppliers")
    
    print("Database seeded successfully!")

async def clear_database(db: AsyncIOMotorDatabase):
    """Clear all data from the database"""
    
    await db.products.delete_many({})
    await db.categories.delete_many({})
    await db.suppliers.delete_many({})
    await db.users.delete_many({})
    
    print("Database cleared!")
