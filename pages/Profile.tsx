
import React, { useState, useEffect } from 'react';
import { useAuth } from '../App';
import { mockApi } from '../services/mockApi';
import { SKILLS_LIST, ICONS } from '../constants';
import { Review, PortfolioItem, UserRole } from '../types';

const Profile: React.FC = () => {
  const { user, updateUser } = useAuth();
  
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    bio: user?.bio || '',
    skills: user?.skills || [],
    avatar: user?.avatar || '',
    portfolio: user?.portfolio || []
  });

  const [userReviews, setUserReviews] = useState<Review[]>([]);
  const [showPortfolioModal, setShowPortfolioModal] = useState(false);
  const [newPortfolioItem, setNewPortfolioItem] = useState({
    title: '',
    description: '',
    imageUrl: ''
  });

  const [saveLoading, setSaveLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      const reviews = mockApi.getReviewsForUser(user.id);
      setUserReviews(reviews);
      setEditData({
        bio: user.bio,
        skills: user.skills,
        avatar: user.avatar,
        portfolio: user.portfolio || []
      });
    }
  }, [user]);

  const toggleSkill = (skill: string) => {
    setEditData(prev => ({
      ...prev,
      skills: prev.skills.includes(skill) 
        ? prev.skills.filter(s => s !== skill) 
        : [...prev.skills, skill]
    }));
  };

  const handleSave = async () => {
    setSaveLoading(true);
    setError(null);
    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 800));
      updateUser(editData);
      setIsEditing(false);
    } catch (err: any) {
      setError(err.message || "Failed to save profile. Please try again.");
    } finally {
      setSaveLoading(false);
    }
  };

  const handleAddPortfolio = () => {
    if (!newPortfolioItem.title || !newPortfolioItem.imageUrl) {
      alert("Title and Image URL are required.");
      return;
    }
    const item: PortfolioItem = {
      ...newPortfolioItem,
      id: 'p' + Date.now()
    };
    setEditData(prev => ({
      ...prev,
      portfolio: [...prev.portfolio, item]
    }));
    setNewPortfolioItem({ title: '', description: '', imageUrl: '' });
    setShowPortfolioModal(false);
  };

  const removePortfolioItem = (id: string) => {
    setEditData(prev => ({
      ...prev,
      portfolio: prev.portfolio.filter(p => p.id !== id)
    }));
  };

  if (!user) return null;

  // Derive rating accurately from reviews
  const currentRating = userReviews.length > 0 
    ? (userReviews.reduce((acc, r) => acc + r.rating, 0) / userReviews.length).toFixed(1) 
    : "0.0";

  return (
    <div className="max-w-6xl mx-auto py-10 px-4">
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 rounded-2xl flex items-center gap-2 font-bold animate-in fade-in slide-in-from-top-2">
          <i className="fa-solid fa-circle-exclamation"></i>
          {error}
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-12">
        {/* Left Sidebar: Main Profile Card */}
        <div className="w-full lg:w-80 flex flex-col items-center text-center">
          <div className="relative group mb-8">
            <img 
              src={isEditing ? editData.avatar : user.avatar} 
              className="w-56 h-56 rounded-[3.5rem] object-cover shadow-2xl border-4 border-white transition-all group-hover:scale-[1.02]" 
              alt={user.name} 
              onError={(e) => (e.currentTarget.src = 'https://api.dicebear.com/7.x/avataaars/svg')}
            />
            {isEditing && (
              <div className="absolute inset-0 bg-black/40 rounded-[3.5rem] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <p className="text-white text-xs font-black uppercase tracking-widest">Update URL Below</p>
              </div>
            )}
          </div>
          
          <h1 className="text-3xl font-black text-slate-900 leading-none">{user.name}</h1>
          <p className="text-indigo-600 uppercase tracking-widest text-[10px] font-black mt-2 bg-indigo-50 px-3 py-1 rounded-full">{user.role}</p>
          
          <div className="flex items-center gap-1 mt-6">
             <span className="text-yellow-400 text-2xl">★</span>
             <span className="font-black text-slate-900 text-2xl">{currentRating}</span>
             <span className="text-slate-400 text-sm ml-1 font-bold">/ 5.0</span>
          </div>
          <p className="text-slate-400 text-xs font-bold mt-1 uppercase tracking-tighter">{userReviews.length} verified testimonials</p>

          <div className="w-full mt-10 space-y-3">
            {!isEditing ? (
              <button 
                onClick={() => setIsEditing(true)}
                className="w-full py-4 bg-white border-2 border-slate-100 text-slate-700 font-bold rounded-2xl hover:border-indigo-600 hover:text-indigo-600 transition-all shadow-sm flex items-center justify-center gap-2"
              >
                <i className="fa-solid fa-pen-to-square"></i> Edit Profile
              </button>
            ) : (
              <div className="flex gap-2">
                 <button 
                  onClick={() => setIsEditing(false)}
                  className="flex-1 py-4 bg-slate-50 text-slate-500 font-bold rounded-2xl hover:bg-slate-100 transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSave}
                  disabled={saveLoading}
                  className="flex-[2] py-4 bg-indigo-600 text-white font-bold rounded-2xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2"
                >
                  {saveLoading ? <i className="fa-solid fa-circle-notch animate-spin"></i> : <i className="fa-solid fa-check"></i>}
                  {saveLoading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 space-y-10">
           {/* Info Section */}
           <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-8">
              {isEditing && (
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Avatar URL</label>
                  <input 
                    type="text"
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 font-medium text-sm"
                    value={editData.avatar}
                    onChange={e => setEditData({ ...editData, avatar: e.target.value })}
                  />
                </div>
              )}

              <div>
                <h2 className="text-xl font-black text-slate-900 mb-4 flex items-center gap-2">
                  <i className="fa-solid fa-address-card text-indigo-600"></i> Professional Bio
                </h2>
                {isEditing ? (
                  <textarea 
                    rows={5}
                    className="w-full p-6 bg-slate-50 border border-slate-200 rounded-[2rem] outline-none focus:ring-2 focus:ring-indigo-500 font-medium text-slate-700"
                    placeholder="Describe your background, expertise, and what you bring to the table..."
                    value={editData.bio}
                    onChange={e => setEditData({ ...editData, bio: e.target.value })}
                  />
                ) : (
                  <p className="text-slate-600 leading-relaxed font-medium">
                    {user.bio || "This user hasn't added a bio yet."}
                  </p>
                )}
              </div>

              <div>
                <h2 className="text-xl font-black text-slate-900 mb-6 flex items-center gap-2">
                  <i className="fa-solid fa-bolt text-indigo-600"></i> Core Skills
                </h2>
                <div className="flex flex-wrap gap-2">
                  {(isEditing ? editData.skills : user.skills).map(s => (
                    <span key={s} className="px-5 py-2.5 bg-indigo-600 text-white rounded-2xl text-xs font-black flex items-center gap-2 shadow-lg shadow-indigo-100 animate-in zoom-in-95">
                      {s} {isEditing && <button onClick={() => toggleSkill(s)} className="hover:scale-125 transition-transform">×</button>}
                    </span>
                  ))}
                  {!isEditing && user.skills.length === 0 && <p className="text-slate-400 text-sm font-medium italic">No skills listed.</p>}
                </div>
                
                {isEditing && (
                  <div className="mt-8 pt-8 border-t border-slate-100">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Add More Skills</p>
                    <div className="flex flex-wrap gap-2">
                      {SKILLS_LIST.filter(s => !editData.skills.includes(s)).map(skill => (
                        <button 
                          key={skill} 
                          onClick={() => toggleSkill(skill)} 
                          className="px-4 py-2 bg-slate-50 text-slate-500 text-[10px] font-black uppercase rounded-xl border border-slate-100 hover:border-indigo-400 hover:text-indigo-600 transition-all"
                        >
                          + {skill}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
           </div>

           {/* Portfolio Section (Freelancers only) */}
           {user.role === UserRole.FREELANCER && (
             <div className="space-y-6">
                <div className="flex justify-between items-center px-2">
                   <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
                     <i className="fa-solid fa-briefcase text-indigo-600"></i> Portfolio
                   </h2>
                   {isEditing && (
                     <button 
                      onClick={() => setShowPortfolioModal(true)}
                      className="px-5 py-2.5 bg-indigo-50 text-indigo-600 text-[10px] font-black uppercase rounded-xl hover:bg-indigo-600 hover:text-white transition-all shadow-sm"
                     >
                        Add New Item
                     </button>
                   )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   {(isEditing ? editData.portfolio : user.portfolio || []).map(item => (
                     <div key={item.id} className="group relative bg-white rounded-[2rem] border border-slate-100 overflow-hidden shadow-sm hover:shadow-xl transition-all">
                        <img src={item.imageUrl} className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500" alt={item.title} />
                        <div className="p-6">
                           <h3 className="font-black text-slate-900 text-lg mb-1">{item.title}</h3>
                           <p className="text-slate-500 text-sm font-medium line-clamp-2">{item.description}</p>
                        </div>
                        {isEditing && (
                          <button 
                            onClick={() => removePortfolioItem(item.id)}
                            className="absolute top-4 right-4 w-10 h-10 bg-red-500 text-white rounded-xl shadow-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0"
                          >
                             <i className="fa-solid fa-trash-can text-sm"></i>
                          </button>
                        )}
                     </div>
                   ))}
                   {(isEditing ? editData.portfolio : user.portfolio || []).length === 0 && (
                     <div className="md:col-span-2 p-16 text-center bg-white rounded-[2.5rem] border-2 border-dashed border-slate-200 flex flex-col items-center">
                        <div className="w-16 h-16 bg-slate-50 text-slate-200 rounded-3xl flex items-center justify-center text-4xl mb-4">
                           <i className="fa-solid fa-folder-open"></i>
                        </div>
                        <p className="text-slate-400 font-black uppercase tracking-widest text-[10px]">No projects to display</p>
                     </div>
                   )}
                </div>
             </div>
           )}

           {/* Feedback/Testimonials Section */}
           <div className="space-y-6">
             <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2 px-2">
               <i className="fa-solid fa-quote-left text-indigo-600"></i> Client Testimonials
             </h2>
             {userReviews.length > 0 ? (
               <div className="space-y-4">
                 {userReviews.map(review => (
                   <div key={review.id} className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm animate-in slide-in-from-bottom-4">
                      <div className="flex justify-between items-start mb-6">
                         <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center font-black text-indigo-600 uppercase">
                               {review.reviewerName.charAt(0)}
                            </div>
                            <div>
                               <div className="font-black text-slate-800">{review.reviewerName}</div>
                               <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                                 Verified Project • {new Date(review.createdAt).toLocaleDateString()}
                               </div>
                            </div>
                         </div>
                         <div className="flex gap-1">
                            {[...Array(5)].map((_, i) => (
                              <i key={i} className={`fa-solid fa-star text-xs ${i < review.rating ? 'text-yellow-400' : 'text-slate-100'}`}></i>
                            ))}
                         </div>
                      </div>
                      <p className="text-slate-600 italic font-medium leading-relaxed">"{review.comment}"</p>
                   </div>
                 ))}
               </div>
             ) : (
               <div className="p-16 text-center bg-white border-2 border-dashed border-slate-100 rounded-[2.5rem] flex flex-col items-center">
                  <div className="w-16 h-16 bg-slate-50 text-slate-200 rounded-3xl flex items-center justify-center text-4xl mb-4">
                     <i className="fa-solid fa-comments"></i>
                  </div>
                  <p className="text-slate-400 font-black uppercase tracking-widest text-[10px]">No verified feedback yet</p>
               </div>
             )}
           </div>
        </div>
      </div>

      {/* Portfolio Item Modal */}
      {showPortfolioModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
           <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
              <div className="p-8 border-b border-slate-100 flex justify-between items-center">
                 <h3 className="text-xl font-black text-slate-900">Add Portfolio Project</h3>
                 <button onClick={() => setShowPortfolioModal(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                    <i className="fa-solid fa-xmark text-xl"></i>
                 </button>
              </div>
              <div className="p-8 space-y-5">
                 <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Project Title</label>
                    <input 
                      type="text"
                      className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                      placeholder="e.g. Modern Mobile Banking UI"
                      value={newPortfolioItem.title}
                      onChange={e => setNewPortfolioItem({ ...newPortfolioItem, title: e.target.value })}
                    />
                 </div>
                 <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Image URL</label>
                    <input 
                      type="text"
                      className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                      placeholder="https://picsum.photos/400/300"
                      value={newPortfolioItem.imageUrl}
                      onChange={e => setNewPortfolioItem({ ...newPortfolioItem, imageUrl: e.target.value })}
                    />
                 </div>
                 <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Description</label>
                    <textarea 
                      rows={3}
                      className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                      placeholder="Briefly describe what you built..."
                      value={newPortfolioItem.description}
                      onChange={e => setNewPortfolioItem({ ...newPortfolioItem, description: e.target.value })}
                    />
                 </div>
              </div>
              <div className="p-8 bg-slate-50 flex gap-3">
                 <button 
                  onClick={() => setShowPortfolioModal(false)}
                  className="flex-1 py-4 bg-white border border-slate-200 text-slate-500 font-bold rounded-2xl hover:bg-slate-100 transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleAddPortfolio}
                  className="flex-1 py-4 bg-indigo-600 text-white font-bold rounded-2xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all"
                >
                  Add Project
                </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
