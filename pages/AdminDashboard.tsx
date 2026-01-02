
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { mockApi } from '../services/mockApi';
import { User, UserRole, Job, Transaction } from '../types';
import { ICONS, CURRENCY } from '../constants';
import { useAuth } from '../App';

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user: currentUser, refreshUser } = useAuth();
  const [activeTab, setActiveTab] = useState<'users' | 'jobs' | 'transactions'>('users');
  const [stats, setStats] = useState(mockApi.getStats());
  const [users, setUsers] = useState<User[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filterRole, setFilterRole] = useState<'all' | UserRole>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    refreshData();
  }, [activeTab]);

  const refreshData = async () => {
    setIsRefreshing(true);
    await new Promise(resolve => setTimeout(resolve, 300));
    setUsers(mockApi.getAllUsers());
    setJobs(mockApi.getJobs());
    setTransactions(mockApi.getAllTransactions());
    setStats(mockApi.getStats());
    setIsRefreshing(false);
  };

  const toggleSuspend = (id: string) => {
    const userToMod = users.find(u => u.id === id);
    if (!userToMod) return;

    if (id === currentUser?.id) {
      alert("Self-suspension is disabled to prevent system lockout.");
      return;
    }

    const action = userToMod.isSuspended ? 'unsuspend' : 'suspend';
    if (confirm(`Are you sure you want to ${action} account: ${userToMod.name} (${userToMod.email})?`)) {
      try {
        mockApi.suspendUser(id);
        
        // Refresh master list immediately
        const allUsers = mockApi.getAllUsers();
        setUsers(allUsers);
        setStats(mockApi.getStats());
        
        // If the suspended user is in another tab, this triggers their 'storage' listener
        if (id === currentUser?.id) {
          refreshUser();
        }
      } catch (err) {
        alert("Action failed. System logs indicate a permission error.");
      }
    }
  };

  const filteredUsers = users
    .filter(u => filterRole === 'all' || u.role === filterRole)
    .filter(u => 
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      u.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-10 px-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <span className="text-indigo-600">{ICONS.ADMIN}</span>
            Admin Command Center
          </h1>
          <p className="text-slate-500 font-medium">Global platform governance, financial auditing, and user management.</p>
        </div>
        <div className="flex items-center gap-4">
           {isRefreshing && <span className="text-xs font-bold text-indigo-600 animate-pulse">Syncing...</span>}
           <div className="flex items-center gap-3 bg-white px-5 py-3 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex gap-1">
                 <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                 <span className="w-2 h-2 bg-green-500/40 rounded-full"></span>
              </div>
              <span className="text-xs font-bold text-slate-600 uppercase tracking-widest">System Health: Optimal</span>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Platform Users', val: stats.totalUsers, icon: ICONS.USER, color: 'blue', trend: '+5.4%' },
          { label: 'Open Opportunities', val: stats.totalJobs, icon: ICONS.JOB, color: 'indigo', trend: '+12%' },
          { label: 'Active Contracts', val: stats.activeContracts, icon: ICONS.CHECK, color: 'emerald', trend: '+8%' },
          { label: 'Escrow Volume', val: `${CURRENCY}${stats.totalEscrow.toLocaleString()}`, icon: ICONS.PAYMENT, color: 'purple', trend: '+22%' },
        ].map(s => (
          <div key={s.label} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 transition-all group relative overflow-hidden">
            <div className={`absolute -right-4 -bottom-4 w-20 h-20 rounded-full bg-slate-50/50 group-hover:scale-150 transition-transform duration-700`}></div>
            <div className="flex items-center justify-between mb-4 relative z-10">
              <div className="w-12 h-12 bg-indigo-600 text-white rounded-2xl flex items-center justify-center text-xl shadow-lg">
                {s.icon}
              </div>
              <span className="text-[10px] font-black px-2 py-1 bg-slate-50 text-indigo-600 rounded-lg">
                {s.trend}
              </span>
            </div>
            <div className="relative z-10">
              <div className="text-3xl font-black text-slate-900">{s.val}</div>
              <div className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-2xl shadow-slate-200/40 overflow-hidden">
        <div className="flex flex-wrap border-b border-slate-100 bg-slate-50/50 p-2">
          {[
            { id: 'users', label: 'User Directory', icon: ICONS.USER },
            { id: 'jobs', label: 'Global Job Ledger', icon: ICONS.JOB },
            { id: 'transactions', label: 'Financial Audit', icon: ICONS.PAYMENT }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 min-w-[150px] px-6 py-4 text-sm font-bold flex items-center justify-center gap-3 transition-all rounded-2xl ${
                activeTab === tab.id 
                ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200' 
                : 'text-slate-400 hover:text-slate-600 hover:bg-white/50'
              }`}
            >
              <span className="text-lg">{tab.icon}</span> {tab.label}
            </button>
          ))}
        </div>

        <div className="p-8">
          {activeTab === 'users' && (
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div className="flex bg-slate-100 p-1 rounded-xl w-full md:w-auto overflow-x-auto no-scrollbar">
                  {['all', UserRole.CLIENT, UserRole.FREELANCER, UserRole.ADMIN].map(role => (
                    <button
                      key={role}
                      onClick={() => setFilterRole(role as any)}
                      className={`px-6 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
                        filterRole === role ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      {role}
                    </button>
                  ))}
                </div>
                <div className="relative w-full md:w-80">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">{ICONS.SEARCH}</span>
                  <input 
                    type="text" 
                    placeholder="Search by name or email..."
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>

              <div className="overflow-x-auto custom-scroll rounded-3xl border border-slate-100">
                <table className="w-full text-left">
                  <thead className="bg-slate-50/50">
                    <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
                      <th className="px-6 py-5">System Identity</th>
                      <th className="px-6 py-5">Permission Level</th>
                      <th className="px-6 py-5 text-center">Platform Trust</th>
                      <th className="px-6 py-5">Account State</th>
                      <th className="px-6 py-5 text-right">Administrative Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {filteredUsers.length > 0 ? (
                      filteredUsers.map(u => (
                        <tr key={u.id} className={`hover:bg-indigo-50/20 transition-all group ${u.isSuspended ? 'bg-red-50/30' : ''}`}>
                          <td className="px-6 py-6">
                            <div className="flex items-center gap-4">
                              <img src={u.avatar} className="w-12 h-12 rounded-2xl object-cover ring-2 ring-white shadow-sm" alt="" />
                              <div>
                                <div className="font-black text-slate-800 group-hover:text-indigo-600 transition-colors">{u.name}</div>
                                <div className="text-xs text-slate-400 font-medium">{u.email}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-6">
                            <span className={`px-3 py-1 text-[10px] font-black uppercase rounded-lg ${
                              u.role === UserRole.ADMIN ? 'bg-purple-100 text-purple-700' : 
                              u.role === UserRole.CLIENT ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'
                            }`}>
                              {u.role}
                            </span>
                          </td>
                          <td className="px-6 py-6 text-center">
                            <div className="flex items-center justify-center gap-1 font-black text-slate-800">
                              <span className="text-yellow-400 text-xs">★</span>
                              {u.rating || '0.0'}
                            </div>
                          </td>
                          <td className="px-6 py-6">
                            <div className="flex items-center gap-2">
                               <span className={`w-2 h-2 rounded-full ${u.isSuspended ? 'bg-red-500 animate-pulse' : 'bg-green-500'}`}></span>
                               <span className={`text-[10px] font-black uppercase tracking-widest ${u.isSuspended ? 'text-red-500' : 'text-green-600'}`}>
                                 {u.isSuspended ? 'Restricted' : 'Active'}
                               </span>
                            </div>
                          </td>
                          <td className="px-6 py-6 text-right">
                            <div className="flex justify-end gap-2">
                              {u.id !== currentUser?.id && (
                                <>
                                  <button 
                                    onClick={() => navigate(`/chat/${u.id}`)}
                                    className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-600 hover:text-white transition-all shadow-sm flex items-center justify-center"
                                    title="Start Conversation"
                                  >
                                    {ICONS.CHAT}
                                  </button>
                                  {u.role !== UserRole.ADMIN && (
                                    <button 
                                      onClick={() => toggleSuspend(u.id)}
                                      className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-sm ${
                                        u.isSuspended 
                                        ? 'bg-green-600 text-white hover:bg-green-700 hover:shadow-green-100' 
                                        : 'bg-red-50 text-red-600 hover:bg-red-600 hover:text-white hover:shadow-red-100'
                                      }`}
                                    >
                                      {u.isSuspended ? 'Restore' : 'Suspend'}
                                    </button>
                                  )}
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="px-6 py-20 text-center">
                           <div className="flex flex-col items-center gap-3 opacity-30">
                              <span className="text-5xl">{ICONS.USER}</span>
                              <p className="font-black uppercase tracking-widest text-xs">No users match your criteria</p>
                           </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
