import React from 'react';
import { Product } from '../../types';
import { getCategoryById } from '../../data/mockData';
import Badge from '../ui/Badge';
import { Link } from 'react-router-dom';
import { Edit, Trash, Eye } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onView: (id: string) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onEdit, onDelete, onView }) => {
  const category = getCategoryById(product.categoryId);
  
  const getStatusBadge = () => {
    switch (product.status) {
      case 'published':
        return <Badge variant="success">Published</Badge>;
      case 'draft':
        return <Badge variant="info">Draft</Badge>;
      case 'archived':
        return <Badge variant="danger">Archived</Badge>;
      default:
        return <Badge variant="warning">Unknown</Badge>;
    }
  };
  
  const stockBadge = product.stock === 0 ? (
    <Badge variant="danger">Out of Stock</Badge>
  ) : product.stock < 10 ? (
    <Badge variant="warning">Low Stock</Badge>
  ) : null;
  
  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden transition-shadow hover:shadow-md group">
      <div className="relative aspect-video bg-gray-100 overflow-hidden">
        <img
          src={product.images[0] || 'https://images.pexels.com/photos/4439425/pexels-photo-4439425.jpeg'}
          alt={product.name}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-2 right-2 flex flex-col gap-1">
          {getStatusBadge()}
          {stockBadge}
        </div>
      </div>
      
      <div className="p-4">
        <div className="flex justify-between items-start mb-1">
          <h3 className="text-lg font-medium text-gray-900 truncate">{product.name}</h3>
        </div>
        
        <div className="flex items-center text-sm text-gray-500 mb-2">
          <span>SKU: {product.sku}</span>
          <span className="mx-2">•</span>
          <span>{category?.name || 'Uncategorized'}</span>
        </div>
        
        <p className="text-gray-600 text-sm line-clamp-2 mb-3">{product.description}</p>
        
        <div className="flex justify-between items-center">
          <div className="font-medium text-lg">${product.price.toFixed(2)}</div>
          
          <div className="flex space-x-2">
            <button
              onClick={() => onView(product.id)}
              className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
            >
              <Eye size={18} />
            </button>
            <button
              onClick={() => onEdit(product.id)}
              className="p-1.5 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors"
            >
              <Edit size={18} />
            </button>
            <button
              onClick={() => onDelete(product.id)}
              className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
            >
              <Trash size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;