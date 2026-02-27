import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../AppContext';
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const Cart: React.FC = () => {
  const { cart, updateCart, removeFromCart } = useApp();
  const navigate = useNavigate();

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const shipping = subtotal > 1000 ? 0 : 50;
  const total = subtotal + shipping;

  if (cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <div className="mb-8 flex justify-center">
          <div className="w-24 h-24 bg-neutral-100 rounded-full flex items-center justify-center">
            <ShoppingBag className="w-10 h-10 text-neutral-300" />
          </div>
        </div>
        <h1 className="text-4xl font-serif mb-4">Your Bag is Empty</h1>
        <p className="text-neutral-500 mb-10 max-w-md mx-auto">
          Looks like you haven't added any jewellery to your collection yet.
        </p>
        <Link
          to="/shop"
          className="inline-block bg-neutral-900 text-white px-10 py-4 font-bold tracking-widest uppercase hover:bg-neutral-800 transition-colors"
        >
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <h1 className="text-5xl font-serif mb-12">Shopping Bag</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-8">
          <AnimatePresence>
            {cart.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -100 }}
                className="flex flex-col sm:flex-row gap-8 pb-8 border-b border-neutral-100"
              >
                <div className="w-full sm:w-40 aspect-square bg-neutral-100 overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>

                <div className="flex-grow flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] uppercase tracking-widest text-neutral-400 mb-1 block">
                        {item.category}
                      </span>
                      <h3 className="text-xl font-serif mb-2">
                        <Link to={`/product/${item.id}`} className="hover:text-gold-600 transition-colors">
                          {item.name}
                        </Link>
                      </h3>
                      <p className="text-neutral-500 text-sm">In Stock</p>
                    </div>
                    <p className="text-lg font-bold">${item.price.toLocaleString()}</p>
                  </div>

                  <div className="flex justify-between items-center mt-6">
                    <div className="flex items-center border border-neutral-200">
                      <button
                        onClick={() => updateCart(item.id, item.quantity - 1)}
                        className="p-2 hover:bg-neutral-50"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-10 text-center text-sm font-bold">{item.quantity}</span>
                      <button
                        onClick={() => updateCart(item.id, item.quantity + 1)}
                        className="p-2 hover:bg-neutral-50"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="text-neutral-400 hover:text-red-600 transition-colors flex items-center text-xs uppercase tracking-widest"
                    >
                      <Trash2 className="w-4 h-4 mr-1" />
                      Remove
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <div className="bg-neutral-50 p-8 border border-neutral-100 sticky top-32">
            <h2 className="text-2xl font-serif mb-8">Order Summary</h2>
            
            <div className="space-y-4 mb-8">
              <div className="flex justify-between text-sm">
                <span className="text-neutral-500">Subtotal</span>
                <span className="font-bold">${subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-neutral-500">Estimated Shipping</span>
                <span className="font-bold">{shipping === 0 ? 'FREE' : `$${shipping}`}</span>
              </div>
              <div className="pt-4 border-t border-neutral-200 flex justify-between">
                <span className="font-serif text-lg">Total</span>
                <span className="text-xl font-bold text-gold-700">${total.toLocaleString()}</span>
              </div>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              className="w-full bg-neutral-900 text-white py-5 font-bold tracking-widest uppercase hover:bg-neutral-800 transition-all flex items-center justify-center group"
            >
              Proceed to Checkout
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>

            <div className="mt-8 space-y-4">
              <p className="text-[10px] text-neutral-400 uppercase tracking-widest text-center">
                Secure checkout powered by Aura
              </p>
              <div className="flex justify-center space-x-4 opacity-30 grayscale">
                <img src="https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg" alt="Visa" className="h-4" />
                <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" alt="Mastercard" className="h-6" />
                <img src="https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg" alt="PayPal" className="h-4" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
