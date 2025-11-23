import React, { useState } from 'react';
import { useAuth } from '../services/authContext';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { KeyRound, Mail, BarChart3, ArrowLeft } from 'lucide-react';

export const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Failed to login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="glass-card max-w-md w-full space-y-8 p-10 rounded-2xl shadow-2xl animate-fade-in-up relative">
        <Link to="/welcome" className="absolute top-6 left-6 text-slate-400 hover:text-slate-700 transition-colors">
            <ArrowLeft className="w-5 h-5" />
        </Link>

        <div className="text-center">
          <div className="bg-primary-50 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm transform rotate-3">
            <BarChart3 className="w-8 h-8 text-primary-600" />
          </div>
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Welcome Back</h2>
          <p className="mt-2 text-slate-500">Access your dashboard</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 p-4 rounded-xl animate-slide-in">
            <p className="text-sm text-red-600 font-medium text-center">{error}</p>
          </div>
        )}

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-slate-700 mb-1.5 ml-1">
                Email Address
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-slate-400 group-focus-within:text-primary-500 transition-colors" />
                </div>
                <input
                  id="email"
                  type="email"
                  required
                  className="block w-full pl-11 pr-4 py-3.5 bg-white border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-primary-100 focus:border-primary-500 transition-all shadow-sm"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>
          </div>
          
          <div className="bg-slate-50 rounded-lg p-3 border border-slate-100 text-xs text-slate-500 text-center">
             Tip: Use <strong className="text-slate-700">admin@example.com</strong> for Admin View
          </div>

          <Button type="submit" className="w-full py-3.5 text-lg shadow-lg shadow-primary-500/30 hover:shadow-primary-500/50" size="lg" isLoading={loading}>
            Sign In
          </Button>

          <div className="text-center pt-2">
            <p className="text-sm text-slate-500">
              New here?{' '}
              <Link to="/register" className="font-semibold text-primary-600 hover:text-primary-500 hover:underline">
                Create an account
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};