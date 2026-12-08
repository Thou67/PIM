import React, { useState } from 'react';
import { Plus, Server, Upload, Download, RefreshCw, Edit, Trash } from 'lucide-react';
import Card, { CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import { Supplier } from '../types';

const mockSuppliers: Supplier[] = [
  {
    id: 'sup1',
    name: 'Tech Distributors',
    code: 'TECHDIST',
    sftpConfig: {
      host: 'sftp.techdist.com',
      port: 22,
      username: 'user1',
      remotePath: '/catalogs'
    },
    fileFormat: 'csv',
    mapping: {
      sku: 'product_code',
      name: 'product_name',
      description: 'description',
      price: 'wholesale_price',
      stock: 'inventory'
    },
    active: true,
    lastSync: '2024-03-10T15:30:00Z',
    syncSchedule: '0 0 * * *'
  }
];

const defaultFormData = {
  name: '',
  code: '',
  host: '',
  port: '22',
  username: '',
  remotePath: '',
  fileFormat: 'csv' as Supplier['fileFormat'],
};

const Suppliers: React.FC = () => {
  const [suppliers, setSuppliers] = useState<Supplier[]>(mockSuppliers);
  const [formOpen, setFormOpen] = useState(false);
  const [editingSupplierId, setEditingSupplierId] = useState<string | null>(null);
  const [isSyncing, setSyncing] = useState<string | null>(null);
  const [formError, setFormError] = useState('');
  const [formData, setFormData] = useState(defaultFormData);

  const handleSync = async (supplierId: string) => {
    setSyncing(supplierId);
    // Simulate SFTP sync
    await new Promise(resolve => setTimeout(resolve, 2000));
    setSyncing(null);
  };

  const openAddForm = () => {
    setFormData(defaultFormData);
    setEditingSupplierId(null);
    setFormError('');
    setFormOpen(true);
  };

  const openEditForm = (supplier: Supplier) => {
    setFormData({
      name: supplier.name,
      code: supplier.code,
      host: supplier.sftpConfig?.host || '',
      port: supplier.sftpConfig?.port ? String(supplier.sftpConfig.port) : '22',
      username: supplier.sftpConfig?.username || '',
      remotePath: supplier.sftpConfig?.remotePath || '',
      fileFormat: supplier.fileFormat,
    });
    setEditingSupplierId(supplier.id);
    setFormError('');
    setFormOpen(true);
  };

  const handleFormChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const buildSupplierData = (existing?: Supplier): Omit<Supplier, 'id'> => ({
    name: formData.name.trim(),
    code: formData.code.trim(),
    sftpConfig: {
      host: formData.host.trim(),
      port: parseInt(formData.port, 10) || 22,
      username: formData.username.trim() || 'user',
      remotePath: formData.remotePath.trim() || '/',
    },
    fileFormat: formData.fileFormat,
    mapping: existing?.mapping ?? { sku: 'sku', name: 'name' },
    active: existing?.active ?? true,
    lastSync: existing?.lastSync,
    syncSchedule: existing?.syncSchedule ?? '0 0 * * *',
  });

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.code.trim() || !formData.host.trim()) {
      setFormError('Name, code and SFTP host are required.');
      return;
    }
    if (editingSupplierId) {
      setSuppliers((prev) =>
        prev.map((s) =>
          s.id === editingSupplierId
            ? { id: s.id, ...buildSupplierData(s) }
            : s
        )
      );
    } else {
      const newSupplier: Supplier = {
        id: `sup-${Date.now()}`,
        ...buildSupplierData(),
      };
      setSuppliers((prev) => [...prev, newSupplier]);
    }
    setFormOpen(false);
  };

  const handleDelete = (supplierId: string) => {
    if (window.confirm('Are you sure you want to delete this supplier?')) {
      setSuppliers((prev) => prev.filter((s) => s.id !== supplierId));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Suppliers</h1>
        <Button
          variant="primary"
          icon={<Plus size={16} />}
          onClick={openAddForm}
        >
          Add Supplier
        </Button>
      </div>

      {formOpen && (
        <Card>
          <CardHeader>
            <CardTitle>{editingSupplierId ? 'Edit Supplier' : 'Add Supplier'}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Name"
                  value={formData.name}
                  onChange={(e) => handleFormChange('name', e.target.value)}
                />
                <Input
                  label="Code"
                  value={formData.code}
                  onChange={(e) => handleFormChange('code', e.target.value)}
                />
                <Input
                  label="SFTP Host"
                  value={formData.host}
                  onChange={(e) => handleFormChange('host', e.target.value)}
                />
                <Input
                  label="SFTP Port"
                  type="number"
                  value={formData.port}
                  onChange={(e) => handleFormChange('port', e.target.value)}
                />
                <Input
                  label="Username"
                  value={formData.username}
                  onChange={(e) => handleFormChange('username', e.target.value)}
                />
                <Input
                  label="Remote Path"
                  value={formData.remotePath}
                  onChange={(e) => handleFormChange('remotePath', e.target.value)}
                />
                <Select
                  label="File Format"
                  value={formData.fileFormat}
                  options={[
                    { value: 'csv', label: 'CSV' },
                    { value: 'xml', label: 'XML' },
                    { value: 'txt', label: 'TXT' },
                  ]}
                  onChange={(value) => handleFormChange('fileFormat', value)}
                />
              </div>
              {formError && (
                <p className="text-sm text-red-600">{formError}</p>
              )}
              <div className="flex space-x-3">
                <Button type="submit" variant="primary">
                  {editingSupplierId ? 'Save Changes' : 'Add Supplier'}
                </Button>
                <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          {suppliers.map(supplier => (
            <Card key={supplier.id} className="mb-4">
              <CardContent className="p-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-medium text-gray-900">
                      {supplier.name}
                    </h3>
                    <p className="text-sm text-gray-500">Code: {supplier.code}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      icon={<Edit size={14} />}
                      onClick={() => openEditForm(supplier)}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-600 hover:text-red-700"
                      icon={<Trash size={14} />}
                      onClick={() => handleDelete(supplier.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="flex items-center text-gray-700 mb-2">
                      <Server size={16} className="mr-2" />
                      <span className="font-medium">SFTP Configuration</span>
                    </div>
                    <div className="space-y-1 text-sm">
                      <p>Host: {supplier.sftpConfig?.host}</p>
                      <p>Port: {supplier.sftpConfig?.port}</p>
                      <p>Path: {supplier.sftpConfig?.remotePath}</p>
                    </div>
                  </div>

                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="flex items-center text-gray-700 mb-2">
                      <Upload size={16} className="mr-2" />
                      <span className="font-medium">File Format</span>
                    </div>
                    <div className="space-y-1 text-sm">
                      <p>Format: {supplier.fileFormat.toUpperCase()}</p>
                      <p>Last Sync: {supplier.lastSync ? new Date(supplier.lastSync).toLocaleString() : 'Never'}</p>
                      <p>Schedule: {supplier.syncSchedule}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex justify-between items-center">
                  <div className="flex items-center">
                    <span className={`w-2 h-2 rounded-full mr-2 ${supplier.active ? 'bg-green-500' : 'bg-red-500'}`} />
                    <span className="text-sm text-gray-600">
                      {supplier.active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={isSyncing === supplier.id ? (
                      <RefreshCw className="animate-spin" size={14} />
                    ) : (
                      <Download size={14} />
                    )}
                    onClick={() => handleSync(supplier.id)}
                    disabled={isSyncing === supplier.id}
                  >
                    {isSyncing === supplier.id ? 'Syncing...' : 'Sync Now'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}

          {suppliers.length === 0 && (
            <div className="text-center p-12 bg-white rounded-lg border border-gray-200">
              <Server className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No suppliers</h3>
              <p className="mt-1 text-sm text-gray-500">Get started by adding a new supplier.</p>
              <div className="mt-6">
                <Button
                  variant="primary"
                  onClick={openAddForm}
                  icon={<Plus size={16} />}
                >
                  Add Supplier
                </Button>
              </div>
            </div>
          )}
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle>Quick Stats</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total Suppliers</span>
                  <span className="font-medium">{suppliers.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Active Suppliers</span>
                  <span className="font-medium">
                    {suppliers.filter(s => s.active).length}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Last Sync</span>
                  <span className="font-medium">
                    {suppliers.length > 0
                      ? new Date(
                          Math.max(
                            ...suppliers.map(s =>
                              s.lastSync ? new Date(s.lastSync).getTime() : 0
                            )
                          )
                        ).toLocaleDateString()
                      : 'N/A'}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Suppliers;