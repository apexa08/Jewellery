import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, CartItem, User } from './types';

interface AppContextType {
  products: Product[];
  cart: CartItem[];
  user: User | null;
  isAdmin: boolean;
  loading: boolean;
  refreshCart: () => Promise<void>;
  refreshUser: () => Promise<void>;
  addToCart: (productId: number, quantity: number) => Promise<void>;
  updateCart: (productId: number, quantity: number) => Promise<void>;
  removeFromCart: (productId: number) => Promise<void>;
  login: (user: User) => void;
  logout: () => Promise<void>;
  setAdmin: (val: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchProducts = async () => {
    const res = await fetch('/api/products');
    const data = await res.json();
    setProducts(data);
  };

  const refreshCart = async () => {
    const res = await fetch('/api/cart');
    const data = await res.json();
    setCart(data);
  };

  const refreshUser = async () => {
    const res = await fetch('/api/me');
    const data = await res.json();
    setUser(data.user);
  };

  const addToCart = async (productId: number, quantity: number) => {
    const res = await fetch('/api/cart/add', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, quantity }),
    });
    const data = await res.json();
    setCart(data);
  };

  const updateCart = async (productId: number, quantity: number) => {
    const res = await fetch('/api/cart/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, quantity }),
    });
    const data = await res.json();
    setCart(data);
  };

  const removeFromCart = async (productId: number) => {
    const res = await fetch('/api/cart/remove', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId }),
    });
    const data = await res.json();
    setCart(data);
  };

  const login = (userData: User) => setUser(userData);
  const logout = async () => {
    await fetch('/api/logout');
    setUser(null);
    setIsAdmin(false);
    setCart([]);
  };

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await Promise.all([fetchProducts(), refreshCart(), refreshUser()]);
      setLoading(false);
    };
    init();
  }, []);

  return (
    <AppContext.Provider value={{
      products, cart, user, isAdmin, loading,
      refreshCart, refreshUser, addToCart, updateCart, removeFromCart,
      login, logout, setAdmin: setIsAdmin
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
