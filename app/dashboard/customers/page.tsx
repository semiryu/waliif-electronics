'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/DashboardLayout';
import { Plus } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CustomersPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<any>(null);
  const [generatedPassword, setGeneratedPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
  });

  useEffect(() => {
    fetchUser();
    fetchCustomers();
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

  const fetchCustomers = async () => {
    try {
      const res = await fetch('/api/admin/customers');
      if (res.ok) {
        const data = await res.json();
        setCustomers(data.customers);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        const data = await res.json();
        setGeneratedPassword(data.generatedPassword);
        toast.success('Customer created!');
        setFormData({ name: '', email: '', phone: '' });
        fetchCustomers();
      } else {
        const data = await res.json();
        toast.error(data.error || 'Failed to create customer');
      }
    } catch (error) {
      toast.error('An error occurred');
    }
  };

  const handleEdit = (customer: any) => {
    setEditingCustomer(customer);
    setFormData({
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
    });
    setShowEditModal(true);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/admin/customers/${editingCustomer.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        toast.success('Customer updated!');
        setShowEditModal(false);
        setEditingCustomer(null);
        setFormData({ name: '', email: '', phone: '' });
        fetchCustomers();
      } else {
        const data = await res.json();
        toast.error(data.error || 'Failed to update customer');
      }
    } catch (error) {
      toast.error('An error occurred');
    }
  };

  const handleDelete = async (customer: any) => {
    if (!confirm(`Delete customer "${customer.name}"? This will also delete all their orders.`)) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/customers/${customer.id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        toast.success('Customer deleted!');
        fetchCustomers();
      } else {
        const data = await res.json();
        toast.error(data.error || 'Failed to delete customer');
      }
    } catch (error) {
      toast.error('An error occurred');
    }
  };

  const handleResetPassword = async (customer: any) => {
    if (!confirm(`Reset password for "${customer.name}"?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/customers/${customer.id}/reset-password`, {
        method: 'POST',
      });

      if (res.ok) {
        const data = await res.json();
        setNewPassword(data.newPassword);
        setEditingCustomer(customer);
        setShowPasswordModal(true);
        toast.success('Password reset successfully!');
      } else {
        const data = await res.json();
        toast.error(data.error || 'Failed to reset password');
      }
    } catch (error) {
      toast.error('An error occurred');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Customers</h1>
          <button
            onClick={() => {
              setGeneratedPassword('');
              setShowModal(true);
            }}
            className="btn btn-primary flex items-center space-x-2"
          >
            <Plus className="h-5 w-5" />
            <span>Add Customer</span>
          </button>
        </div>

        <div className="card">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4">Name</th>
                  <th className="text-left py-3 px-4">Email</th>
                  <th className="text-left py-3 px-4">Phone</th>
                  <th className="text-left py-3 px-4">Orders</th>
                  <th className="text-left py-3 px-4">Joined</th>
                  <th className="text-left py-3 px-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => (
                  <tr key={customer.id} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium">{customer.name}</td>
                    <td className="py-3 px-4">{customer.email}</td>
                    <td className="py-3 px-4">{customer.phone}</td>
                    <td className="py-3 px-4">{customer._count.orders}</td>
                    <td className="py-3 px-4">
                      {new Date(customer.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEdit(customer)}
                          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                          title="Edit customer"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleResetPassword(customer)}
                          className="text-orange-600 hover:text-orange-800 text-sm font-medium"
                          title="Reset password"
                        >
                          Reset Password
                        </button>
                        <button
                          onClick={() => handleDelete(customer)}
                          className="text-red-600 hover:text-red-800 text-sm font-medium"
                          title="Delete customer"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full">
              <h2 className="text-2xl font-bold mb-4">Add Customer</h2>
              
              {generatedPassword ? (
                <div className="space-y-4">
                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-sm text-green-800 mb-2">
                      Customer created successfully!
                    </p>
                    <p className="text-sm font-semibold text-green-900">
                      Generated Password:
                    </p>
                    <p className="text-lg font-mono font-bold text-green-900 mt-1">
                      {generatedPassword}
                    </p>
                    <p className="text-xs text-green-700 mt-2">
                      Please save this password and share it with the customer.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setShowModal(false);
                      setGeneratedPassword('');
                    }}
                    className="w-full btn btn-primary"
                  >
                    Close
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Name</label>
                    <input
                      type="text"
                      required
                      className="input"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Email</label>
                    <input
                      type="email"
                      required
                      className="input"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Phone</label>
                    <input
                      type="tel"
                      required
                      className="input"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+251911234567"
                    />
                  </div>
                  <div className="flex space-x-3">
                    <button type="submit" className="flex-1 btn btn-primary">
                      Create
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="flex-1 btn btn-secondary"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

        {/* Edit Customer Modal */}
        {showEditModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full">
              <h2 className="text-2xl font-bold mb-4">Edit Customer</h2>
              <form onSubmit={handleUpdate} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Name</label>
                  <input
                    type="text"
                    required
                    className="input"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Email</label>
                  <input
                    type="email"
                    required
                    className="input"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Phone</label>
                  <input
                    type="tel"
                    required
                    className="input"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+251911234567"
                  />
                </div>
                <div className="flex space-x-3">
                  <button type="submit" className="flex-1 btn btn-primary">
                    Update
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowEditModal(false);
                      setEditingCustomer(null);
                      setFormData({ name: '', email: '', phone: '' });
                    }}
                    className="flex-1 btn btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Password Reset Success Modal */}
        {showPasswordModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full">
              <h2 className="text-2xl font-bold mb-4">Password Reset Successful</h2>
              <div className="space-y-4">
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-sm text-green-800 mb-2">
                    Password has been reset for <strong>{editingCustomer?.name}</strong>
                  </p>
                  <p className="text-sm font-semibold text-green-900 mb-1">
                    New Password:
                  </p>
                  <div className="flex items-center space-x-2">
                    <p className="text-lg font-mono font-bold text-green-900 bg-white px-3 py-2 rounded border border-green-300 flex-1">
                      {newPassword}
                    </p>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(newPassword);
                        toast.success('Password copied to clipboard!');
                      }}
                      className="btn btn-secondary px-3 py-2"
                      title="Copy to clipboard"
                    >
                      Copy
                    </button>
                  </div>
                  <p className="text-xs text-green-700 mt-2">
                    ⚠️ Please save this password and share it with the customer securely.
                  </p>
                </div>
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-800">
                    <strong>Customer Email:</strong> {editingCustomer?.email}
                  </p>
                  <p className="text-xs text-blue-700 mt-1">
                    Send this password to the customer via secure channel.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setShowPasswordModal(false);
                    setEditingCustomer(null);
                    setNewPassword('');
                  }}
                  className="w-full btn btn-primary"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
