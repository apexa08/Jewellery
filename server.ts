import express from 'express';
import { createServer as createViteServer } from 'vite';
import Database from 'better-sqlite3';
import session from 'express-session';
import path from 'path';
import bcrypt from 'bcryptjs';
import Razorpay from 'razorpay';
import crypto from 'crypto';

const db = new Database('jewellery.db');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_dummy',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'dummy_secret',
});

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    phone TEXT,
    address TEXT
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    price REAL NOT NULL,
    description TEXT,
    image TEXT,
    stock INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    total_amount REAL NOT NULL,
    status TEXT DEFAULT 'Pending',
    payment_status TEXT DEFAULT 'Pending',
    payment_method TEXT DEFAULT 'COD',
    razorpay_order_id TEXT,
    razorpay_payment_id TEXT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    address TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER,
    payment_id TEXT,
    method TEXT,
    amount REAL,
    status TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id)
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER,
    product_id INTEGER,
    quantity INTEGER,
    price REAL,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
  );

  CREATE TABLE IF NOT EXISTS admin (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS chat_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id TEXT NOT NULL,
    sender TEXT NOT NULL, -- 'user' or 'bot'
    message TEXT NOT NULL,
    ip_address TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Seed Admin and Products if empty
const adminCount = db.prepare('SELECT count(*) as count FROM admin').get() as { count: number };
if (adminCount.count === 0) {
  const hashedPassword = bcrypt.hashSync('admin123', 10);
  db.prepare('INSERT INTO admin (username, password) VALUES (?, ?)').run('admin', hashedPassword);
}

const productCount = db.prepare('SELECT count(*) as count FROM products').get() as { count: number };
if (productCount.count === 0) {
  const initialProducts = [
    { name: 'Golden Solitaire Ring', category: 'Rings', price: 1200, description: 'Elegant 18k gold ring with a brilliant solitaire diamond.', image: 'https://picsum.photos/seed/ring1/400/400', stock: 10 },
    { name: 'Pearl Drop Earrings', category: 'Earrings', price: 450, description: 'Classic freshwater pearl earrings with gold accents.', image: 'https://picsum.photos/seed/earring1/400/400', stock: 15 },
    { name: 'Diamond Tennis Bracelet', category: 'Bracelets', price: 2500, description: 'Stunning bracelet featuring a row of sparkling diamonds.', image: 'https://picsum.photos/seed/bracelet1/400/400', stock: 5 },
    { name: 'Emerald Pendant Necklace', category: 'Necklaces', price: 1800, description: 'Deep green emerald pendant on a delicate gold chain.', image: 'https://picsum.photos/seed/necklace1/400/400', stock: 8 },
    { name: 'Traditional Mangalsutra', category: 'Mangalsutra', price: 950, description: 'Exquisite traditional design with black beads and gold.', image: 'https://picsum.photos/seed/mangal1/400/400', stock: 12 },
    { name: 'Rose Gold Band', category: 'Rings', price: 600, description: 'Minimalist rose gold wedding band.', image: 'https://picsum.photos/seed/ring2/400/400', stock: 20 },
  ];

  const insertProduct = db.prepare('INSERT INTO products (name, category, price, description, image, stock) VALUES (?, ?, ?, ?, ?, ?)');
  initialProducts.forEach(p => insertProduct.run(p.name, p.category, p.price, p.description, p.image, p.stock));
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());
  app.use(session({
    secret: 'aura-jewellery-secret',
    resave: false,
    saveUninitialized: true,
    cookie: { 
      secure: false, // Set to true if using HTTPS
      maxAge: 24 * 60 * 60 * 1000 
    }
  }));

  // API Routes
  
  // Auth
  app.post('/api/register', (req, res) => {
    const { name, email, password, phone, address } = req.body;
    try {
      const hashedPassword = bcrypt.hashSync(password, 10);
      const result = db.prepare('INSERT INTO users (name, email, password, phone, address) VALUES (?, ?, ?, ?, ?)').run(name, email, hashedPassword, phone, address);
      res.json({ success: true, userId: result.lastInsertRowid });
    } catch (e) {
      res.status(400).json({ error: 'Email already exists' });
    }
  });

  app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as any;
    if (user && bcrypt.compareSync(password, user.password)) {
      (req.session as any).userId = user.id;
      (req.session as any).userName = user.name;
      res.json({ success: true, user: { id: user.id, name: user.name, email: user.email } });
    } else {
      res.status(401).json({ error: 'Invalid credentials' });
    }
  });

  app.post('/api/admin/login', (req, res) => {
    const { username, password } = req.body;
    const admin = db.prepare('SELECT * FROM admin WHERE username = ?').get(username) as any;
    if (admin && bcrypt.compareSync(password, admin.password)) {
      (req.session as any).isAdmin = true;
      res.json({ success: true });
    } else {
      res.status(401).json({ error: 'Invalid admin credentials' });
    }
  });

  app.get('/api/logout', (req, res) => {
    req.session.destroy(() => {
      res.json({ success: true });
    });
  });

  app.get('/api/me', (req, res) => {
    if ((req.session as any).userId) {
      const user = db.prepare('SELECT id, name, email, phone, address FROM users WHERE id = ?').get((req.session as any).userId);
      res.json({ user });
    } else {
      res.json({ user: null });
    }
  });

  // Products
  app.get('/api/products', (req, res) => {
    const products = db.prepare('SELECT * FROM products').all();
    res.json(products);
  });

  app.get('/api/products/:id', (req, res) => {
    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
    if (product) res.json(product);
    else res.status(404).json({ error: 'Product not found' });
  });

  // Cart (Session-based)
  app.get('/api/cart', (req, res) => {
    const cart = (req.session as any).cart || [];
    res.json(cart);
  });

  app.post('/api/cart/add', (req, res) => {
    const { productId, quantity } = req.body;
    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(productId) as any;
    if (!product) return res.status(404).json({ error: 'Product not found' });

    let cart = (req.session as any).cart || [];
    const existingItem = cart.find((item: any) => item.id === product.id);

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.push({ ...product, quantity });
    }

    (req.session as any).cart = cart;
    res.json(cart);
  });

  app.post('/api/cart/update', (req, res) => {
    const { productId, quantity } = req.body;
    let cart = (req.session as any).cart || [];
    const item = cart.find((item: any) => item.id === productId);
    if (item) {
      item.quantity = quantity;
      if (item.quantity <= 0) {
        cart = cart.filter((i: any) => i.id !== productId);
      }
    }
    (req.session as any).cart = cart;
    res.json(cart);
  });

  app.post('/api/cart/remove', (req, res) => {
    const { productId } = req.body;
    let cart = (req.session as any).cart || [];
    cart = cart.filter((item: any) => item.id !== productId);
    (req.session as any).cart = cart;
    res.json(cart);
  });

  // Checkout
  app.post('/api/razorpay/create-order', (req, res) => {
    const { amount } = req.body;
    const options = {
      amount: Math.round(amount * 100), // amount in the smallest currency unit
      currency: "USD",
      receipt: `receipt_${Date.now()}`,
    };
    razorpay.orders.create(options, (err, order) => {
      if (err) return res.status(500).json({ error: err });
      res.json(order);
    });
  });

  app.post('/api/checkout', (req, res) => {
    const { name, email, phone, address, paymentMethod, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;
    const cart = (req.session as any).cart || [];
    if (cart.length === 0) return res.status(400).json({ error: 'Cart is empty' });

    const totalAmount = cart.reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0);
    const userId = (req.session as any).userId || null;

    // Verify Razorpay Signature if applicable
    if (paymentMethod === 'Razorpay') {
      const generated_signature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'dummy_secret')
        .update(razorpayOrderId + "|" + razorpayPaymentId)
        .digest('hex');

      if (generated_signature !== razorpaySignature) {
        return res.status(400).json({ error: 'Invalid payment signature' });
      }
    }

    const paymentStatus = (paymentMethod === 'Razorpay') ? 'Paid' : 'Pending';

    const insertOrder = db.prepare('INSERT INTO orders (user_id, total_amount, name, email, phone, address, payment_method, payment_status, razorpay_order_id, razorpay_payment_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
    const result = insertOrder.run(userId, totalAmount, name, email, phone, address, paymentMethod, paymentStatus, razorpayOrderId, razorpayPaymentId);
    const orderId = result.lastInsertRowid;

    // Record payment
    db.prepare('INSERT INTO payments (order_id, payment_id, method, amount, status) VALUES (?, ?, ?, ?, ?)').run(
      orderId, 
      razorpayPaymentId || `manual_${Date.now()}`, 
      paymentMethod, 
      totalAmount, 
      paymentStatus
    );

    const insertItem = db.prepare('INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)');
    const updateStock = db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?');

    cart.forEach((item: any) => {
      insertItem.run(orderId, item.id, item.quantity, item.price);
      updateStock.run(item.quantity, item.id);
    });

    (req.session as any).cart = [];
    res.json({ success: true, orderId });
  });

  // Chat API
  app.post('/api/chat', (req, res) => {
    const { message } = req.body;
    const sessionId = req.sessionID;
    const ip = req.ip;

    // Save user message
    db.prepare('INSERT INTO chat_messages (session_id, sender, message, ip_address) VALUES (?, ?, ?, ?)').run(sessionId, 'user', message, ip);

    let botReply = "";
    const lowerMsg = message.toLowerCase();

    if (lowerMsg.includes('price') || lowerMsg.includes('cost')) {
      botReply = "Our jewellery ranges from $400 for minimalist pieces to $5,000+ for premium diamond collections. You can view specific prices on our Shop page.";
    } else if (lowerMsg.includes('delivery') || lowerMsg.includes('shipping')) {
      botReply = "Standard delivery takes 3-5 business days. We offer free express shipping on all orders over $1,000.";
    } else if (lowerMsg.includes('order status') || lowerMsg.includes('track')) {
      const orderIdMatch = message.match(/#?(\d+)/);
      if (orderIdMatch) {
        const orderId = orderIdMatch[1];
        const order = db.prepare('SELECT status FROM orders WHERE id = ?').get(orderId) as any;
        if (order) {
          botReply = `Order #${orderId} is currently: ${order.status}.`;
        } else {
          botReply = `I couldn't find an order with ID #${orderId}. Please double-check your order number.`;
        }
      } else {
        botReply = "Please provide your Order ID (e.g., #101) so I can check the status for you.";
      }
    } else if (lowerMsg.includes('contact') || lowerMsg.includes('phone') || lowerMsg.includes('email')) {
      botReply = "You can reach our concierge team at +1 (800) 123-4567 or email us at concierge@aurajewellery.com.";
    } else if (lowerMsg.includes('return') || lowerMsg.includes('refund')) {
      botReply = "We offer a 30-day hassle-free return policy. Items must be in their original condition with all certificates.";
    } else if (lowerMsg.includes('hi') || lowerMsg.includes('hello') || lowerMsg.includes('hey')) {
      botReply = "Hello! Welcome to Aura Jewellery. How can I assist you today? I can help with pricing, delivery, order status, and more.";
    } else {
      botReply = "I'm sorry, I didn't quite catch that. Would you like to know about our pricing, delivery times, or check an order status?";
    }

    // Save bot reply
    db.prepare('INSERT INTO chat_messages (session_id, sender, message, ip_address) VALUES (?, ?, ?, ?)').run(sessionId, 'bot', botReply, ip);

    res.json({ reply: botReply });
  });

  // Admin Routes
  const isAdmin = (req: any, res: any, next: any) => {
    if ((req.session as any).isAdmin) next();
    else res.status(403).json({ error: 'Unauthorized' });
  };

  app.get('/api/admin/chats', isAdmin, (req, res) => {
    const chats = db.prepare('SELECT * FROM chat_messages ORDER BY created_at DESC').all();
    res.json(chats);
  });

  app.delete('/api/admin/chats/:id', isAdmin, (req, res) => {
    db.prepare('DELETE FROM chat_messages WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  });

  app.get('/api/admin/stats', isAdmin, (req, res) => {
    const totalOrders = db.prepare('SELECT count(*) as count FROM orders').get() as any;
    const totalProducts = db.prepare('SELECT count(*) as count FROM products').get() as any;
    const totalUsers = db.prepare('SELECT count(*) as count FROM users').get() as any;
    const totalRevenue = db.prepare('SELECT sum(total_amount) as sum FROM orders').get() as any;
    res.json({ 
      totalOrders: totalOrders.count, 
      totalProducts: totalProducts.count,
      totalUsers: totalUsers.count,
      totalRevenue: totalRevenue.sum || 0
    });
  });

  app.get('/api/admin/orders/:id', isAdmin, (req, res) => {
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id) as any;
    if (!order) return res.status(404).json({ error: 'Order not found' });
    
    const items = db.prepare(`
      SELECT oi.*, p.name as product_name, p.image as product_image 
      FROM order_items oi 
      JOIN products p ON oi.product_id = p.id 
      WHERE oi.order_id = ?
    `).all(req.params.id);
    
    res.json({ ...order, items });
  });

  app.post('/api/admin/logout', (req, res) => {
    (req.session as any).isAdmin = false;
    res.json({ success: true });
  });

  app.get('/api/admin/orders', isAdmin, (req, res) => {
    const orders = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all();
    res.json(orders);
  });

  app.post('/api/admin/products', isAdmin, (req, res) => {
    const { name, category, price, description, image, stock } = req.body;
    db.prepare('INSERT INTO products (name, category, price, description, image, stock) VALUES (?, ?, ?, ?, ?, ?)').run(name, category, price, description, image, stock);
    res.json({ success: true });
  });

  app.put('/api/admin/products/:id', isAdmin, (req, res) => {
    const { name, category, price, description, image, stock } = req.body;
    db.prepare('UPDATE products SET name = ?, category = ?, price = ?, description = ?, image = ?, stock = ? WHERE id = ?').run(name, category, price, description, image, stock, req.params.id);
    res.json({ success: true });
  });

  app.delete('/api/admin/products/:id', isAdmin, (req, res) => {
    db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  });

  app.post('/api/admin/orders/:id/status', isAdmin, (req, res) => {
    const { status } = req.body;
    db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, req.params.id);
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static('dist'));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve('dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
