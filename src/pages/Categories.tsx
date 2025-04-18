import React, { useState } from 'react';
import { usePim } from '../context/PimContext';
import { Folder, Plus, ChevronRight, Package } from 'lucide-react';
import Button from '../components/ui/Button';
import Card, { CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Link } from 'react-router-dom';

const Categories: React.FC = () => {
  const { categories, products } = usePim();
  
  // Group categories by parent
  const categoryGroups = categories.reduce((acc, category) => {
    const parentId = category.parentId || 'root';
    if (!acc[parentId]) {
      acc[parentId] = [];
    }
    acc[parentId].push(category);
    return acc;
  }, {} as Record<string, typeof categories>);
  
  // Function to get products count for a category and its children
  const getProductsCount = (categoryId: string) => {
    const directProducts = products.filter(p => p.categoryId === categoryId).length;
    
    // Find child categories and count their products
    const childCategories = categories.filter(c => c.parentId === categoryId);
    const childProductsCount = childCategories.reduce((total, child) => {
      return total + getProductsCount(child.id);
    }, 0);
    
    return directProducts + childProductsCount;
  };
  
  // Render category tree starting from root
  const renderCategoryTree = (parentId: string | null = null) => {
    const categoriesToRender = parentId === null
      ? categoryGroups['root'] || []
      : categoryGroups[parentId] || [];
    
    if (categoriesToRender.length === 0) {
      return null;
    }
    
    return (
      <ul className={`space-y-1 ${parentId !== null ? 'ml-5 mt-1 border-l border-gray-200 pl-4' : ''}`}>
        {categoriesToRender.map(category => (
          <li key={category.id}>
            <div className="flex items-center justify-between py-2 px-3 rounded-md hover:bg-gray-50">
              <div className="flex items-center">
                <Folder size={18} className="text-blue-500 mr-2" />
                <span className="font-medium text-gray-700">{category.name}</span>
                <span className="ml-2 text-xs text-gray-500">({getProductsCount(category.id)})</span>
              </div>
              <div className="flex items-center">
                <Link
                  to={`/products?category=${category.id}`}
                  className="text-sm text-blue-600 hover:text-blue-800 mr-3"
                >
                  View Products
                </Link>
                <ChevronRight size={16} className="text-gray-400" />
              </div>
            </div>
            {renderCategoryTree(category.id)}
          </li>
        ))}
      </ul>
    );
  };
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Categories</h1>
        <Button
          variant="primary"
          icon={<Plus size={16} />}
        >
          Add Category
        </Button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Category Structure</CardTitle>
            </CardHeader>
            <CardContent>
              {categories.length === 0 ? (
                <div className="text-center p-6">
                  <Folder className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No categories</h3>
                  <p className="mt-1 text-sm text-gray-500">Get started by creating a new category.</p>
                </div>
              ) : (
                renderCategoryTree()
              )}
            </CardContent>
          </Card>
        </div>
        
        <div>
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Category Stats</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total Categories</span>
                  <span className="font-medium">{categories.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Top-Level Categories</span>
                  <span className="font-medium">{categories.filter(c => c.parentId === null).length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Subcategories</span>
                  <span className="font-medium">{categories.filter(c => c.parentId !== null).length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Empty Categories</span>
                  <span className="font-medium">
                    {categories.filter(c => products.filter(p => p.categoryId === c.id).length === 0).length}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Button variant="outline" fullWidth icon={<Plus size={16} />}>
                  Add Category
                </Button>
                <Button variant="outline" fullWidth icon={<Package size={16} />}>
                  Categorize Products
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Categories;