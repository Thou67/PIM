import React, { useState } from 'react';
import { Product, Category, Attribute } from '../../types';
import Input from '../ui/Input';
import Button from '../ui/Button';
import Select from '../ui/Select';
import { X, Plus, Trash, Upload } from 'lucide-react';

interface ProductFormProps {
  initialData?: Product;
  categories: Category[];
  onSubmit: (data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onCancel: () => void;
}

const ProductForm: React.FC<ProductFormProps> = ({
  initialData,
  categories,
  onSubmit,
  onCancel,
}) => {
  const [formData, setFormData] = useState<Omit<Product, 'id' | 'createdAt' | 'updatedAt'>>({
    name: initialData?.name || '',
    sku: initialData?.sku || '',
    description: initialData?.description || '',
    price: initialData?.price || 0,
    cost: initialData?.cost || 0,
    stock: initialData?.stock || 0,
    categoryId: initialData?.categoryId || categories[0]?.id || '',
    attributes: initialData?.attributes || [],
    images: initialData?.images || [],
    status: initialData?.status || 'draft',
  });

  const [newAttribute, setNewAttribute] = useState({
    name: '',
    value: '',
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    if (name === 'price' || name === 'cost' || name === 'stock') {
      setFormData({
        ...formData,
        [name]: parseFloat(value),
      });
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }
  };

  const handleCategoryChange = (value: string) => {
    setFormData({
      ...formData,
      categoryId: value,
    });
  };

  const handleStatusChange = (value: string) => {
    setFormData({
      ...formData,
      status: value as 'draft' | 'published' | 'archived',
    });
  };

  const handleAttributeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewAttribute({
      ...newAttribute,
      [name]: value,
    });
  };

  const addAttribute = () => {
    if (newAttribute.name && newAttribute.value) {
      const newAttributeObj: Attribute = {
        id: `attr-${Date.now()}`,
        name: newAttribute.name,
        value: newAttribute.value,
      };
      
      setFormData({
        ...formData,
        attributes: [...formData.attributes, newAttributeObj],
      });
      
      setNewAttribute({
        name: '',
        value: '',
      });
    }
  };

  const removeAttribute = (id: string) => {
    setFormData({
      ...formData,
      attributes: formData.attributes.filter(attr => attr.id !== id),
    });
  };

  const addImageUrl = () => {
    const url = prompt('Enter image URL:');
    if (url && url.trim()) {
      setFormData({
        ...formData,
        images: [...formData.images, url.trim()],
      });
    }
  };

  const removeImage = (index: number) => {
    const newImages = [...formData.images];
    newImages.splice(index, 1);
    setFormData({
      ...formData,
      images: newImages,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-6">
          <Input
            label="Product Name"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            required
            fullWidth
          />
          
          <Input
            label="SKU"
            name="sku"
            value={formData.sku}
            onChange={handleInputChange}
            required
            fullWidth
          />
          
          <div className="grid grid-cols-3 gap-4">
            <Input
              label="Price ($)"
              name="price"
              type="number"
              step="0.01"
              min="0"
              value={formData.price.toString()}
              onChange={handleInputChange}
              required
              fullWidth
            />
            
            <Input
              label="Cost ($)"
              name="cost"
              type="number"
              step="0.01"
              min="0"
              value={formData.cost.toString()}
              onChange={handleInputChange}
              fullWidth
            />
            
            <Input
              label="Stock"
              name="stock"
              type="number"
              min="0"
              value={formData.stock.toString()}
              onChange={handleInputChange}
              required
              fullWidth
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Category"
              name="categoryId"
              value={formData.categoryId}
              onChange={handleCategoryChange}
              options={categories.map(cat => ({ value: cat.id, label: cat.name }))}
              required
              fullWidth
            />
            
            <Select
              label="Status"
              name="status"
              value={formData.status}
              onChange={handleStatusChange}
              options={[
                { value: 'draft', label: 'Draft' },
                { value: 'published', label: 'Published' },
                { value: 'archived', label: 'Archived' },
              ]}
              required
              fullWidth
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              name="description"
              rows={4}
              value={formData.description}
              onChange={handleInputChange}
              className="block w-full rounded-md border border-gray-300 shadow-sm py-2 px-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        
        <div className="space-y-6">
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium text-gray-700">Images</label>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={addImageUrl}
                icon={<Upload size={16} />}
              >
                Add Image URL
              </Button>
            </div>
            
            {formData.images.length === 0 ? (
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 flex flex-col items-center justify-center text-gray-500">
                <Upload size={24} />
                <p className="mt-2 text-sm">No images added yet.</p>
                <p className="text-xs">Click "Add Image URL" to add an image.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                {formData.images.map((img, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={img}
                      alt={`Product ${index + 1}`}
                      className="w-full h-24 object-cover rounded-md border border-gray-200"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://images.pexels.com/photos/4439425/pexels-photo-4439425.jpeg';
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute top-1 right-1 p-1 bg-white rounded-full text-red-500 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium text-gray-700">Attributes</label>
            </div>
            
            <div className="p-4 bg-gray-50 rounded-md mb-4">
              <div className="grid grid-cols-2 gap-3 mb-3">
                <Input
                  label="Name"
                  name="name"
                  placeholder="e.g. Color"
                  value={newAttribute.name}
                  onChange={handleAttributeChange}
                  fullWidth
                />
                <Input
                  label="Value"
                  name="value"
                  placeholder="e.g. Blue"
                  value={newAttribute.value}
                  onChange={handleAttributeChange}
                  fullWidth
                />
              </div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={addAttribute}
                icon={<Plus size={16} />}
                fullWidth
              >
                Add Attribute
              </Button>
            </div>
            
            {formData.attributes.length > 0 ? (
              <div className="space-y-2">
                {formData.attributes.map((attr) => (
                  <div key={attr.id} className="flex justify-between items-center p-2 bg-white border border-gray-200 rounded-md">
                    <div>
                      <span className="font-medium text-sm">{attr.name}: </span>
                      <span className="text-sm text-gray-700">{attr.value}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeAttribute(attr.id)}
                      className="p-1 text-red-500 hover:bg-red-50 rounded-full transition-colors"
                    >
                      <Trash size={16} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500 text-center p-3 border border-gray-200 rounded-md">
                No attributes added yet.
              </p>
            )}
          </div>
        </div>
      </div>
      
      <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary">
          {initialData ? 'Update Product' : 'Create Product'}
        </Button>
      </div>
    </form>
  );
};

export default ProductForm;