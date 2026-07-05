import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Logo } from '../layouts/MainLayout';
import { Mail, Lock, LogIn, AlertCircle } from 'lucide-react';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    const result = await login(email, password);
    setSubmitting(false);

    if (result.success) {
      if (result.user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } else {
      setErrorMsg(result.message);
    }
  };

  const handleQuickFill = (role) => {
    if (role === 'admin') {
      setEmail('admin@printarcus.com');
      setPassword('admin123');
    } else {
      setEmail('customer@printarcus.com');
      setPassword('customer123');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-grid-pattern px-4">
      <div className="glass max-w-md w-full rounded-3xl p-8 shadow-premium bg-white/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
        
        {/* Header */}
        <div className="text-center mb-8">
          <Logo className="h-10 w-10 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Welcome Back</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">Sign in to manage prints and view orders</p>
        </div>

        {errorMsg && (
          <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 p-4 rounded-2xl flex items-center gap-3 text-red-650 dark:text-red-400 text-xs mb-6">
            <AlertCircle size={16} className="shrink-0 text-red-500" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <Mail size={16} />
              </span>
              <input 
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="customer@printarcus.com"
                className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-primary dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <Lock size={16} />
              </span>
              <input 
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-primary dark:text-white"
              />
            </div>
          </div>

          <div className="flex justify-between items-center text-xs">
            <label className="flex items-center gap-2 text-slate-650 dark:text-slate-450 cursor-pointer">
              <input type="checkbox" className="rounded text-primary focus:ring-primary border-slate-300 dark:border-slate-850" />
              Remember device
            </label>
            <a href="#" onClick={(e) => { e.preventDefault(); alert("Mock forgotten password UI: Please click 'Quick Fill' to login without password resets."); }} className="text-primary-500 hover:underline">Forgot password?</a>
          </div>

          <button 
            type="submit" 
            disabled={submitting}
            className="btn-primary w-full py-3 text-sm font-semibold flex items-center justify-center gap-2 mt-6"
          >
            {submitting ? 'Authenticating...' : 'Sign In'}
            <LogIn size={16} />
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
          New to PrintArcus?{' '}
          <Link to="/register" className="text-primary-500 font-semibold hover:underline">Create an account</Link>
        </div>

        {/* Quick Fill credentials boxes */}
        <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 text-center">
          <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block mb-4">Quick Testing Accounts</span>
          <div className="grid grid-cols-2 gap-3">
            <button 
              onClick={() => handleQuickFill('customer')}
              className="py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-850 text-[11px] text-slate-600 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors font-medium"
            >
              Fill Customer
            </button>
            <button 
              onClick={() => handleQuickFill('admin')}
              className="py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-850 text-[11px] text-slate-600 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors font-medium"
            >
              Fill Admin (CEO)
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Login;
