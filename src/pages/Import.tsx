import React, { useState, useRef } from 'react';
import { Upload, FileUp, RefreshCw, AlertTriangle } from 'lucide-react';
import Card, { CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { ImportResult, ImportError } from '../types';

const Import: React.FC = () => {
  const [isUploading, setIsUploading] = useState(false);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    // In a real app, this would call your API endpoint
    // For demo, simulate an import process
    setTimeout(() => {
      setImportResult({
        totalProducts: 150,
        created: 120,
        updated: 25,
        failed: 5,
        errors: [
          { line: 15, sku: 'SUP-123', message: 'Invalid price format' },
          { line: 45, sku: 'SUP-456', message: 'Missing required field: name' }
        ]
      });
      setIsUploading(false);
    }, 2000);
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Import Products</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Upload Catalog File</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div
                  className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-500 transition-colors cursor-pointer"
                  onClick={triggerFileInput}
                >
                  <Upload className="mx-auto h-12 w-12 text-gray-400" />
                  <p className="mt-2 text-sm font-medium text-gray-900">
                    Click to upload or drag and drop
                  </p>
                  <p className="text-xs text-gray-500">
                    CSV, XML, or TXT files up to 50MB
                  </p>
                </div>
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  accept=".csv,.xml,.txt"
                  onChange={handleFileUpload}
                />

                {isUploading && (
                  <div className="flex items-center justify-center space-x-2 text-blue-600">
                    <RefreshCw className="animate-spin h-5 w-5" />
                    <span>Processing file...</span>
                  </div>
                )}

                {importResult && (
                  <div className="mt-6 space-y-4">
                    <div className="grid grid-cols-4 gap-4">
                      <div className="bg-gray-50 p-4 rounded-lg text-center">
                        <p className="text-2xl font-bold text-gray-900">
                          {importResult.totalProducts}
                        </p>
                        <p className="text-sm text-gray-500">Total Products</p>
                      </div>
                      <div className="bg-green-50 p-4 rounded-lg text-center">
                        <p className="text-2xl font-bold text-green-600">
                          {importResult.created}
                        </p>
                        <p className="text-sm text-green-800">Created</p>
                      </div>
                      <div className="bg-blue-50 p-4 rounded-lg text-center">
                        <p className="text-2xl font-bold text-blue-600">
                          {importResult.updated}
                        </p>
                        <p className="text-sm text-blue-800">Updated</p>
                      </div>
                      <div className="bg-red-50 p-4 rounded-lg text-center">
                        <p className="text-2xl font-bold text-red-600">
                          {importResult.failed}
                        </p>
                        <p className="text-sm text-red-800">Failed</p>
                      </div>
                    </div>

                    {importResult.errors.length > 0 && (
                      <div className="bg-red-50 p-4 rounded-lg">
                        <div className="flex items-center mb-2">
                          <AlertTriangle className="h-5 w-5 text-red-500 mr-2" />
                          <h3 className="font-medium text-red-800">Import Errors</h3>
                        </div>
                        <div className="space-y-2">
                          {importResult.errors.map((error, index) => (
                            <div
                              key={index}
                              className="text-sm text-red-600 flex items-start"
                            >
                              <span className="font-medium mr-2">
                                Line {error.line}:
                              </span>
                              <span>
                                {error.sku} - {error.message}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Import Settings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Default Status
                  </label>
                  <select className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500">
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Price Markup (%)
                  </label>
                  <Input type="number" min="0" step="0.1" defaultValue="0" />
                </div>

                <div>
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">
                      Skip existing products
                    </span>
                  </label>
                </div>

                <div>
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">
                      Update existing products
                    </span>
                  </label>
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
                <Button
                  variant="outline"
                  fullWidth
                  icon={<FileUp size={16} />}
                  onClick={triggerFileInput}
                >
                  Select File
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Import;