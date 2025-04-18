import React, { useState } from 'react';
import { FilterOptions, Category } from '../../types';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { Search, Filter, X } from 'lucide-react';

interface ProductFilterProps {
  categories: Category[];
  initialFilters: FilterOptions;
  onFilterChange: (filters: FilterOptions) => void;
}

const ProductFilter: React.FC<ProductFilterProps> = ({
  categories,
  initialFilters,
  onFilterChange,
}) => {
  const [filters, setFilters] = useState<FilterOptions>(initialFilters);
  const [isExpanded, setIsExpanded] = useState(false);
  
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const searchTerm = e.target.value;
    const newFilters = { ...filters, search: searchTerm };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };
  
  const handleCategoryToggle = (categoryId: string) => {
    const updatedCategories = filters.categories.includes(categoryId)
      ? filters.categories.filter(id => id !== categoryId)
      : [...filters.categories, categoryId];
    
    const newFilters = { ...filters, categories: updatedCategories };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };
  
  const handleStatusToggle = (status: 'draft' | 'published' | 'archived') => {
    const updatedStatus = filters.status.includes(status)
      ? filters.status.filter(s => s !== status)
      : [...filters.status, status];
    
    const newFilters = { ...filters, status: updatedStatus };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };
  
  const handlePriceRangeChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    type: 'min' | 'max'
  ) => {
    const value = e.target.value === '' ? null : Number(e.target.value);
    
    const newPriceRange = {
      ...filters.priceRange,
      [type]: value,
    };
    
    const newFilters = { ...filters, priceRange: newPriceRange };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };
  
  const clearFilters = () => {
    const newFilters: FilterOptions = {
      search: '',
      categories: [],
      status: [],
      priceRange: {
        min: null,
        max: null,
      },
    };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };
  
  const hasActiveFilters = 
    filters.search.trim() !== '' || 
    filters.categories.length > 0 || 
    filters.status.length > 0 || 
    filters.priceRange.min !== null || 
    filters.priceRange.max !== null;
  
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      <div className="p-4">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <Input
            fullWidth
            placeholder="Search products by name, SKU, or description..."
            value={filters.search}
            onChange={handleSearchChange}
            className="pl-10"
          />
        </div>
        
        <div className="flex justify-between items-center mt-4">
          <button
            type="button"
            className="text-sm flex items-center text-gray-600 hover:text-blue-600"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            <Filter className="h-4 w-4 mr-1" />
            {isExpanded ? 'Hide Filters' : 'Show Filters'}
          </button>
          
          {hasActiveFilters && (
            <button
              type="button"
              className="text-sm flex items-center text-red-600 hover:text-red-700"
              onClick={clearFilters}
            >
              <X className="h-4 w-4 mr-1" />
              Clear Filters
            </button>
          )}
        </div>
      </div>
      
      {isExpanded && (
        <div className="border-t border-gray-200 p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">Categories</h3>
              <div className="space-y-2">
                {categories.map(category => (
                  <div key={category.id} className="flex items-center">
                    <input
                      id={`category-${category.id}`}
                      type="checkbox"
                      className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      checked={filters.categories.includes(category.id)}
                      onChange={() => handleCategoryToggle(category.id)}
                    />
                    <label
                      htmlFor={`category-${category.id}`}
                      className="ml-2 text-sm text-gray-600"
                    >
                      {category.name} <span className="text-gray-400">({category.productCount})</span>
                    </label>
                  </div>
                ))}
              </div>
            </div>
            
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">Status</h3>
              <div className="space-y-2">
                {['published', 'draft', 'archived'].map((status) => (
                  <div key={status} className="flex items-center">
                    <input
                      id={`status-${status}`}
                      type="checkbox"
                      className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      checked={filters.status.includes(status as 'draft' | 'published' | 'archived')}
                      onChange={() => handleStatusToggle(status as 'draft' | 'published' | 'archived')}
                    />
                    <label
                      htmlFor={`status-${status}`}
                      className="ml-2 capitalize text-sm text-gray-600"
                    >
                      {status}
                    </label>
                  </div>
                ))}
              </div>
            </div>
            
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">Price Range</h3>
              <div className="grid grid-cols-2 gap-3">
                <Input
                  type="number"
                  placeholder="Min"
                  min="0"
                  step="0.01"
                  value={filters.priceRange.min?.toString() || ''}
                  onChange={(e) => handlePriceRangeChange(e, 'min')}
                  fullWidth
                />
                <Input
                  type="number"
                  placeholder="Max"
                  min="0"
                  step="0.01"
                  value={filters.priceRange.max?.toString() || ''}
                  onChange={(e) => handlePriceRangeChange(e, 'max')}
                  fullWidth
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductFilter;