import React, { useEffect, useState, useRef } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { createClient } from '@supabase/supabase-js';

// ✅ SECURITY FIX: Decoupled raw credential keys into secure environment bundles
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || "";
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || "";
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export default function CompanyPosts() {
  const [searchParams] = useSearchParams();
  const companyId = searchParams.get('id');
  const navigate = useNavigate();

  // React State Layout
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ text: '', type: '' }); // type: 'info' | 'success' | 'error'
  const [base64Image, setBase64Image] = useState('');

  // Form Field States
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [location, setLocation] = useState('');
  const [budget, setBudget] = useState('');
  const [description, setDescription] = useState('');

  const fileInputRef = useRef(null);

  // 1. Fetch Company Job Posts Timeline
  const fetchCompanyPosts = async () => {
    if (!companyId) return;
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('CompanyPosts')
        .select('*')
        .eq('company_id', companyId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPosts(data || []);
    } catch (err) {
      console.error(err.message);
      setStatusMsg({ text: `Error reloading listings timeline: ${err.message}`, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanyPosts();
  }, [companyId]);

  // 2. Base64 File Upload Engine Preview Handling
  const handleImagePreview = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setBase64Image(event.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearImagePreview = () => {
    setBase64Image('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // 3. Post Submit Event Stream Syncing
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!companyId) {
      alert('Session context error: Missing company parameters.');
      return;
    }

    // ✅ OPTIMIZATION: Early return to freeze network call streams if submission process is running
    if (submitting) return;

    setStatusMsg({ text: 'Syncing parameters with database server...', type: 'info' });
    setSubmitting(true);

    const payload = {
      company_id: companyId,
      title: title.trim(),
      category,
      location: location.trim(),
      budget: parseInt(budget, 10) || 0,
      description: description.trim(),
      image_data: base64Image,
    };

    try {
      const { error } = await supabase.from('CompanyPosts').insert([payload]);
      if (error) throw error;

      setStatusMsg({ text: 'Post went live flawlessly!', type: 'success' });
      
      // Clear Form Fields Layout
      setTitle('');
      setCategory('');
      setLocation('');
      setBudget('');
      setDescription('');
      clearImagePreview();
      
      // Sync State view
      fetchCompanyPosts();
    } catch (err) {
      setStatusMsg({ text: `Error syncing payload architecture: ${err.message}`, type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  // 4. Delete Action Record Stream Mutator
  const deletePost = async (postId) => {
    if (!window.confirm('Are you sure you want to pull this opportunity posting down?')) return;
    
    try {
      const { error } = await supabase.from('CompanyPosts').delete().eq('id', postId);
      if (error) throw error;
      fetchCompanyPosts();
    } catch (err) {
      alert(`Database engine rejected deletion payload: ${err.message}`);
    }
  };

  // Secure Supabase Session Sign-out Transaction
  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      navigate('/login');
    } catch (error) {
      console.error('Error closing corporate gateway session:', error.message);
      alert('Logout failed. Please check your connection and try again.');
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f7f5] text-[#0f172a] antialiased font-sans">
      
      {/* Dynamic Header Frame */}
      <nav className="bg-gradient-to-r from-[#064e3b] to-[#047857] px-8 py-4 border-b-4 border-[#10b981] flex justify-between items-center shadow-[0_4px_20px_rgba(6,78,59,0.15)]">
        <h1 className="text-white text-xl font-extrabold tracking-wide">SwiftHire Corporate</h1>
        
        <div className="flex items-center gap-8">
          <div className="flex gap-6">
            <Link 
              to={`/company-dashboard?id=${companyId}`} 
              className="text-emerald-100 font-semibold text-sm pb-1 border-b-2 border-transparent hover:text-white transition-colors"
            >
              Overview Dashboard
            </Link>
            <Link 
              to={`/company-bookings?id=${companyId}`} 
              className="text-emerald-100 font-semibold text-sm pb-1 border-b-2 border-transparent hover:text-white transition-colors"
            >
              Team Bookings
            </Link>
            <Link 
              to={`/company-posts?id=${companyId}`} 
              className="text-white font-semibold text-sm pb-1 border-b-2 border-white transition-colors"
            >
              Manage Job Posts
            </Link>
          </div>

          <button
            onClick={handleLogout}
            className="bg-[#059669]/40 hover:bg-red-600 text-white font-bold text-xs uppercase tracking-wider px-4 py-2 rounded-lg border border-emerald-400/30 hover:border-red-500 transition-all duration-200 shadow-sm"
          >
            Logout
          </button>
        </div>
      </nav>

      {/* Main Split Grid Workspace */}
      <main className="max-w-7xl mx-auto my-10 px-6 grid grid-cols-1 lg:grid-cols-[1.1fr_1.9fr] gap-9">
        
        {/* Form Column Side: Form Card Assembly */}
        <div className="bg-white border border-[#e2e8f0] rounded-xl p-8 h-fit shadow-[0_10px_25px_rgba(6,78,59,0.05)]">
          <h2 className="text-xl font-extrabold text-[#064e3b] border-l-4 border-[#10b981] pl-2.5 mb-6">
            Create New Posting
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="postTitle" className="font-bold text-[0.8rem] uppercase text-[#374151] tracking-[0.7px]">
                Job Title / Project Assignment
              </label>
              <input 
                type="text" 
                id="postTitle"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="p-3 border-2 border-[#e2e8f0] rounded-lg text-[0.95rem] bg-[#f9fafb] outline-none transition-all focus:border-[#10b981] focus:bg-white focus:ring-4 focus:ring-[#ecfdf5]" 
                placeholder="e.g. Solar Inverter Setup Team Needed" 
                required 
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="postCategory" className="font-bold text-[0.8rem] uppercase text-[#374151] tracking-[0.7px]">
                Target Service Category
              </label>
              <select 
                id="postCategory"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="p-3 border-2 border-[#e2e8f0] rounded-lg text-[0.95rem] bg-[#f9fafb] outline-none transition-all focus:border-[#10b981] focus:bg-white focus:ring-4 focus:ring-[#ecfdf5] cursor-pointer"
                required
              >
                <option value="">Select a service category...</option>
                <option value="Electricians (Inverters & Solar)">Electricians (Inverters & Solar)</option>
                <option value="Plumbing & Leak Detection">Plumbing & Leak Detection</option>
                <option value="Handyman & Painting">Handyman & Painting</option>
                <option value="CCTV & Gate Motor Repair">CCTV & Gate Motor Repair</option>
                <option value="Website Design">Website Design</option>
                <option value="Cybersecurity & IT Support">Cybersecurity & IT Support</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="postLocation" className="font-bold text-[0.8rem] uppercase text-[#374151] tracking-[0.7px]">
                Operational Suburb / Region
              </label>
              <input 
                type="text" 
                id="postLocation"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="p-3 border-2 border-[#e2e8f0] rounded-lg text-[0.95rem] bg-[#f9fafb] outline-none transition-all focus:border-[#10b981] focus:bg-white focus:ring-4 focus:ring-[#ecfdf5]" 
                placeholder="e.g. Sandton, Gauteng" 
                required 
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="postBudget" className="font-bold text-[0.8rem] uppercase text-[#374151] tracking-[0.7px]">
                Estimated Value / Maximum Budget (R)
              </label>
              <input 
                type="number" 
                id="postBudget"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="p-3 border-2 border-[#e2e8f0] rounded-lg text-[0.95rem] bg-[#f9fafb] outline-none transition-all focus:border-[#10b981] focus:bg-white focus:ring-4 focus:ring-[#ecfdf5]" 
                placeholder="e.g. 7500" 
                required 
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-bold text-[0.8rem] uppercase text-[#374151] tracking-[0.7px]">
                Project Picture / Reference Image
              </label>
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-[#10b981] bg-[#f0fdf4] p-5 rounded-lg text-center cursor-pointer transition-colors hover:bg-[#d1fae5]"
              >
                <p className="m-0 text-sm font-semibold text-[#065f46]">📸 Click to attach project photo</p>
                <span className="block text-xs text-[#4b5563] mt-1">Supports PNG, JPG or JPEG images</span>
              </div>
              <input 
                type="file" 
                ref={fileInputRef}
                accept="image/*" 
                className="hidden" 
                onChange={handleImagePreview} 
              />
              
              {base64Image && (
                <div className="mt-3 relative">
                  <button 
                    type="button" 
                    onClick={clearImagePreview}
                    className="absolute top-2 right-2 bg-red-500/90 text-white rounded-full w-6 h-6 flex items-center justify-center font-bold text-xs hover:bg-red-600 cursor-pointer"
                  >
                    ×
                  </button>
                  <img src={base64Image} className="w-full max-h-[180px] object-cover rounded-md border-2 border-[#cbd5e1]" alt="Upload preview" />
                </div>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="postDescription" className="font-bold text-[0.8rem] uppercase text-[#374151] tracking-[0.7px]">
                Detailed Requirements & Scope
              </label>
              <textarea 
                id="postDescription"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="p-3 border-2 border-[#e2e8f0] rounded-lg text-[0.95rem] bg-[#f9fafb] outline-none transition-all min-h-[110px] resize-vertical focus:border-[#10b981] focus:bg-white focus:ring-4 focus:ring-[#ecfdf5]" 
                placeholder="Outline the complete milestones, physical tools, and expertise required for this job assignment..." 
                required 
              />
            </div>

            <button 
              type="submit" 
              disabled={submitting}
              className="w-full mt-2 bg-[#10b981] text-white p-3.5 rounded-lg font-bold text-base shadow-[0_4px_12px_rgba(16,185,129,0.2)] cursor-pointer transition-all hover:bg-[#059669] hover:-translate-y-0.5 hover:shadow-[0_6px_15px_rgba(5,150,105,0.3)] disabled:bg-[#cbd5e1] disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
            >
              {submitting ? 'Publishing Post...' : 'Publish Operational Post'}
            </button>

            {statusMsg.text && (
              <p className={`mt-4 text-sm text-center font-semibold ${
                statusMsg.type === 'success' ? 'text-[#059669]' : statusMsg.type === 'error' ? 'text-red-600' : 'text-[#0f172a]'
              }`}>
                {statusMsg.text}
              </p>
            )}
          </form>
        </div>

        {/* Timeline Showcase Display Column */}
        <div className="space-y-6">
          <h2 className="text-xl font-extrabold text-[#064e3b] m-0">Your Live Corporate Opportunities</h2>
          
          <div className="flex flex-col gap-5">
            {loading ? (
              <div className="text-center text-[#4b5563] font-semibold p-10 bg-white border border-[#e2e8f0] rounded-xl shadow-sm">
                Retrieving active corporate database records...
              </div>
            ) : posts.length === 0 ? (
              <div className="text-center text-[#4b5563] font-medium p-10 bg-white border border-[#e2e8f0] rounded-xl shadow-sm">
                No jobs currently posted. Use the form to your left to launch your first active dispatch posting.
              </div>
            ) : (
              posts.map((post) => (
                <div key={post.id} className="bg-white border border-[#e2e8f0] rounded-xl p-6 shadow-[0_6px_18px_rgba(0,0,0,0.03)] relative transition-transform duration-200 hover:-translate-y-0.5">
                  
                  <button 
                    onClick={() => deletePost(post.id)}
                    className="absolute top-6 right-6 bg-red-50 border border-red-200 text-red-500 font-bold text-xs px-3 py-1.5 rounded-md cursor-pointer transition-colors hover:bg-red-500 hover:text-white"
                  >
                    Remove
                  </button>

                  <h3 className="text-lg font-bold text-[#064e3b] m-0 pr-24 mb-2.5">
                    {post.title}
                  </h3>

                  <div className="flex items-center gap-3 text-sm text-[#4b5563] mb-4 flex-wrap">
                    <span className="bg-[#d1fae5] text-[#065f46] font-bold text-xs px-3 py-1 rounded-full">
                      {post.category}
                    </span>
                    {/* ✅ OPTIMIZATION: Cleaned local ZAR syntax representation tracking fields */}
                    <span className="bg-[#f0fdf4] text-[#16a34a] border border-[#bbf7d0] font-bold text-xs px-3 py-1 rounded-full">
                      R {(Number(post.budget) || 0).toLocaleString('en-ZA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                    <span className="text-xs font-medium">
                      📍 {post.location}
                    </span>
                  </div>

                  {post.image_data && (
                    <img 
                      src={post.image_data} 
                      className="w-full max-h-[280px] object-cover rounded-lg border border-[#e2e8f0] mb-4" 
                      alt="Project reference map parameters" 
                    />
                  )}

                  <p className="m-0 text-[0.98rem] text-[#374151] leading-relaxed">
                    {post.description}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
}