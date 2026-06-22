import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createClient } from '@supabase/supabase-js';

// ✅ SECURE UPDATE: Safe environment lookup variables matching project `.env` targets
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

const _supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export default function ProjectShowcases() {
  const navigate = useNavigate();

  // Navigation & Menu States
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Core Functional States
  const [currentUserId, setCurrentUserId] = useState(null);
  const [posts, setPosts] = useState([]);
  const [authError, setAuthError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form Input States
  const [title, setTitle] = useState('');
  const [jobType, setJobType] = useState('');
  const [content, setContent] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);

  useEffect(() => {
    initPostsPage();
  }, []);

  async function initPostsPage() {
    setIsLoading(true);
    const { data: { user }, error: authErr } = await _supabase.auth.getUser();
    
    if (authErr || !user) {
      setAuthError(true);
      setIsLoading(false);
      return;
    }

    setCurrentUserId(user.id);
    await loadProfessionalFeed(user.id);
    setIsLoading(false);
  }

  async function loadProfessionalFeed(userId) {
    const { data, error } = await _supabase
      .from('Posts')
      .select('*')
      .eq('professional_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error("Error connecting to feed database:", error);
      return;
    }
    setPosts(data || []);
  }

  function handleFileChange(e) {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFile(e.target.files[0]);
    } else {
      setSelectedFile(null);
    }
  }

  async function handlePostSubmit(e) {
    e.preventDefault();
    setIsSubmitting(true);

    let uploadedImageUrl = null;

    try {
      if (selectedFile) {
        const fileExtension = selectedFile.name.split('.').pop();
        const uniqueFileName = `${currentUserId}/${Date.now()}.${fileExtension}`;

        const { error: storageError } = await _supabase.storage
          .from('project-images')
          .upload(uniqueFileName, selectedFile, {
            cacheControl: '3600',
            upsert: false
          });

        if (storageError) {
          alert("Image Storage Error: " + storageError.message);
          setIsSubmitting(false);
          return;
        }

        const { data: publicUrlData } = _supabase.storage
          .from('project-images')
          .getPublicUrl(uniqueFileName);

        uploadedImageUrl = publicUrlData.publicUrl;
      }

      const { error: dbError } = await _supabase
        .from('Posts')
        .insert([
          {
            professional_id: currentUserId,
            title: title,
            job_type: jobType,
            image_url: uploadedImageUrl,
            content: content
          }
        ]);

      if (!dbError) {
        alert("Success: Your project showcase has been successfully published.");
        setTitle('');
        setJobType('');
        setContent('');
        setSelectedFile(null);
        
        // Form element state target sync validation patch
        e.target.reset();
        await loadProfessionalFeed(currentUserId);
      } else {
        alert("Database Error: " + dbError.message);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleSignOut() {
    const { error } = await _supabase.auth.signOut();
    if (error) console.error("Error signing out:", error.message);
    navigate('/login');
  }

  return (
    <div className="min-h-screen bg-[#f0fdf4] text-[#062f22] font-sans antialiased flex flex-col lg:flex-row w-full">
      
      {/* Mobile Top Header Navigation Row */}
      <div className="lg:hidden flex justify-between items-center bg-[#064e3b] text-white p-4 sticky top-0 z-[1001] w-full shadow-md">
        <div className="text-xl font-extrabold tracking-tight">
          SwiftHire<span className="text-[#10b981] text-xs font-bold uppercase bg-[#10b981]/15 p-1 px-2 rounded ml-1.5 align-middle">PRO</span>
        </div>
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="bg-none border-none text-white text-2xl cursor-pointer p-1 focus:outline-none"
        >
          <i className={`fas ${mobileMenuOpen ? 'fa-times' : 'fa-bars'}`}></i>
        </button>
      </div>

      {/* Sidebar Navigation Context */}
      <nav className={`
        w-[260px] bg-[#064e3b] text-[#a7f3d0] flex flex-col p-7 px-5 h-screen fixed left-0 top-0 z-[1000] border-r border-white/5 box-border transition-transform duration-300 lg:translate-x-0
        ${mobileMenuOpen ? 'translate-x-0 mt-[60px] lg:mt-0' : '-translate-x-[260px] lg:translate-x-0'}
      `}>
        <div className="hidden lg:block text-2xl font-extrabold tracking-tight mb-10 text-white">
          SwiftHire<span className="text-[#10b981] text-xs font-bold uppercase bg-[#10b981]/15 p-1 px-2 rounded ml-1.5 align-middle">PRO</span>
        </div>

        <ul className="list-none p-0 m-0 space-y-1.5">
          <li 
            onClick={() => navigate('/dashboard')}
            className="text-[#a7f3d0] hover:bg-[#047857] hover:text-white rounded-lg cursor-pointer transition-all duration-200"
          >
            <span className="flex items-center gap-3 p-3 px-4 text-[0.95rem] font-medium w-full">
              <i className="fas fa-th-large w-5 text-center"></i> Overview
            </span>
          </li>
          
          <li 
            onClick={() => navigate('/bookings')}
            className="text-[#a7f3d0] hover:bg-[#047857] hover:text-white rounded-lg cursor-pointer transition-all duration-200"
          >
            <span className="flex items-center gap-3 p-3 px-4 text-[0.95rem] font-medium w-full">
              <i className="fas fa-calendar-check w-5 text-center"></i> My Bookings
            </span>
          </li>
          
          <li className="text-[#a7f3d0] hover:bg-[#047857] hover:text-white rounded-lg cursor-pointer transition-all duration-200">
            <span className="flex items-center gap-3 p-3 px-4 text-[0.95rem] font-medium w-full">
              <i className="fas fa-wallet w-5 text-center"></i> Wallet &amp; Payouts
            </span>
          </li>

          <li 
            className="bg-[#10b981] text-white font-semibold shadow-md shadow-[#10b981]/20 rounded-lg cursor-pointer"
          >
            <span className="flex items-center gap-3 p-3 px-4 text-[0.95rem] font-medium w-full">
              <i className="fas fa-camera w-5 text-center"></i> Project Showcases
            </span>
          </li>

          <li 
            onClick={() => navigate('/dashboard')} // Maps back to setting view hook trigger state
            className="text-[#a7f3d0] hover:bg-[#047857] hover:text-white rounded-lg cursor-pointer transition-all duration-200"
          >
            <span className="flex items-center gap-3 p-3 px-4 text-[0.95rem] font-medium w-full">
              <i className="fas fa-cog w-5 text-center"></i> Settings
            </span>
          </li>
        </ul>

        <div className="mt-auto pt-4">
          <button 
            onClick={handleSignOut}
            className="w-full p-3 bg-white/5 border border-white/10 text-[#a7f3d0] rounded-lg font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer transition-all duration-200 hover:bg-[#ef4444] hover:border-[#ef4444] hover:text-white focus:outline-none"
          >
            <i className="fas fa-sign-out-alt"></i> Logout
          </button>
        </div>
      </nav>

      {/* Main Workspace Frame */}
      <main className="flex-1 lg:ml-[260px] p-6 md:p-10 lg:p-12 w-full lg:w-[calc(100%-260px)] box-border">
        {authError && (
          <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-6 text-center font-bold shadow-sm">
            <i className="fas fa-exclamation-circle mr-2 text-base"></i> Authentication required. Please log in to your account.
          </div>
        )}

        {!authError && (
          <div className="space-y-10 animate-[fadeIn_0.2s_ease-out]">
            <header>
              <h1 className="m-0 mb-1.5 text-3xl font-extrabold tracking-tight text-[#062f22]">
                Project Showcases
              </h1>
              <p className="m-0 text-[#3f6257] text-[1rem]">
                Publish updates on your recent jobs to demonstrate quality workmanship to potential clients.
              </p>
            </header>

            {/* Showcase Generation Form Card */}
            <section className="bg-white p-6 md:p-8 rounded-xl border border-[#d1fae5] shadow-sm shadow-[#064e3b]/5">
              <h3 className="m-0 mb-6 text-xl font-bold text-[#062f22]">Create a New Showcase Post</h3>
              <form onSubmit={handlePostSubmit} className="space-y-5">
                <div className="flex flex-col gap-2">
                  <label className="text-[0.8rem] font-bold text-[#3f6257] uppercase tracking-wider">Project Title / Action Taken</label>
                  <input 
                    type="text" 
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="p-3 border border-[#d1fae5] rounded-md text-[0.95rem] text-[#062f22] bg-white outline-none focus:border-[#10b981] focus:ring-4 focus:ring-[#d1fae5]" 
                    placeholder="e.g., Main water line connection repair" 
                    required 
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[0.8rem] font-bold text-[#3f6257] uppercase tracking-wider">Service Classification / Category Tag</label>
                  <input 
                    type="text" 
                    value={jobType}
                    onChange={(e) => setJobType(e.target.value)}
                    className="p-3 border border-[#d1fae5] rounded-md text-[0.95rem] text-[#062f22] bg-white outline-none focus:border-[#10b981] focus:ring-4 focus:ring-[#d1fae5]" 
                    placeholder="e.g., Plumbing, Electrical, General Maintenance" 
                    required 
                  />
                </div>
                
                <div className="flex flex-col gap-2">
                  <label className="text-[0.8rem] font-bold text-[#3f6257] uppercase tracking-wider">Project Photo</label>
                  <div className="relative border-2 border-dashed border-[#d1fae5] rounded-md p-8 text-center bg-[#f8fafc] hover:bg-[#f0fdf4] hover:border-[#10b981] cursor-pointer transition-all duration-200">
                    <span className="text-[0.95rem] text-[#3f6257] font-medium block">
                      {selectedFile ? (
                        <>
                          <i className="fas fa-file-image text-2xl mb-2 text-[#10b981] block"></i>
                          Selected: <strong className="text-[#062f22]">{selectedFile.name}</strong>
                        </>
                      ) : (
                        <>
                          <i className="fas fa-cloud-upload-alt text-2xl mb-2 text-[#10b981] block"></i>
                          Click to upload an image from your device
                        </>
                      )}
                    </span>
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleFileChange}
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[0.8rem] font-bold text-[#3f6257] uppercase tracking-wider">Job Details and Explanation</label>
                  <textarea 
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    rows="5" 
                    className="p-3 border border-[#d1fae5] rounded-md text-[0.95rem] font-sans text-[#062f22] bg-white outline-none focus:border-[#10b981] focus:ring-4 focus:ring-[#d1fae5]" 
                    placeholder="Provide details on the job completed, issues addressed, and solutions implemented..." 
                    required
                  ></textarea>
                </div>

                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="bg-[#10b981] hover:bg-[#059669] disabled:bg-slate-300 text-white font-semibold p-3 px-6 rounded-md text-[0.95rem] inline-flex items-center gap-2 cursor-pointer border-none shadow-md shadow-[#10b981]/20 transform hover:-translate-y-px transition-all duration-150 focus:outline-none"
                >
                  {isSubmitting ? 'Processing and uploading...' : 'Publish Project Showcase'}
                </button>
              </form>
            </section>

            {/* Published Showcases Feed System */}
            <section className="space-y-6">
              <h2 className="m-0 text-xl font-bold text-[#062f22]">Published Showcases</h2>
              
              {isLoading ? (
                <p className="text-[#3f6257] text-[0.95rem]">Checking live publications feed stream...</p>
              ) : posts.length === 0 ? (
                <p className="text-[#3f6257] text-[0.95rem] italic">You have not published any project updates yet.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {posts.map((post) => (
                    <div key={post.id} className="bg-white border border-[#d1fae5] rounded-xl overflow-hidden flex flex-col shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
                      {post.image_url ? (
                        <img src={post.image_url} className="w-full h-[220px] object-cover border-b border-[#d1fae5]" alt={post.title} />
                      ) : (
                        <div className="w-full h-[220px] bg-[#f0fdf4] flex items-center justify-center text-[#10b981] text-3xl border-b border-[#d1fae5]">
                          <i className="far fa-image"></i>
                        </div>
                      )}
                      <div className="p-6 flex flex-col flex-grow">
                        <span className="self-start bg-[#d1fae5] text-[#059669] text-[0.75rem] font-bold p-1 px-2.5 rounded-md mb-3.5 uppercase tracking-wider">
                          {post.job_type || 'Project'}
                        </span>
                        <h4 className="m-0 mb-2 text-lg font-bold text-[#062f22] line-clamp-1">{post.title}</h4>
                        <p className="text-[#3f6257] text-[0.95rem] leading-relaxed mb-6 flex-grow line-clamp-4">{post.content}</p>
                        <span className="text-[0.8rem] text-[#3f6257] font-semibold flex items-center gap-1.5 pt-3.5 border-t border-[#f0fdf4]">
                          <i className="far fa-calendar"></i> Published {new Date(post.created_at).toLocaleDateString('en-ZA')}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}