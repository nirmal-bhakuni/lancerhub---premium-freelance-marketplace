
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../App';
import { mockApi } from '../services/mockApi';
import { geminiService } from '../services/geminiService';
import { CATEGORIES, SKILLS_LIST, ICONS } from '../constants';

const PostJob: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loadingAi, setLoadingAi] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    budget: '',
    category: CATEGORIES[0],
    skillsRequired: [] as string[]
  });

  const handleGenerateDescription = async () => {
    if (!formData.title) return alert("Please enter a title first.");
    setLoadingAi(true);
    const desc = await geminiService.generateJobDescription(formData.title, formData.skillsRequired);
    setFormData(prev => ({ ...prev, description: desc }));
    setLoadingAi(false);
  };

  const toggleSkill = (skill: string) => {
    setFormData(prev => ({
      ...prev,
      skillsRequired: prev.skillsRequired.includes(skill)
        ? prev.skillsRequired.filter(s => s !== skill)
        : [...prev.skillsRequired, skill]
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    mockApi.createJob({
      ...formData,
      budget: Number(formData.budget),
      clientId: user.id,
      clientName: user.name
    });

    navigate('/dashboard');
  };

  return (
    <div className="max-w-3xl mx-auto py-10">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-slate-900">Post a Job</h1>
        <p className="text-slate-500">Hire the best talent from around the world.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50 space-y-6">
        <div>
          <label className="block text-sm font-bold text-slate-700 mb-2">Job Title</label>
          <input 
            type="text" 
            placeholder="e.g. Build a modern React Dashboard"
            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
            value={formData.title}
            onChange={e => setFormData({ ...formData, title: e.target.value })}
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Category</label>
            <select 
              className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none"
              value={formData.category}
              onChange={e => setFormData({ ...formData, category: e.target.value })}
            >
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Budget (₹)</label>
            <input 
              type="number" 
              placeholder="500"
              className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none"
              value={formData.budget}
              onChange={e => setFormData({ ...formData, budget: e.target.value })}
              required
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-bold text-slate-700">Description</label>
            <button 
              type="button"
              onClick={handleGenerateDescription}
              disabled={loadingAi}
              className={`text-xs font-bold flex items-center gap-1 ${loadingAi ? 'text-slate-400' : 'text-indigo-600 hover:text-indigo-800'}`}
            >
              {ICONS.SPARKLE} {loadingAi ? 'AI Writing...' : 'Write with AI'}
            </button>
          </div>
          <textarea 
            rows={8}
            placeholder="Describe the job requirements and scope..."
            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none"
            value={formData.description}
            onChange={e => setFormData({ ...formData, description: e.target.value })}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-700 mb-4">Required Skills</label>
          <div className="flex flex-wrap gap-2">
            {SKILLS_LIST.map(skill => (
              <button
                key={skill}
                type="button"
                onClick={() => toggleSkill(skill)}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all border ${
                  formData.skillsRequired.includes(skill)
                  ? 'bg-indigo-600 border-indigo-600 text-white'
                  : 'bg-white border-slate-200 text-slate-500 hover:border-indigo-400'
                }`}
              >
                {skill}
              </button>
            ))}
          </div>
        </div>

        <button 
          type="submit" 
          className="w-full py-4 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all text-lg"
        >
          Publish Job
        </button>
      </form>
    </div>
  );
};

export default PostJob;
