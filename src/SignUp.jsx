import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createClient } from '@supabase/supabase-js';

// ✅ SECURE UPDATE: Pulled out hardcoded URL and Anon Key tokens to prevent repository leak overrides
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export default function SignUp() {
  const navigate = useNavigate();

  // Unified form control state wrapper
  const [formData, setFormData] = useState({
    roleType: 'pro',
    fullName: '',
    email: '',
    password: '',
    province: '',
    location: '',
    service: '',
    rate: '',
    companyCode: ''
  });

  const [status, setStatus] = useState({ message: '', type: '' });
  const [loading, setLoading] = useState(false);

  // High-fidelity structural lookup data matching your original system
  const cityData = {
    "Gauteng": ["Sandton", "Pretoria", "Randburg", "Midrand", "Soweto", "Centurion", "Benoni", "Roodepoort"],
    "Western Cape": ["Cape Town", "Stellenbosch", "George", "Paarl", "Somerset West", "Durbanville", "Knysna", "Mossel Bay"],
    "KwaZulu-Natal": ["Durban", "Umhlanga", "Pietermaritzburg", "Ballito", "Richards Bay", "Newcastle", "Margate"],
    "Eastern Cape": ["Gqeberha (Port Elizabeth)", "East London", "Makhanda (Grahamstown)", "Mthatha", "Jeffreys Bay", "Kariega (Uitenhage)"],
    "Free State": ["Bloemfontein", "Welkom", "Sasolburg", "Bethlehem", "Kroonstad", "Ficksburg"],
    "Limpopo": ["Polokwane", "Mbombela (Nelspruit)", "Thohoyandou", "Tzaneen", "Phalaborwa", "Mokopane", "Bela-Bela"],
    "Mpumalanga": ["Mbombela (Nelspruit)", "eMalahleni (Witbank)", "Secunda", "Middelburg", "Ermelo", "White River"],
    "North West": ["Rustenburg", "Mahikeng (Mafikeng)", "Potchefstroom", "Klerksdorp", "Brits", "Vryburg"],
    "Northern Cape": ["Kimberley", "Upington", "Springbok", "Kuruman", "De Aar", "Postmasburg"]
  };

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [id]: value,
      // Clear location option if province modifies to guard layout structure integrity
      ...(id === 'province' ? { location: '' } : {})
    }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    loading(true);
    setStatus({ message: "Processing secure account creation...", type: "info" });

    let linkedCompanyId = null;

    // Company Invite Code validation block
    if (formData.roleType === 'employee') {
      setStatus({ message: "Verifying company details...", type: "info" });
      try {
        const { data: company, error: compError } = await supabase
          .from('Companies')
          .select('id')
          .eq('invite_code', formData.companyCode.trim())
          .single();

        if (compError || !company) {
          setStatus({ message: "Error: Invalid company invite code.", type: "error" });
          alert("Invalid company code. Please check with your team manager.");
          setLoading(false);
          return;
        }
        linkedCompanyId = company.id;
      } catch (err) {
        setStatus({ message: "Company structural validation failed.", type: "error" });
        setLoading(false);
        return;
      }
    }

    setStatus({ message: "Creating secure credentials...", type: "info" });

    // Supabase auth registration module
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: formData.email,
      password: formData.password,
    });

    if (authError) {
      setStatus({ message: `Auth Error: ${authError.message}`, type: "error" });
      alert(`Auth Error: ${authError.message}`);
      setLoading(false);
      return;
    }

    // Database synchronisation record injection 
    const user = authData.user;
    const proData = {
      id: user.id,
      full_name: formData.fullName,
      service: formData.service,
      location: formData.location,
      hourly_rate: parseInt(formData.rate, 10),
      is_verified: false,
      role: formData.roleType,
      company_id: linkedCompanyId
    };

    const { error: dbError } = await supabase
      .from('Professionals')
      .insert([proData]);

    if (dbError) {
      console.error("Database Error:", dbError);
      setStatus({ message: `Profile Sync Error: ${dbError.message}`, type: "error" });
      alert(`Auth worked, but Profile failed: ${dbError.message}`);
      setLoading(false);
    } else {
      setStatus({ message: "Account verified! Redirecting...", type: "success" });
      setTimeout(() => {
        // Safe programmatic redirection to login via React Router layout contexts
        navigate(`/login?id=${user.id}`);
      }, 1500);
    }
  };

  return (
    <div className="min-h-screen bg-[#f0fdf4] text-[#062f22] font-sans antialiased flex flex-col">
      
      {/* Premium Sticky Navigation Bar */}
      <nav className="bg-gradient-to-br from-[#064e3b] to-[#047857] py-[18px] border-b-4 border-[#10b981] fixed top-0 left-0 right-0 z-[1000] shadow-[0_4px_20px_rgba(6,78,59,0.15)]">
        <div className="max-w-[1200px] mx-auto px-5 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-0">
          <Link to="/" className="text-xl font-extrabold text-white flex items-center gap-2 tracking-[0.5px] no-underline">
            <i className="fas fa-bolt text-[#10b981]"></i> SwiftHire<span className="text-[#10b981]">.za</span>
          </Link>
          <ul className="flex items-center list-none m-0 p-0 gap-[15px] sm:gap-[25px]">
            <li><Link to="/" className="text-[#e2e8f0] no-underline font-semibold text-[0.85rem] md:text-[0.95rem] hover:text-white transition-colors duration-200">Home</Link></li>
            <li><Link to="/services" className="text-[#e2e8f0] no-underline font-semibold text-[0.85rem] md:text-[0.95rem] hover:text-white transition-colors duration-200">Services</Link></li>
            <li><Link to="/about" className="text-[#e2e8f0] no-underline font-semibold text-[0.85rem] md:text-[0.95rem] hover:text-white transition-colors duration-200">About</Link></li>
            <li><Link to="/signup" className="text-white no-underline font-semibold text-[0.85rem] md:text-[0.95rem] border-b-2 border-white pb-[4px] transition-colors duration-200">Sign Up</Link></li>
          </ul>
        </div>
      </nav>

      {/* Main Structural Layout Form Card Viewport */}
      <div className="flex-1 flex justify-center items-center px-5 pt-[140px] pb-[60px] md:pt-[120px]">
        <div className="bg-white p-8 md:p-10 rounded-2xl border border-[#d1fae5] w-full max-w-[520px] shadow-[0_10px_30px_-5px_rgba(6,78,59,0.05)]">
          <h2 className="m-0 mb-2 text-2xl font-extrabold tracking-tight text-[#062f22]">List Your Service</h2>
          <p className="m-0 mb-8 text-[#3f6257] text-[0.95rem] line-height-[1.4]">Start receiving job requests in your local area.</p>

          <form onSubmit={handleFormSubmit} className="space-y-5">
            
            {/* Account Type Field */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="roleType" className="font-semibold text-[0.75rem] uppercase tracking-wider text-[#3f6257]">Account Type</label>
              <select id="roleType" value={formData.roleType} onChange={handleChange} required className="w-full p-3.5 border border-[#cce3da] rounded-lg text-[0.95rem] text-[#062f22] bg-[#fafdfc] focus:outline-none focus:border-[#10b981] focus:bg-white focus:ring-3 focus:ring-[#10b981]/12 cursor-pointer transition-all duration-200">
                <option value="pro">Independent Professional</option>
                <option value="employee">Company Employee</option>
              </select>
            </div>

            {/* Full Name Input Field */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="fullName" className="font-semibold text-[0.75rem] uppercase tracking-wider text-[#3f6257]">Full Name</label>
              <input type="text" id="fullName" value={formData.fullName} onChange={handleChange} placeholder="e.g. Thabo Mokoena" required className="w-full p-3.5 border border-[#cce3da] rounded-lg text-[0.95rem] text-[#062f22] bg-[#fafdfc] focus:outline-none focus:border-[#10b981] focus:bg-white focus:ring-3 focus:ring-[#10b981]/12 placeholder-[#9cb3ab] transition-all duration-200" />
            </div>

            {/* Email Input Field */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="email" className="font-semibold text-[0.75rem] uppercase tracking-wider text-[#3f6257]">Email Address</label>
              <input type="email" id="email" value={formData.email} onChange={handleChange} placeholder="thabo@example.com" required className="w-full p-3.5 border border-[#cce3da] rounded-lg text-[0.95rem] text-[#062f22] bg-[#fafdfc] focus:outline-none focus:border-[#10b981] focus:bg-white focus:ring-3 focus:ring-[#10b981]/12 placeholder-[#9cb3ab] transition-all duration-200" />
            </div>

            {/* Password Input Field */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="password" className="font-semibold text-[0.75rem] uppercase tracking-wider text-[#3f6257]">Password</label>
              <input type="password" id="password" value={formData.password} onChange={handleChange} placeholder="Minimum 6 characters" required minLength="6" className="w-full p-3.5 border border-[#cce3da] rounded-lg text-[0.95rem] text-[#062f22] bg-[#fafdfc] focus:outline-none focus:border-[#10b981] focus:bg-white focus:ring-3 focus:ring-[#10b981]/12 placeholder-[#9cb3ab] transition-all duration-200" />
            </div>

            {/* Province Select Option Module */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="province" className="font-semibold text-[0.75rem] uppercase tracking-wider text-[#3f6257]">Province</label>
              <select id="province" value={formData.province} onChange={handleChange} required className="w-full p-3.5 border border-[#cce3da] rounded-lg text-[0.95rem] text-[#062f22] bg-[#fafdfc] focus:outline-none focus:border-[#10b981] focus:bg-white focus:ring-3 focus:ring-[#10b981]/12 cursor-pointer transition-all duration-200">
                <option value="">Select Province...</option>
                {Object.keys(cityData).map(prov => (
                  <option key={prov} value={prov}>{prov}</option>
                ))}
              </select>
            </div>

            {/* City / Region Cascading Options Select Menu */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="location" className="font-semibold text-[0.75rem] uppercase tracking-wider text-[#3f6257]">City / Region</label>
              <select id="location" value={formData.location} onChange={handleChange} required disabled={!formData.province} className="w-full p-3.5 border border-[#cce3da] rounded-lg text-[0.95rem] text-[#062f22] bg-[#fafdfc] focus:outline-none focus:border-[#10b981] focus:bg-white focus:ring-3 focus:ring-[#10b981]/12 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200">
                <option value="">Select City...</option>
                {formData.province && cityData[formData.province].map(city => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>
            </div>

            {/* Service Category Layout Selector */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="service" className="font-semibold text-[0.75rem] uppercase tracking-wider text-[#3f6257]">Service Category</label>
              <select id="service" value={formData.service} onChange={handleChange} required className="w-full p-3.5 border border-[#cce3da] rounded-lg text-[0.95rem] text-[#062f22] bg-[#fafdfc] focus:outline-none focus:border-[#10b981] focus:bg-white focus:ring-3 focus:ring-[#10b981]/12 cursor-pointer transition-all duration-200">
                <option value="">Select a service...</option>
                <optgroup label="Home & Maintenance">
                  <option value="Plumbing & Leak Detection">Plumbing & Leak Detection</option>
                  <option value="Electricians (Inverters & Solar)">Electricians (Inverters & Solar)</option>
                  <option value="Handyman & Painting">Handyman & Painting</option>
                </optgroup>
                <optgroup label="Creative & Marketing">
                  <option value="Logo & Brand Identity">Logo & Brand Identity</option>
                  <option value="Social Media Management">Social Media Management</option>
                  <option value="Video Editing">Video Editing</option>
                </optgroup>
                <optgroup label="Security & Logistics">
                  <option value="CCTV & Gate Motor Repair">CCTV & Gate Motor Repair</option>
                  <option value="Close Protection/Private Security">Close Protection/Private Security</option>
                  <option value="Furniture Removals & Courier">Furniture Removals & Courier</option>
                  <option value="Event Security">Event Security</option>
                </optgroup>
                <optgroup label="Events & Lifestyle">
                  <option value="Photography & Videography">Photography & Videography</option>
                  <option value="Personal Trainers">Personal Trainers</option>
                  <option value="Hair & Beauty">Hair & Beauty</option>
                  <option value="Catering & Event Planning">Catering & Event Planning</option>
                </optgroup>
                <optgroup label="Business & Finance">
                  <option value="Virtual Assistant">Virtual Assistant</option>
                  <option value="Tutoring">Tutoring</option>
                </optgroup>
                <optgroup label="Tech & Development">
                  <option value="Website Design">Website Design</option>
                  <option value="Data Analysis">Data Analysis</option>
                  <option value="Cybersecurity & IT Support">Cybersecurity & IT Support</option>
                </optgroup>
              </select>
            </div>

            {/* Hourly Rate Input Field */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="rate" className="font-semibold text-[0.75rem] uppercase tracking-wider text-[#3f6257]">Hourly Rate (R)</label>
              <input type="number" id="rate" value={formData.rate} onChange={handleChange} placeholder="e.g. 450" required min="1" className="w-full p-3.5 border border-[#cce3da] rounded-lg text-[0.95rem] text-[#062f22] bg-[#fafdfc] focus:outline-none focus:border-[#10b981] focus:bg-white focus:ring-3 focus:ring-[#10b981]/12 placeholder-[#9cb3ab] transition-all duration-200" />
            </div>

            {/* Dynamic Rendering Block for Company Invite Codes */}
            {formData.roleType === 'employee' && (
              <div className="flex flex-col gap-1.5 animate-[fadeIn_0.2s_ease-out]">
                <label htmlFor="companyCode" className="font-semibold text-[0.75rem] uppercase tracking-wider text-[#3f6257]">Company Invite Code</label>
                <input type="text" id="companyCode" value={formData.companyCode} onChange={handleChange} placeholder="e.g. SWIFT-SANDTON-101" required className="w-full p-3.5 border border-[#cce3da] rounded-lg text-[0.95rem] text-[#062f22] bg-[#fafdfc] focus:outline-none focus:border-[#10b981] focus:bg-white focus:ring-3 focus:ring-[#10b981]/12 placeholder-[#9cb3ab] transition-all duration-200" />
              </div>
            )}

            <button type="submit" disabled={loading} className="w-full mt-2.5 bg-[#10b981] text-white p-3.5 border-none rounded-lg font-semibold text-base cursor-pointer shadow-[0_4px_12px_rgba(16,185,129,0.15)] hover:bg-[#059669] hover:shadow-[0_6px_16px_rgba(5,150,105,0.2)] disabled:bg-[#a7f3d0] disabled:text-[#064e3b] disabled:cursor-not-allowed disabled:opacity-70 transition-all duration-150">
              Create Profile
            </button>
          </form>

          {/* Status Processing Feedback Alert Frame */}
          {status.message && (
            <p className={`mt-5 text-center text-sm font-semibold min-h-[20px] ${
              status.type === 'error' ? 'text-[#dc2626]' : status.type === 'success' ? 'text-[#059669]' : 'text-[#062f22]'
            }`}>
              {status.message}
            </p>
          )}

          {/* Clean Internal Navigation Anchor List */}
          <div className="mt-[30px] pt-[25px] border-t border-[#d1fae5] text-center text-sm flex flex-col gap-2.5">
            <p className="m-0 text-[#3f6257]">Already have an account? <Link to="/login" className="text-[#10b981] no-underline font-semibold hover:text-[#059669] hover:underline transition-all duration-150">Login here</Link></p>
            <p className="m-0 text-[#3f6257]">Not a professional? <Link to="/customer-signup" className="text-[#10b981] no-underline font-semibold hover:text-[#059669] hover:underline transition-all duration-150">Join as a Customer</Link></p>
            <p className="m-0 text-[#3f6257]">Looking for standard tier? <Link to="/signup" className="text-[#10b981] no-underline font-semibold hover:text-[#059669] hover:underline transition-all duration-150">Join as Individual Pro</Link></p>
            <p className="m-0 text-[#3f6257]">Looking to become a business? <Link to="/company-signup" className="text-[#10b981] no-underline font-semibold hover:text-[#059669] hover:underline transition-all duration-150">Join as a business</Link></p>
          </div>
        </div>
      </div>

    </div>
  );
}