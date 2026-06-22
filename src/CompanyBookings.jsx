import React, { useEffect, useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { createClient } from '@supabase/supabase-js';

// ✅ SECURITY FIX: Decoupled raw credential keys into secure environment configurations
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || "";
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || "";
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export default function CompanyBookings() {
  const [searchParams] = useSearchParams();
  const companyId = searchParams.get('id');
  const navigate = useNavigate();

  // React State Framework
  const [employees, setEmployees] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [filteredBookings, setFilteredBookings] = useState([]);
  const [selectedStaff, setSelectedStaff] = useState('all');
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  // 1. Fetch Company Professionals (Fleet Staff)
  useEffect(() => {
    async function initBookingsManager() {
      if (!companyId) {
        setErrorMessage('Missing company identifier context parameter.');
        loading !== false && setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const { data: staffData, error: empErr } = await supabase
          .from('Professionals')
          .select('id, full_name')
          .eq('company_id', companyId);

        if (empErr) throw empErr;
        
        const staffList = staffData || [];
        setEmployees(staffList);

        // Fetch bookings immediately for these staff profiles
        await loadMasterBookingsList(staffList);
      } catch (err) {
        console.error('Error initiating team roster:', err.message);
        setErrorMessage('Failed to pull corporate fleet metadata maps.');
      } finally {
        setLoading(false);
      }
    }

    initBookingsManager();
  }, [companyId]);

  // 2. Fetch Bookings Based on Selection Matrix
  async function loadMasterBookingsList(staffList) {
    const targetUserIds = staffList.map((e) => e.id);

    if (targetUserIds.length === 0) {
      setBookings([]);
      setFilteredBookings([]);
      return;
    }

    try {
      const { data: bookingData, error: bookErr } = await supabase
        .from('Bookings')
        .select('*')
        .in('professional_id', targetUserIds);

      if (bookErr) throw bookErr;

      // Handle Fallback structural visual data for testing context maps if database table returns completely empty
      if (!bookingData || bookingData.length === 0) {
        const structuralFallback = [
          {
            id: 'mock-1',
            service_title: 'Premium DB Sync Example: Pretoria Central Substation Maintenance',
            customer_name: 'Directorate Public Works',
            appointment_date: 'June 15, 2026 at 09:00 AM',
            professional_id: staffList[0]?.id || 'fallback-id',
            status: 'Dispatched Active',
          },
        ];
        setBookings(structuralFallback);
        setFilteredBookings(structuralFallback);
      } else {
        setBookings(bookingData);
        setFilteredBookings(bookingData);
      }
    } catch (err) {
      console.error('Error parsing booking logs:', err.message);
      setErrorMessage('Error pulling transactional schedule logs.');
    }
  }

  // 3. Front-end dynamic tracking filter state changes
  const handleFilterChange = (e) => {
    const val = e.target.value;
    setSelectedStaff(val);

    if (val === 'all') {
      setFilteredBookings(bookings);
    } else {
      const filtered = bookings.filter((b) => b.professional_id === val);
      setFilteredBookings(filtered);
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
      
      {/* Dynamic Navigation Header */}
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
              className="text-white font-semibold text-sm pb-1 border-b-2 border-white transition-colors"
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
            className="bg-[#059669]/40 hover:bg-red-600 text-white font-bold text-xs uppercase tracking-wider px-4 py-2 rounded-lg border border-emerald-400/30 hover:border-red-500 transition-all duration-200 shadow-sm"
          >
            Logout
          </button>
        </div>
      </nav>

      {/* Main Workspace Frame */}
      <main className="max-w-7xl mx-auto my-10 px-6">
        
        {/* Interactive Filter Strip Panel */}
        <div className="bg-white border border-[#e2e8f0] rounded-xl p-6 shadow-[0_10px_25px_rgba(6,78,59,0.05)] mb-8">
          <label htmlFor="staffFilter" className="block font-bold text-[0.8rem] uppercase text-[#374151] tracking-[0.7px] mb-2.5">
            Filter Staff Allocation
          </label>
          <select 
            id="staffFilter" 
            value={selectedStaff}
            onChange={handleFilterChange}
            className="w-full max-w-md p-3 pr-10 border-2 border-[#e2e8f0] rounded-lg text-[0.95rem] text-[#0f172a] bg-[#f9fafb] cursor-pointer outline-none appearance-none transition-all duration-200 focus:border-[#10b981] focus:bg-white focus:ring-4 focus:ring-[#ecfdf5]"
            style={{
              backgroundImage: `url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%234b5563' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e")`,
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'right 16px center',
              backgroundSize: '16px'
            }}
          >
            <option value="all">Show All Fleet Employees</option>
            {employees.map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.full_name}
              </option>
            ))}
          </select>
        </div>

        {/* Dynamic Title */}
        <h2 className="text-xl font-extrabold text-[#064e3b] mb-6">
          Operational Appointment Dispatch Schedule
        </h2>
        
        {/* Bookings Display Area */}
        <div className="flex flex-col gap-5">
          {loading ? (
            <div className="text-center text-[#4b5563] font-semibold p-10 bg-white border border-[#e2e8f0] rounded-xl shadow-sm">
              Retrieving active corporate database records...
            </div>
          ) : errorMessage ? (
            <div className="text-center text-red-600 font-semibold p-10 bg-white border border-[#e2e8f0] rounded-xl shadow-sm">
              {errorMessage}
            </div>
          ) : filteredBookings.length === 0 ? (
            <div className="text-center text-[#4b5563] font-medium p-10 bg-white border border-[#e2e8f0] rounded-xl shadow-sm">
              No fleet deployment assignments logged under this selection parameters.
            </div>
          ) : (
            filteredBookings.map((book) => {
              const assignedStaffName = employees.find((e) => e.id === book.professional_id)?.full_name || "Fleet Crew Alpha";
              const isConfirmed = book.status === 'confirmed' || book.status === 'Dispatched Active';

              return (
                <div 
                  key={book.id} 
                  className="bg-white border border-[#e2e8f0] rounded-xl p-6 shadow-[0_6px_18px_rgba(0,0,0,0.03)] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-5 transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div className="space-y-1.5">
                    <h3 className="text-lg font-bold text-[#064e3b] m-0">
                      {book.service_title || 'General Maintenance Callout'}
                    </h3>
                    <p className="text-[0.98rem] text-[#374151] m-0">
                      <span className="font-bold">Customer Details:</span> {book.customer_name || 'Verified Client'}
                    </p>
                    <p className="text-[0.98rem] text-[#374151] m-0">
                      <span className="font-bold">Scheduled Appt Slot:</span> {book.appointment_date || 'Pending Structural Slot Assignment'}
                    </p>
                    <div className="inline-block mt-1 bg-[#f1f5f9] text-[#334155] border border-[#e2e8f0] font-bold text-xs px-3 py-1.5 rounded-md">
                      Assigned Tech: {assignedStaffName}
                    </div>
                  </div>

                  <div className="flex-shrink-0 sm:text-right w-full sm:w-auto">
                    <span className={`inline-block px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border ${
                      isConfirmed 
                        ? 'bg-[#d1fae5] text-[#065f46] border-[#bbf7d0]' 
                        : 'bg-[#fef3c7] text-[#92400e] border-[#fde68a]'
                    }`}>
                      {book.status || 'Pending Dispatch'}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </main>
    </div>
  );
}