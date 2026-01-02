
import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Job, JobStatus, UserRole, Bid } from '../types';
import { mockApi } from '../services/mockApi';
import { useAuth } from '../App';
import { ICONS, CURRENCY, CATEGORIES } from '../constants';

const JobBoard: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [filteredJobs, setFilteredJobs] = useState<Job[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCat, setSelectedCat] = useState(searchParams.get('cat') || 'All');
  const [filterType, setFilterType] = useState<'all' | 'applied'>('all');
  const [myBids, setMyBids] = useState<Bid[]>([]);

  useEffect(() => {
    // Load all jobs but we'll filter them logically
    const allJobs = mockApi.getJobs();
    setJobs(allJobs);
    
    // Load user bids if logged in as freelancer
    if (user?.role === UserRole.FREELANCER) {
      setMyBids(mockApi.getBidsForFreelancer(user.id));
    }
  }, [user]);

  const appliedJobIds = useMemo(() => new Set(myBids.map(b => b.jobId)), [myBids]);

  // Calculate category counts based on open jobs only
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    const openJobs = jobs.filter(j => j.status === JobStatus.OPEN);
    
    CATEGORIES.forEach(cat => {
      counts[cat] = openJobs.filter(j => j.category === cat).length;
    });
    
    counts['All'] = openJobs.length;
    return counts;
  }, [jobs]);

  useEffect(() => {
    let result = jobs;

    // Default: Show only OPEN jobs unless we are looking at "Applied" 
    if (filterType === 'all') {
      result = result.filter(j => j.status === JobStatus.OPEN);
    } else {
      result = result.filter(j => appliedJobIds.has(j.id));
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(j => 
        j.title.toLowerCase().includes(term) || 
        j.description.toLowerCase().includes(term) ||
        j.skillsRequired.some(s => s.toLowerCase().includes(term))
      );
    }

    if (selectedCat !== 'All') {
      result = result.filter(j => j.category === selectedCat);
    }

    setFilteredJobs(result);
  }, [searchTerm, selectedCat, filterType, jobs, appliedJobIds]);

  return (
    <div className="max-w-6xl mx-auto pb-10">
      <div className="mb-10 text-center md:text-left flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Marketplace</h1>
          <p className="text-slate-500 font-medium">Discover hundreds of exciting opportunities</p>
        </div>
        {filterType === 'applied' && (
           <div className="bg-indigo-50 px-4 py-2 rounded-xl text-indigo-700 text-xs font-bold uppercase tracking-widest flex items-center gap-2 animate-in fade-in slide-in-from-right-2">
              <i className="fa-solid fa-filter"></i> Showing Your Applications
           </div>
        )}
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Filters Sidebar */}
        <div className="w-full md:w-64 space-y-8">
          
          {/* Activity Filter (Only for Freelancers) */}
          {user?.role === UserRole.FREELANCER && (
            <div className="space-y-3">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Activity Filter</label>
              <div className="flex flex-col gap-1">
                <button 
                  onClick={() => setFilterType('all')}
                  className={`w-full text-left px-4 py-3 rounded-xl text-sm font-bold flex items-center justify-between transition-all ${
                    filterType === 'all' 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' 
                    : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <span className="flex items-center gap-2">{ICONS.JOB} All Marketplace</span>
                </button>
                <button 
                  onClick={() => setFilterType('applied')}
                  className={`w-full text-left px-4 py-3 rounded-xl text-sm font-bold flex items-center justify-between transition-all ${
                    filterType === 'applied' 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' 
                    : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <span className="flex items-center gap-2">{ICONS.BID} My Applications</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-md ${
                    filterType === 'applied' ? 'bg-indigo-500 text-white' : 'bg-slate-200 text-slate-600'
                  }`}>
                    {appliedJobIds.size}
                  </span>
                </button>
              </div>
            </div>
          )}

          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">Search Keywords</label>
            <div className="relative">
               <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">{ICONS.SEARCH}</span>
               <input 
                type="text" 
                placeholder="Keywords, skills..."
                className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-medium text-sm"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
               />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">Industry Category</label>
            <div className="space-y-1">
              <button 
                onClick={() => setSelectedCat('All')}
                className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center justify-between ${selectedCat === 'All' ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200' : 'text-slate-500 hover:bg-slate-100'}`}
              >
                <span>All Categories</span>
                <span className={`text-[10px] font-black px-2 py-0.5 rounded-lg ${selectedCat === 'All' ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-100 text-slate-400'}`}>
                  {categoryCounts['All']}
                </span>
              </button>
              {CATEGORIES.map(cat => (
                <button 
                  key={cat}
                  onClick={() => setSelectedCat(cat)}
                  className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center justify-between ${selectedCat === cat ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200' : 'text-slate-500 hover:bg-slate-100'}`}
                >
                  <span className="truncate">{cat}</span>
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded-lg flex-shrink-0 ml-2 ${selectedCat === cat ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-100 text-slate-400'}`}>
                    {categoryCounts[cat]}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Job Feed */}
        <div className="flex-1 space-y-4">
          <div className="flex justify-between items-center mb-2 px-2">
             <span className="text-xs text-slate-400 font-black uppercase tracking-widest">
               {filteredJobs.length} {filteredJobs.length === 1 ? 'project' : 'projects'} available
             </span>
             <div className="flex items-center gap-4 text-xs font-bold text-slate-400">
               <span>Sort by: Newest</span>
             </div>
          </div>
          
          {filteredJobs.length > 0 ? (
            filteredJobs.map(job => {
              const hasApplied = appliedJobIds.has(job.id);
              return (
                <Link 
                  key={job.id} 
                  to={`/jobs/${job.id}`} 
                  className="block bg-white p-6 md:p-8 rounded-[2rem] border border-slate-100 hover:border-indigo-400 hover:shadow-2xl hover:shadow-indigo-50 transition-all group relative overflow-hidden"
                >
                  {hasApplied && (
                    <div className="absolute top-0 right-0">
                      <div className="bg-indigo-600 text-white text-[9px] font-black uppercase tracking-tighter py-1 px-4 rounded-bl-xl shadow-lg">
                        <i className="fa-solid fa-check-circle mr-1"></i> Already Applied
                      </div>
                    </div>
                  )}
                  
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                     <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-3">
                           <span className="px-2.5 py-1 bg-slate-50 text-slate-500 text-[9px] font-black uppercase rounded-lg border border-slate-100 tracking-widest">{job.category}</span>
                           <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">
                             {new Date(job.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                           </span>
                        </div>
                        <h3 className="text-2xl font-black text-slate-900 group-hover:text-indigo-600 transition-colors truncate">{job.title}</h3>
                        <p className="text-slate-500 text-sm font-medium line-clamp-2 mt-3 leading-relaxed">{job.description}</p>
                        
                        <div className="flex flex-wrap gap-2 mt-5">
                          {job.skillsRequired.map(skill => (
                            <span key={skill} className="px-3 py-1 bg-slate-50 text-slate-600 text-[10px] font-black uppercase tracking-tighter rounded-lg border border-slate-100 group-hover:border-indigo-100 transition-colors">{skill}</span>
                          ))}
                        </div>
                     </div>
                     
                     <div className="md:text-right flex flex-row md:flex-col justify-between items-center md:items-end gap-3 border-t md:border-t-0 pt-6 md:pt-0 border-slate-100 min-w-[140px]">
                        <div>
                          <div className="text-3xl font-black text-slate-900 leading-none">{CURRENCY}{job.budget.toLocaleString()}</div>
                          <div className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">Fixed Budget</div>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                             {ICONS.BID} {job.bidsCount} Proposals
                          </div>
                          {job.status !== JobStatus.OPEN && (
                            <span className="text-[10px] font-black uppercase text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                              {job.status}
                            </span>
                          )}
                        </div>
                     </div>
                  </div>
                </Link>
              );
            })
          ) : (
            <div className="bg-white py-24 text-center rounded-[3rem] border-2 border-dashed border-slate-200 flex flex-col items-center">
               <div className="w-20 h-20 bg-slate-50 text-slate-200 rounded-3xl flex items-center justify-center text-4xl mb-6">
                  {ICONS.SEARCH}
               </div>
               <h3 className="text-2xl font-black text-slate-800">No projects match</h3>
               <p className="text-slate-500 font-medium max-w-xs mx-auto mt-2">
                 Try adjusting your filters or search terms to discover more opportunities.
               </p>
               <button 
                onClick={() => { setSelectedCat('All'); setSearchTerm(''); setFilterType('all'); }}
                className="mt-8 text-indigo-600 font-black text-xs uppercase tracking-widest hover:underline"
               >
                 Clear all filters
               </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default JobBoard;
