// Define the main data types for the PIM system

export interface Product {
  id: string;
  name: string;
  sku: string;
  description: string;
  price: number;
  cost: number;
  stock: number;
  categoryId: string;
  attributes: Attribute[];
  images: string[];
  createdAt: string;
  updatedAt: string;
  status: 'draft' | 'published' | 'archived';
  supplierId?: string;
  supplierSku?: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  parentId: string | null;
  path: string;
  productCount: number;
}

export interface Attribute {
  id: string;
  name: string;
  value: string;
}

export interface DashboardStats {
  totalProducts: number;
  publishedProducts: number;
  draftProducts: number;
  archivedProducts: number;
  totalCategories: number;
  lowStockProducts: number;
}

export interface FilterOptions {
  search: string;
  categories: string[];
  status: ('draft' | 'published' | 'archived')[];
  priceRange: {
    min: number | null;
    max: number | null;
  };
}

export interface Supplier {
  id: string;
  name: string;
  code: string;
  sftpConfig?: {
    host: string;
    port: number;
    username: string;
    password?: string;
    privateKey?: string;
    remotePath: string;
  };
  fileFormat: 'csv' | 'xml' | 'txt';
  mapping: FieldMapping;
  active: boolean;
  lastSync?: string;
  syncSchedule?: string;
}

export interface FieldMapping {
  sku: string;
  name: string;
  description?: string;
  price?: string;
  stock?: string;
  [key: string]: string | undefined;
}

export interface ImportResult {
  totalProducts: number;
  created: number;
  updated: number;
  failed: number;
  errors: ImportError[];
}

export interface ImportError {
  line: number;
  sku: string;
  message: string;
}