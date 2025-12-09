'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/DashboardLayout';
import { Plus, Edit, Trash2, Package } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import toast from 'react-hot-toast';
import Image from 'next/image';

export default function ProductsPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [outOfStockProducts, setOutOfStockProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'in-stock' | 'out-of-stock'>('in-stock');
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    priceETB: '',
    stock: '',
    imageUrl: '',
    category: 'OTHER',
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchUser();
    fetchProducts();
    fetchOutOfStockProducts();
  }, []);

  const fetchUser = async () => {
    const res = await fetch('/api/auth/me');
    if (res.ok) {
      const data = await res.json();
      if (data.user.role !== 'ADMIN') {
        router.push('/dashboard');
      }
      setUser(data.user);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/products?showAll=true');
      if (res.ok) {
        const data = await res.json();
        // Filter in-stock products
        setProducts(data.products.filter((p: any) => p.stock > 0));
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchOutOfStockProducts = async () => {
    try {
      const res = await fetch('/api/admin/out-of-stock');
      if (res.ok) {
        const data = await res.json();
        console.log('Out of stock products:', data.products);
        setOutOfStockProducts(data.products);
      } else {
        console.error('Failed to fetch out-of-stock products:', res.status);
      }
    } catch (error) {
      console.error('Failed to fetch out-of-stock products:', error);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size should be less than 5MB');
        return;
      }
      if (!file.type.startsWith('image/')) {
        toast.error('Please select an image file');
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadImage = async (): Promise<string | null> => {
    if (!imageFile) return formData.imageUrl || null;

    setUploading(true);
    try {
      const uploadFormData = new FormData();
      uploadFormData.append('file', imageFile);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: uploadFormData,
      });

      if (res.ok) {
        const data = await res.json();
        return data.url;
      } else {
        toast.error('Image upload failed');
        return null;
      }
    } catch (error) {
      toast.error('Image upload error');
      return null;
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      // Upload image first if there's a new one
      let imageUrl = formData.imageUrl;
      if (imageFile) {
        const uploadedUrl = await uploadImage();
        if (!uploadedUrl) {
          toast.error('Please try uploading the image again');
          return;
        }
        imageUrl = uploadedUrl;
      }

      const url = editingProduct
        ? `/api/products/${editingProduct.id}`
        : '/api/products';
      const method = editingProduct ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          description: formData.description,
          priceETB: parseFloat(formData.priceETB),
          stock: parseInt(formData.stock),
          imageUrl,
          category: formData.category,
        }),
      });

      if (res.ok) {
        toast.success(
          editingProduct ? 'Product updated!' : 'Product created!'
        );
        setShowModal(false);
        setEditingProduct(null);
        setFormData({ name: '', description: '', priceETB: '', stock: '', imageUrl: '', category: 'OTHER' });
        setImageFile(null);
        setImagePreview('');
        fetchProducts();
        fetchOutOfStockProducts();
      } else {
        toast.error('Operation failed');
      }
    } catch (error) {
      toast.error('An error occurred');
    }
  };

  const handleEdit = (product: any) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      priceETB: product.priceETB.toString(),
      stock: product.stock.toString(),
      imageUrl: product.imageUrl,
      category: product.category || 'OTHER',
    });
    setImagePreview(product.imageUrl);
    setImageFile(null);
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this product?')) return;

    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Product deleted!');
        fetchProducts();
        fetchOutOfStockProducts();
      }
    } catch (error) {
      toast.error('Delete failed');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Products</h1>
          <button
            onClick={() => {
              setEditingProduct(null);
              setFormData({ name: '', description: '', priceETB: '', stock: '', imageUrl: '', category: 'OTHER' });
              setImageFile(null);
              setImagePreview('');
              setShowModal(true);
            }}
            className="btn btn-primary flex items-center space-x-2"
          >
            <Plus className="h-5 w-5" />
            <span>Add Product</span>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex space-x-2 border-b">
          <button
            onClick={() => setActiveTab('in-stock')}
            className={`px-6 py-3 font-medium transition-colors ${
              activeTab === 'in-stock'
                ? 'border-b-2 border-primary-600 text-primary-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            In Stock ({products.length})
          </button>
          <button
            onClick={() => setActiveTab('out-of-stock')}
            className={`px-6 py-3 font-medium transition-colors ${
              activeTab === 'out-of-stock'
                ? 'border-b-2 border-red-600 text-red-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Out of Stock ({outOfStockProducts.length})
          </button>
        </div>

        {/* In Stock Products */}
        {activeTab === 'in-stock' && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <div key={product.id} className="card">
              <div className="relative h-48 mb-4 bg-gray-100 rounded-lg overflow-hidden">
                <Image
                  src={product.imageUrl}
                  alt={product.name}
                  fill
                  className="object-cover"
                />
              </div>
              <h3 className="text-lg font-semibold mb-2">{product.name}</h3>
              <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                {product.description}
              </p>
              <div className="flex justify-between items-center mb-4">
                <span className="text-xl font-bold text-primary-600">
                  {formatCurrency(product.priceETB)}
                </span>
                <span className="text-sm text-gray-600">Stock: {product.stock}</span>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => handleEdit(product)}
                  className="flex-1 btn btn-secondary flex items-center justify-center space-x-2"
                >
                  <Edit className="h-4 w-4" />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => handleDelete(product.id)}
                  className="flex-1 btn btn-danger flex items-center justify-center space-x-2"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
          </div>
        )}

        {/* Out of Stock Products */}
        {activeTab === 'out-of-stock' && (
          <div>
            {outOfStockProducts.length === 0 ? (
              <div className="card text-center py-12">
                <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-700 mb-2">
                  No Out-of-Stock Products
                </h3>
                <p className="text-gray-600">
                  All products are currently in stock!
                </p>
              </div>
            ) : (
              <>
                <div className="card bg-red-50 border-red-200 mb-6">
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                      <svg className="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-sm font-medium text-red-900 mb-1">
                        Hidden from Customers
                      </h3>
                      <p className="text-sm text-red-700">
                        These products are out of stock and hidden from customer view. 
                        Edit them to add stock and they'll automatically appear in the shop.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {outOfStockProducts.map((product) => (
                    <div key={product.id} className="card border-2 border-red-200 bg-red-50">
                      <div className="relative h-48 mb-4 bg-gray-100 rounded-lg overflow-hidden">
                        <Image
                          src={product.imageUrl}
                          alt={product.name}
                          fill
                          className="object-cover opacity-50"
                        />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="bg-red-500 text-white px-4 py-2 rounded-full font-bold text-lg">
                            OUT OF STOCK
                          </span>
                        </div>
                      </div>
                      <h3 className="text-lg font-semibold mb-2">{product.name}</h3>
                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                        {product.description}
                      </p>
                      <div className="flex justify-between items-center mb-4">
                        <span className="text-xl font-bold text-primary-600">
                          {formatCurrency(product.priceETB)}
                        </span>
                        <span className="text-sm font-bold text-red-600">Stock: 0</span>
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEdit(product)}
                          className="flex-1 btn btn-primary flex items-center justify-center space-x-2"
                        >
                          <Edit className="h-4 w-4" />
                          <span>Restock</span>
                        </button>
                        <button
                          onClick={() => handleDelete(product.id)}
                          className="flex-1 btn btn-danger flex items-center justify-center space-x-2"
                        >
                          <Trash2 className="h-4 w-4" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
            <div className="bg-white rounded-lg p-6 max-w-3xl w-full my-8 max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl font-bold mb-4 sticky top-0 bg-white pb-2 border-b">
                {editingProduct ? 'Edit Product' : 'Add Product'}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Product Name - Full Width */}
                <div>
                  <label className="block text-sm font-medium mb-2">Product Name</label>
                  <input
                    type="text"
                    required
                    className="input"
                    placeholder="e.g., Samsung Galaxy S23"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>

                {/* Description - Full Width */}
                <div>
                  <label className="block text-sm font-medium mb-2">Description</label>
                  <textarea
                    required
                    className="input"
                    rows={3}
                    placeholder="Detailed product description..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="block text-sm font-medium mb-2">Category</label>
                  <select
                    required
                    className="input"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    <option value="TOUCH">Touch Screens</option>
                    <option value="KEYPADS">Keypads</option>
                    <option value="ACCESSORIES">Accessories</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>

                {/* Price and Stock - Two Columns */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Price (ETB)</label>
                    <input
                      type="number"
                      required
                      step="0.01"
                      min="0"
                      className="input"
                      placeholder="0.00"
                      value={formData.priceETB}
                      onChange={(e) => setFormData({ ...formData, priceETB: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Stock Quantity</label>
                    <input
                      type="number"
                      required
                      min="0"
                      className="input"
                      placeholder="0"
                      value={formData.stock}
                      onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Product Image</label>
                  
                  {/* Image Preview */}
                  {(imagePreview || formData.imageUrl) && (
                    <div className="mb-3 relative w-full h-48 bg-gray-100 rounded-lg overflow-hidden">
                      <Image
                        src={imagePreview || formData.imageUrl}
                        alt="Preview"
                        fill
                        className="object-contain"
                      />
                    </div>
                  )}

                  {/* File Upload */}
                  <div className="flex items-center space-x-2">
                    <label className="flex-1 btn btn-secondary cursor-pointer text-center">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                      {imageFile ? imageFile.name : 'Choose Image'}
                    </label>
                    {(imageFile || imagePreview) && (
                      <button
                        type="button"
                        onClick={() => {
                          setImageFile(null);
                          setImagePreview('');
                          setFormData({ ...formData, imageUrl: '' });
                        }}
                        className="btn btn-danger px-4"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Upload from your computer (Max 5MB, JPG/PNG/WebP)
                  </p>

                  {/* Optional: URL Input as fallback */}
                  <div className="mt-3">
                    <label className="block text-xs text-gray-600 mb-1">Or paste image URL:</label>
                    <input
                      type="url"
                      className="input text-sm"
                      placeholder="https://example.com/image.jpg"
                      value={formData.imageUrl}
                      onChange={(e) => {
                        setFormData({ ...formData, imageUrl: e.target.value });
                        if (e.target.value) {
                          setImagePreview(e.target.value);
                          setImageFile(null);
                        }
                      }}
                    />
                  </div>
                </div>
                {/* Action Buttons - Sticky at bottom */}
                <div className="sticky bottom-0 bg-white pt-4 border-t mt-6 -mx-6 px-6 -mb-6 pb-6">
                  <div className="flex space-x-3">
                    <button 
                      type="submit" 
                      className="flex-1 btn btn-primary disabled:opacity-50 py-3"
                      disabled={uploading}
                    >
                      {uploading ? (
                        <span className="flex items-center justify-center">
                          <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Uploading Image...
                        </span>
                      ) : (
                        editingProduct ? 'Update Product' : 'Create Product'
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowModal(false);
                        setImageFile(null);
                        setImagePreview('');
                      }}
                      className="flex-1 btn btn-secondary py-3"
                      disabled={uploading}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
