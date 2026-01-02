
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../App';
import { UserRole } from '../types';
import { ICONS } from '../constants';

const Signup: React.FC = () => {
  const { register } = useAuth();
  const [role, setRole] = useState<UserRole | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!role) {
      alert("Please select a role first.");
      return;
    }
    setIsLoading(true);
    
    // Simulate API delay
    setTimeout(() => {
      try {
        register(formData.name, formData.email, formData.password, role);
      } catch (err: any) {
        alert(err.message || "Registration failed");
      } finally {
        setIsLoading(false);
      }
    }, 1000);
  };

  return (
    <div className="max-w-2xl mx-auto py-12 px-4">
      <div className="text-center mb-10">
        <div className="w-16 h-16 bg-indigo-600 rounded-2xl mx-auto flex items-center justify-center text-white text-3xl shadow-xl shadow-indigo-100 mb-6">
          <i className="fa-solid fa-user-plus"></i>
        </div>
        <h1 className="text-3xl font-bold text-slate-900">Create your account</h1>
        <p className="text-slate-500 mt-2">Join LancerHub and start your journey today</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Role Selection */}
        <div>
          <label className="block text-center text-sm font-bold text-slate-700 mb-6 uppercase tracking-widest">
            I want to join as a...
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setRole(UserRole.FREELANCER)}
              className={`p-6 rounded-2xl border-2 text-left transition-all group ${
                role === UserRole.FREELANCER 
                ? 'border-indigo-600 bg-indigo-50/50 ring-4 ring-indigo-50' 
                : 'border-slate-100 bg-white hover:border-indigo-200'
              }`}
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl mb-4 transition-colors ${
                role === UserRole.FREELANCER ? 'bg-indigo-600 text-white' : 'bg-slate-50 text-slate-400 group-hover:text-indigo-500'
              }`}>
                <i className="fa-solid fa-laptop-code"></i>
              </div>
              <h3 className="font-bold text-slate-900 text-lg">Freelancer</h3>
              <p className="text-sm text-slate-500 mt-1">I'm here to find work and build my portfolio.</p>
              {role === UserRole.FREELANCER && (
                <div className="mt-4 text-indigo-600 flex items-center gap-2 text-xs font-bold uppercase tracking-widest">
                  {ICONS.CHECK} Selected
                </div>
              )}
            </button>

            <button
              type="button"
              onClick={() => setRole(UserRole.CLIENT)}
              className={`p-6 rounded-2xl border-2 text-left transition-all group ${
                role === UserRole.CLIENT 
                ? 'border-indigo-600 bg-indigo-50/50 ring-4 ring-indigo-50' 
                : 'border-slate-100 bg-white hover:border-indigo-200'
              }`}
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl mb-4 transition-colors ${
                role === UserRole.CLIENT ? 'bg-indigo-600 text-white' : 'bg-slate-50 text-slate-400 group-hover:text-indigo-500'
              }`}>
                <i className="fa-solid fa-building"></i>
              </div>
              <h3 className="font-bold text-slate-900 text-lg">Client</h3>
              <p className="text-sm text-slate-500 mt-1">I'm here to hire talent for my projects.</p>
              {role === UserRole.CLIENT && (
                <div className="mt-4 text-indigo-600 flex items-center gap-2 text-xs font-bold uppercase tracking-widest">
                  {ICONS.CHECK} Selected
                </div>
              )}
            </button>
          </div>
        </div>

        {/* User Details */}
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Full Name</label>
              <input
                type="text"
                required
                placeholder="Jane Doe"
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Email Address</label>
              <input
                type="email"
                required
                placeholder="jane@example.com"
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                value={formData.email}
                onChange={e => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Password</label>
            <input
              type="password"
              required
              placeholder="••••••••"
              className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
              value={formData.password}
              onChange={e => setFormData({ ...formData, password: e.target.value })}
            />
          </div>

          <button
            type="submit"
            disabled={!role || isLoading}
            className="w-full py-4 bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all text-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Creating Account...' : 'Create Account'}
          </button>
          
          <p className="text-center text-slate-500 text-sm">
            Already have an account? <Link to="/login" className="text-indigo-600 font-bold hover:underline">Log in</Link>
          </p>
        </div>
      </form>
    </div>
  );
};

export default Signup;
