from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime
from enum import Enum
import uuid

class ProductStatus(str, Enum):
    DRAFT = "draft"
    PUBLISHED = "published"
    ARCHIVED = "archived"

class FileFormat(str, Enum):
    CSV = "csv"
    XML = "xml"
    TXT = "txt"

class Attribute(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    value: str

class Product(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    sku: str
    description: str
    price: float
    cost: float
    stock: int
    category_id: str
    attributes: List[Attribute] = []
    images: List[str] = []
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    status: ProductStatus = ProductStatus.DRAFT
    supplier_id: Optional[str] = None
    supplier_sku: Optional[str] = None

class ProductCreate(BaseModel):
    name: str
    sku: str
    description: str
    price: float
    cost: float
    stock: int
    category_id: str
    attributes: List[Attribute] = []
    images: List[str] = []
    status: ProductStatus = ProductStatus.DRAFT
    supplier_id: Optional[str] = None
    supplier_sku: Optional[str] = None

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    sku: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    cost: Optional[float] = None
    stock: Optional[int] = None
    category_id: Optional[str] = None
    attributes: Optional[List[Attribute]] = None
    images: Optional[List[str]] = None
    status: Optional[ProductStatus] = None
    supplier_id: Optional[str] = None
    supplier_sku: Optional[str] = None

class Category(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    parent_id: Optional[str] = None
    path: str
    product_count: int = 0
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class CategoryCreate(BaseModel):
    name: str
    description: str
    parent_id: Optional[str] = None

class CategoryUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    parent_id: Optional[str] = None

class SftpConfig(BaseModel):
    host: str
    port: int = 22
    username: str
    password: Optional[str] = None
    private_key: Optional[str] = None
    remote_path: str

class FieldMapping(BaseModel):
    sku: str
    name: str
    description: Optional[str] = None
    price: Optional[str] = None
    cost: Optional[str] = None
    stock: Optional[str] = None

class Supplier(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    code: str
    sftp_config: Optional[SftpConfig] = None
    file_format: FileFormat
    mapping: FieldMapping
    active: bool = True
    last_sync: Optional[datetime] = None
    sync_schedule: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class SupplierCreate(BaseModel):
    name: str
    code: str
    sftp_config: Optional[SftpConfig] = None
    file_format: FileFormat
    mapping: FieldMapping
    active: bool = True
    sync_schedule: Optional[str] = None

class SupplierUpdate(BaseModel):
    name: Optional[str] = None
    code: Optional[str] = None
    sftp_config: Optional[SftpConfig] = None
    file_format: Optional[FileFormat] = None
    mapping: Optional[FieldMapping] = None
    active: Optional[bool] = None
    sync_schedule: Optional[str] = None

class DashboardStats(BaseModel):
    total_products: int
    published_products: int
    draft_products: int
    archived_products: int
    total_categories: int
    low_stock_products: int
    total_suppliers: int
    active_suppliers: int

class FilterOptions(BaseModel):
    search: Optional[str] = None
    categories: List[str] = []
    status: List[ProductStatus] = []
    price_range: Optional[Dict[str, Optional[float]]] = None

class ImportResult(BaseModel):
    total_products: int
    created: int
    updated: int
    failed: int
    errors: List[Dict[str, Any]] = []

class ImportError(BaseModel):
    line: int
    sku: str
    message: str

class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    full_name: str
    is_active: bool = True
    is_admin: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)

class UserCreate(BaseModel):
    email: str
    password: str
    full_name: str
    is_admin: bool = False

class UserLogin(BaseModel):
    email: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None