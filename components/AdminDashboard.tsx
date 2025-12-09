'use client';

import { useEffect, useState } from 'react';
import { Users, Package, ShoppingCart, Clock } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/admin/stats');
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Admin Dashboard</h1>

      <div className="grid md:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Customers</p>
              <p className="text-3xl font-bold">{stats?.stats?.totalCustomers || 0}</p>
            </div>
            <Users className="h-12 w-12 text-primary-600" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Products</p>
              <p className="text-3xl font-bold">{stats?.stats?.totalProducts || 0}</p>
            </div>
            <Package className="h-12 w-12 text-green-600" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Orders</p>
              <p className="text-3xl font-bold">{stats?.stats?.totalOrders || 0}</p>
            </div>
            <ShoppingCart className="h-12 w-12 text-blue-600" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pending Orders</p>
              <p className="text-3xl font-bold">{stats?.stats?.pendingOrders || 0}</p>
            </div>
            <Clock className="h-12 w-12 text-orange-600" />
          </div>
        </div>
      </div>

      {/* Stock Alerts */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Out of Stock Products */}
        {stats?.outOfStockProducts && stats.outOfStockProducts.length > 0 && (
          <div className="card border-2 border-red-200 bg-red-50">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-red-900">
                ⚠️ Out of Stock ({stats.outOfStockProducts.length})
              </h2>
              <Package className="h-8 w-8 text-red-600" />
            </div>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {stats.outOfStockProducts.map((product: any) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between p-3 bg-white rounded-lg border border-red-200"
                >
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">{product.name}</p>
                    <p className="text-sm text-gray-600">
                      Price: {formatCurrency(product.priceETB)}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="inline-block px-3 py-1 bg-red-500 text-white text-xs font-bold rounded-full">
                      SOLD OUT
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 p-3 bg-red-100 rounded-lg">
              <p className="text-sm text-red-800">
                💡 <strong>Action Required:</strong> These products need restocking or will be auto-deleted when ordered.
              </p>
            </div>
          </div>
        )}

        {/* Low Stock Products */}
        {stats?.lowStockProducts && stats.lowStockProducts.length > 0 && (
          <div className="card border-2 border-yellow-200 bg-yellow-50">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-yellow-900">
                ⚡ Low Stock ({stats.lowStockProducts.length})
              </h2>
              <Package className="h-8 w-8 text-yellow-600" />
            </div>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {stats.lowStockProducts.map((product: any) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between p-3 bg-white rounded-lg border border-yellow-200"
                >
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">{product.name}</p>
                    <p className="text-sm text-gray-600">
                      Price: {formatCurrency(product.priceETB)}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="inline-block px-3 py-1 bg-yellow-500 text-white text-xs font-bold rounded-full">
                      {product.stock} LEFT
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 p-3 bg-yellow-100 rounded-lg">
              <p className="text-sm text-yellow-800">
                💡 <strong>Tip:</strong> Consider restocking these items soon to avoid running out.
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Recent Orders</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 px-4">Order ID</th>
                <th className="text-left py-3 px-4">Customer</th>
                <th className="text-left py-3 px-4">Total</th>
                <th className="text-left py-3 px-4">Status</th>
                <th className="text-left py-3 px-4">Date</th>
              </tr>
            </thead>
            <tbody>
              {stats?.recentOrders?.map((order: any) => (
                <tr key={order.id} className="border-b hover:bg-gray-50">
                  <td className="py-3 px-4 font-mono text-sm">{order.id.slice(0, 8)}</td>
                  <td className="py-3 px-4">{order.user.name}</td>
                  <td className="py-3 px-4">{formatCurrency(order.totalPriceETB)}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-1 rounded-full text-xs ${
                        order.status === 'PENDING'
                          ? 'bg-yellow-100 text-yellow-800'
                          : order.status === 'SHIPPED'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-green-100 text-green-800'
                      }`}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
