import React, { useState } from 'react';
import { usePim } from '../context/PimContext';
import { Product } from '../types';
import { Package, Grid, List, Plus, Filter, X } from 'lucide-react';
import Button from '../components/ui/Button';
import Card, { CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import ProductCard from '../components/products/ProductCard';
import ProductFilter from '../components/products/ProductFilter';
import ProductForm from '../components/products/ProductForm';

const Products: React.FC = () => {
  const { filteredProducts, products, categories, setFilterOptions, filterOptions, updateProduct, addProduct, deleteProduct, selectProduct } = usePim();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  
  const handleAddProduct = (data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => {
    addProduct(data);
    setShowAddProduct(false);
  };
  
  const handleUpdateProduct = (data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (editingProduct) {
      updateProduct({ ...editingProduct, ...data });
      setEditingProduct(null);
    }
  };
  
  const handleCloseForm = () => {
    setShowAddProduct(false);
    setEditingProduct(null);
  };
  
  const handleProductEdit = (id: string) => {
    const product = products.find(p => p.id === id);
    if (product) {
      selectProduct(id);
      setEditingProduct(product);
    }
  };
  
  const handleProductDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      deleteProduct(id);
    }
  };
  
  const handleProductView = (id: string) => {
    selectProduct(id);
    // In a real app, this would navigate to a product detail page
    alert(`View product ${id}`);
  };
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Products</h1>
        <div className="flex space-x-3">
          <Button
            variant="outline"
            icon={<Filter size={16} />}
            onClick={() => setShowFilters(!showFilters)}
          >
            {showFilters ? 'Hide Filters' : 'Filters'}
          </Button>
          <Button
            variant="primary"
            icon={<Plus size={16} />}
            onClick={() => setShowAddProduct(true)}
          >
            Add Product
          </Button>
        </div>
      </div>
      
      {showFilters && (
        <ProductFilter
          categories={categories}
          initialFilters={filterOptions}
          onFilterChange={setFilterOptions}
        />
      )}
      
      {showAddProduct || editingProduct ? (
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>{editingProduct ? 'Edit Product' : 'Add New Product'}</CardTitle>
              <button
                className="text-gray-500 hover:text-gray-700"
                onClick={handleCloseForm}
              >
                <X size={20} />
              </button>
            </div>
          </CardHeader>
          <CardContent>
            <ProductForm
              key={editingProduct?.id || 'new'}
              categories={categories}
              initialData={editingProduct || undefined}
              onSubmit={editingProduct ? handleUpdateProduct : handleAddProduct}
              onCancel={handleCloseForm}
            />
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="flex justify-between items-center">
            <p className="text-gray-600">
              Showing <span className="font-medium">{filteredProducts.length}</span> products
            </p>
            <div className="flex space-x-2">
              <button
                type="button"
                className={`p-2 rounded-md ${viewMode === 'grid' ? 'bg-gray-200 text-gray-800' : 'text-gray-500 hover:bg-gray-100'}`}
                onClick={() => setViewMode('grid')}
              >
                <Grid size={18} />
              </button>
              <button
                type="button"
                className={`p-2 rounded-md ${viewMode === 'list' ? 'bg-gray-200 text-gray-800' : 'text-gray-500 hover:bg-gray-100'}`}
                onClick={() => setViewMode('list')}
              >
                <List size={18} />
              </button>
            </div>
          </div>
          
          {filteredProducts.length === 0 ? (
            <div className="text-center p-12 bg-white rounded-lg border border-gray-200">
              <Package className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No products</h3>
              <p className="mt-1 text-sm text-gray-500">Get started by creating a new product.</p>
              <div className="mt-6">
                <Button
                  variant="primary"
                  onClick={() => setShowAddProduct(true)}
                  icon={<Plus size={16} />}
                >
                  Add Product
                </Button>
              </div>
            </div>
          ) : (
            <div className={viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6' : 'space-y-4'}>
              {filteredProducts.map(product => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onEdit={handleProductEdit}
                  onDelete={handleProductDelete}
                  onView={handleProductView}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Products;