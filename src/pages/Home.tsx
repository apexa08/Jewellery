import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star, Quote } from 'lucide-react';
import { motion } from 'motion/react';
import { useApp } from '../AppContext';

const Home: React.FC = () => {
  const { products } = useApp();
  const featuredProducts = products.slice(0, 4);

  const categories = [
    { name: 'Rings', image: 'https://picsum.photos/seed/ring-cat/600/800' },
    { name: 'Necklaces', image: 'https://picsum.photos/seed/neck-cat/600/800' },
    { name: 'Earrings', image: 'https://picsum.photos/seed/ear-cat/600/800' },
    { name: 'Bracelets', image: 'https://picsum.photos/seed/brace-cat/600/800' },
  ];

  return (
    <div className="space-y-24 pb-24">
      {/* Hero Section */}
      <section className="relative h-[90vh] flex items-center overflow-hidden bg-neutral-900">
        <div className="absolute inset-0 z-0">
          <img
            src="https://picsum.photos/seed/jewellery-hero/1920/1080?blur=2"
            alt="Luxury Jewellery"
            className="w-full h-full object-cover opacity-40 scale-105 animate-pulse"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-neutral-900 via-neutral-900/60 to-transparent"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-2xl"
          >
            <span className="text-gold-400 uppercase tracking-[0.3em] text-sm font-bold mb-4 block">
              Exquisite Collection
            </span>
            <h1 className="text-6xl md:text-8xl font-serif text-white leading-tight mb-8">
              Timeless <br />
              <span className="gold-text-gradient italic">Elegance</span>
            </h1>
            <p className="text-neutral-300 text-lg mb-10 leading-relaxed max-w-lg">
              Discover our curated selection of fine jewellery, handcrafted with passion and precision to celebrate your most precious moments.
            </p>
            <div className="flex space-x-6">
              <Link
                to="/shop"
                className="bg-gold-600 text-white px-10 py-4 rounded-none font-bold tracking-widest uppercase hover:bg-gold-500 transition-all flex items-center group"
              >
                Shop Now
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                to="/about"
                className="border border-white text-white px-10 py-4 rounded-none font-bold tracking-widest uppercase hover:bg-white hover:text-neutral-900 transition-all"
              >
                Our Story
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured Collection */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-serif mb-4">Featured Collection</h2>
          <div className="w-24 h-1 bg-gold-600 mx-auto mb-6"></div>
          <p className="text-neutral-500 max-w-2xl mx-auto">
            Explore our most loved pieces, chosen for their exceptional craftsmanship and timeless appeal.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {featuredProducts.map((product) => (
            <motion.div
              key={product.id}
              whileHover={{ y: -10 }}
              className="group"
            >
              <Link to={`/product/${product.id}`}>
                <div className="relative aspect-[4/5] overflow-hidden bg-neutral-100 mb-6">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="bg-white text-neutral-900 px-6 py-2 text-xs font-bold tracking-widest uppercase">
                      View Details
                    </span>
                  </div>
                </div>
                <div className="text-center">
                  <span className="text-[10px] uppercase tracking-widest text-neutral-400 mb-2 block">
                    {product.category}
                  </span>
                  <h3 className="font-serif text-lg mb-2 group-hover:text-gold-600 transition-colors">
                    {product.name}
                  </h3>
                  <p className="text-gold-700 font-bold">${product.price.toLocaleString()}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Categories Section */}
      <section className="bg-neutral-900 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {categories.map((cat, idx) => (
              <Link
                key={cat.name}
                to={`/shop?cat=${cat.name}`}
                className={`relative group overflow-hidden h-96 ${idx % 2 === 0 ? 'lg:mt-12' : ''}`}
              >
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110 opacity-70"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
                  <h3 className="text-3xl font-serif mb-4 tracking-wider">{cat.name}</h3>
                  <span className="text-xs uppercase tracking-[0.3em] border-b border-white pb-1 opacity-0 group-hover:opacity-100 transition-all translate-y-4 group-hover:translate-y-0">
                    Explore
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <Quote className="w-12 h-12 text-gold-200 mx-auto mb-8 opacity-50" />
        <div className="relative">
          <p className="text-2xl md:text-3xl font-serif italic text-neutral-700 leading-relaxed mb-10">
            "The attention to detail and the quality of the diamonds exceeded my expectations. Aura Jewellery has become my go-to for all special occasions."
          </p>
          <div className="flex items-center justify-center space-x-1 mb-4">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star key={s} className="w-4 h-4 fill-gold-500 text-gold-500" />
            ))}
          </div>
          <h4 className="text-sm font-bold tracking-widest uppercase text-neutral-900">Alexandra Sterling</h4>
          <span className="text-xs text-neutral-400 uppercase tracking-widest">Verified Customer</span>
        </div>
      </section>

      {/* Newsletter / CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-neutral-100 p-12 md:p-24 text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-32 h-32 border-l-4 border-t-4 border-gold-200/30"></div>
          <div className="absolute bottom-0 right-0 w-32 h-32 border-r-4 border-b-4 border-gold-200/30"></div>
          
          <h2 className="text-4xl font-serif mb-6">Join the Aura Circle</h2>
          <p className="text-neutral-500 max-w-xl mx-auto mb-10">
            Sign up for early access to new collections, exclusive events, and jewellery care tips.
          </p>
          <div className="flex flex-col sm:flex-row justify-center max-w-md mx-auto gap-4">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-grow px-6 py-4 bg-white border border-neutral-200 focus:outline-none focus:border-gold-600"
            />
            <button className="bg-neutral-900 text-white px-8 py-4 font-bold tracking-widest uppercase hover:bg-neutral-800 transition-colors">
              Subscribe
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
