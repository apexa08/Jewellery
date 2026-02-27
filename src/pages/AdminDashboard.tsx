import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../AppContext';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingBag, 
  Plus, 
  Edit2, 
  Trash2, 
  TrendingUp, 
  Users, 
  XCircle,
  Eye,
  LogOut,
  Search,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  MessageCircle
} from 'lucide-react';
import { Order, Product } from '../types';

interface OrderDetail extends Order {
  items: any[];
}

const AdminDashboard: React.FC = () => {
  const { isAdmin, products, setAdmin } = useApp();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'stats' | 'products' | 'orders' | 'chats'>('stats');
  const [stats, setStats] = useState({ totalOrders: 0, totalProducts: 0, totalUsers: 0, totalRevenue: 0 });
  const [orders, setOrders] = useState<Order[]>([]);
  const [chats, setChats] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<OrderDetail | null>(null);
  const [productSearch, setProductSearch] = useState('');
  const [orderSearch, setOrderSearch] = useState('');
  
  // Pagination
  const [productPage, setProductPage] = useState(1);
  const itemsPerPage = 8;

  useEffect(() => {
    if (!isAdmin) {
      navigate('/admin-login');
      return;
    }

    const fetchData = async () => {
      const [statsRes, ordersRes, chatsRes] = await Promise.all([
        fetch('/api/admin/stats'),
        fetch('/api/admin/orders'),
        fetch('/api/admin/chats')
      ]);
      setStats(await statsRes.json());
      setOrders(await ordersRes.json());
      setChats(await chatsRes.json());
    };
    fetchData();
  }, [isAdmin, navigate]);

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const method = editingProduct?.id ? 'PUT' : 'POST';
    const url = editingProduct?.id ? `/api/admin/products/${editingProduct.id}` : '/api/admin/products';
    
    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editingProduct),
    });
    
    setIsModalOpen(false);
    setEditingProduct(null);
    window.location.reload();
  };

  const deleteProduct = async (id: number) => {
    if (confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
      await fetch(`/api/admin/products/${id}`, { method: 'DELETE' });
      window.location.reload();
    }
  };

  const updateOrderStatus = async (id: number, status: string) => {
    await fetch(`/api/admin/orders/${id}/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    const res = await fetch('/api/admin/orders');
    setOrders(await res.json());
    if (selectedOrder && selectedOrder.id === id) {
      setSelectedOrder({ ...selectedOrder, status });
    }
  };

  const viewOrderDetails = async (id: number) => {
    const res = await fetch(`/api/admin/orders/${id}`);
    const data = await res.json();
    setSelectedOrder(data);
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    setAdmin(false);
    navigate('/admin-login');
  };

  if (!isAdmin) return null;

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(productSearch.toLowerCase()) || 
    p.category.toLowerCase().includes(productSearch.toLowerCase())
  );

  const paginatedProducts = filteredProducts.slice((productPage - 1) * itemsPerPage, productPage * itemsPerPage);
  const totalProductPages = Math.ceil(filteredProducts.length / itemsPerPage);

  const filteredOrders = orders.filter(o => 
    o.name.toLowerCase().includes(orderSearch.toLowerCase()) || 
    o.email.toLowerCase().includes(orderSearch.toLowerCase()) ||
    o.id.toString().includes(orderSearch)
  );

  return (
    <div className="min-h-screen bg-neutral-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-neutral-900 text-white flex flex-col sticky top-0 h-screen">
        <div className="p-8">
          <h2 className="text-xl font-serif gold-text-gradient tracking-widest font-bold">AURA ADMIN</h2>
        </div>
        
        <nav className="flex-grow px-4 space-y-2">
          <button
            onClick={() => setActiveTab('stats')}
            className={`w-full flex items-center space-x-4 px-4 py-3 text-xs tracking-widest uppercase transition-all duration-200 rounded-lg ${activeTab === 'stats' ? 'bg-gold-600 text-white shadow-lg shadow-gold-600/20' : 'text-neutral-400 hover:text-white hover:bg-neutral-800'}`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Dashboard</span>
          </button>
          <button
            onClick={() => setActiveTab('products')}
            className={`w-full flex items-center space-x-4 px-4 py-3 text-xs tracking-widest uppercase transition-all duration-200 rounded-lg ${activeTab === 'products' ? 'bg-gold-600 text-white shadow-lg shadow-gold-600/20' : 'text-neutral-400 hover:text-white hover:bg-neutral-800'}`}
          >
            <Package className="w-4 h-4" />
            <span>Inventory</span>
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`w-full flex items-center space-x-4 px-4 py-3 text-xs tracking-widest uppercase transition-all duration-200 rounded-lg ${activeTab === 'orders' ? 'bg-gold-600 text-white shadow-lg shadow-gold-600/20' : 'text-neutral-400 hover:text-white hover:bg-neutral-800'}`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Orders</span>
          </button>
          <button
            onClick={() => setActiveTab('chats')}
            className={`w-full flex items-center space-x-4 px-4 py-3 text-xs tracking-widest uppercase transition-all duration-200 rounded-lg ${activeTab === 'chats' ? 'bg-gold-600 text-white shadow-lg shadow-gold-600/20' : 'text-neutral-400 hover:text-white hover:bg-neutral-800'}`}
          >
            <MessageCircle className="w-4 h-4" />
            <span>Support</span>
          </button>
        </nav>

        <div className="p-4 border-t border-neutral-800">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center space-x-4 px-4 py-3 text-xs tracking-widest uppercase text-red-400 hover:text-red-300 hover:bg-red-900/10 transition-all rounded-lg"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-grow p-12 overflow-y-auto">
        {activeTab === 'stats' && (
          <div className="space-y-12">
            <div className="flex justify-between items-end">
              <div>
                <h1 className="text-4xl font-serif mb-2">Dashboard Overview</h1>
                <p className="text-neutral-500 text-sm">Welcome back to your luxury management suite.</p>
              </div>
              <div className="text-right">
                <p className="text-xs uppercase tracking-widest text-neutral-400 mb-1">Current Date</p>
                <p className="text-sm font-bold">{new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              <div className="bg-white p-8 border border-neutral-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-3 bg-gold-50 rounded-lg">
                    <TrendingUp className="w-6 h-6 text-gold-600" />
                  </div>
                </div>
                <p className="text-xs uppercase tracking-widest text-neutral-400 mb-1">Total Revenue</p>
                <h3 className="text-3xl font-bold">${stats.totalRevenue.toLocaleString()}</h3>
              </div>
              <div className="bg-white p-8 border border-neutral-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <ShoppingBag className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
                <p className="text-xs uppercase tracking-widest text-neutral-400 mb-1">Total Orders</p>
                <h3 className="text-3xl font-bold">{stats.totalOrders}</h3>
              </div>
              <div className="bg-white p-8 border border-neutral-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-3 bg-emerald-50 rounded-lg">
                    <Package className="w-6 h-6 text-emerald-600" />
                  </div>
                </div>
                <p className="text-xs uppercase tracking-widest text-neutral-400 mb-1">Products</p>
                <h3 className="text-3xl font-bold">{stats.totalProducts}</h3>
              </div>
              <div className="bg-white p-8 border border-neutral-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-3 bg-purple-50 rounded-lg">
                    <Users className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
                <p className="text-xs uppercase tracking-widest text-neutral-400 mb-1">Total Users</p>
                <h3 className="text-3xl font-bold">{stats.totalUsers}</h3>
              </div>
            </div>

            <div className="bg-white border border-neutral-100 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-neutral-100 flex justify-between items-center">
                <h3 className="text-lg font-serif">Recent Orders</h3>
                <button onClick={() => setActiveTab('orders')} className="text-xs font-bold text-gold-600 uppercase tracking-widest hover:text-gold-700">View All</button>
              </div>
              <table className="w-full text-left">
                <thead className="bg-neutral-50 border-b border-neutral-100">
                  <tr>
                    <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-neutral-400">Order ID</th>
                    <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-neutral-400">Customer</th>
                    <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-neutral-400">Amount</th>
                    <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-neutral-400">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {orders.slice(0, 5).map((o) => (
                    <tr key={o.id} className="hover:bg-neutral-50 transition-colors cursor-pointer" onClick={() => viewOrderDetails(o.id)}>
                      <td className="px-6 py-4 text-sm font-bold">#{o.id}</td>
                      <td className="px-6 py-4 text-sm">{o.name}</td>
                      <td className="px-6 py-4 text-sm font-bold">${o.total_amount.toLocaleString()}</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                          o.status === 'Delivered' ? 'bg-emerald-50 text-emerald-600' : 
                          o.status === 'Cancelled' ? 'bg-red-50 text-red-600' : 
                          'bg-gold-50 text-gold-600'
                        }`}>
                          {o.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'products' && (
          <div className="space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <h1 className="text-4xl font-serif">Inventory</h1>
              <div className="flex items-center space-x-4 w-full md:w-auto">
                <div className="relative flex-grow md:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input 
                    type="text" 
                    placeholder="Search products..." 
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-white border border-neutral-200 focus:outline-none focus:border-gold-600 text-sm"
                  />
                </div>
                <button
                  onClick={() => { setEditingProduct({}); setIsModalOpen(true); }}
                  className="bg-neutral-900 text-white px-6 py-2 text-xs font-bold tracking-widest uppercase flex items-center hover:bg-neutral-800 flex-shrink-0"
                >
                  <Plus className="w-4 h-4 mr-2" /> Add New
                </button>
              </div>
            </div>

            <div className="bg-white border border-neutral-100 shadow-sm overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-neutral-50 border-b border-neutral-100">
                  <tr>
                    <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-neutral-400">Product</th>
                    <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-neutral-400">Category</th>
                    <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-neutral-400">Price</th>
                    <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-neutral-400">Stock</th>
                    <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-neutral-400 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {paginatedProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-neutral-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-4">
                          <img src={p.image} alt="" className="w-12 h-12 object-cover rounded border border-neutral-100" />
                          <span className="text-sm font-bold">{p.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-neutral-500">{p.category}</td>
                      <td className="px-6 py-4 text-sm font-bold">${p.price.toLocaleString()}</td>
                      <td className="px-6 py-4 text-sm">
                        <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${p.stock > 5 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                          {p.stock} units
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button onClick={() => { setEditingProduct(p); setIsModalOpen(true); }} className="p-2 text-neutral-400 hover:text-gold-600 transition-colors"><Edit2 className="w-4 h-4" /></button>
                        <button onClick={() => deleteProduct(p.id)} className="p-2 text-neutral-400 hover:text-red-600 transition-colors"><Trash2 className="w-4 h-4" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              
              {/* Pagination */}
              {totalProductPages > 1 && (
                <div className="p-6 bg-neutral-50 border-t border-neutral-100 flex justify-between items-center">
                  <p className="text-xs text-neutral-400">Showing {(productPage-1)*itemsPerPage + 1} to {Math.min(productPage*itemsPerPage, filteredProducts.length)} of {filteredProducts.length} products</p>
                  <div className="flex space-x-2">
                    <button 
                      disabled={productPage === 1}
                      onClick={() => setProductPage(p => p - 1)}
                      className="p-2 border border-neutral-200 rounded hover:bg-white disabled:opacity-50 transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button 
                      disabled={productPage === totalProductPages}
                      onClick={() => setProductPage(p => p + 1)}
                      className="p-2 border border-neutral-200 rounded hover:bg-white disabled:opacity-50 transition-colors"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <h1 className="text-4xl font-serif">Orders</h1>
              <div className="relative w-full md:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                <input 
                  type="text" 
                  placeholder="Search orders..." 
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-white border border-neutral-200 focus:outline-none focus:border-gold-600 text-sm"
                />
              </div>
            </div>

            <div className="bg-white border border-neutral-100 shadow-sm overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-neutral-50 border-b border-neutral-100">
                  <tr>
                    <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-neutral-400">Order ID</th>
                    <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-neutral-400">Customer</th>
                    <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-neutral-400">Payment</th>
                    <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-neutral-400">Amount</th>
                    <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-neutral-400">Status</th>
                    <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-neutral-400 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {filteredOrders.map((o) => (
                    <tr key={o.id} className="hover:bg-neutral-50 transition-colors">
                      <td className="px-6 py-4 text-sm font-bold">#{o.id}</td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-bold">{o.name}</div>
                        <div className="text-[10px] text-neutral-400">{o.email}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-xs font-bold">{o.payment_method}</div>
                        <div className={`text-[10px] uppercase tracking-widest ${o.payment_status === 'Paid' ? 'text-emerald-600' : 'text-gold-600'}`}>{o.payment_status}</div>
                      </td>
                      <td className="px-6 py-4 text-sm font-bold">${o.total_amount.toLocaleString()}</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                          o.status === 'Delivered' ? 'bg-emerald-50 text-emerald-600' : 
                          o.status === 'Cancelled' ? 'bg-red-50 text-red-600' : 
                          'bg-gold-50 text-gold-600'
                        }`}>
                          {o.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <button onClick={() => viewOrderDetails(o.id)} className="p-2 text-neutral-400 hover:text-gold-600 transition-colors"><Eye className="w-4 h-4" /></button>
                          <select
                            value={o.status}
                            onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                            className="text-xs bg-neutral-100 border-none px-2 py-1 focus:ring-0 rounded"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Processing">Processing</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        {activeTab === 'chats' && (
          <div className="space-y-8">
            <h1 className="text-4xl font-serif">Chat History</h1>
            <div className="bg-white border border-neutral-100 shadow-sm overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-neutral-50 border-b border-neutral-100">
                  <tr>
                    <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-neutral-400">Date</th>
                    <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-neutral-400">Sender</th>
                    <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-neutral-400">Message</th>
                    <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-neutral-400">IP Address</th>
                    <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-neutral-400 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {chats.map((c) => (
                    <tr key={c.id} className="hover:bg-neutral-50 transition-colors">
                      <td className="px-6 py-4 text-xs text-neutral-500">{new Date(c.created_at).toLocaleString()}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-widest ${c.sender === 'bot' ? 'bg-gold-50 text-gold-600' : 'bg-blue-50 text-blue-600'}`}>
                          {c.sender}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm max-w-md truncate">{c.message}</td>
                      <td className="px-6 py-4 text-xs font-mono text-neutral-400">{c.ip_address}</td>
                      <td className="px-6 py-4 text-right">
                        <button 
                          onClick={async () => {
                            if (confirm('Delete this message?')) {
                              await fetch(`/api/admin/chats/${c.id}`, { method: 'DELETE' });
                              setChats(chats.filter(chat => chat.id !== c.id));
                            }
                          }}
                          className="p-2 text-neutral-400 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-2xl p-10 shadow-2xl relative">
            <button onClick={() => setIsModalOpen(false)} className="absolute top-6 right-6 text-neutral-400 hover:text-neutral-900"><XCircle className="w-6 h-6" /></button>
            <h2 className="text-3xl font-serif mb-8">{editingProduct?.id ? 'Edit Product' : 'Add New Product'}</h2>
            <form onSubmit={handleProductSubmit} className="grid grid-cols-2 gap-6">
              <div className="col-span-2">
                <label className="block text-[10px] uppercase tracking-widest text-neutral-400 mb-2">Product Name</label>
                <input required type="text" value={editingProduct?.name || ''} onChange={(e) => setEditingProduct({...editingProduct, name: e.target.value})} className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 focus:outline-none focus:border-gold-600" />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-neutral-400 mb-2">Category</label>
                <select required value={editingProduct?.category || ''} onChange={(e) => setEditingProduct({...editingProduct, category: e.target.value})} className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 focus:outline-none focus:border-gold-600">
                  <option value="">Select Category</option>
                  <option value="Rings">Rings</option>
                  <option value="Necklaces">Necklaces</option>
                  <option value="Earrings">Earrings</option>
                  <option value="Bracelets">Bracelets</option>
                  <option value="Mangalsutra">Mangalsutra</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-neutral-400 mb-2">Price ($)</label>
                <input required type="number" value={editingProduct?.price || ''} onChange={(e) => setEditingProduct({...editingProduct, price: Number(e.target.value)})} className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 focus:outline-none focus:border-gold-600" />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-neutral-400 mb-2">Stock Quantity</label>
                <input required type="number" value={editingProduct?.stock || ''} onChange={(e) => setEditingProduct({...editingProduct, stock: Number(e.target.value)})} className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 focus:outline-none focus:border-gold-600" />
              </div>
              <div className="col-span-2">
                <label className="block text-[10px] uppercase tracking-widest text-neutral-400 mb-2">Image URL</label>
                <div className="flex space-x-4">
                  <input required type="text" value={editingProduct?.image || ''} onChange={(e) => setEditingProduct({...editingProduct, image: e.target.value})} className="flex-grow px-4 py-3 bg-neutral-50 border border-neutral-200 focus:outline-none focus:border-gold-600" />
                  {editingProduct?.image && <img src={editingProduct.image} alt="Preview" className="w-12 h-12 object-cover rounded border border-neutral-100" />}
                </div>
              </div>
              <div className="col-span-2">
                <label className="block text-[10px] uppercase tracking-widest text-neutral-400 mb-2">Description</label>
                <textarea rows={4} value={editingProduct?.description || ''} onChange={(e) => setEditingProduct({...editingProduct, description: e.target.value})} className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 focus:outline-none focus:border-gold-600"></textarea>
              </div>
              <button type="submit" className="col-span-2 bg-neutral-900 text-white py-4 font-bold tracking-widest uppercase hover:bg-neutral-800 transition-all">
                {editingProduct?.id ? 'Update Product' : 'Create Product'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-3xl p-10 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button onClick={() => setSelectedOrder(null)} className="absolute top-6 right-6 text-neutral-400 hover:text-neutral-900"><XCircle className="w-6 h-6" /></button>
            
            <div className="flex justify-between items-start mb-8 border-b border-neutral-100 pb-6">
              <div>
                <h2 className="text-3xl font-serif mb-2">Order #{selectedOrder.id}</h2>
                <p className="text-xs text-neutral-400 uppercase tracking-widest">Placed on {new Date(selectedOrder.created_at).toLocaleString()}</p>
              </div>
              <div className="text-right">
                <span className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest ${
                  selectedOrder.status === 'Delivered' ? 'bg-emerald-50 text-emerald-600' : 
                  selectedOrder.status === 'Cancelled' ? 'bg-red-50 text-red-600' : 
                  'bg-gold-50 text-gold-600'
                }`}>
                  {selectedOrder.status}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-12">
              <div>
                <h4 className="text-[10px] uppercase tracking-widest text-neutral-400 mb-4 font-bold">Customer Details</h4>
                <div className="space-y-2">
                  <p className="text-sm font-bold">{selectedOrder.name}</p>
                  <p className="text-sm text-neutral-600">{selectedOrder.email}</p>
                  <p className="text-sm text-neutral-600">{selectedOrder.phone}</p>
                  <p className="text-sm text-neutral-600 whitespace-pre-line">{selectedOrder.address}</p>
                </div>
              </div>
              <div>
                <h4 className="text-[10px] uppercase tracking-widest text-neutral-400 mb-4 font-bold">Payment Information</h4>
                <div className="space-y-2">
                  <p className="text-sm font-bold">{selectedOrder.payment_method}</p>
                  <p className="text-sm text-neutral-600">Status: <span className="font-bold text-gold-600">{selectedOrder.payment_status}</span></p>
                  {selectedOrder.razorpay_payment_id && (
                    <p className="text-[10px] text-neutral-400 font-mono">ID: {selectedOrder.razorpay_payment_id}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-6 mb-12">
              <h4 className="text-[10px] uppercase tracking-widest text-neutral-400 mb-4 font-bold">Order Items</h4>
              <div className="divide-y divide-neutral-100 border-t border-b border-neutral-100">
                {selectedOrder.items.map((item: any) => (
                  <div key={item.id} className="py-4 flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <img src={item.product_image} alt="" className="w-12 h-12 object-cover rounded" />
                      <div>
                        <p className="text-sm font-bold">{item.product_name}</p>
                        <p className="text-xs text-neutral-400">Qty: {item.quantity} x ${item.price.toLocaleString()}</p>
                      </div>
                    </div>
                    <p className="text-sm font-bold">${(item.quantity * item.price).toLocaleString()}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-between items-center bg-neutral-50 p-6 rounded-lg">
              <div className="flex items-center space-x-4">
                <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Update Status:</label>
                <select
                  value={selectedOrder.status}
                  onChange={(e) => updateOrderStatus(selectedOrder.id, e.target.value)}
                  className="text-xs bg-white border border-neutral-200 px-4 py-2 rounded focus:ring-0"
                >
                  <option value="Pending">Pending</option>
                  <option value="Processing">Processing</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
              <div className="text-right">
                <p className="text-xs text-neutral-400 uppercase tracking-widest mb-1">Total Amount</p>
                <p className="text-2xl font-bold text-gold-700">${selectedOrder.total_amount.toLocaleString()}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
