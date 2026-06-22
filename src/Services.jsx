import React from 'react';
import { useNavigate } from 'react-router-dom';
import { createClient } from '@supabase/supabase-js';
import { Bolt, Wrench, Code, Paintbrush, Shield, Briefcase, Camera, ChevronRight } from 'lucide-react';

// ✅ SECURE UPDATE: Safe environment lookup variables matching project `.env` targets
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

const _supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export default function Services() {
  const navigate = useNavigate();

  // Dynamic service array definition to clean up structural code duplication
  const serviceCategories = [
    {
      title: "Home & Maintenance",
      icon: <Wrench className="w-4 h-4 text-[#065f46]" />,
      items: ["Plumbing & Leak Detection", "Electricians (Inverters & Solar)", "Handyman & Painting"]
    },
    {
      title: "Tech & Development",
      icon: <Code className="w-4 h-4 text-[#065f46]" />,
      items: ["Website Design", "Data Analysis", "Cybersecurity & IT Support"]
    },
    {
      title: "Creative & Marketing",
      icon: <Paintbrush className="w-4 h-4 text-[#065f46]" />,
      items: ["Logo & Brand Identity", "Social Media Management", "Video Editing"]
    },
    {
      title: "Security & Logistics",
      icon: <Shield className="w-4 h-4 text-[#065f46]" />,
      items: ["CCTV & Gate Motor Repair", "Close Protection/Private Security", "Furniture Removals & Courier", "Event Security"]
    },
    {
      title: "Business & Finance",
      icon: <Briefcase className="w-4 h-4 text-[#065f46]" />,
      items: ["Virtual Assistant", "Tutoring"]
    },
    {
      title: "Events & Lifestyle",
      icon: <Camera className="w-4 h-4 text-[#065f46]" />,
      items: ["Photography & Videography", "Personal Trainers", "Hair & Beauty", "Catering & Event Planning"]
    }
  ];

  const handleServiceSelect = async (rawItemText) => {
    try {
      // Dynamic active session verification flow
      const { data: { user } } = await _supabase.auth.getUser();

      if (!user) {
        alert("You have to be logged in to choose or request a service.");
        navigate('/login');
        return;
      }

      // Regex filter parameters out to isolate pristine names cleanly
      let cleanQuery = rawItemText.replace(/ *\([^)]*\) */g, "").trim();
      
      // Navigate cleanly over to your local region layout filter engine
      navigate(`/locations?service=${encodeURIComponent(cleanQuery)}`);

    } catch (err) {
      console.error("Session matching pipe lifecycle exception:", err);
    }
  };

  return (
    <div className="min-h-screen bg-[#f0fdf4] text-[#062f22] font-sans antialiased">
      
      {/* Premium Navigation Header Component */}
      <nav className="bg-[#064e3b] py-4 border-b border-[#047857] sticky top-0 z-50 shadow-sm">
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
          <button onClick={() => navigate('/')} className="text-xl font-extrabold text-white flex items-center gap-2 bg-transparent border-none cursor-pointer tracking-wide">
            <Bolt className="text-[#10b981] fill-[#10b981]" size={20} /> SwiftHire<span className="text-[#10b981]">.za</span>
          </button>
          
          <ul className="flex items-center gap-6 list-none m-0 p-0">
            <li><button onClick={() => navigate('/')} className="text-[#a7f3d0] hover:text-white font-semibold text-sm transition-colors bg-transparent border-none cursor-pointer">Home</button></li>
            <li><button onClick={() => navigate('/services')} className="text-white border-b-2 border-white pb-1 font-semibold text-sm bg-transparent border-none cursor-pointer">Services</button></li>
            <li><button onClick={() => navigate('/about')} className="text-[#a7f3d0] hover:text-white font-semibold text-sm transition-colors bg-transparent border-none cursor-pointer">About</button></li>
            <li><button onClick={() => navigate('/signup')} className="text-[#a7f3d0] hover:text-white font-semibold text-sm transition-colors bg-transparent border-none cursor-pointer">Sign Up</button></li>
          </ul>
        </div>
      </nav>

      {/* Styled Corporate Hero Section */}
      <header className="bg-[#064e3b] py-16 text-center text-white border-t border-[#047857]">
        <div className="max-w-3xl mx-auto px-6">
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight">
            Find local & digital talent in <span className="text-[#10b981]">South Africa</span>
          </h1>
          <p className="text-[#d1fae5] mt-3 max-w-xl mx-auto text-sm font-medium opacity-90 leading-relaxed">
            Select a localized service category below to view matching service provider specialist teams available within your immediate metro district.
          </p>
        </div>
      </header>

      {/* Main Structural Categories Grid */}
      <main className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {serviceCategories.map((cat, idx) => (
            <section 
              key={idx} 
              className="bg-white rounded-2xl p-5 shadow-sm border border-[#e6f4ea] hover:shadow-md transition-all duration-200"
            >
              <div className="flex items-center gap-3.5 pb-3 mb-4 border-b border-[#e6f4ea]">
                <div className="w-9 h-9 bg-[#d1fae5] rounded-xl flex items-center justify-center shadow-sm">
                  {cat.icon}
                </div>
                <h3 className="text-base font-bold text-[#062f22] tracking-tight">{cat.title}</h3>
              </div>

              <ul className="list-none p-0 m-0 space-y-1">
                {cat.items.map((item, itemIdx) => (
                  <li 
                    key={itemIdx}
                    onClick={() => handleServiceSelect(item)}
                    className="group flex items-center justify-between py-2.5 px-2.5 rounded-xl text-[#1f4d40] text-xs font-semibold cursor-pointer hover:bg-[#f0fdf4] hover:text-[#059669] transition-all duration-150"
                  >
                    {item}
                    <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-[#10b981] group-hover:translate-x-0.5 transition-all duration-150" />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </main>

    </div>
  );
}