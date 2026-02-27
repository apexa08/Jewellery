import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../AppContext';
import { Shield, Lock, User, ArrowRight } from 'lucide-react';

const AdminLogin: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { setAdmin } = useApp();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });

    const data = await res.json();
    if (data.success) {
      setAdmin(true);
      navigate('/admin');
    } else {
      setError('Invalid admin credentials');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="bg-neutral-900 p-12 shadow-2xl relative">
          <div className="absolute top-0 left-0 w-full h-1 gold-gradient"></div>
          
          <div className="text-center mb-12">
            <div className="w-16 h-16 bg-gold-600/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-gold-600/20">
              <Shield className="w-8 h-8 text-gold-500" />
            </div>
            <h1 className="text-3xl font-serif text-white mb-2">Admin Portal</h1>
            <p className="text-neutral-500 text-xs uppercase tracking-widest">Restricted Access Area</p>
          </div>

          {error && (
            <div className="p-4 mb-8 bg-red-900/20 border border-red-900/50 text-red-400 text-xs font-bold tracking-widest uppercase text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
              <input
                required
                type="text"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-10 pr-4 py-4 bg-neutral-800 border border-neutral-700 text-white focus:outline-none focus:border-gold-600"
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
              <input
                required
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-4 bg-neutral-800 border border-neutral-700 text-white focus:outline-none focus:border-gold-600"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gold-600 text-white py-4 font-bold tracking-widest uppercase hover:bg-gold-500 transition-all flex items-center justify-center group"
            >
              {loading ? 'Authenticating...' : 'Enter Dashboard'}
              {!loading && <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
