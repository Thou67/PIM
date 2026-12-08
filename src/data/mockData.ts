import { Product, Category, DashboardStats } from '../types';

// Mock categories
export const categories: Category[] = [
  {
    id: 'cat1',
    name: 'Electronics',
    description: 'Electronic devices and accessories',
    parentId: null,
    path: 'electronics',
    productCount: 5,
  },
  {
    id: 'cat2',
    name: 'Clothing',
    description: 'Apparel and fashion items',
    parentId: null,
    path: 'clothing',
    productCount: 3,
  },
  {
    id: 'cat3',
    name: 'Home & Kitchen',
    description: 'Products for home and kitchen',
    parentId: null,
    path: 'home-kitchen',
    productCount: 2,
  },
  {
    id: 'cat4',
    name: 'Smartphones',
    description: 'Mobile phones and accessories',
    parentId: 'cat1',
    path: 'electronics/smartphones',
    productCount: 2,
  },
  {
    id: 'cat5',
    name: 'Laptops',
    description: 'Laptop computers and accessories',
    parentId: 'cat1',
    path: 'electronics/laptops',
    productCount: 3,
  },
];

// Mock products
export const products: Product[] = [
  {
    id: 'prod1',
    name: 'Premium Smartphone X',
    sku: 'PHONE-X-001',
    description: 'The latest premium smartphone with advanced features and high performance.',
    price: 999.99,
    cost: 650,
    stock: 45,
    categoryId: 'cat4',
    attributes: [
      { id: 'attr1', name: 'Color', value: 'Midnight Black' },
      { id: 'attr2', name: 'Storage', value: '256GB' },
      { id: 'attr3', name: 'RAM', value: '12GB' },
    ],
    images: [
      'https://images.pexels.com/photos/7974/pexels-photo.jpg',
      'https://images.pexels.com/photos/404280/pexels-photo-404280.jpeg',
    ],
    createdAt: '2023-01-15T08:00:00Z',
    updatedAt: '2023-03-10T14:30:00Z',
    status: 'published',
  },
  {
    id: 'prod2',
    name: 'Ultra-Slim Laptop Pro',
    sku: 'LAPTOP-PRO-002',
    description: 'Powerful and lightweight laptop for professionals and creatives.',
    price: 1499.99,
    cost: 980,
    stock: 28,
    categoryId: 'cat5',
    attributes: [
      { id: 'attr4', name: 'Color', value: 'Silver' },
      { id: 'attr5', name: 'Storage', value: '1TB SSD' },
      { id: 'attr6', name: 'RAM', value: '16GB' },
      { id: 'attr7', name: 'Processor', value: 'Intel i9' },
    ],
    images: [
      'https://images.pexels.com/photos/18105/pexels-photo.jpg',
      'https://images.pexels.com/photos/7974/pexels-photo.jpg',
    ],
    createdAt: '2023-02-05T10:15:00Z',
    updatedAt: '2023-02-25T16:45:00Z',
    status: 'published',
  },
  {
    id: 'prod3',
    name: 'Wireless Noise-Cancelling Headphones',
    sku: 'AUDIO-HP-003',
    description: 'Premium wireless headphones with active noise cancellation.',
    price: 349.99,
    cost: 180,
    stock: 62,
    categoryId: 'cat1',
    attributes: [
      { id: 'attr8', name: 'Color', value: 'Black' },
      { id: 'attr9', name: 'Battery Life', value: '30 hours' },
      { id: 'attr10', name: 'Connectivity', value: 'Bluetooth 5.0' },
    ],
    images: [
      'https://images.pexels.com/photos/2239994/pexels-photo-2239994.jpeg',
      'https://images.pexels.com/photos/3394650/pexels-photo-3394650.jpeg',
    ],
    createdAt: '2023-01-08T12:30:00Z',
    updatedAt: '2023-03-15T11:20:00Z',
    status: 'published',
  },
  {
    id: 'prod4',
    name: 'Designer Denim Jacket',
    sku: 'APPRL-DJ-004',
    description: 'Premium denim jacket with modern cut and stylish design.',
    price: 129.99,
    cost: 45,
    stock: 38,
    categoryId: 'cat2',
    attributes: [
      { id: 'attr11', name: 'Size', value: 'M, L, XL' },
      { id: 'attr12', name: 'Color', value: 'Blue Wash' },
      { id: 'attr13', name: 'Material', value: '100% Cotton' },
    ],
    images: [
      'https://images.pexels.com/photos/1927259/pexels-photo-1927259.jpeg',
      'https://images.pexels.com/photos/6770026/pexels-photo-6770026.jpeg',
    ],
    createdAt: '2023-02-20T09:45:00Z',
    updatedAt: '2023-02-28T13:10:00Z',
    status: 'published',
  },
  {
    id: 'prod5',
    name: 'Smart Coffee Maker',
    sku: 'HOME-CM-005',
    description: 'Wi-Fi enabled coffee maker with smartphone control and scheduling.',
    price: 199.99,
    cost: 85,
    stock: 15,
    categoryId: 'cat3',
    attributes: [
      { id: 'attr14', name: 'Color', value: 'Matte Black' },
      { id: 'attr15', name: 'Capacity', value: '12 Cups' },
      { id: 'attr16', name: 'Connectivity', value: 'Wi-Fi, Bluetooth' },
    ],
    images: [
      'https://images.pexels.com/photos/6802982/pexels-photo-6802982.jpeg',
      'https://images.pexels.com/photos/4350061/pexels-photo-4350061.jpeg',
    ],
    createdAt: '2023-03-01T11:00:00Z',
    updatedAt: '2023-03-18T15:30:00Z',
    status: 'published',
  },
  {
    id: 'prod6',
    name: 'Ultra HD Smart TV 65"',
    sku: 'ELEC-TV-006',
    description: 'Crystal clear 4K smart TV with AI-enhanced picture quality.',
    price: 899.99,
    cost: 600,
    stock: 12,
    categoryId: 'cat1',
    attributes: [
      { id: 'attr17', name: 'Display', value: '65" 4K UHD' },
      { id: 'attr18', name: 'Refresh Rate', value: '120Hz' },
      { id: 'attr19', name: 'Smart Features', value: 'Voice Control, AI' },
    ],
    images: [
      'https://images.pexels.com/photos/6976094/pexels-photo-6976094.jpeg',
      'https://images.pexels.com/photos/5380593/pexels-photo-5380593.jpeg',
    ],
    createdAt: '2023-01-25T14:20:00Z',
    updatedAt: '2023-03-05T09:15:00Z',
    status: 'draft',
  },
  {
    id: 'prod7',
    name: 'Premium Leather Watch',
    sku: 'ACCS-WTCH-007',
    description: 'Handcrafted premium leather watch with Swiss movement.',
    price: 299.99,
    cost: 120,
    stock: 8,
    categoryId: 'cat2',
    attributes: [
      { id: 'attr20', name: 'Case Material', value: 'Stainless Steel' },
      { id: 'attr21', name: 'Strap', value: 'Genuine Leather' },
      { id: 'attr22', name: 'Water Resistance', value: '50m' },
    ],
    images: [
      'https://images.pexels.com/photos/9878664/pexels-photo-9878664.jpeg',
      'https://images.pexels.com/photos/2113994/pexels-photo-2113994.jpeg',
    ],
    createdAt: '2023-02-15T16:40:00Z',
    updatedAt: '2023-03-12T10:25:00Z',
    status: 'published',
  },
  {
    id: 'prod8',
    name: 'Modern Kitchen Blender',
    sku: 'KTCHN-BLND-008',
    description: 'High-powered kitchen blender with multiple speed settings and modes.',
    price: 149.99,
    cost: 65,
    stock: 3,
    categoryId: 'cat3',
    attributes: [
      { id: 'attr23', name: 'Power', value: '1200W' },
      { id: 'attr24', name: 'Capacity', value: '64 oz' },
      { id: 'attr25', name: 'Speeds', value: '10' },
    ],
    images: [
      'https://images.pexels.com/photos/4108674/pexels-photo-4108674.jpeg',
      'https://images.pexels.com/photos/6996085/pexels-photo-6996085.jpeg',
    ],
    createdAt: '2023-03-10T13:15:00Z',
    updatedAt: '2023-03-20T08:50:00Z',
    status: 'published',
  },
  {
    id: 'prod9',
    name: 'Foldable Smartphone',
    sku: 'PHONE-FOLD-009',
    description: 'Revolutionary foldable smartphone with dual displays and multitasking capabilities.',
    price: 1899.99,
    cost: 1200,
    stock: 0,
    categoryId: 'cat4',
    attributes: [
      { id: 'attr26', name: 'Folded Display', value: '6.2" Dynamic AMOLED' },
      { id: 'attr27', name: 'Unfolded Display', value: '7.6" Dynamic AMOLED' },
      { id: 'attr28', name: 'RAM', value: '12GB' },
      { id: 'attr29', name: 'Storage', value: '512GB' },
    ],
    images: [
      'https://images.pexels.com/photos/17168941/pexels-photo-17168941/free-photo-of-smartphone-in-a-womans-hand.jpeg',
      'https://images.pexels.com/photos/11772517/pexels-photo-11772517.jpeg',
    ],
    createdAt: '2023-02-28T15:30:00Z',
    updatedAt: '2023-03-17T14:10:00Z',
    status: 'archived',
  },
  {
    id: 'prod10',
    name: 'Gaming Laptop Extreme',
    sku: 'LAPTOP-GAME-010',
    description: 'High-performance gaming laptop with RGB keyboard and advanced cooling system.',
    price: 2499.99,
    cost: 1750,
    stock: 5,
    categoryId: 'cat5',
    attributes: [
      { id: 'attr30', name: 'Graphics', value: 'NVIDIA RTX 4080' },
      { id: 'attr31', name: 'Processor', value: 'AMD Ryzen 9' },
      { id: 'attr32', name: 'RAM', value: '32GB DDR5' },
      { id: 'attr33', name: 'Storage', value: '2TB NVMe SSD' },
    ],
    images: [
      'https://images.pexels.com/photos/18221948/pexels-photo-18221948/free-photo-of-the-interior-of-the-room-on-the-second-floor.jpeg',
      'https://images.pexels.com/photos/777001/pexels-photo-777001.jpeg',
    ],
    createdAt: '2023-01-30T17:45:00Z',
    updatedAt: '2023-03-08T12:30:00Z',
    status: 'draft',
  },
];

// Mock dashboard stats
export const dashboardStats: DashboardStats = {
  totalProducts: 10,
  publishedProducts: 6,
  draftProducts: 2,
  archivedProducts: 2,
  totalCategories: 5,
  lowStockProducts: 3,
};

// Mock function to get category name by ID
export const getCategoryById = (id: string): Category | undefined => {
  return categories.find(category => category.id === id);
};

// Mock function to get products by category ID
export const getProductsByCategoryId = (categoryId: string): Product[] => {
  return products.filter(product => product.categoryId === categoryId);
};

// Mock function to get category by path
export const getCategoryByPath = (path: string): Category | undefined => {
  return categories.find(category => category.path === path);
};