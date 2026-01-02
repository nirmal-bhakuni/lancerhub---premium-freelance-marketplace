
import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../App';
import { APP_NAME, ICONS } from '../constants';

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();

  return (
    <nav className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-slate-200 z-50 px-4 md:px-8 flex items-center justify-between shadow-sm">
      <Link to="/" className="flex items-center gap-2">
        <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white shadow-indigo-200 shadow-lg">
          <i className="fa-solid fa-bolt text-xl"></i>
        </div>
        <span className="text-xl font-bold tracking-tight text-slate-800">{APP_NAME}</span>
      </Link>

      <div className="flex items-center gap-4 md:gap-6">
        <Link to="/jobs" className="text-slate-600 hover:text-indigo-600 font-medium text-sm md:text-base">Browse Jobs</Link>
        
        {user ? (
          <div className="flex items-center gap-4 border-l pl-4 border-slate-200">
             <Link to="/chat" className="text-slate-500 hover:text-indigo-600 relative p-2">
                {ICONS.CHAT}
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
             </Link>
             <div className="hidden md:flex flex-col items-end mr-2">
               <span className="text-xs font-semibold text-slate-800 leading-none">{user.name}</span>
               <span className="text-[10px] text-slate-500 uppercase tracking-widest">{user.role}</span>
             </div>
             <img 
               src={user.avatar} 
               alt={user.name} 
               className="w-10 h-10 rounded-full object-cover border-2 border-slate-100 hover:border-indigo-400 transition-colors cursor-pointer"
               title="View Profile"
             />
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link to="/login" className="px-5 py-2 text-indigo-600 font-semibold hover:bg-indigo-50 rounded-lg transition-colors">Login</Link>
            <Link to="/signup" className="px-5 py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-all shadow-md">Sign Up</Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
