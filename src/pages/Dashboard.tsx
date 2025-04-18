import React from 'react';
import { usePim } from '../context/PimContext';
import Card, { CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import StatCard from '../components/dashboard/StatCard';
import { Package, Tag, Database, AlertTriangle, ShoppingCart, BarChart } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../components/ui/Button';

const Dashboard: React.FC = () => {
  const { products, categories, stats } = usePim();
  
  // Get recent products (last 5)
  const recentProducts = [...products]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5);
  
  // Calculate low stock products
  const lowStockProducts = products.filter(p => p.stock < 10 && p.stock > 0);
  const outOfStockProducts = products.filter(p => p.stock === 0);
  
  // Calculate product status counts
  const productStatusCounts = {
    published: products.filter(p => p.status === 'published').length,
    draft: products.filter(p => p.status === 'draft').length,
    archived: products.filter(p => p.status === 'archived').length,
  };
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <div className="flex space-x-3">
          <Button
            variant="outline"
            icon={<Database size={16} />}
          >
            Import
          </Button>
          <Button
            variant="primary"
            icon={<Package size={16} />}
          >
            Add Product
          </Button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard
          title="Total Products"
          value={stats.totalProducts}
          icon={<Package size={24} />}
          change={{ value: 12, type: 'increase' }}
        />
        <StatCard
          title="Categories"
          value={stats.totalCategories}
          icon={<Tag size={24} />}
          change={{ value: 5, type: 'increase' }}
        />
        <StatCard
          title="Low Stock Products"
          value={stats.lowStockProducts}
          icon={<AlertTriangle size={24} />}
          change={{ value: 2, type: 'decrease' }}
        />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Recent Products</CardTitle>
              <Link to="/products" className="text-sm text-blue-600 hover:text-blue-800">
                View All
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentProducts.map(product => (
                <div key={product.id} className="flex items-center p-3 hover:bg-gray-50 rounded-md -mx-3">
                  <div className="w-10 h-10 rounded bg-gray-100 overflow-hidden flex-shrink-0">
                    {product.images[0] ? (
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <Package size={16} />
                      </div>
                    )}
                  </div>
                  <div className="ml-3 flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <p className="text-sm font-medium text-gray-900 truncate">{product.name}</p>
                      <p className="text-sm font-medium text-gray-900">${product.price.toFixed(2)}</p>
                    </div>
                    <div className="flex text-xs text-gray-500">
                      <p className="truncate">SKU: {product.sku}</p>
                      <p className="ml-2">Stock: {product.stock}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Product Status</CardTitle>
              <Button
                variant="ghost"
                size="sm"
                icon={<BarChart size={16} />}
              >
                Reports
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-green-50 rounded-md p-4 text-center">
                  <p className="text-2xl font-bold text-green-600">{productStatusCounts.published}</p>
                  <p className="text-sm text-green-800 mt-1">Published</p>
                </div>
                <div className="bg-blue-50 rounded-md p-4 text-center">
                  <p className="text-2xl font-bold text-blue-600">{productStatusCounts.draft}</p>
                  <p className="text-sm text-blue-800 mt-1">Draft</p>
                </div>
                <div className="bg-gray-50 rounded-md p-4 text-center">
                  <p className="text-2xl font-bold text-gray-600">{productStatusCounts.archived}</p>
                  <p className="text-sm text-gray-800 mt-1">Archived</p>
                </div>
              </div>
              
              <div className="pt-4 border-t border-gray-100">
                <h4 className="text-sm font-medium text-gray-700 mb-3">Inventory Alerts</h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center text-amber-700">
                      <AlertTriangle size={16} className="mr-2" />
                      <span className="text-sm">Low Stock Products</span>
                    </div>
                    <span className="text-sm font-medium">{lowStockProducts.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <div className="flex items-center text-red-700">
                      <AlertTriangle size={16} className="mr-2" />
                      <span className="text-sm">Out of Stock Products</span>
                    </div>
                    <span className="text-sm font-medium">{outOfStockProducts.length}</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <div className="grid grid-cols-1 gap-6">
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Categories Overview</CardTitle>
              <Link to="/categories" className="text-sm text-blue-600 hover:text-blue-800">
                Manage Categories
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {categories.map(category => (
                <div
                  key={category.id}
                  className="bg-gray-50 rounded-md p-4 text-center hover:bg-gray-100 transition-colors"
                >
                  <p className="text-lg font-medium text-gray-900 mb-1">{category.name}</p>
                  <p className="text-sm text-gray-500">{category.productCount} products</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;