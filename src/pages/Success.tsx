import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle, Package, ArrowRight, Download } from 'lucide-react';
import { motion } from 'motion/react';

const Success: React.FC = () => {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId');

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', duration: 0.8 }}
        className="mb-12 flex justify-center"
      >
        <div className="w-32 h-32 bg-emerald-50 rounded-full flex items-center justify-center">
          <CheckCircle className="w-16 h-16 text-emerald-600" />
        </div>
      </motion.div>

      <h1 className="text-5xl font-serif mb-6">Order Confirmed</h1>
      <p className="text-neutral-500 text-lg mb-12 max-w-lg mx-auto leading-relaxed">
        Thank you for choosing Aura Jewellery. Your order <span className="text-neutral-900 font-bold">#{orderId}</span> has been successfully placed and is being prepared for shipment.
      </p>

      <div className="bg-neutral-50 p-10 border border-neutral-100 mb-12 text-left">
        <h3 className="text-sm font-bold tracking-widest uppercase mb-6 flex items-center">
          <Package className="w-4 h-4 mr-2" /> Next Steps
        </h3>
        <ul className="space-y-6">
          <li className="flex items-start">
            <div className="w-6 h-6 bg-gold-100 text-gold-700 text-xs font-bold rounded-full flex items-center justify-center flex-shrink-0 mr-4 mt-1">1</div>
            <div>
              <p className="text-sm font-bold">Order Verification</p>
              <p className="text-xs text-neutral-500">Our team will verify your order details and prepare your items.</p>
            </div>
          </li>
          <li className="flex items-start">
            <div className="w-6 h-6 bg-gold-100 text-gold-700 text-xs font-bold rounded-full flex items-center justify-center flex-shrink-0 mr-4 mt-1">2</div>
            <div>
              <p className="text-sm font-bold">Shipping Notification</p>
              <p className="text-xs text-neutral-500">You will receive an email with tracking information once your order ships.</p>
            </div>
          </li>
          <li className="flex items-start">
            <div className="w-6 h-6 bg-gold-100 text-gold-700 text-xs font-bold rounded-full flex items-center justify-center flex-shrink-0 mr-4 mt-1">3</div>
            <div>
              <p className="text-sm font-bold">Delivery</p>
              <p className="text-xs text-neutral-500">Expect your luxury package within 3-5 business days.</p>
            </div>
          </li>
        </ul>
      </div>

      <div className="flex flex-col sm:flex-row justify-center gap-6">
        <Link
          to="/shop"
          className="bg-neutral-900 text-white px-10 py-4 font-bold tracking-widest uppercase hover:bg-neutral-800 transition-colors flex items-center justify-center"
        >
          Continue Shopping
          <ArrowRight className="ml-2 w-5 h-5" />
        </Link>
        <button className="border border-neutral-200 px-10 py-4 font-bold tracking-widest uppercase hover:bg-neutral-50 transition-colors flex items-center justify-center">
          <Download className="mr-2 w-5 h-5" />
          Invoice
        </button>
      </div>
    </div>
  );
};

export default Success;
