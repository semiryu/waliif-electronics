import Link from 'next/link';
import { ShoppingBag, Zap, Shield, TrendingUp } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-blue-100">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <ShoppingBag className="h-8 w-8 text-primary-600" />
              <span className="text-2xl font-bold text-gray-900">Waliif Electronics</span>
            </div>
            <Link href="/login" className="btn btn-primary">
              Login
            </Link>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <div className="inline-block bg-primary-100 text-primary-700 px-4 py-2 rounded-full text-sm font-semibold mb-4">
            B2B Wholesale Platform
          </div>
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Welcome to Waliif Electronics
          </h1>
          <p className="text-xl text-gray-600 mb-4">
            Your trusted wholesale electronics ordering platform
          </p>
          <p className="text-lg text-gray-500 mb-8 max-w-2xl mx-auto">
            Order electronics in bulk with flexible quantities, real-time inventory tracking, 
            and seamless order management for your business needs.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/admin-setup" className="btn btn-primary text-lg px-8 py-3">
              Admin Setup
            </Link>
            <Link href="/login" className="btn btn-secondary text-lg px-8 py-3">
              Login
            </Link>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mt-16">
          <div className="card text-center hover:shadow-lg transition-shadow">
            <Zap className="h-12 w-12 text-primary-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Bulk Ordering</h3>
            <p className="text-gray-600">
              Order any quantity you need with flexible wholesale pricing and instant stock verification
            </p>
          </div>
          <div className="card text-center hover:shadow-lg transition-shadow">
            <Shield className="h-12 w-12 text-primary-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Secure Platform</h3>
            <p className="text-gray-600">
              Enterprise-grade security with role-based access for your business operations
            </p>
          </div>
          <div className="card text-center hover:shadow-lg transition-shadow">
            <TrendingUp className="h-12 w-12 text-primary-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Track Orders</h3>
            <p className="text-gray-600">
              Real-time order tracking from pending to delivered with live status updates
            </p>
          </div>
        </div>

        <div className="mt-16 bg-gradient-to-r from-primary-600 to-blue-600 rounded-2xl p-8 text-white text-center">
          <h2 className="text-3xl font-bold mb-4">Why Choose Waliif Electronics?</h2>
          <div className="grid md:grid-cols-4 gap-6 mt-8">
            <div>
              <div className="text-4xl font-bold mb-2">500+</div>
              <div className="text-primary-100">Products Available</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">24/7</div>
              <div className="text-primary-100">Order Placement</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">100%</div>
              <div className="text-primary-100">Secure Transactions</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">Fast</div>
              <div className="text-primary-100">Order Processing</div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
