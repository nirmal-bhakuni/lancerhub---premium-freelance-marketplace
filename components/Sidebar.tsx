
import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../App';
import { ICONS } from '../constants';
import { UserRole } from '../types';

const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: ICONS.DASHBOARD },
    { to: '/jobs', label: 'Explore Jobs', icon: ICONS.JOB },
    { to: '/chat', label: 'Messages', icon: ICONS.CHAT },
    { to: '/profile', label: 'Profile', icon: ICONS.USER },
  ];

  if (user?.role === UserRole.CLIENT) {
    navItems.splice(1, 0, { to: '/post-job', label: 'Post a Job', icon: ICONS.PLUS });
  }

  if (user?.role === UserRole.ADMIN) {
    navItems.push({ to: '/admin', label: 'Admin Panel', icon: ICONS.ADMIN });
  }

  return (
    <aside className="w-20 md:w-64 bg-white border-r border-slate-200 hidden sm:flex flex-col p-4">
      <div className="flex-1 flex flex-col gap-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => 
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                isActive 
                ? 'bg-indigo-50 text-indigo-700 font-semibold shadow-sm' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
              }`
            }
          >
            <span className="text-xl md:text-lg">{item.icon}</span>
            <span className="hidden md:block">{item.label}</span>
          </NavLink>
        ))}
      </div>

      <button 
        onClick={logout}
        className="flex items-center gap-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 transition-all mt-auto"
      >
        <span className="text-xl md:text-lg">{ICONS.LOGOUT}</span>
        <span className="hidden md:block font-medium">Log Out</span>
      </button>
    </aside>
  );
};

export default Sidebar;
