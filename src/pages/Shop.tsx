import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useApp } from '../AppContext';
import { motion } from 'motion/react';
import { Filter, ChevronDown, Search } from 'lucide-react';

const Shop: React.FC = () => {
  const { products } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [filteredProducts, setFilteredProducts] = useState(products);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  const categories = ['All', 'Rings', 'Necklaces', 'Earrings', 'Bracelets', 'Mangalsutra'];
  const currentCat = searchParams.get('cat') || 'All';

  useEffect(() => {
    let result = products;

    if (currentCat !== 'All') {
      result = result.filter(p => p.category === currentCat);
    }

    if (searchTerm) {
      result = result.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }

    if (sortBy === 'price-low') {
      result = [...result].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      result = [...result].sort((a, b) => b.price - a.price);
    }

    setFilteredProducts(result);
  }, [products, currentCat, searchTerm, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-8">
        <div>
          <h1 className="text-5xl font-serif mb-4">The Collection</h1>
          <p className="text-neutral-500">Discover our full range of exquisite jewellery pieces.</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
          <div className="relative flex-grow md:flex-grow-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white border border-neutral-200 focus:outline-none focus:border-gold-600 w-full"
            />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-white border border-neutral-200 px-4 py-2 text-sm focus:outline-none focus:border-gold-600"
          >
            <option value="newest">Newest First</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-12">
        {/* Sidebar Filters */}
        <aside className="lg:w-64 space-y-8">
          <div>
            <h3 className="text-sm font-bold tracking-widest uppercase mb-6 flex items-center">
              <Filter className="w-4 h-4 mr-2" /> Categories
            </h3>
            <ul className="space-y-3">
              {categories.map(cat => (
                <li key={cat}>
                  <button
                    onClick={() => setSearchParams(cat === 'All' ? {} : { cat })}
                    className={`text-sm tracking-wide transition-colors ${
                      currentCat === cat ? 'text-gold-600 font-bold' : 'text-neutral-500 hover:text-neutral-900'
                    }`}
                  >
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-8 border-t border-neutral-200">
            <div className="bg-neutral-900 p-6 text-white text-center">
              <h4 className="font-serif text-lg mb-4">Need Help?</h4>
              <p className="text-xs text-neutral-400 mb-6">Our experts are here to assist you in finding the perfect piece.</p>
              <Link to="/contact" className="text-gold-400 text-xs font-bold tracking-widest uppercase border-b border-gold-400 pb-1">
                Contact Us
              </Link>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="flex-grow">
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
              {filteredProducts.map((product) => (
                <motion.div
                  key={product.id}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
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
                      {product.stock <= 0 && (
                        <div className="absolute top-4 left-4 bg-neutral-900 text-white text-[10px] font-bold px-3 py-1 tracking-widest uppercase">
                          Out of Stock
                        </div>
                      )}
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
          ) : (
            <div className="text-center py-24 bg-neutral-50 border border-dashed border-neutral-300">
              <p className="text-neutral-500 italic">No products found matching your criteria.</p>
              <button
                onClick={() => { setSearchParams({}); setSearchTerm(''); }}
                className="mt-4 text-gold-600 font-bold uppercase tracking-widest text-xs"
              >
                Clear All Filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Shop;
