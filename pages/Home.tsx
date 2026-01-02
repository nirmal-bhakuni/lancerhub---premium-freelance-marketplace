
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ICONS, CATEGORIES, CURRENCY } from '../constants';
import { mockApi } from '../services/mockApi';
import { JobStatus } from '../types';

const Home: React.FC = () => {
  const [stats, setStats] = useState({ totalUsers: 0, totalJobs: 0, totalVolume: 0 });
  const [allJobs, setAllJobs] = useState(mockApi.getJobs());

  useEffect(() => {
    const s = mockApi.getStats();
    setStats({
      totalUsers: s.totalUsers,
      totalJobs: s.totalJobs,
      totalVolume: s.totalVolume
    });
    setAllJobs(mockApi.getJobs());
  }, []);

  return (
    <div className="max-w-7xl mx-auto">
      {/* Hero Section */}
      <section className="py-12 md:py-24 flex flex-col md:flex-row items-center gap-12">
        <div className="flex-1 text-center md:text-left">
          <h1 className="text-4xl md:text-6xl font-extrabold text-slate-900 leading-tight mb-6">
            Find the perfect <span className="text-indigo-600">freelance</span> services for your business
          </h1>
          <p className="text-lg md:text-xl text-slate-600 mb-8 max-w-2xl">
            LancerHub connects businesses with the best freelancers globally. Get your work done faster and with high quality.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
            <Link to="/jobs" className="px-8 py-4 bg-indigo-600 text-white rounded-xl font-bold text-lg hover:bg-indigo-700 shadow-xl shadow-indigo-200 transition-all">
              Find Work
            </Link>
            <Link to="/post-job" className="px-8 py-4 bg-white text-indigo-600 border-2 border-indigo-600 rounded-xl font-bold text-lg hover:bg-indigo-50 transition-all">
              Post a Job
            </Link>
          </div>
          <div className="mt-10 flex items-center gap-4 justify-center md:justify-start">
             <div className="flex -space-x-3">
                {[1,2,3,4].map(i => (
                  <img key={i} src={`https://picsum.photos/seed/${i}/100`} className="w-10 h-10 rounded-full border-2 border-white object-cover" alt="User" />
                ))}
             </div>
             <p className="text-sm text-slate-500 font-medium">Trusted by {stats.totalUsers * 10}+ professionals in this session</p>
          </div>
        </div>
        <div className="flex-1 relative">
           <div className="absolute -top-10 -left-10 w-40 h-40 bg-indigo-100 rounded-full blur-3xl opacity-60"></div>
           <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-purple-100 rounded-full blur-3xl opacity-60"></div>
           <img 
            src="https://picsum.photos/seed/office/800/600" 
            alt="Hero" 
            className="rounded-3xl shadow-2xl relative z-10 w-full object-cover aspect-video md:aspect-auto"
           />
        </div>
      </section>

      {/* Categories */}
      <section className="py-20">
        <h2 className="text-3xl font-bold text-slate-800 mb-10 text-center">Browse by Category</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {CATEGORIES.map((cat, idx) => {
            const catCount = allJobs.filter(j => j.category === cat && j.status === JobStatus.OPEN).length;
            return (
              <Link key={idx} to={`/jobs?cat=${cat}`} className="p-8 bg-white border border-slate-100 rounded-2xl hover:border-indigo-600 hover:shadow-lg transition-all group">
                <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center text-indigo-600 mb-4 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                  {ICONS.JOB}
                </div>
                <h3 className="font-bold text-slate-800">{cat}</h3>
                <p className="text-sm text-slate-500 mt-2">{catCount} {catCount === 1 ? 'Open Job' : 'Open Jobs'}</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Stats */}
      <section className="py-20 bg-slate-900 rounded-[3rem] text-white p-12 text-center">
         <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div>
              <div className="text-5xl font-extrabold mb-2 text-indigo-400">{stats.totalUsers}</div>
              <div className="text-slate-400 uppercase tracking-widest text-sm">Active Users</div>
            </div>
            <div>
              <div className="text-5xl font-extrabold mb-2 text-indigo-400">{CURRENCY}{stats.totalVolume.toLocaleString()}</div>
              <div className="text-slate-400 uppercase tracking-widest text-sm">Platform Volume</div>
            </div>
            <div>
              <div className="text-5xl font-extrabold mb-2 text-indigo-400">4.9/5</div>
              <div className="text-slate-400 uppercase tracking-widest text-sm">User Satisfaction</div>
            </div>
         </div>
      </section>
    </div>
  );
};

export default Home;
