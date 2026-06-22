import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createClient } from '@supabase/supabase-js';

// Consider moving this to a central src/supabaseClient.js file
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || "";
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || "";
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [statusMsg, setStatusMsg] = useState({ text: '', isError: false });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setStatusMsg({ text: '', isError: false });

    try {
      const { data, error } = await supabase.auth.signInWithPassword({ 
        email, 
        password 
      });
      
      if (error) {
        setStatusMsg({ text: error.message, isError: true });
      } else {
        setStatusMsg({ text: 'Login successful! Redirecting...', isError: false });
        
        // Isolate user metadata flags cleanly
        const rawRole = data?.user?.user_metadata?.role;
        const userRole = typeof rawRole === 'string' ? rawRole.toLowerCase().trim() : '';
        const userId = data?.user?.id; 
        
        setTimeout(() => {
          // Unified Explicit Routing Evaluation Flow
          if (['company', 'business', 'corporate'].includes(userRole)) {
            navigate(`/company-dashboard?id=${userId}`);
          } else if (['customer', 'client'].includes(userRole)) {
            navigate('/customer-dashboard');
          } else {
            navigate('/dashboard'); // Standard Individual Pro view fallback
          }
        }, 1500);
      }
    } catch (error) {
      setStatusMsg({ text: 'An unexpected error occurred.', isError: true });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f7f5] text-[#0f172a] flex items-center justify-center p-5 font-sans">
      <div className="bg-white border border-[#e2e8f0] rounded-2xl p-10 w-full max-w-[450px] shadow-[0_10px_30px_rgba(6,78,59,0.06)]">
        
        {/* Header Block */}
        <h2 className="m-0 mb-2.5 text-2xl md:text-[1.8rem] font-extrabold text-[#064e3b] text-center">
          Welcome Back
        </h2>
        <p className="m-0 mb-[30px] text-[0.95rem] text-[#4b5563] text-center">
          Log in to your account.
        </p>

        {/* Auth Form */}
        <form onSubmit={handleLogin} className="space-y-5">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="loginEmail" className="font-bold text-[0.8rem] uppercase text-[#374151] tracking-[0.7px]">
              Email Address
            </label>
            <input
              type="email"
              id="loginEmail"
              placeholder="e.g. thabo@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full p-[12px_16px] border-2 border-[#e2e8f0] rounded-lg text-[0.95rem] bg-[#f9fafb] outline-none transition-all duration-250 focus:border-[#10b981] focus:bg-white focus:ring-4 focus:ring-[#ecfdf5]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="loginPassword" className="font-bold text-[0.8rem] uppercase text-[#374151] tracking-[0.7px]">
              Password
            </label>
            <input
              type="password"
              id="loginPassword"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full p-[12px_16px] border-2 border-[#e2e8f0] rounded-lg text-[0.95rem] bg-[#f9fafb] outline-none transition-all duration-250 focus:border-[#10b981] focus:bg-white focus:ring-4 focus:ring-[#ecfdf5]"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full mt-2.5 bg-[#10b981] hover:bg-[#059669] text-white p-[14px_24px] border-none rounded-lg font-bold text-base cursor-pointer shadow-[0_4px_12px_rgba(16,185,129,0.2)] hover:shadow-[0_6px_15px_rgba(5,150,105,0.3)] transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        {/* Dynamic Status Notifications */}
        {statusMsg.text && (
          <p className={`mt-4 text-center text-[0.95rem] font-semibold ${statusMsg.isError ? 'text-red-600' : 'text-[#059669]'}`}>
            {statusMsg.text}
          </p>
        )}

        {/* Navigation Footer Blocks */}
        <div className="mt-[30px] pt-[25px] border-t border-[#e2e8f0] text-center text-sm flex flex-col gap-2.5">
          <p className="m-0 text-[#4b5563]">
            Not a professional?{' '}
            <Link to="/customer-signup" className="text-[#10b981] font-semibold hover:underline">
              Join as Customer
            </Link>
          </p>
          <p className="m-0 text-[#4b5563]">
            Looking for standard tier?{' '}
            <Link to="/signup" className="text-[#10b981] no-underline font-semibold hover:text-[#059669] hover:underline transition-all duration-150">
              Join as Individual Pro
            </Link>
          </p>
          <p className="m-0 text-[#4b5563]">
            Looking to become a business?{' '}
            <Link to="/company-signup" className="text-[#10b981] no-underline font-semibold hover:text-[#059669] hover:underline transition-all duration-150">
              Join as a business
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}