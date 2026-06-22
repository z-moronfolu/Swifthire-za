import React, { useEffect, useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { createClient } from '@supabase/supabase-js';

// ✅ SECURITY FIX: Decoupled raw credential keys into secure environment configurations
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || "";
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || "";
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export default function CompanyDashboard() {
  const [searchParams] = useSearchParams();
  const companyId = searchParams.get('id');
  const navigate = useNavigate();

  // State Management
  const [company, setCompany] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [financials, setFinancials] = useState({ gross: 0, payouts: 0, net: 0 });

  useEffect(() => {
    async function fetchDashboardData() {
      if (!companyId) return;
      try {
        setLoading(true);

        // 1. Fetch High Level Business Meta Definition
        const { data: companyData, error: compErr } = await supabase
          .from('Companies')
          .select('*')
          .eq('id', companyId)
          .single();

        if (compErr) throw compErr;
        setCompany(companyData);

        // 2. Fetch linked professional technicians
        const { data: employeesData, error: empErr } = await supabase
          .from('Professionals')
          .select('*')
          .eq('company_id', companyId);

        if (empErr) throw empErr;
        
        const safeEmployeesList = employeesData || [];
        setEmployees(safeEmployeesList);

        // ✅ FIX: Safely aggregate metrics using local array verification to prevent data reference drops
        const totalEmployees = safeEmployeesList.length;
        const gross = totalEmployees * 4800;
        const payouts = gross * 0.70;
        const net = gross - payouts;

        setFinancials({ gross, payouts, net });
      } catch (error) {
        console.error('Error loading corporate records:', error.message);
      } finally {
        setLoading(false);
      }
    }

    fetchDashboardData();
  }, [companyId]);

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

  // Local currency formatter for ZAR (South Africa)
  const formatZAR = (amount) => {
    return `R ${(Number(amount) || 0).toLocaleString('en-ZA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 antialiased font-sans">
      
      {/* Navigation Bar */}
      <nav className="bg-gradient-to-r from-emerald-900 to-emerald-700 px-8 py-4 border-b-4 border-emerald-500 flex justify-between items-center shadow-lg">
        <h1 className="text-white text-xl font-extrabold tracking-wide">SwiftHire Corporate</h1>
        
        <div className="flex items-center gap-8">
          <div className="flex gap-6">
            <Link 
              to={`/company-dashboard?id=${companyId}`} 
              className="text-white font-semibold text-sm pb-1 border-b-2 border-white transition-colors"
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
              className="text-emerald-100 font-semibold text-sm pb-1 border-b-2 border-transparent hover:text-white transition-colors"
            >
              Manage Job Posts
            </Link>
          </div>

          <button
            onClick={handleLogout}
            className="bg-emerald-600/40 hover:bg-red-600 text-white font-bold text-xs uppercase tracking-wider px-4 py-2 rounded-lg border border-emerald-400/30 hover:border-red-500 transition-all duration-200 shadow-sm"
          >
            Logout
          </button>
        </div>
      </nav>

      {/* Main Container Workspace */}
      <main className="max-w-7xl mx-auto my-10 px-6">
        
        {/* Welcome Banner */}
        <div className="bg-white border border-slate-200 p-8 rounded-xl mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-sm">
          <div>
            <h2 className="text-2xl font-extrabold text-emerald-900 mb-2">
              {loading ? "Loading Enterprise Details..." : company?.company_name}
            </h2>
            <p className="text-slate-500 text-sm max-w-xl">
              Distribute your unique corporate key to automatically onboard and link technicians.
            </p>
          </div>
          <div className="bg-emerald-50 text-emerald-600 font-mono text-xl font-bold px-6 py-3 rounded-lg border-2 border-dashed border-emerald-500 tracking-wider whitespace-nowrap shadow-sm">
            {loading ? "SWIFT-XXXXXX" : company?.invite_code}
          </div>
        </div>

        {/* Financial Analytics Metrics Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Total Staff Onboarded</h3>
            <div className="text-3xl font-extrabold text-slate-800">{loading ? 0 : employees.length}</div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Gross Revenue Runrate</h3>
            <div className="text-3xl font-extrabold text-slate-800">{loading ? "R 0,00" : formatZAR(financials.gross)}</div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Staff Payout Allocations</h3>
            <div className="text-3xl font-extrabold text-slate-800">{loading ? "R 0,00" : formatZAR(financials.payouts)}</div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Net Corporate Margin (Profit)</h3>
            <div className="text-3xl font-extrabold text-emerald-600">{loading ? "R 0,00" : formatZAR(financials.net)}</div>
          </div>

        </section>

        {/* Fleet Roster Table Header */}
        <h3 className="text-xl font-extrabold text-emerald-900 mb-5">Active Fleet Roster</h3>
        
        {/* Table Container */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-600 uppercase tracking-wider">
                  <th className="px-6 py-4">Employee Full Name</th>
                  <th className="px-6 py-4">Assigned Skill Specialty</th>
                  <th className="px-6 py-4">Assigned Hourly Rate</th>
                  <th className="px-6 py-4">Verification Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {loading ? (
                  <tr>
                    <td colSpan="4" className="text-slate-400 text-center py-10 font-medium">
                      Querying corporate team records...
                    </td>
                  </tr>
                ) : employees.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="text-slate-400 text-center py-10 font-medium">
                      No employees linked yet. Share your invite code to get started.
                    </td>
                  </tr>
                ) : (
                  employees.map((emp) => (
                    <tr key={emp.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-900">{emp.full_name}</td>
                      <td className="px-6 py-4 text-slate-600">{emp.service}</td>
                      {/* ✅ FIX: Formatted inline currency rendering output cleanly to match system style */}
                      <td className="px-6 py-4 text-slate-600">{formatZAR(emp.hourly_rate || 0)}/hr</td>
                      <td className="px-6 py-4">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${
                          emp.is_verified 
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200" 
                            : "bg-red-50 text-red-700 border-red-200"
                        }`}>
                          {emp.is_verified ? 'Verified Active' : 'Pending Check'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </main>
    </div>
  );
}