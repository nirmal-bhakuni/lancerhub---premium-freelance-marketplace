
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../App';

const Login: React.FC = () => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Simulate network delay
    setTimeout(() => {
      try {
        login(email, password);
      } catch (err: any) {
        setError(err.message || 'Invalid credentials');
      } finally {
        setIsLoading(false);
      }
    }, 800);
  };

  return (
    <div className="max-w-md mx-auto py-16 px-4">
      <div className="text-center mb-10">
        <div className="w-20 h-20 bg-indigo-600 rounded-3xl mx-auto flex items-center justify-center text-white text-4xl shadow-xl shadow-indigo-200 mb-6">
          <i className="fa-solid fa-bolt"></i>
        </div>
        <h1 className="text-3xl font-bold text-slate-900">Welcome Back</h1>
        <p className="text-slate-500 mt-2">Log in to manage your freelance business</p>
      </div>

      <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/50">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl flex items-center gap-2">
            <i className="fa-solid fa-circle-exclamation"></i>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Email Address</label>
            <input
              type="email"
              required
              placeholder="e.g. dev@demo.com"
              className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-bold text-slate-700">Password</label>
              <button type="button" className="text-xs text-indigo-600 font-bold hover:underline">Forgot?</button>
            </div>
            <input
              type="password"
              required
              placeholder="••••••••"
              className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-4 bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all text-lg flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <i className="fa-solid fa-circle-notch animate-spin"></i>
                Authenticating...
              </>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        <div className="mt-8 pt-8 border-t border-slate-100 text-center">
          <p className="text-slate-500 text-sm">
            Don't have an account? <Link to="/signup" className="text-indigo-600 font-bold hover:underline">Create an account</Link>
          </p>
        </div>
      </div>

      <div className="mt-10 p-6 bg-indigo-50 rounded-2xl border border-indigo-100">
        <h4 className="text-xs font-bold text-indigo-800 uppercase tracking-widest mb-3">Demo Credentials:</h4>
        <div className="space-y-2 text-sm text-indigo-700">
          <div className="flex justify-between">
            <span>Freelancer:</span>
            <code className="bg-white px-2 py-0.5 rounded font-bold">dev@demo.com / password123</code>
          </div>
          <div className="flex justify-between">
            <span>Client:</span>
            <code className="bg-white px-2 py-0.5 rounded font-bold">client@demo.com / password123</code>
          </div>
          <div className="flex justify-between">
            <span>Admin:</span>
            <code className="bg-white px-2 py-0.5 rounded font-bold">admin@demo.com / password123</code>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
