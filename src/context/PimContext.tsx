import React, { createContext, useContext, useState } from 'react';
import { Product, Category, FilterOptions, DashboardStats } from '../types';
import { products, categories, dashboardStats } from '../data/mockData';

interface PimContextType {
  products: Product[];
  categories: Category[];
  stats: DashboardStats;
  filterOptions: FilterOptions;
  selectedProduct: Product | null;
  setFilterOptions: (options: FilterOptions) => void;
  addProduct: (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  selectProduct: (id: string | null) => void;
  filteredProducts: Product[];
}

const defaultFilterOptions: FilterOptions = {
  search: '',
  categories: [],
  status: [],
  priceRange: {
    min: null,
    max: null,
  },
};

const PimContext = createContext<PimContextType | undefined>(undefined);

export const PimProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [productList, setProductList] = useState<Product[]>(products);
  const [categoryList] = useState<Category[]>(categories);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterOptions>(defaultFilterOptions);
  const [pimStats] = useState<DashboardStats>(dashboardStats);

  // Filter products based on filter options
  const filteredProducts = productList.filter((product) => {
    // Filter by search term
    if (
      filters.search &&
      !product.name.toLowerCase().includes(filters.search.toLowerCase()) &&
      !product.sku.toLowerCase().includes(filters.search.toLowerCase()) &&
      !product.description.toLowerCase().includes(filters.search.toLowerCase())
    ) {
      return false;
    }

    // Filter by categories
    if (filters.categories.length > 0 && !filters.categories.includes(product.categoryId)) {
      return false;
    }

    // Filter by status
    if (filters.status.length > 0 && !filters.status.includes(product.status)) {
      return false;
    }

    // Filter by price range
    if (
      (filters.priceRange.min !== null && product.price < filters.priceRange.min) ||
      (filters.priceRange.max !== null && product.price > filters.priceRange.max)
    ) {
      return false;
    }

    return true;
  });

  const addProduct = (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString();
    const newProduct: Product = {
      ...product,
      id: typeof crypto !== 'undefined' && crypto.randomUUID
        ? `prod-${crypto.randomUUID()}`
        : `prod-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: now,
      updatedAt: now,
    };
    setProductList((prev) => [...prev, newProduct]);
  };

  const updateProduct = (updatedProduct: Product) => {
    const productWithTimestamp = {
      ...updatedProduct,
      updatedAt: new Date().toISOString(),
    };
    setProductList((prev) =>
      prev.map((p) => (p.id === productWithTimestamp.id ? productWithTimestamp : p))
    );
  };

  const deleteProduct = (id: string) => {
    setProductList((prev) => prev.filter((p) => p.id !== id));
  };

  const selectProduct = (id: string | null) => {
    setSelectedProductId(id);
  };

  const selectedProduct = selectedProductId
    ? productList.find((p) => p.id === selectedProductId) || null
    : null;

  const setFilterOptions = (options: FilterOptions) => {
    setFilters(options);
  };

  const value = {
    products: productList,
    categories: categoryList,
    stats: pimStats,
    filterOptions: filters,
    selectedProduct,
    setFilterOptions,
    addProduct,
    updateProduct,
    deleteProduct,
    selectProduct,
    filteredProducts,
  };

  return <PimContext.Provider value={value}>{children}</PimContext.Provider>;
};

export const usePim = () => {
  const context = useContext(PimContext);
  if (context === undefined) {
    throw new Error('usePim must be used within a PimProvider');
  }
  return context;
};