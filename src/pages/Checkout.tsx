import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../AppContext';
import { ChevronLeft, CreditCard, Truck, ShieldCheck, Banknote, Landmark } from 'lucide-react';

declare global {
  interface Window {
    Razorpay: any;
  }
}

const Checkout: React.FC = () => {
  const { cart, user, refreshCart } = useApp();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'Razorpay' | 'COD' | 'Bank Transfer'>('Razorpay');
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
  });

  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const shipping = subtotal > 1000 ? 0 : 50;
  const total = subtotal + shipping;

  const handleRazorpayPayment = async () => {
    try {
      const orderRes = await fetch('/api/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: total }),
      });
      const orderData = await orderRes.json();

      const options = {
        key: 'rzp_test_dummy', // This should ideally come from env or config via API
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Aura Jewellery",
        description: "Jewellery Purchase",
        order_id: orderData.id,
        handler: async (response: any) => {
          setLoading(true);
          const checkoutRes = await fetch('/api/checkout', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              ...formData,
              paymentMethod: 'Razorpay',
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            }),
          });
          const checkoutData = await checkoutRes.json();
          if (checkoutData.success) {
            await refreshCart();
            navigate(`/success?orderId=${checkoutData.orderId}`);
          } else {
            alert(checkoutData.error || 'Checkout failed');
          }
          setLoading(false);
        },
        prefill: {
          name: formData.name,
          email: formData.email,
          contact: formData.phone,
        },
        theme: {
          color: "#b45309",
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error(err);
      alert('Failed to initialize Razorpay');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (paymentMethod === 'Razorpay') {
      handleRazorpayPayment();
      return;
    }

    setLoading(true);
    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...formData, paymentMethod }),
    });
    const data = await res.json();
    if (data.success) {
      await refreshCart();
      navigate(`/success?orderId=${data.orderId}`);
    } else {
      alert(data.error || 'Checkout failed');
    }
    setLoading(false);
  };

  if (cart.length === 0) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <Link to="/cart" className="flex items-center text-xs uppercase tracking-widest text-neutral-400 hover:text-neutral-900 mb-12">
        <ChevronLeft className="w-4 h-4 mr-1" /> Back to Bag
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-24">
        {/* Checkout Form */}
        <div>
          <h1 className="text-4xl font-serif mb-12">Checkout</h1>
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-6">
              <h3 className="text-sm font-bold tracking-widest uppercase border-b border-neutral-100 pb-4">Shipping Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-neutral-400 mb-2">Full Name</label>
                  <input
                    required
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 bg-white border border-neutral-200 focus:outline-none focus:border-gold-600"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-neutral-400 mb-2">Email Address</label>
                  <input
                    required
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-3 bg-white border border-neutral-200 focus:outline-none focus:border-gold-600"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-neutral-400 mb-2">Phone Number</label>
                  <input
                    required
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-4 py-3 bg-white border border-neutral-200 focus:outline-none focus:border-gold-600"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-neutral-400 mb-2">Shipping Address</label>
                <textarea
                  required
                  rows={4}
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full px-4 py-3 bg-white border border-neutral-200 focus:outline-none focus:border-gold-600"
                ></textarea>
              </div>
            </div>

            <div className="space-y-6">
              <h3 className="text-sm font-bold tracking-widest uppercase border-b border-neutral-100 pb-4">Payment Method</h3>
              <div className="grid grid-cols-1 gap-4">
                <label className={`flex items-center p-6 border cursor-pointer transition-all ${paymentMethod === 'Razorpay' ? 'border-gold-600 bg-gold-50' : 'border-neutral-200 bg-white hover:bg-neutral-50'}`}>
                  <input type="radio" name="payment" className="hidden" onChange={() => setPaymentMethod('Razorpay')} checked={paymentMethod === 'Razorpay'} />
                  <div className="w-10 h-10 bg-gold-100 rounded-full flex items-center justify-center mr-4">
                    <CreditCard className="w-5 h-5 text-gold-600" />
                  </div>
                  <div className="flex-grow">
                    <p className="text-sm font-bold">Online Payment (Razorpay)</p>
                    <p className="text-xs text-neutral-400">UPI, Cards, Net Banking, Wallets</p>
                  </div>
                  {paymentMethod === 'Razorpay' && <div className="w-4 h-4 bg-gold-600 rounded-full border-4 border-white shadow-sm"></div>}
                </label>

                <label className={`flex items-center p-6 border cursor-pointer transition-all ${paymentMethod === 'COD' ? 'border-gold-600 bg-gold-50' : 'border-neutral-200 bg-white hover:bg-neutral-50'}`}>
                  <input type="radio" name="payment" className="hidden" onChange={() => setPaymentMethod('COD')} checked={paymentMethod === 'COD'} />
                  <div className="w-10 h-10 bg-neutral-100 rounded-full flex items-center justify-center mr-4">
                    <Banknote className="w-5 h-5 text-neutral-600" />
                  </div>
                  <div className="flex-grow">
                    <p className="text-sm font-bold">Cash on Delivery</p>
                    <p className="text-xs text-neutral-400">Pay when your jewellery arrives</p>
                  </div>
                  {paymentMethod === 'COD' && <div className="w-4 h-4 bg-gold-600 rounded-full border-4 border-white shadow-sm"></div>}
                </label>

                <label className={`flex items-center p-6 border cursor-pointer transition-all ${paymentMethod === 'Bank Transfer' ? 'border-gold-600 bg-gold-50' : 'border-neutral-200 bg-white hover:bg-neutral-50'}`}>
                  <input type="radio" name="payment" className="hidden" onChange={() => setPaymentMethod('Bank Transfer')} checked={paymentMethod === 'Bank Transfer'} />
                  <div className="w-10 h-10 bg-neutral-100 rounded-full flex items-center justify-center mr-4">
                    <Landmark className="w-5 h-5 text-neutral-600" />
                  </div>
                  <div className="flex-grow">
                    <p className="text-sm font-bold">Direct Bank Transfer</p>
                    <p className="text-xs text-neutral-400">Manual verification required</p>
                  </div>
                  {paymentMethod === 'Bank Transfer' && <div className="w-4 h-4 bg-gold-600 rounded-full border-4 border-white shadow-sm"></div>}
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-neutral-900 text-white py-5 font-bold tracking-widest uppercase hover:bg-neutral-800 transition-all flex items-center justify-center"
            >
              {loading ? 'Processing...' : paymentMethod === 'Razorpay' ? 'Proceed to Payment' : `Place Order - $${total.toLocaleString()}`}
            </button>
          </form>
        </div>

        {/* Order Summary */}
        <div className="lg:max-w-md ml-auto w-full">
          <div className="bg-neutral-50 p-8 border border-neutral-100">
            <h2 className="text-2xl font-serif mb-8">Your Order</h2>
            <div className="space-y-6 mb-8 max-h-[400px] overflow-y-auto pr-4">
              {cart.map((item) => (
                <div key={item.id} className="flex space-x-4">
                  <div className="w-20 h-20 bg-white flex-shrink-0 overflow-hidden">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                  <div className="flex-grow">
                    <h4 className="text-sm font-serif">{item.name}</h4>
                    <p className="text-xs text-neutral-400">Qty: {item.quantity}</p>
                    <p className="text-sm font-bold mt-1">${(item.price * item.quantity).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-4 pt-6 border-t border-neutral-200">
              <div className="flex justify-between text-sm">
                <span className="text-neutral-500">Subtotal</span>
                <span className="font-bold">${subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-neutral-500">Shipping</span>
                <span className="font-bold">{shipping === 0 ? 'FREE' : `$${shipping}`}</span>
              </div>
              <div className="pt-4 border-t border-neutral-200 flex justify-between">
                <span className="font-serif text-lg">Total</span>
                <span className="text-xl font-bold text-gold-700">${total.toLocaleString()}</span>
              </div>
            </div>

            <div className="mt-12 space-y-6">
              <div className="flex items-center text-xs text-neutral-500">
                <ShieldCheck className="w-4 h-4 mr-3 text-gold-600" />
                <span>Secure SSL encrypted transactions</span>
              </div>
              <div className="flex items-center text-xs text-neutral-500">
                <Truck className="w-4 h-4 mr-3 text-gold-600" />
                <span>Tracked express delivery worldwide</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
