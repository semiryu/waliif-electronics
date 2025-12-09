'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShoppingCart, Package } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

export default function CustomerDashboard({ user }: { user: any }) {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await fetch('/api/orders');
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders);
      }
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Welcome, {user?.name}!</h1>
        <p className="text-gray-600 mt-2">Manage your orders and browse products</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Link href="/dashboard/shop" className="card hover:shadow-md transition-shadow">
          <div className="flex items-center space-x-4">
            <Package className="h-12 w-12 text-primary-600" />
            <div>
              <h3 className="text-xl font-semibold">Browse Products</h3>
              <p className="text-gray-600">Explore our electronics catalog</p>
            </div>
          </div>
        </Link>

        <Link href="/dashboard/orders" className="card hover:shadow-md transition-shadow">
          <div className="flex items-center space-x-4">
            <ShoppingCart className="h-12 w-12 text-green-600" />
            <div>
              <h3 className="text-xl font-semibold">My Orders</h3>
              <p className="text-gray-600">Track your order history</p>
            </div>
          </div>
        </Link>
      </div>

      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Recent Orders</h2>
        {loading ? (
          <p>Loading...</p>
        ) : orders.length === 0 ? (
          <p className="text-gray-600">No orders yet. Start shopping!</p>
        ) : (
          <div className="space-y-4">
            {orders.slice(0, 5).map((order) => (
              <div key={order.id} className="border rounded-lg p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-semibold">Order #{order.id.slice(0, 8)}</p>
                    <p className="text-sm text-gray-600">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-sm ${
                      order.status === 'PENDING'
                        ? 'bg-yellow-100 text-yellow-800'
                        : order.status === 'SHIPPED'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-green-100 text-green-800'
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
                <p className="text-lg font-semibold">{formatCurrency(order.totalPriceETB)}</p>
                <p className="text-sm text-gray-600 mt-1">
                  {order.orderItems.length} item(s)
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
