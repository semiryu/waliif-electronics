'use client';

import { useState, memo } from 'react';
import Image from 'next/image';
import { formatCurrency } from '@/lib/utils';

interface ProductCardProps {
  product: any;
  onAddToCart: (product: any, quantity: number) => void;
}

function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const [quantity, setQuantity] = useState(1);
  const [showDetails, setShowDetails] = useState(false);

  return (
    <>
      <div className="card hover:shadow-lg transition-shadow">
        <div className="relative h-48 mb-4 bg-gray-100 rounded-lg overflow-hidden group">
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
          <div className={`absolute top-2 right-2 px-3 py-1 rounded-full text-xs font-semibold shadow-md ${
            product.stock === 0 
              ? 'bg-red-500 text-white' 
              : product.stock < 10 
              ? 'bg-yellow-500 text-white' 
              : 'bg-green-500 text-white'
          }`}>
            {product.stock === 0 
              ? 'Out of Stock' 
              : product.stock < 10 
              ? `Only ${product.stock} left!` 
              : `${product.stock} in stock`
            }
          </div>
        </div>

        <div className="flex items-start justify-between mb-2">
          <h3 className="text-lg font-semibold flex-1">{product.name}</h3>
          <span className="text-xs px-2 py-1 bg-primary-100 text-primary-700 rounded-full font-medium ml-2">
            {product.category === 'TOUCH' ? 'Touch' : product.category === 'KEYPADS' ? 'Keypads' : product.category === 'ACCESSORIES' ? 'Accessories' : 'Other'}
          </span>
        </div>
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
          {product.description}
        </p>

        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-600">Unit Price:</span>
            <span className="text-xl font-bold text-primary-600">
              {formatCurrency(product.priceETB)}
            </span>
          </div>
          
          {/* Wholesale Quantity Selector */}
          <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Wholesale Quantity:
            </label>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="btn btn-secondary px-3 py-1 text-lg font-bold"
                disabled={product.stock === 0}
              >
                -
              </button>
              <input
                type="number"
                min="1"
                max={product.stock}
                value={quantity}
                onChange={(e) => {
                  const val = parseInt(e.target.value) || 1;
                  setQuantity(Math.min(Math.max(1, val), product.stock));
                }}
                className="w-20 text-center border border-gray-300 rounded-lg py-1 font-semibold focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                disabled={product.stock === 0}
              />
              <button
                onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                className="btn btn-secondary px-3 py-1 text-lg font-bold"
                disabled={product.stock === 0 || quantity >= product.stock}
              >
                +
              </button>
            </div>
            <div className="mt-2 text-sm text-gray-600 flex justify-between items-center">
              <span>Subtotal:</span>
              <span className="font-bold text-primary-600 text-lg">
                {formatCurrency(product.priceETB * quantity)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex space-x-2">
          <button
            onClick={() => setShowDetails(true)}
            className="flex-1 btn btn-secondary flex items-center justify-center space-x-1"
          >
            <span>View Details</span>
          </button>
          <button
            onClick={() => {
              onAddToCart(product, quantity);
              setQuantity(1);
            }}
            disabled={product.stock === 0}
            className="flex-1 btn btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
          </button>
        </div>
      </div>

      {/* Product Details Modal */}
      {showDetails && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-2xl font-bold">{product.name}</h2>
              <button
                onClick={() => setShowDetails(false)}
                className="text-gray-500 hover:text-gray-700 text-3xl leading-none"
              >
                ×
              </button>
            </div>

            <div className="relative h-64 mb-4 bg-gray-100 rounded-lg overflow-hidden">
              <Image
                src={product.imageUrl}
                alt={product.name}
                fill
                className="object-contain"
              />
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-lg mb-2">Product Description</h3>
                <p className="text-gray-700 leading-relaxed">{product.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-primary-50 p-4 rounded-lg border border-primary-200">
                  <p className="text-sm text-primary-600 mb-1 font-medium">Unit Price</p>
                  <p className="text-2xl font-bold text-primary-700">
                    {formatCurrency(product.priceETB)}
                  </p>
                </div>
                <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                  <p className="text-sm text-green-600 mb-1 font-medium">Available Stock</p>
                  <p className="text-2xl font-bold text-green-700">
                    {product.stock} units
                  </p>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
                <h4 className="font-semibold text-blue-900 mb-2 flex items-center">
                  <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z"/>
                    <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd"/>
                  </svg>
                  Wholesale Benefits
                </h4>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• Order in bulk quantities</li>
                  <li>• Manage your inventory efficiently</li>
                  <li>• Adjust quantities directly from the product card</li>
                  <li>• Real-time stock availability</li>
                </ul>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => {
                    onAddToCart(product, quantity);
                    setShowDetails(false);
                    setQuantity(1);
                  }}
                  disabled={product.stock === 0}
                  className="flex-1 btn btn-primary disabled:opacity-50"
                >
                  Add {quantity} to Cart
                </button>
                <button
                  onClick={() => setShowDetails(false)}
                  className="flex-1 btn btn-secondary"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default memo(ProductCard);
