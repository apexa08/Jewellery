import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, User as UserIcon, LogOut, Menu, X, Instagram, Facebook, Twitter } from 'lucide-react';
import { useApp } from '../AppContext';
import { motion, AnimatePresence } from 'motion/react';
import ChatWidget from './ChatWidget';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { cart, user, logout, isAdmin } = useApp();
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Shop', path: '/shop' },
    { name: 'About', path: '/about' },
    { name: 'Contact', path: '/contact' },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation */}
      <nav className="bg-neutral-900 text-white sticky top-0 z-50 border-b border-gold-800/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            <div className="flex items-center">
              <Link to="/" className="text-2xl font-serif font-bold gold-text-gradient tracking-widest">
                AURA
              </Link>
            </div>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center space-x-8">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`text-sm uppercase tracking-widest hover:text-gold-400 transition-colors ${
                    location.pathname === link.path ? 'text-gold-400' : 'text-neutral-300'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
              {isAdmin && (
                <Link to="/admin" className="text-sm uppercase tracking-widest text-gold-500 hover:text-gold-400">
                  Admin
                </Link>
              )}
            </div>

            <div className="flex items-center space-x-6">
              <Link to="/cart" className="relative group">
                <ShoppingCart className="w-6 h-6 text-neutral-300 group-hover:text-gold-400 transition-colors" />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-gold-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                    {cartCount}
                  </span>
                )}
              </Link>

              {user ? (
                <div className="flex items-center space-x-4">
                  <span className="text-xs text-neutral-400 hidden sm:inline">Hi, {user.name}</span>
                  <button onClick={handleLogout} className="text-neutral-300 hover:text-gold-400 transition-colors">
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <Link to="/login" className="text-neutral-300 hover:text-gold-400 transition-colors">
                  <UserIcon className="w-6 h-6" />
                </Link>
              )}

              <button className="md:hidden text-neutral-300" onClick={() => setIsMenuOpen(!isMenuOpen)}>
                {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-neutral-800 border-t border-gold-800/20"
            >
              <div className="px-4 pt-2 pb-6 space-y-1">
                {navLinks.map((link) => (
                  <Link
                    key={link.name}
                    to={link.path}
                    onClick={() => setIsMenuOpen(false)}
                    className="block px-3 py-4 text-base font-medium text-neutral-300 hover:text-gold-400 border-b border-neutral-700"
                  >
                    {link.name}
                  </Link>
                ))}
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setIsMenuOpen(false)}
                    className="block px-3 py-4 text-base font-medium text-gold-500 hover:text-gold-400 border-b border-neutral-700"
                  >
                    Admin Dashboard
                  </Link>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Main Content */}
      <main className="flex-grow">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-neutral-900 text-white pt-16 pb-8 border-t border-gold-800/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            <div className="space-y-4">
              <h3 className="text-2xl font-serif font-bold gold-text-gradient tracking-widest">AURA</h3>
              <p className="text-neutral-400 text-sm leading-relaxed">
                Crafting timeless elegance since 1990. Our jewellery is a celebration of beauty, heritage, and modern luxury.
              </p>
              <div className="flex space-x-4">
                <Instagram className="w-5 h-5 text-neutral-400 hover:text-gold-400 cursor-pointer" />
                <Facebook className="w-5 h-5 text-neutral-400 hover:text-gold-400 cursor-pointer" />
                <Twitter className="w-5 h-5 text-neutral-400 hover:text-gold-400 cursor-pointer" />
              </div>
            </div>

            <div>
              <h4 className="text-gold-400 font-serif text-lg mb-6">Quick Links</h4>
              <ul className="space-y-3 text-sm text-neutral-400">
                <li><Link to="/shop" className="hover:text-gold-400">Shop All</Link></li>
                <li><Link to="/about" className="hover:text-gold-400">Our Story</Link></li>
                <li><Link to="/contact" className="hover:text-gold-400">Contact Us</Link></li>
                <li><Link to="/login" className="hover:text-gold-400">My Account</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-gold-400 font-serif text-lg mb-6">Categories</h4>
              <ul className="space-y-3 text-sm text-neutral-400">
                <li><Link to="/shop?cat=Rings" className="hover:text-gold-400">Rings</Link></li>
                <li><Link to="/shop?cat=Necklaces" className="hover:text-gold-400">Necklaces</Link></li>
                <li><Link to="/shop?cat=Earrings" className="hover:text-gold-400">Earrings</Link></li>
                <li><Link to="/shop?cat=Bracelets" className="hover:text-gold-400">Bracelets</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-gold-400 font-serif text-lg mb-6">Newsletter</h4>
              <p className="text-neutral-400 text-sm mb-4">Subscribe to receive updates and exclusive offers.</p>
              <div className="flex">
                <input
                  type="email"
                  placeholder="Your email"
                  className="bg-neutral-800 border border-neutral-700 px-4 py-2 text-sm w-full focus:outline-none focus:border-gold-600"
                />
                <button className="bg-gold-600 px-4 py-2 text-sm font-bold hover:bg-gold-500 transition-colors">
                  JOIN
                </button>
              </div>
            </div>
          </div>

          <div className="border-t border-neutral-800 pt-8 text-center text-xs text-neutral-500 tracking-widest uppercase">
            &copy; {new Date().getFullYear()} Aura Jewellery. All Rights Reserved.
          </div>
        </div>
      </footer>
      <ChatWidget />
    </div>
  );
};

export default Layout;
