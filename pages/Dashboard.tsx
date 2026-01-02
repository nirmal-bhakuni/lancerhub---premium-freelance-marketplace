
import React, { useState, useEffect } from 'react';
import { useAuth } from '../App';
import { UserRole, Job, Bid, JobStatus, BidStatus } from '../types';
import { mockApi } from '../services/mockApi';
import { geminiService } from '../services/geminiService';
import { ICONS, CURRENCY } from '../constants';
import { Link } from 'react-router-dom';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ active: 0, completed: 0, earnings: 0 });
  const [activeJobs, setActiveJobs] = useState<Job[]>([]);
  const [recommendations, setRecommendations] = useState<Job[]>([]);
  const [loadingAi, setLoadingAi] = useState(false);

  useEffect(() => {
    if (!user) return;

    if (user.role === UserRole.CLIENT) {
      const myJobs = mockApi.getJobs().filter(j => j.clientId === user.id);
      setActiveJobs(myJobs.filter(j => j.status !== JobStatus.COMPLETED));
      
      const myTransactions = mockApi.getAllTransactions().filter(t => t.payerId === user.id);
      
      setStats({
        active: myJobs.filter(j => j.status === JobStatus.OPEN || j.status === JobStatus.IN_PROGRESS).length,
        completed: myJobs.filter(j => j.status === JobStatus.COMPLETED).length,
        earnings: myTransactions.reduce((acc, t) => acc + t.amount, 0)
      });
    } else if (user.role === UserRole.FREELANCER) {
      const myBids = mockApi.getBidsForFreelancer(user.id);
      const myTransactions = mockApi.getAllTransactions().filter(t => t.receiverId === user.id);

      const acceptedJobs = myBids
        .filter(b => b.status === BidStatus.ACCEPTED)
        .map(b => mockApi.getJob(b.jobId))
        .filter((j): j is Job => !!j);
      
      setActiveJobs(acceptedJobs.filter(j => j.status !== JobStatus.COMPLETED));
      
      setStats({
        active: acceptedJobs.filter(j => j.status === JobStatus.IN_PROGRESS).length,
        completed: acceptedJobs.filter(j => j.status === JobStatus.COMPLETED).length,
        earnings: myTransactions.filter(t => t.status === 'released').reduce((acc, t) => acc + t.amount, 0)
      });

      // AI Recommendations
      fetchRecommendations();
    }
  }, [user]);

  const fetchRecommendations = async () => {
    if (!user) return;
    setLoadingAi(true);
    const allJobs = mockApi.getJobs();
    const recommendedIds = await geminiService.getJobRecommendations(user.skills, allJobs);
    const recs = allJobs.filter(j => recommendedIds.includes(j.id));
    setRecommendations(recs);
    setLoadingAi(false);
  };

  if (!user) return null;

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Welcome back, {user.name}</h1>
          <p className="text-slate-500">Here's what's happening with your projects today.</p>
        </div>
        <div className="flex gap-2">
          {user.role === UserRole.CLIENT && (
            <Link to="/post-job" className="px-5 py-3 bg-indigo-600 text-white rounded-xl font-bold flex items-center gap-2 hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all">
              {ICONS.PLUS} Post a New Job
            </Link>
          )}
          <Link to="/jobs" className="px-5 py-3 bg-white border border-slate-200 text-slate-700 rounded-xl font-bold flex items-center gap-2 hover:bg-slate-50 transition-all">
            {ICONS.SEARCH} Browse Marketplace
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center text-xl">
              {ICONS.JOB}
            </div>
            <span className="text-sm font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-md">Active</span>
          </div>
          <div className="text-3xl font-bold text-slate-800">{stats.active}</div>
          <div className="text-sm text-slate-500 font-medium">Ongoing Projects</div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-green-50 text-green-600 rounded-xl flex items-center justify-center text-xl">
              {ICONS.CHECK}
            </div>
            <span className="text-sm font-bold text-green-600 bg-green-50 px-2 py-1 rounded-md">Done</span>
          </div>
          <div className="text-3xl font-bold text-slate-800">{stats.completed}</div>
          <div className="text-sm text-slate-500 font-medium">Finished Milestones</div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center text-xl">
              {ICONS.PAYMENT}
            </div>
            <span className="text-sm font-bold text-purple-600 bg-purple-50 px-2 py-1 rounded-md">Volume</span>
          </div>
          <div className="text-3xl font-bold text-slate-800">{CURRENCY}{stats.earnings.toLocaleString()}</div>
          <div className="text-sm text-slate-500 font-medium">Total {user.role === UserRole.CLIENT ? 'Committed' : 'Earned'}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Feed */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            {ICONS.JOB} Active Engagements
          </h2>
          {activeJobs.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border-2 border-dashed border-slate-200">
               <div className="text-4xl text-slate-300 mb-4">{ICONS.JOB}</div>
               <p className="text-slate-500">You don't have any active projects right now.</p>
               <Link to="/jobs" className="text-indigo-600 font-bold mt-2 inline-block hover:underline">Start Exploring</Link>
            </div>
          ) : (
            <div className="space-y-4">
              {activeJobs.map(job => (
                <Link key={job.id} to={`/jobs/${job.id}`} className="block bg-white p-6 rounded-2xl border border-slate-100 hover:border-indigo-200 hover:shadow-md transition-all">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-lg text-slate-900 group-hover:text-indigo-600">{job.title}</h3>
                      <div className="flex items-center gap-3 mt-2 text-sm text-slate-500">
                        <span className="flex items-center gap-1">{ICONS.USER} {job.clientName}</span>
                        <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                        <span className="text-indigo-600 font-bold">{CURRENCY}{job.budget}</span>
                      </div>
                    </div>
                    <div className="px-3 py-1 bg-indigo-50 text-indigo-700 text-[10px] font-bold uppercase rounded-full tracking-widest">
                      {job.status}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Sidebar Widgets */}
        <div className="space-y-6">
          {/* AI Recommendations */}
          {user.role === UserRole.FREELANCER && (
             <div className="bg-indigo-900 rounded-3xl p-6 text-white shadow-xl shadow-indigo-200 overflow-hidden relative">
                <div className="absolute top-0 right-0 p-4 text-4xl text-indigo-800 opacity-50">
                   {ICONS.SPARKLE}
                </div>
                <h3 className="text-lg font-bold mb-4 relative z-10">AI Recommendations</h3>
                {loadingAi ? (
                  <div className="animate-pulse space-y-3">
                    <div className="h-12 bg-indigo-800 rounded-xl"></div>
                    <div className="h-12 bg-indigo-800 rounded-xl"></div>
                  </div>
                ) : recommendations.length > 0 ? (
                  <div className="space-y-3 relative z-10">
                    {recommendations.map(j => (
                      <Link key={j.id} to={`/jobs/${j.id}`} className="block p-3 bg-indigo-800/50 hover:bg-indigo-700 rounded-xl transition-all border border-indigo-700">
                        <div className="text-sm font-bold truncate">{j.title}</div>
                        <div className="text-xs text-indigo-300 mt-1">{CURRENCY}{j.budget} • {j.category}</div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-indigo-300 italic">No recommendations yet. Update your skills in profile!</p>
                )}
                <button onClick={fetchRecommendations} className="mt-4 text-xs font-bold text-indigo-200 hover:text-white flex items-center gap-1">
                   <i className="fa-solid fa-arrows-rotate"></i> Refresh AI Picks
                </button>
             </div>
          )}

          {/* Messages Preview */}
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
             <h3 className="font-bold text-slate-800 mb-4 flex items-center justify-between">
                <span>Recent Chats</span>
                <Link to="/chat" className="text-xs text-indigo-600 hover:underline">View All</Link>
             </h3>
             <div className="space-y-4">
                {[1, 2].map(i => (
                   <div key={i} className="flex items-center gap-3 cursor-pointer group">
                      <img src={`https://picsum.photos/seed/msg${i}/100`} className="w-10 h-10 rounded-full border border-slate-100" alt="Contact" />
                      <div className="flex-1 min-w-0">
                         <div className="text-sm font-bold text-slate-800 group-hover:text-indigo-600">User Name</div>
                         <div className="text-xs text-slate-500 truncate">Hey, just checking on the status of...</div>
                      </div>
                      <div className="text-[10px] text-slate-400">12m</div>
                   </div>
                ))}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
