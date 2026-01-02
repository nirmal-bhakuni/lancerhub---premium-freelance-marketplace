
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Job, Bid, UserRole, BidStatus, JobStatus, Review, Transaction } from '../types';
import { mockApi } from '../services/mockApi';
import { useAuth } from '../App';
import { ICONS, CURRENCY } from '../constants';

const JobDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [job, setJob] = useState<Job | null>(null);
  const [bids, setBids] = useState<Bid[]>([]);
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [showBidForm, setShowBidForm] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [bidAmount, setBidAmount] = useState('');
  const [bidMessage, setBidMessage] = useState('');

  // Review state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [hasReviewed, setHasReviewed] = useState(false);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  useEffect(() => {
    refreshData();
  }, [id, user]);

  const refreshData = () => {
    if (id) {
      const j = mockApi.getJob(id);
      if (j) {
        setJob(j);
        setBids(mockApi.getBidsForJob(id));
        const tx = mockApi.getAllTransactions().find(t => t.jobId === id);
        setTransaction(tx || null);
        
        if (user) {
          const existingReview = mockApi.getReviewForJob(id, user.id);
          setHasReviewed(!!existingReview);
        }
      }
    }
  };

  const handlePlaceBid = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !id) return;

    mockApi.placeBid({
      jobId: id,
      freelancerId: user.id,
      freelancerName: user.name,
      amount: Number(bidAmount),
      message: bidMessage
    });

    refreshData();
    setShowBidForm(false);
    alert("Bid placed successfully!");
  };

  const handleAcceptBid = (bidId: string) => {
    if (confirm("Accept this bid? Budget will be secured in ESCROW and work will begin.")) {
      mockApi.updateBidStatus(bidId, BidStatus.ACCEPTED);
      refreshData();
    }
  };

  const handleRequestCompletion = () => {
    if (confirm("Confirm that you have completed the work? This will notify the client to release the funds.")) {
      if (id) {
        mockApi.requestJobCompletion(id);
        refreshData();
        alert("Completion requested! The client has been notified.");
      }
    }
  };

  const handleCompleteJob = () => {
    if (confirm("Release funds from Escrow? This action marks the job as successfully completed.")) {
      if (id) {
        mockApi.updateJobStatus(id, JobStatus.COMPLETED);
        refreshData();
        // Automatically prompt the review form for the client
        setShowReviewForm(true);
      }
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!job || !user || !comment.trim()) return;

    setIsSubmittingReview(true);
    try {
      // Per requirements, clients review freelancers
      const revieweeId = job.assignedFreelancerId;
      if (!revieweeId) throw new Error("No freelancer assigned to this job.");

      mockApi.submitReview({
        jobId: job.id,
        reviewerId: user.id,
        reviewerName: user.name,
        revieweeId: revieweeId,
        rating: rating,
        comment: comment
      });

      setHasReviewed(true);
      setShowReviewForm(false);
      alert("Feedback published! The freelancer's profile has been updated.");
      refreshData();
    } catch (err: any) {
      alert(err.message || "Failed to submit review.");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  if (!job) return <div className="p-20 text-center text-slate-400">Loading project details...</div>;

  const isOwner = user?.id === job.clientId;
  const isAssigned = user?.id === job.assignedFreelancerId;
  const hasAlreadyBid = bids.some(b => b.freelancerId === user?.id);

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-10 px-4">
      {/* Contextual Alert Banner */}
      {job.status === JobStatus.IN_PROGRESS && isOwner && job.completionRequested && (
        <div className="bg-indigo-600 text-white p-6 rounded-3xl shadow-xl flex flex-col md:flex-row items-center justify-between gap-4 animate-in slide-in-from-top-4 duration-500">
           <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-2xl">
                 <i className="fa-solid fa-bell-concierge"></i>
              </div>
              <div>
                 <h4 className="font-black text-lg">Work Submitted!</h4>
                 <p className="text-indigo-100 text-sm">The freelancer has requested project completion. Review and release funds.</p>
              </div>
           </div>
           <button 
             onClick={handleCompleteJob}
             className="px-8 py-3 bg-white text-indigo-600 font-black rounded-xl hover:bg-indigo-50 transition-all shadow-lg"
           >
              Approve & Release Funds
           </button>
        </div>
      )}

      {/* Main Header */}
      <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
        <div className="flex flex-col md:flex-row justify-between items-start gap-8">
          <div className="flex-1">
             <div className="flex items-center gap-2 mb-4">
                <span className="px-3 py-1 bg-slate-100 text-slate-600 text-[10px] font-black uppercase rounded-full tracking-widest">{job.category}</span>
                <span className={`px-3 py-1 text-[10px] font-black uppercase rounded-full tracking-widest ${
                  job.status === JobStatus.OPEN ? 'bg-green-100 text-green-700' : 
                  job.status === JobStatus.IN_PROGRESS ? 'bg-blue-100 text-blue-700' : 
                  job.status === JobStatus.COMPLETED ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-400'
                }`}>
                  {job.status.replace('-', ' ')}
                </span>
             </div>
             <h1 className="text-4xl font-black text-slate-900 leading-tight mb-6">{job.title}</h1>
             <div className="flex flex-wrap items-center gap-6 text-sm">
                <Link to={`/chat/${job.clientId}`} className="flex items-center gap-3 group">
                   <img src={`https://picsum.photos/seed/${job.clientId}/100`} className="w-10 h-10 rounded-2xl border-2 border-slate-100" alt="Client" />
                   <div>
                      <div className="text-[10px] text-slate-400 font-black uppercase tracking-tighter">Client Info</div>
                      <div className="font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">{job.clientName}</div>
                   </div>
                </Link>
                <div className="h-10 w-px bg-slate-100 hidden md:block"></div>
                <div>
                   <div className="text-[10px] text-slate-400 font-black uppercase tracking-tighter">Engagement</div>
                   <div className="font-bold text-indigo-600 flex items-center gap-2">
                      {ICONS.BID} {job.bidsCount} Proposals
                   </div>
                </div>
             </div>
          </div>

          <div className="w-full md:w-auto text-center md:text-right flex flex-col items-center md:items-end p-8 bg-slate-50 rounded-[2rem] border border-slate-100">
             <div className="text-4xl font-black text-slate-900 mb-1">{CURRENCY}{job.budget}</div>
             <div className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-6">Fixed Contract Volume</div>
             
             {/* Dynamic Action Buttons */}
             <div className="w-full">
               {isOwner && job.status === JobStatus.OPEN && (
                 <p className="text-slate-500 text-xs font-bold italic">Awaiting top-tier proposals...</p>
               )}

               {isAssigned && job.status === JobStatus.IN_PROGRESS && !job.completionRequested && (
                 <button 
                  onClick={handleRequestCompletion}
                  className="w-full px-8 py-4 bg-indigo-600 text-white font-black rounded-2xl hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all flex items-center justify-center gap-2"
                 >
                    <i className="fa-solid fa-cloud-arrow-up"></i> Submit Deliverables
                 </button>
               )}

               {isAssigned && job.status === JobStatus.IN_PROGRESS && job.completionRequested && (
                 <div className="px-6 py-4 bg-white border border-indigo-200 text-indigo-600 font-black rounded-2xl flex items-center justify-center gap-2 italic">
                    <i className="fa-solid fa-clock-rotate-left"></i> Payment Pending Review
                 </div>
               )}

               {job.status === JobStatus.COMPLETED && !hasReviewed && isOwner && (
                 <button 
                  onClick={() => setShowReviewForm(true)}
                  className="w-full px-8 py-4 bg-slate-900 text-white font-black rounded-2xl hover:bg-slate-800 transition-all shadow-xl"
                 >
                    Write Success Review
                 </button>
               )}

               {job.status === JobStatus.COMPLETED && hasReviewed && isOwner && (
                 <div className="px-8 py-4 bg-emerald-50 text-emerald-600 font-black rounded-2xl border border-emerald-100 flex items-center justify-center gap-2">
                    <i className="fa-solid fa-star"></i> Feedback Published
                 </div>
               )}

               {!isOwner && user?.role === UserRole.FREELANCER && job.status === JobStatus.OPEN && (
                  !hasAlreadyBid ? (
                    <button 
                      onClick={() => setShowBidForm(true)}
                      className="w-full px-10 py-4 bg-indigo-600 text-white font-black rounded-2xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100"
                    >
                      Apply Now
                    </button>
                  ) : (
                    <div className="px-8 py-4 bg-white text-green-600 font-black rounded-2xl flex items-center justify-center gap-2 border border-green-100">
                       <i className="fa-solid fa-circle-check"></i> Applied
                    </div>
                  )
               )}
             </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Escrow Status Card */}
          {transaction && (
            <div className={`p-8 rounded-[2rem] border-2 flex flex-col md:flex-row items-center justify-between gap-6 transition-all animate-in zoom-in-95 duration-500 ${
              transaction.status === 'escrow' ? 'bg-indigo-50 border-indigo-100' : 'bg-emerald-50 border-emerald-100'
            }`}>
              <div className="flex items-center gap-6">
                 <div className={`w-16 h-16 rounded-3xl flex items-center justify-center text-3xl shadow-lg ${
                   transaction.status === 'escrow' ? 'bg-indigo-600 text-white shadow-indigo-100' : 'bg-emerald-600 text-white shadow-emerald-100'
                 }`}>
                   <i className={`fa-solid ${transaction.status === 'escrow' ? 'fa-lock' : 'fa-hand-holding-dollar'}`}></i>
                 </div>
                 <div>
                    <h4 className={`text-xs font-black uppercase tracking-widest ${
                      transaction.status === 'escrow' ? 'text-indigo-700' : 'text-emerald-700'
                    }`}>
                      Escrow State: {transaction.status}
                    </h4>
                    <p className="text-slate-600 text-sm mt-1 leading-relaxed">
                      {transaction.status === 'escrow' 
                       ? `Secured Funds of ${CURRENCY}${transaction.amount} are held by LancerHub. Payment will release on client approval.` 
                       : `Capital released to freelancer on ${new Date(transaction.completedAt!).toLocaleDateString()}. Job lifecycle closed.`}
                    </p>
                 </div>
              </div>
            </div>
          )}

          <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm">
            <h2 className="text-xl font-black text-slate-900 mb-6 flex items-center gap-2">
               <i className="fa-solid fa-align-left text-indigo-600"></i> Project Narrative
            </h2>
            <div className="prose prose-slate max-w-none text-slate-600 whitespace-pre-line leading-relaxed font-medium">
              {job.description}
            </div>
            
            <h3 className="text-lg font-black text-slate-900 mt-10 mb-6 flex items-center gap-2">
               <i className="fa-solid fa-layer-group text-indigo-600"></i> Required Skills
            </h3>
            <div className="flex flex-wrap gap-2">
              {job.skillsRequired.map(s => (
                <span key={s} className="px-5 py-2.5 bg-slate-50 text-slate-700 text-[10px] font-black uppercase rounded-xl border border-slate-100">{s}</span>
              ))}
            </div>
          </div>

          {/* AI-Powered Review Form */}
          {showReviewForm && (
            <div className="bg-slate-900 text-white p-10 rounded-[3rem] shadow-2xl animate-in slide-in-from-bottom-8 duration-500 overflow-hidden relative">
               <div className="absolute top-0 right-0 p-10 text-9xl text-white/5 pointer-events-none">
                  <i className="fa-solid fa-star"></i>
               </div>
               <h3 className="text-3xl font-black mb-4">Post-Job Review</h3>
               <p className="text-slate-400 mb-8 font-medium">How was your experience working with the freelancer? Your feedback helps maintain a high-quality community.</p>
               <form onSubmit={handleReviewSubmit} className="space-y-8 relative z-10">
                  <div className="flex flex-col items-center gap-4 bg-white/5 p-6 rounded-3xl">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Collaborator Rating</label>
                    <div className="flex gap-4">
                       {[1,2,3,4,5].map(star => (
                         <button 
                          key={star} 
                          type="button"
                          onClick={() => setRating(star)}
                          className={`text-4xl transition-all transform hover:scale-125 ${star <= rating ? 'text-yellow-400 drop-shadow-[0_0_10px_rgba(250,204,21,0.5)]' : 'text-slate-700'}`}
                         >
                            <i className="fa-solid fa-star"></i>
                         </button>
                       ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Detailed Comments</label>
                    <textarea 
                      required
                      placeholder="Share specifics about the delivery quality, communication, and professionalism..."
                      className="w-full p-8 rounded-[2rem] bg-white/10 border-none text-white placeholder:text-slate-600 focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium"
                      rows={5}
                      value={comment}
                      onChange={e => setComment(e.target.value)}
                    />
                  </div>
                  <div className="flex gap-4">
                    <button 
                      type="button" 
                      onClick={() => setShowReviewForm(false)}
                      className="flex-1 py-5 bg-transparent border border-white/10 text-slate-500 font-black rounded-[2rem] hover:bg-white/5 transition-all uppercase tracking-widest text-[10px]"
                    >
                      Skip for now
                    </button>
                    <button 
                      type="submit" 
                      disabled={isSubmittingReview}
                      className="flex-1 py-5 bg-indigo-600 text-white font-black rounded-[2rem] hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-900 uppercase tracking-widest text-[10px] flex items-center justify-center gap-2"
                    >
                       {isSubmittingReview ? <i className="fa-solid fa-circle-notch animate-spin"></i> : <i className="fa-solid fa-paper-plane"></i>}
                       Publish Feedback
                    </button>
                  </div>
               </form>
            </div>
          )}

          {/* Proposals Section */}
          {job.status === JobStatus.OPEN && (
            <div className="space-y-6">
              <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
                <i className="fa-solid fa-list-check text-indigo-600"></i> Market Proposals ({bids.length})
              </h2>
              
              {bids.length > 0 ? (
                <div className="grid grid-cols-1 gap-4">
                  {bids.map(bid => (
                    <div key={bid.id} className={`bg-white p-8 rounded-[2rem] border-2 transition-all ${bid.status === BidStatus.ACCEPTED ? 'border-indigo-600 shadow-xl' : 'border-slate-100 hover:border-slate-200'}`}>
                      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-6">
                         <div className="flex items-center gap-4">
                            <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${bid.freelancerId}`} className="w-16 h-16 rounded-2xl bg-slate-50" alt="Freelancer" />
                            <div>
                               <div className="font-black text-slate-900 text-lg">{bid.freelancerName}</div>
                               <div className="text-[10px] text-slate-400 font-black uppercase tracking-widest">
                                 Active Proposal • {new Date(bid.createdAt).toLocaleDateString()}
                               </div>
                            </div>
                         </div>
                         <div className="text-right flex flex-row md:flex-col items-center md:items-end justify-between w-full md:w-auto">
                            <div className="text-3xl font-black text-slate-900">{CURRENCY}{bid.amount}</div>
                            {isOwner && job.status === JobStatus.OPEN && (
                              <div className="flex gap-2 mt-4">
                                 <Link to={`/chat/${bid.freelancerId}`} className="w-12 h-12 flex items-center justify-center bg-slate-50 text-slate-400 rounded-xl hover:bg-indigo-50 hover:text-indigo-600 transition-all border border-slate-100">
                                    <i className="fa-solid fa-comment-dots text-xl"></i>
                                 </Link>
                                 <button 
                                  onClick={() => handleAcceptBid(bid.id)}
                                  className="px-6 py-3 bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-indigo-700 transition-all shadow-lg"
                                 >
                                   Accept Proposal
                                 </button>
                              </div>
                            )}
                            {bid.status === BidStatus.ACCEPTED && (
                              <span className="px-4 py-1.5 bg-indigo-600 text-white text-[10px] font-black uppercase rounded-full tracking-widest flex items-center gap-2 mt-2">
                                 <i className="fa-solid fa-crown text-[8px]"></i> Selected Freelancer
                              </span>
                            )}
                         </div>
                      </div>
                      <div className="p-6 bg-slate-50 rounded-2xl italic text-slate-600 font-medium border-l-4 border-indigo-400">
                         "{bid.message}"
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-20 bg-white rounded-[2.5rem] border-2 border-dashed border-slate-100 text-center flex flex-col items-center">
                   <div className="w-20 h-20 bg-slate-50 text-slate-200 rounded-3xl flex items-center justify-center text-4xl mb-4">
                      <i className="fa-solid fa-folder-open"></i>
                   </div>
                   <p className="text-slate-400 font-black uppercase tracking-widest text-[10px]">No Proposals Logged Yet</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Dynamic Sidebar */}
        <div className="space-y-6">
           <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
              <h3 className="text-lg font-black text-slate-900 mb-6 flex items-center gap-2">
                 <i className="fa-solid fa-shield-halved text-emerald-500"></i> Platform Safety
              </h3>
              <div className="space-y-6">
                 {[
                   { label: 'Escrow Secured', text: 'Funds are held in neutral custody until final milestone approval.', icon: 'fa-lock' },
                   { label: 'Verified Experts', text: 'Work history and skill credentials verified by platform logic.', icon: 'fa-id-badge' },
                   { label: 'Dispute Support', text: 'Admins monitor transaction logs for fair resolution.', icon: 'fa-handshake-angle' }
                 ].map(safety => (
                    <div key={safety.label} className="flex gap-4">
                       <div className="w-10 h-10 bg-slate-50 text-slate-400 rounded-xl flex items-center justify-center flex-shrink-0">
                          <i className={`fa-solid ${safety.icon}`}></i>
                       </div>
                       <div>
                          <div className="text-sm font-black text-slate-800">{safety.label}</div>
                          <p className="text-xs text-slate-500 mt-1 font-medium">{safety.text}</p>
                       </div>
                    </div>
                 ))}
              </div>
           </div>

           {/* Bid Form Overlay Component */}
           {showBidForm && (
              <div className="bg-white p-8 rounded-[2.5rem] border border-indigo-200 shadow-2xl animate-in slide-in-from-bottom-6 duration-500 relative overflow-hidden">
                 <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full blur-3xl -z-10 -mr-10 -mt-10"></div>
                 <h3 className="text-2xl font-black text-slate-900 mb-2">Proposal Draft</h3>
                 <p className="text-slate-500 text-sm mb-8 font-medium">Define your financial terms and execution pitch.</p>
                 <form onSubmit={handlePlaceBid} className="space-y-6">
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Project Quote ({CURRENCY})</label>
                      <input 
                        type="number" 
                        required
                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 font-black text-xl"
                        placeholder="0.00"
                        value={bidAmount}
                        onChange={e => setBidAmount(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Professional Pitch</label>
                      <textarea 
                        rows={6}
                        required
                        className="w-full p-6 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 font-medium text-sm text-slate-700"
                        placeholder="Explain why you're the best fit for this project..."
                        value={bidMessage}
                        onChange={e => setBidMessage(e.target.value)}
                      />
                    </div>
                    <button type="submit" className="w-full py-5 bg-indigo-600 text-white font-black rounded-2xl shadow-xl shadow-indigo-100 hover:bg-indigo-700 hover:scale-[1.02] transition-all uppercase tracking-widest text-[10px]">
                       Submit Binding Proposal
                    </button>
                 </form>
              </div>
           )}
        </div>
      </div>
    </div>
  );
};

export default JobDetails;
