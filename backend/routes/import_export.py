from fastapi import APIRouter, HTTPException, Depends, File, UploadFile, BackgroundTasks
from typing import List, Optional
from motor.motor_asyncio import AsyncIOMotorDatabase
from datetime import datetime
import uuid
import pandas as pd
import xml.etree.ElementTree as ET
from io import StringIO, BytesIO
import csv
import json
import aiofiles
import os

from models import ImportResult, ImportError, Product, ProductCreate
from database import get_database

router = APIRouter()

@router.post("/import", response_model=ImportResult)
async def import_products(
    file: UploadFile = File(...),
    category_id: Optional[str] = None,
    status: str = "draft",
    markup_percentage: float = 0.0,
    skip_existing: bool = False,
    update_existing: bool = True,
    background_tasks: BackgroundTasks = None,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Import products from CSV, XML, or TXT file"""
    
    # Validate file type
    file_extension = file.filename.split('.')[-1].lower()
    if file_extension not in ['csv', 'xml', 'txt']:
        raise HTTPException(status_code=400, detail="Unsupported file format. Please use CSV, XML, or TXT.")
    
    # Read file content
    content = await file.read()
    
    try:
        # Process file based on type
        if file_extension == 'csv':
            products_data = process_csv_file(content)
        elif file_extension == 'xml':
            products_data = process_xml_file(content)
        elif file_extension == 'txt':
            products_data = process_txt_file(content)
        
        # Process products
        result = await process_products_import(
            products_data,
            db,
            category_id=category_id,
            status=status,
            markup_percentage=markup_percentage,
            skip_existing=skip_existing,
            update_existing=update_existing
        )
        
        return result
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing file: {str(e)}")

def process_csv_file(content: bytes) -> List[dict]:
    """Process CSV file content"""
    try:
        # Convert bytes to string
        content_str = content.decode('utf-8')
        
        # Parse CSV
        df = pd.read_csv(StringIO(content_str))
        
        # Convert to list of dictionaries
        products_data = df.to_dict('records')
        
        # Clean data (remove NaN values)
        for product in products_data:
            for key, value in product.items():
                if pd.isna(value):
                    product[key] = ""
        
        return products_data
        
    except Exception as e:
        raise Exception(f"Error processing CSV file: {str(e)}")

def process_xml_file(content: bytes) -> List[dict]:
    """Process XML file content"""
    try:
        # Parse XML
        root = ET.fromstring(content.decode('utf-8'))
        
        products_data = []
        
        # Try different XML structures
        # Structure 1: <products><product>...</product></products>
        products_elements = root.findall('.//product')
        if not products_elements:
            # Structure 2: <root><item>...</item></root>
            products_elements = root.findall('.//item')
        
        for product_elem in products_elements:
            product_data = {}
            
            # Get all child elements
            for child in product_elem:
                product_data[child.tag] = child.text or ""
            
            # If no child elements, get attributes
            if not product_data:
                product_data = dict(product_elem.attrib)
            
            products_data.append(product_data)
        
        return products_data
        
    except Exception as e:
        raise Exception(f"Error processing XML file: {str(e)}")

def process_txt_file(content: bytes) -> List[dict]:
    """Process TXT file content (assuming tab-separated values)"""
    try:
        # Convert bytes to string
        content_str = content.decode('utf-8')
        
        # Parse as tab-separated values
        df = pd.read_csv(StringIO(content_str), delimiter='\t')
        
        # Convert to list of dictionaries
        products_data = df.to_dict('records')
        
        # Clean data (remove NaN values)
        for product in products_data:
            for key, value in product.items():
                if pd.isna(value):
                    product[key] = ""
        
        return products_data
        
    except Exception as e:
        raise Exception(f"Error processing TXT file: {str(e)}")

async def process_products_import(
    products_data: List[dict],
    db: AsyncIOMotorDatabase,
    category_id: Optional[str] = None,
    status: str = "draft",
    markup_percentage: float = 0.0,
    skip_existing: bool = False,
    update_existing: bool = True
) -> ImportResult:
    """Process imported products and save to database"""
    
    total_products = len(products_data)
    created_count = 0
    updated_count = 0
    failed_count = 0
    errors = []
    
    for index, product_data in enumerate(products_data):
        try:
            # Map common field names
            mapped_product = map_import_fields(product_data)
            
            # Apply category if specified
            if category_id:
                mapped_product["category_id"] = category_id
            
            # Apply markup
            if markup_percentage > 0 and mapped_product.get("price"):
                mapped_product["price"] = mapped_product["price"] * (1 + markup_percentage / 100)
            
            # Set status
            mapped_product["status"] = status
            
            # Validate required fields
            if not mapped_product.get("sku"):
                errors.append({
                    "line": index + 1,
                    "sku": "N/A",
                    "message": "SKU is required"
                })
                failed_count += 1
                continue
            
            if not mapped_product.get("name"):
                errors.append({
                    "line": index + 1,
                    "sku": mapped_product["sku"],
                    "message": "Product name is required"
                })
                failed_count += 1
                continue
            
            # Check if product exists
            existing_product = await db.products.find_one({"sku": mapped_product["sku"]})
            
            if existing_product:
                if skip_existing:
                    continue
                elif update_existing:
                    # Update existing product
                    await db.products.update_one(
                        {"sku": mapped_product["sku"]},
                        {"$set": {
                            **mapped_product,
                            "updated_at": datetime.utcnow()
                        }}
                    )
                    updated_count += 1
                else:
                    errors.append({
                        "line": index + 1,
                        "sku": mapped_product["sku"],
                        "message": "Product already exists"
                    })
                    failed_count += 1
                    continue
            else:
                # Create new product
                mapped_product["id"] = str(uuid.uuid4())
                mapped_product["created_at"] = datetime.utcnow()
                mapped_product["updated_at"] = datetime.utcnow()
                
                await db.products.insert_one(mapped_product)
                created_count += 1
                
        except Exception as e:
            errors.append({
                "line": index + 1,
                "sku": product_data.get("sku", "N/A"),
                "message": str(e)
            })
            failed_count += 1
            continue
    
    return ImportResult(
        total_products=total_products,
        created=created_count,
        updated=updated_count,
        failed=failed_count,
        errors=errors
    )

def map_import_fields(product_data: dict) -> dict:
    """Map various field names to standard product fields"""
    
    # Create a mapping for common field variations
    field_mapping = {
        # SKU variations
        "sku": ["sku", "product_code", "item_code", "part_number", "code"],
        "name": ["name", "product_name", "title", "description", "product_title"],
        "description": ["description", "product_description", "details", "long_description"],
        "price": ["price", "retail_price", "selling_price", "list_price"],
        "cost": ["cost", "wholesale_price", "cost_price", "buy_price"],
        "stock": ["stock", "inventory", "quantity", "qty", "available"],
        "category": ["category", "category_name", "product_category", "type"],
        "brand": ["brand", "manufacturer", "make"],
        "weight": ["weight", "product_weight"],
        "dimensions": ["dimensions", "size"]
    }
    
    mapped_product = {}
    
    # Map fields
    for standard_field, variations in field_mapping.items():
        for variation in variations:
            if variation in product_data and product_data[variation]:
                if standard_field in ["price", "cost"]:
                    try:
                        mapped_product[standard_field] = float(str(product_data[variation]).replace(',', ''))
                    except ValueError:
                        mapped_product[standard_field] = 0.0
                elif standard_field == "stock":
                    try:
                        mapped_product[standard_field] = int(float(str(product_data[variation]).replace(',', '')))
                    except ValueError:
                        mapped_product[standard_field] = 0
                else:
                    mapped_product[standard_field] = str(product_data[variation])
                break
    
    # Set defaults for required fields
    if "sku" not in mapped_product:
        mapped_product["sku"] = ""
    if "name" not in mapped_product:
        mapped_product["name"] = ""
    if "description" not in mapped_product:
        mapped_product["description"] = ""
    if "price" not in mapped_product:
        mapped_product["price"] = 0.0
    if "cost" not in mapped_product:
        mapped_product["cost"] = 0.0
    if "stock" not in mapped_product:
        mapped_product["stock"] = 0
    if "category_id" not in mapped_product:
        mapped_product["category_id"] = ""
    
    # Set other defaults
    mapped_product["attributes"] = []
    mapped_product["images"] = []
    
    return mapped_product

@router.get("/export/products")
async def export_products(
    db: AsyncIOMotorDatabase = Depends(get_database),
    format: str = "csv",
    category_id: Optional[str] = None,
    status: Optional[str] = None
):
    """Export products to CSV, XML, or JSON"""
    
    # Build query
    query = {}
    if category_id:
        query["category_id"] = category_id
    if status:
        query["status"] = status
    
    # Get products
    cursor = db.products.find(query)
    products = await cursor.to_list(length=None)
    
    if format.lower() == "csv":
        return export_to_csv(products)
    elif format.lower() == "xml":
        return export_to_xml(products)
    elif format.lower() == "json":
        return export_to_json(products)
    else:
        raise HTTPException(status_code=400, detail="Unsupported export format")

def export_to_csv(products: List[dict]) -> str:
    """Export products to CSV format"""
    if not products:
        return ""
    
    # Create CSV content
    output = StringIO()
    writer = csv.DictWriter(output, fieldnames=products[0].keys())
    writer.writeheader()
    writer.writerows(products)
    
    return output.getvalue()

def export_to_xml(products: List[dict]) -> str:
    """Export products to XML format"""
    root = ET.Element("products")
    
    for product in products:
        product_elem = ET.SubElement(root, "product")
        for key, value in product.items():
            if key != "_id":  # Skip MongoDB ID
                elem = ET.SubElement(product_elem, key)
                elem.text = str(value) if value is not None else ""
    
    return ET.tostring(root, encoding='unicode')

def export_to_json(products: List[dict]) -> str:
    """Export products to JSON format"""
    # Remove MongoDB ObjectId fields
    clean_products = []
    for product in products:
        clean_product = {k: v for k, v in product.items() if k != "_id"}
        clean_products.append(clean_product)
    
    return json.dumps(clean_products, indent=2, default=str)

@router.get("/template/csv")
async def get_csv_template():
    """Get CSV template for product import"""
    template_data = {
        "sku": "SAMPLE-001",
        "name": "Sample Product",
        "description": "Sample product description",
        "price": "29.99",
        "cost": "15.00",
        "stock": "100",
        "category": "Electronics",
        "brand": "Sample Brand"
    }
    
    output = StringIO()
    writer = csv.DictWriter(output, fieldnames=template_data.keys())
    writer.writeheader()
    writer.writerow(template_data)
    
    return {"template": output.getvalue()}

@router.get("/template/xml")
async def get_xml_template():
    """Get XML template for product import"""
    template_xml = """<?xml version="1.0" encoding="UTF-8"?>
<products>
    <product>
        <sku>SAMPLE-001</sku>
        <name>Sample Product</name>
        <description>Sample product description</description>
        <price>29.99</price>
        <cost>15.00</cost>
        <stock>100</stock>
        <category>Electronics</category>
        <brand>Sample Brand</brand>
    </product>
</products>"""
    
    return {"template": template_xml}