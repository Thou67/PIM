import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Home, 
  Package, 
  Tag, 
  BarChart2, 
  Upload, 
  Download, 
  Settings, 
  Users, 
  HelpCircle,
  X,
  Layers,
  List,
  Grid,
  Server
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const location = useLocation();
  
  const isActive = (path: string) => {
    return location.pathname === path;
  };
  
  const navItems = [
    { name: 'Dashboard', path: '/', icon: <Home size={20} /> },
    { name: 'Products', path: '/products', icon: <Package size={20} /> },
    { name: 'Categories', path: '/categories', icon: <Layers size={20} /> },
    { name: 'Attributes', path: '/attributes', icon: <Tag size={20} /> },
    { name: 'Import', path: '/import', icon: <Upload size={20} /> },
    { name: 'Suppliers', path: '/suppliers', icon: <Server size={20} /> },
    { name: 'Export', path: '/export', icon: <Download size={20} /> },
    { name: 'Analytics', path: '/analytics', icon: <BarChart2 size={20} /> },
  ];
  
  const secondaryNavItems = [
    { name: 'Settings', path: '/settings', icon: <Settings size={20} /> },
    { name: 'Team', path: '/team', icon: <Users size={20} /> },
    { name: 'Help', path: '/help', icon: <HelpCircle size={20} /> },
  ];
  
  return (
    <>
      {/* Mobile sidebar backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-gray-600 bg-opacity-75 lg:hidden" 
          onClick={onClose}
        ></div>
      )}
      
      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-50 flex flex-col w-64 bg-white border-r border-gray-200 transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:z-auto
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200">
          <Link to="/" className="flex items-center">
            <div className="flex items-center justify-center w-8 h-8 bg-blue-600 text-white rounded">
              <span className="font-bold text-lg">P</span>
            </div>
            <span className="ml-2 text-xl font-bold text-gray-900">PIM</span>
          </Link>
          <button
            className="p-2 text-gray-500 rounded-md lg:hidden hover:bg-gray-100"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>
        
        <div className="flex-1 px-3 py-4 overflow-y-auto">
          <h3 className="px-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
            Main
          </h3>
          <div className="mt-2 space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`
                  group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors
                  ${isActive(item.path)
                    ? 'bg-blue-100 text-blue-800'
                    : 'text-gray-700 hover:text-blue-600 hover:bg-gray-50'}
                `}
                onClick={() => onClose()}
              >
                <span className={`mr-3 ${isActive(item.path) ? 'text-blue-600' : 'text-gray-400 group-hover:text-blue-500'}`}>
                  {item.icon}
                </span>
                {item.name}
              </Link>
            ))}
          </div>
          
          <h3 className="mt-8 px-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
            Settings
          </h3>
          <div className="mt-2 space-y-1">
            {secondaryNavItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`
                  group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors
                  ${isActive(item.path)
                    ? 'bg-blue-100 text-blue-800'
                    : 'text-gray-700 hover:text-blue-600 hover:bg-gray-50'}
                `}
                onClick={() => onClose()}
              >
                <span className={`mr-3 ${isActive(item.path) ? 'text-blue-600' : 'text-gray-400 group-hover:text-blue-500'}`}>
                  {item.icon}
                </span>
                {item.name}
              </Link>
            ))}
          </div>
        </div>
        
        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="h-8 w-8 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 flex items-center justify-center text-white font-medium">
                A
              </div>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-900">Admin User</p>
              <p className="text-xs text-gray-500">admin@example.com</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;