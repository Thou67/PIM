from fastapi import APIRouter, HTTPException, Depends, BackgroundTasks
from typing import List, Optional
from motor.motor_asyncio import AsyncIOMotorDatabase
from datetime import datetime
import uuid
import asyncio
import paramiko
import pandas as pd
import xml.etree.ElementTree as ET
from io import StringIO

from models import Supplier, SupplierCreate, SupplierUpdate, Product, ProductCreate
from database import get_database

router = APIRouter()

@router.get("/", response_model=List[Supplier])
async def get_suppliers(
    db: AsyncIOMotorDatabase = Depends(get_database),
    active_only: bool = False
):
    """Get all suppliers"""
    query = {"active": True} if active_only else {}
    
    cursor = db.suppliers.find(query)
    suppliers = await cursor.to_list(length=None)
    
    return suppliers

@router.post("/", response_model=Supplier)
async def create_supplier(
    supplier: SupplierCreate,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Create a new supplier"""
    
    # Check if supplier code already exists
    existing_supplier = await db.suppliers.find_one({"code": supplier.code})
    if existing_supplier:
        raise HTTPException(status_code=400, detail="Supplier with this code already exists")
    
    # Create supplier document
    supplier_dict = supplier.dict()
    supplier_dict["id"] = str(uuid.uuid4())
    supplier_dict["created_at"] = datetime.utcnow()
    supplier_dict["updated_at"] = datetime.utcnow()
    
    # Insert into database
    await db.suppliers.insert_one(supplier_dict)
    
    return supplier_dict

@router.get("/{supplier_id}", response_model=Supplier)
async def get_supplier(
    supplier_id: str,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Get a specific supplier by ID"""
    supplier = await db.suppliers.find_one({"id": supplier_id})
    if not supplier:
        raise HTTPException(status_code=404, detail="Supplier not found")
    return supplier

@router.put("/{supplier_id}", response_model=Supplier)
async def update_supplier(
    supplier_id: str,
    supplier_update: SupplierUpdate,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Update a supplier"""
    
    # Check if supplier exists
    existing_supplier = await db.suppliers.find_one({"id": supplier_id})
    if not existing_supplier:
        raise HTTPException(status_code=404, detail="Supplier not found")
    
    # Prepare update data
    update_data = {k: v for k, v in supplier_update.dict().items() if v is not None}
    update_data["updated_at"] = datetime.utcnow()
    
    # Check if code is being updated and if it already exists
    if "code" in update_data and update_data["code"] != existing_supplier["code"]:
        code_exists = await db.suppliers.find_one({"code": update_data["code"]})
        if code_exists:
            raise HTTPException(status_code=400, detail="Supplier with this code already exists")
    
    # Update supplier
    await db.suppliers.update_one(
        {"id": supplier_id},
        {"$set": update_data}
    )
    
    # Return updated supplier
    updated_supplier = await db.suppliers.find_one({"id": supplier_id})
    return updated_supplier

@router.delete("/{supplier_id}")
async def delete_supplier(
    supplier_id: str,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Delete a supplier"""
    
    # Check if supplier has products
    product_count = await db.products.count_documents({"supplier_id": supplier_id})
    if product_count > 0:
        raise HTTPException(
            status_code=400,
            detail=f"Cannot delete supplier with {product_count} products. Remove products first."
        )
    
    result = await db.suppliers.delete_one({"id": supplier_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Supplier not found")
    
    return {"message": "Supplier deleted successfully"}

@router.post("/{supplier_id}/sync")
async def sync_supplier(
    supplier_id: str,
    background_tasks: BackgroundTasks,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Sync products from supplier via SFTP"""
    
    # Get supplier
    supplier = await db.suppliers.find_one({"id": supplier_id})
    if not supplier:
        raise HTTPException(status_code=404, detail="Supplier not found")
    
    if not supplier.get("active"):
        raise HTTPException(status_code=400, detail="Supplier is not active")
    
    if not supplier.get("sftp_config"):
        raise HTTPException(status_code=400, detail="Supplier has no SFTP configuration")
    
    # Start background sync task
    background_tasks.add_task(sync_supplier_data, supplier_id, supplier, db)
    
    return {"message": "Sync started", "supplier_id": supplier_id}

async def sync_supplier_data(supplier_id: str, supplier: dict, db: AsyncIOMotorDatabase):
    """Background task to sync supplier data"""
    
    try:
        # Update last sync time
        await db.suppliers.update_one(
            {"id": supplier_id},
            {"$set": {"last_sync": datetime.utcnow()}}
        )
        
        # Connect to SFTP
        sftp_config = supplier["sftp_config"]
        ssh = paramiko.SSHClient()
        ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
        
        # Connect with password or private key
        if sftp_config.get("password"):
            ssh.connect(
                hostname=sftp_config["host"],
                port=sftp_config["port"],
                username=sftp_config["username"],
                password=sftp_config["password"]
            )
        elif sftp_config.get("private_key"):
            ssh.connect(
                hostname=sftp_config["host"],
                port=sftp_config["port"],
                username=sftp_config["username"],
                pkey=paramiko.RSAKey.from_private_key(StringIO(sftp_config["private_key"]))
            )
        else:
            raise Exception("No authentication method provided")
        
        # Get SFTP client
        sftp = ssh.open_sftp()
        
        # List files in remote directory
        files = sftp.listdir(sftp_config["remote_path"])
        
        # Filter files by format
        file_format = supplier["file_format"]
        valid_files = [f for f in files if f.endswith(f".{file_format}")]
        
        if not valid_files:
            print(f"No {file_format} files found for supplier {supplier_id}")
            return
        
        # Process the most recent file
        latest_file = max(valid_files, key=lambda f: sftp.stat(f"{sftp_config['remote_path']}/{f}").st_mtime)
        
        # Download and process file
        remote_file_path = f"{sftp_config['remote_path']}/{latest_file}"
        local_file_path = f"/tmp/{latest_file}"
        
        sftp.get(remote_file_path, local_file_path)
        
        # Process file based on format
        mapping = supplier["mapping"]
        
        if file_format == "csv":
            df = pd.read_csv(local_file_path)
            products_data = df.to_dict('records')
        elif file_format == "xml":
            products_data = parse_xml_file(local_file_path)
        elif file_format == "txt":
            df = pd.read_csv(local_file_path, delimiter='\t')
            products_data = df.to_dict('records')
        else:
            raise Exception(f"Unsupported file format: {file_format}")
        
        # Process products
        created_count = 0
        updated_count = 0
        
        for product_data in products_data:
            try:
                # Map fields
                mapped_product = map_product_fields(product_data, mapping)
                mapped_product["supplier_id"] = supplier_id
                
                # Check if product exists
                existing_product = await db.products.find_one({"sku": mapped_product["sku"]})
                
                if existing_product:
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
                    # Create new product
                    mapped_product["id"] = str(uuid.uuid4())
                    mapped_product["created_at"] = datetime.utcnow()
                    mapped_product["updated_at"] = datetime.utcnow()
                    
                    await db.products.insert_one(mapped_product)
                    created_count += 1
                    
            except Exception as e:
                print(f"Error processing product {product_data}: {e}")
                continue
        
        # Close connections
        sftp.close()
        ssh.close()
        
        print(f"Sync completed for supplier {supplier_id}: {created_count} created, {updated_count} updated")
        
    except Exception as e:
        print(f"Error syncing supplier {supplier_id}: {e}")
        # You could store this error in the database for later review

def parse_xml_file(file_path: str) -> List[dict]:
    """Parse XML file and return list of product dictionaries"""
    try:
        tree = ET.parse(file_path)
        root = tree.getroot()
        
        products = []
        
        # Assuming XML structure with products
        for product_elem in root.findall('.//product'):
            product_data = {}
            for child in product_elem:
                product_data[child.tag] = child.text
            products.append(product_data)
        
        return products
        
    except Exception as e:
        raise Exception(f"Error parsing XML file: {e}")

def map_product_fields(product_data: dict, mapping: dict) -> dict:
    """Map product fields based on supplier mapping"""
    mapped_product = {}
    
    # Required fields
    mapped_product["sku"] = product_data.get(mapping["sku"], "")
    mapped_product["name"] = product_data.get(mapping["name"], "")
    
    # Optional fields
    mapped_product["description"] = product_data.get(mapping.get("description", ""), "")
    mapped_product["price"] = float(product_data.get(mapping.get("price", ""), 0))
    mapped_product["cost"] = float(product_data.get(mapping.get("cost", ""), 0))
    mapped_product["stock"] = int(product_data.get(mapping.get("stock", ""), 0))
    
    # Set defaults
    mapped_product["category_id"] = ""  # You might want to map this as well
    mapped_product["attributes"] = []
    mapped_product["images"] = []
    mapped_product["status"] = "draft"
    
    return mapped_product

@router.get("/{supplier_id}/products")
async def get_supplier_products(
    supplier_id: str,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Get all products from a specific supplier"""
    
    # Check if supplier exists
    supplier = await db.suppliers.find_one({"id": supplier_id})
    if not supplier:
        raise HTTPException(status_code=404, detail="Supplier not found")
    
    # Get products
    cursor = db.products.find({"supplier_id": supplier_id})
    products = await cursor.to_list(length=None)
    
    return products

@router.post("/{supplier_id}/test-connection")
async def test_sftp_connection(
    supplier_id: str,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Test SFTP connection for a supplier"""
    
    # Get supplier
    supplier = await db.suppliers.find_one({"id": supplier_id})
    if not supplier:
        raise HTTPException(status_code=404, detail="Supplier not found")
    
    if not supplier.get("sftp_config"):
        raise HTTPException(status_code=400, detail="Supplier has no SFTP configuration")
    
    try:
        sftp_config = supplier["sftp_config"]
        ssh = paramiko.SSHClient()
        ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
        
        # Connect with password or private key
        if sftp_config.get("password"):
            ssh.connect(
                hostname=sftp_config["host"],
                port=sftp_config["port"],
                username=sftp_config["username"],
                password=sftp_config["password"],
                timeout=10
            )
        elif sftp_config.get("private_key"):
            ssh.connect(
                hostname=sftp_config["host"],
                port=sftp_config["port"],
                username=sftp_config["username"],
                pkey=paramiko.RSAKey.from_private_key(StringIO(sftp_config["private_key"])),
                timeout=10
            )
        else:
            raise Exception("No authentication method provided")
        
        # Test SFTP access
        sftp = ssh.open_sftp()
        files = sftp.listdir(sftp_config["remote_path"])
        
        # Close connections
        sftp.close()
        ssh.close()
        
        return {
            "success": True,
            "message": "Connection successful",
            "files_found": len(files),
            "sample_files": files[:5]  # Show first 5 files
        }
        
    except Exception as e:
        return {
            "success": False,
            "message": f"Connection failed: {str(e)}"
        }