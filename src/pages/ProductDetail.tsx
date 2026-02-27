import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useApp } from '../AppContext';
import { motion } from 'motion/react';
import { ShoppingBag, Heart, Share2, ShieldCheck, Truck, RotateCcw, Minus, Plus, ChevronRight } from 'lucide-react';
import { Product } from '../types';

const ProductDetail: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, products } = useApp();
  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [isAdded, setIsAdded] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      const res = await fetch(`/api/products/${id}`);
      if (res.ok) {
        const data = await res.json();
        setProduct(data);
      } else {
        navigate('/shop');
      }
      setLoading(false);
    };
    fetchProduct();
  }, [id, navigate]);

  const handleAddToCart = async () => {
    if (product) {
      await addToCart(product.id, quantity);
      setIsAdded(true);
      setTimeout(() => setIsAdded(false), 3000);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!product) return null;

  const relatedProducts = products.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Breadcrumbs */}
      <nav className="flex items-center space-x-2 text-xs uppercase tracking-widest text-neutral-400 mb-12">
        <Link to="/" className="hover:text-neutral-900">Home</Link>
        <ChevronRight className="w-3 h-3" />
        <Link to="/shop" className="hover:text-neutral-900">Shop</Link>
        <ChevronRight className="w-3 h-3" />
        <Link to={`/shop?cat=${product.category}`} className="hover:text-neutral-900">{product.category}</Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-neutral-900 font-bold">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 mb-24">
        {/* Product Image */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-neutral-100 aspect-square overflow-hidden"
        >
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </motion.div>

        {/* Product Info */}
        <div className="flex flex-col">
          <span className="text-gold-600 uppercase tracking-[0.3em] text-xs font-bold mb-4">
            {product.category}
          </span>
          <h1 className="text-4xl md:text-5xl font-serif mb-6">{product.name}</h1>
          <p className="text-3xl font-bold text-neutral-900 mb-8">${product.price.toLocaleString()}</p>
          
          <div className="prose prose-neutral mb-10">
            <p className="text-neutral-600 leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Quantity and Add to Cart */}
          <div className="space-y-6 mb-12">
            <div className="flex items-center space-x-6">
              <span className="text-xs uppercase tracking-widest font-bold">Quantity</span>
              <div className="flex items-center border border-neutral-200">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-3 hover:bg-neutral-50 transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center font-bold">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="p-3 hover:bg-neutral-50 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={handleAddToCart}
                disabled={product.stock <= 0}
                className={`flex-grow py-5 font-bold tracking-widest uppercase transition-all flex items-center justify-center ${
                  isAdded 
                    ? 'bg-emerald-600 text-white' 
                    : product.stock > 0 
                      ? 'bg-neutral-900 text-white hover:bg-neutral-800' 
                      : 'bg-neutral-300 text-neutral-500 cursor-not-allowed'
                }`}
              >
                {isAdded ? (
                  'Added to Cart'
                ) : (
                  <>
                    <ShoppingBag className="w-5 h-5 mr-2" />
                    {product.stock > 0 ? 'Add to Bag' : 'Out of Stock'}
                  </>
                )}
              </button>
              <button className="p-5 border border-neutral-200 hover:bg-neutral-50 transition-colors">
                <Heart className="w-5 h-5" />
              </button>
              <button className="p-5 border border-neutral-200 hover:bg-neutral-50 transition-colors">
                <Share2 className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Features */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-10 border-t border-neutral-100">
            <div className="flex flex-col items-center text-center">
              <Truck className="w-6 h-6 text-gold-600 mb-3" />
              <span className="text-[10px] uppercase tracking-widest font-bold mb-1">Free Shipping</span>
              <span className="text-[10px] text-neutral-400">On orders over $500</span>
            </div>
            <div className="flex flex-col items-center text-center">
              <RotateCcw className="w-6 h-6 text-gold-600 mb-3" />
              <span className="text-[10px] uppercase tracking-widest font-bold mb-1">30 Day Returns</span>
              <span className="text-[10px] text-neutral-400">Hassle-free exchange</span>
            </div>
            <div className="flex flex-col items-center text-center">
              <ShieldCheck className="w-6 h-6 text-gold-600 mb-3" />
              <span className="text-[10px] uppercase tracking-widest font-bold mb-1">Lifetime Warranty</span>
              <span className="text-[10px] text-neutral-400">Certified authenticity</span>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-24 border-t border-neutral-100">
          <h2 className="text-3xl font-serif mb-12">You May Also Like</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
            {relatedProducts.map((p) => (
              <div key={p.id} className="group">
                <Link to={`/product/${p.id}`}>
                  <div className="aspect-[4/5] overflow-hidden bg-neutral-100 mb-6">
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="text-center">
                    <h3 className="font-serif text-lg mb-2 group-hover:text-gold-600 transition-colors">{p.name}</h3>
                    <p className="text-gold-700 font-bold">${p.price.toLocaleString()}</p>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductDetail;
