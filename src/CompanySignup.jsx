import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createClient } from '@supabase/supabase-js';

// Decoupled secure environmental client initialisation
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || "";
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || "";
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export default function CompanySignup() {
  const navigate = useNavigate();

  // Unified component form controls state
  const [formData, setFormData] = useState({
    compName: '',
    compEmail: '',
    compPassword: '',
    province: '',
    location: ''
  });

  const [status, setStatus] = useState({ message: '', type: '' });
  const [loading, setLoading] = useState(false);

  // Cascading structural lookups matching your schema perfectly
  const cityData = {
    "Gauteng": ["Sandton", "Pretoria", "Randburg", "Midrand", "Soweto", "Centurion"],
    "Western Cape": ["Cape Town", "Stellenbosch", "George", "Paarl"],
    "KwaZulu-Natal": ["Durban", "Umhlanga", "Pietermaritzburg"],
    "Eastern Cape": ["Gqeberha", "East London"],
    "Free State": ["Bloemfontein", "Welkom"],
    "Limpopo": ["Polokwane", "Tzaneen"],
    "Mpumalanga": ["Mbombela", "Secunda"],
    "North West": ["Rustenburg", "Potchefstroom"],
    "Northern Cape": ["Kimberley", "Upington"]
  };

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [id]: value,
      ...(id === 'province' ? { location: '' } : {}) // Reset city selection if province modifies
    }));
  };

  const handleCompanySignup = async (e) => {
    e.preventDefault();
    
    // ✅ FIX: Strict early return block to cleanly drops duplicate click threads
    if (loading) return;
    
    setLoading(true);
    setStatus({ message: "Provisioning corporate user account...", type: "info" });

    // Generate unique short code string matching your legacy algorithm criteria
    const generatedInviteCode = "SWIFT-" + Math.random().toString(36).substring(2, 8).toUpperCase();

    try {
      // 1. Supabase Authentication User Creation with explicit Role Metadata
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.compEmail.trim(),
        password: formData.compPassword,
        options: {
          data: {
            role: 'company'
          }
        }
      });

      if (authError) {
        setStatus({ message: "Auth Fault: " + authError.message, type: "error" });
        setLoading(false);
        return;
      }

      // 2. Prepare payload structure mapping using Auth UUID reference key
      const user = authData.user;
      const companyPayload = {
        id: user.id,
        company_name: formData.compName.trim(),
        invite_code: generatedInviteCode,
        province: formData.province,
        location: formData.location
      };

      // 3. Document insertion transaction mapping against 'Companies' profile structure
      const { error: dbError } = await supabase
        .from('Companies')
        .insert([companyPayload]);

      if (dbError) {
        console.error("Database Error:", dbError);
        setStatus({ message: "CRM Data Sync Failed: " + dbError.message, type: "error" });
        setLoading(false);
      } else {
        setStatus({ 
          message: `Success! Code generated: ${generatedInviteCode}. Loading portal...`, 
          type: "success" 
        });
        setTimeout(() => {
          navigate(`/company-dashboard?id=${user.id}`);
        }, 2500);
      }
    } catch (err) {
      setStatus({ message: "An unexpected error occurred during profile registration.", type: "error" });
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f7f5] text-[#0f172a] flex items-center justify-center p-5 font-sans bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.08),transparent_400px)]">
      <div className="bg-white p-11 px-10 rounded-2xl border border-slate-200/80 w-full max-w-[500px] shadow-[0_20px_40px_rgba(6,78,59,0.04),0_1px_3px_rgba(0,0,0,0.02)]">
        
        {/* Header Branding Panel */}
        <div className="text-center mb-8">
          <h2 className="m-0 mb-2.5 text-[1.85rem] font-extrabold text-[#064e3b] tracking-tight">
            Register Your Business
          </h2>
          <p className="m-0 text-[#4b5563] text-[0.98rem] leading-relaxed">
            Gain access to corporate CRM tools, master scheduling, and fleet financial tracking.
          </p>
        </div>

        {/* Corporate Profile Entry Form */}
        <form onSubmit={handleCompanySignup} className="space-y-[22px]">
          
          <div className="flex flex-col gap-2">
            <label htmlFor="compName" className="font-bold text-[0.8rem] uppercase tracking-wider text-[#475569]">Company Trading Name</label>
            <input type="text" id="compName" value={formData.compName} onChange={handleChange} placeholder="e.g. Apex Electrical Solutions" required className="p-3 border-2 border-slate-200 rounded-lg text-[0.98rem] w-full bg-[#f8fafc] text-[#0f172a] outline-none transition-all duration-200 focus:border-[#10b981] focus:bg-white focus:ring-4 focus:ring-[#ecfdf5]" />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="compEmail" className="font-bold text-[0.8rem] uppercase tracking-wider text-[#475569]">Corporate Email Address</label>
            <input type="email" id="compEmail" value={formData.compEmail} onChange={handleChange} placeholder="info@company.co.za" required className="p-3 border-2 border-slate-200 rounded-lg text-[0.98rem] w-full bg-[#f8fafc] text-[#0f172a] outline-none transition-all duration-200 focus:border-[#10b981] focus:bg-white focus:ring-4 focus:ring-[#ecfdf5]" />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="compPassword" className="font-bold text-[0.8rem] uppercase tracking-wider text-[#475569]">Portal Access Password</label>
            <input type="password" id="compPassword" value={formData.compPassword} onChange={handleChange} placeholder="Minimum 6 characters" required minLength="6" className="p-3 border-2 border-slate-200 rounded-lg text-[0.98rem] w-full bg-[#f8fafc] text-[#0f172a] outline-none transition-all duration-200 focus:border-[#10b981] focus:bg-white focus:ring-4 focus:ring-[#ecfdf5]" />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="province" className="font-bold text-[0.8rem] uppercase tracking-wider text-[#475569]">Province</label>
            {/* ✅ FIX: Fixed inline background-image XML formatting whitespace validation */}
            <select id="province" value={formData.province} onChange={handleChange} required className="p-3 border-2 border-slate-200 rounded-lg text-[0.98rem] w-full bg-[#f8fafc] text-[#0f172a] outline-none transition-all duration-200 focus:border-[#10b981] focus:bg-white focus:ring-4 focus:ring-[#ecfdf5] cursor-pointer appearance-none bg-[url('data:image/svg+xml;charset=UTF-8,%3csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%234b5563%22 stroke-width=%222.5%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%3e%3cpolyline points=%226 9 12 15 18 9%22%3e%3c/polyline%3e%3c/svg%3e')] bg-no-repeat bg-[position:right_16px_center] bg-[size:14px] pr-10">
              <option value="">Select Province...</option>
              {Object.keys(cityData).map(prov => (
                <option key={prov} value={prov}>{prov}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="location" className="font-bold text-[0.8rem] uppercase tracking-wider text-[#475569]">Primary Operational City</label>
            {/* ✅ FIX: Fixed inline background-image XML formatting whitespace validation */}
            <select id="location" value={formData.location} onChange={handleChange} required disabled={!formData.province} className="p-3 border-2 border-slate-200 rounded-lg text-[0.98rem] w-full bg-[#f8fafc] text-[#0f172a] outline-none transition-all duration-200 focus:border-[#10b981] focus:bg-white focus:ring-4 focus:ring-[#ecfdf5] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed appearance-none bg-[url('data:image/svg+xml;charset=UTF-8,%3csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%234b5563%22 stroke-width=%222.5%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%3e%3cpolyline points=%226 9 12 15 18 9%22%3e%3c/polyline%3e%3c/svg%3e')] bg-no-repeat bg-[position:right_16px_center] bg-[size:14px] pr-10">
              <option value="">Select City...</option>
              {formData.province && cityData[formData.province].map(city => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
          </div>

          <button type="submit" disabled={loading} className="w-full mt-3 bg-[#10b981] hover:bg-[#059669] text-white p-3.5 border-none rounded-lg font-bold text-[1.05rem] cursor-pointer shadow-[0_4px_12px_rgba(16,185,129,0.15)] hover:shadow-[0_6px_20px_rgba(5,150,105,0.25)] transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 disabled:bg-[#cbd5e1] disabled:text-[#64748b] disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none">
            {loading ? "Registering Account..." : "Register Business Package"}
          </button>
        </form>

        {/* Dynamic Context Processing Message Banner */}
        {status.message && (
          <p className={`mt-5 text-center text-sm font-semibold min-h-[24px] leading-relaxed p-2.5 rounded-md ${
            status.type === 'error' 
              ? 'text-[#dc2626] bg-red-50 border border-red-200' 
              : status.type === 'success' 
                ? 'text-[#059669] bg-green-50 border border-green-200' 
                : 'text-[#475569] bg-slate-50 border border-slate-200'
          }`}>
            {status.message}
          </p>
        )}

        {/* Clean Application Routing Link Elements */}
        <div className="mt-8 pt-6 border-t border-slate-200 flex flex-col gap-3 text-center text-sm text-[#4b5563]">
          <p>Looking for standard tier? <Link to="/signup" className="text-[#059669] font-semibold hover:text-[#064e3b] no-underline hover:underline transition-colors duration-150">Join as Individual Pro</Link></p>
          <p>Looking to become a customer? <Link to="/customer-signup" className="text-[#059669] font-semibold hover:text-[#064e3b] no-underline hover:underline transition-colors duration-150">Join as Customer</Link></p>
          <p>Already have an account? <Link to="/login" className="text-[#059669] font-semibold hover:text-[#064e3b] no-underline hover:underline transition-colors duration-150">Login</Link></p>
        </div>
      </div>
    </div>
  );
}