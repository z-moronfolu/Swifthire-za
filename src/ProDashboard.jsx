import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { createClient } from '@supabase/supabase-js';
import { 
  LayoutGrid, 
  CalendarCheck, 
  Wallet, 
  Camera, 
  Settings, 
  LogOut 
} from 'lucide-react';

// Supabase Instance Configuration
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const _supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export default function ProDashboard() {
  const navigate = useNavigate();
  const location = useLocation();

  // UI Toggle States
  const [activeTab, setActiveTab] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Profile States
  const [currentProfessionalId, setCurrentProfessionalId] = useState(null);
  const [greetingName, setGreetingName] = useState('Professional');
  const [locationHub, setLocationHub] = useState('Gauteng');
  const [hourlyRate, setHourlyRate] = useState(0);
  const [isVerified, setIsVerified] = useState(false);
  const [idDocumentUrl, setIdDocumentUrl] = useState('');

  // Settings Input Form States
  const [settingsHourlyRate, setSettingsHourlyRate] = useState('');
  const [settingsLocation, setSettingsLocation] = useState('');
  const [settingsCategory, setSettingsCategory] = useState('');

  // Performance Trackers
  const [statPendingCount, setStatPendingCount] = useState(0);
  const [statTotalRevenue, setStatTotalRevenue] = useState(0);
  const [statWalletBalance, setStatWalletBalance] = useState(0);

  // Bookings Framework Storage Streams
  const [pendingRequests, setPendingRequests] = useState([]);
  const [activeJobs, setActiveJobs] = useState([]);
  const [authErrorOccurred, setAuthErrorOccurred] = useState(false);
  const [isLoadingBookings, setIsLoadingBookings] = useState(true);

  // Hook 1: Handle tab navigation parameter pass-through
  useEffect(() => {
    if (location.state?.defaultTab) {
      setActiveTab(location.state.defaultTab);
    }
  }, [location]);

  // Hook 2: Trigger data fetching on component mount
  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    setIsLoadingBookings(true);
    const { data: { user }, error: authError } = await _supabase.auth.getUser();
    
    if (authError || !user) {
      setAuthErrorOccurred(true);
      setIsLoadingBookings(false);
      return;
    }

    const proId = user.id;
    setCurrentProfessionalId(proId);

    try {
      const { data: pro } = await _supabase.from('Professionals').select('*').eq('id', proId).single();
      if (pro) {
        const firstName = pro.full_name ? pro.full_name.split(' ')[0] : 'Professional';
        const rawRate = pro.hourly_rate || pro.price_value || 0;
        
        setGreetingName(firstName);
        setLocationHub(pro.location || 'Gauteng');
        setHourlyRate(rawRate);
        setIsVerified(!!pro.is_verified);
        setIdDocumentUrl(pro.id_document_url || '');

        setSettingsHourlyRate(rawRate);
        setSettingsLocation(pro.location || '');
        setSettingsCategory(pro.category || pro.service_type || '');
      }
    } catch (err) {
      console.error("Error fetching professional profile mapping:", err);
    }

    const { data: allBookings, error: dbError } = await _supabase
      .from('Bookings') 
      .select('*')
      .eq('professional_id', proId);

    if (dbError) {
      console.error(dbError);
      setIsLoadingBookings(false);
      return;
    }

    const pending = allBookings.filter(b => {
      const status = (b.status || '').toLowerCase();
      return status === 'pending' || status === '';
    });

    const active = allBookings.filter(b => {
      const status = (b.status || '').toLowerCase();
      return status === 'accepted' || status === 'confirmed' || status === 'completed';
    });

    let computedRevenue = 0;
    allBookings.forEach(b => {
      if ((b.status || '').toLowerCase() === 'completed') {
        computedRevenue += parseFloat(b.total_price || b.price || 0);
      }
    });

    setPendingRequests(pending);
    setActiveJobs(active);
    setStatPendingCount(pending.length);
    setStatTotalRevenue(computedRevenue);

    await loadProfessionalEarnings(proId);
    setIsLoadingBookings(false);
  }

  async function loadProfessionalEarnings(currentProUserId) {
    const { data: paidJobs, error } = await _supabase
      .from('Bookings')
      .select('total_price, price, status')
      .eq('professional_id', currentProUserId);

    if (error) {
      console.error("Error loading financial context:", error);
      return;
    }

    let totalAccumulatedEarnings = 0;
    paidJobs.forEach(job => {
      const normalizedStatus = (job.status || '').toLowerCase();
      if (['paid', 'confirmed', 'completed'].includes(normalizedStatus)) {
        totalAccumulatedEarnings += parseFloat(job.total_price || job.price || 0); 
      }
    });

    setStatWalletBalance(totalAccumulatedEarnings);
  }

  async function updateDashboardQuoteStatus(bookingId, newStatus) {
    const { error } = await _supabase
      .from('Bookings') 
      .update({ status: newStatus })
      .eq('id', bookingId);

    if (!error) {
      alert(`Request marked as: ${newStatus}`);
      loadDashboard(); 
    } else {
      alert("Database error context: " + error.message);
    }
  }

  function processIdentityUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileReaderInstance = new FileReader();
    fileReaderInstance.onload = async (event) => {
      const rawBase64DataString = event.target.result;
      
      const { error } = await _supabase
        .from('Professionals')
        .update({ id_document_url: rawBase64DataString, is_verified: false })
        .eq('id', currentProfessionalId);

      if (!error) {
        alert("Identification document uploaded successfully for review.");
        loadDashboard();
      } else {
        alert("Upload error context: " + error.message);
      }
    };
    fileReaderInstance.readAsDataURL(file);
  }

  async function saveProfessionalProfileVariables(e) {
    e.preventDefault();
    const { error } = await _supabase
      .from('Professionals')
      .update({
        hourly_rate: parseFloat(settingsHourlyRate || 0),
        location: settingsLocation,
        category: settingsCategory
      })
      .eq('id', currentProfessionalId);

    if (!error) {
      alert("Profile structures saved successfully!");
      loadDashboard();
    } else {
      alert("Error processing updates: " + error.message);
    }
  }

  async function handleSignOut() {
    const { error } = await _supabase.auth.signOut();
    if (error) console.error("Error signing out:", error.message);
    navigate('/login');
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#0f172a] font-sans antialiased flex flex-col lg:flex-row w-full">
      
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

      {/* Sidebar Navigation */}
      <nav className={`
        w-[260px] bg-[#064e3b] text-[#a7f3d0] flex flex-col p-7 px-5 h-screen fixed left-0 top-0 z-[1000] border-r border-white/5 box-border transition-transform duration-300 lg:translate-x-0
        ${mobileMenuOpen ? 'translate-x-0 mt-[60px] lg:mt-0' : '-translate-x-[260px] lg:translate-x-0'}
      `}>
        <div className="hidden lg:block text-2xl font-extrabold tracking-tight mb-10 text-white">
          SwiftHire<span className="text-[#10b981] text-xs font-bold uppercase bg-[#10b981]/15 p-1 px-2 rounded ml-1.5 align-middle">PRO</span>
        </div>

        <ul className="list-none p-0 m-0 space-y-1.5">
          {/* Overview Tab Link */}
          <li 
            onClick={() => { setActiveTab('overview'); setMobileMenuOpen(false); }}
            className={`rounded-lg cursor-pointer transition-all duration-200 ${
              activeTab === 'overview' 
                ? 'bg-[#10b981] text-white font-semibold shadow-md shadow-[#10b981]/30' 
                : 'text-[#a7f3d0] hover:bg-[#047857] hover:text-white'
            }`}
          >
            <span className="flex items-center gap-3 p-3 px-4 text-[0.95rem] font-medium w-full">
              <LayoutGrid size={18} /> Overview
            </span>
          </li>
          
          {/* My Bookings Route Page Link */}
          <li 
            onClick={() => { navigate('/bookings'); setMobileMenuOpen(false); }}
            className="text-[#a7f3d0] hover:bg-[#047857] hover:text-white rounded-lg cursor-pointer transition-all duration-200"
          >
            <span className="flex items-center gap-3 p-3 px-4 text-[0.95rem] font-medium w-full">
              <CalendarCheck size={18} /> My Bookings
            </span>
          </li>
          
          {/* Wallet & Payouts Link */}
          <li className="text-[#a7f3d0] hover:bg-[#047857] hover:text-white rounded-lg cursor-pointer transition-all duration-200">
            <span className="flex items-center gap-3 p-3 px-4 text-[0.95rem] font-medium w-full">
              <Wallet size={18} /> Wallet &amp; Payouts
            </span>
          </li>

          {/* Project Showcases Route Page Link */}
          <li 
            onClick={() => { navigate('/showcases'); setMobileMenuOpen(false); }}
            className="text-[#a7f3d0] hover:bg-[#047857] hover:text-white rounded-lg cursor-pointer transition-all duration-200"
          >
            <span className="flex items-center gap-3 p-3 px-4 text-[0.95rem] font-medium w-full">
              <Camera size={18} /> Project Showcases
            </span>
          </li>

          {/* Settings Tab Link */}
          <li 
            onClick={() => { setActiveTab('settings'); setMobileMenuOpen(false); }}
            className={`rounded-lg cursor-pointer transition-all duration-200 ${
              activeTab === 'settings' 
                ? 'bg-[#10b981] text-white font-semibold shadow-md shadow-[#10b981]/30' 
                : 'text-[#a7f3d0] hover:bg-[#047857] hover:text-white'
            }`}
          >
            <span className="flex items-center gap-3 p-3 px-4 text-[0.95rem] font-medium w-full">
              <Settings size={18} /> Settings
            </span>
          </li>
        </ul>

        <div className="sidebar-footer mt-auto pt-4">
          <button 
            onClick={handleSignOut}
            className="w-full p-3 bg-white/5 border border-white/10 text-[#a7f3d0] rounded-lg font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer transition-all duration-200 hover:bg-[#ef4444]/15 hover:border-[#ef4444]/30 hover:text-white focus:outline-none"
          >
            <LogOut size={18} /> Logout
          </button>
        </div>
      </nav>

      {/* Main Container */}
      <main className="flex-1 lg:ml-[260px] p-6 md:p-10 lg:p-12 w-full lg:w-[calc(100%-260px)] box-border">
        {authErrorOccurred && (
          <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-6 text-center font-bold shadow-sm">
            <i className="fas fa-exclamation-circle mr-2 text-base"></i> Please log in to access your panel.
          </div>
        )}

        {!authErrorOccurred && (
          <>
            {activeTab === 'overview' && (
              <div className="space-y-10 animate-[fadeIn_0.2s_ease-out]">
                <header>
                  <h1 className="m-0 mb-1.5 text-3xl font-extrabold tracking-tight text-[#0f172a]">
                    Welcome back, {greetingName}
                  </h1>
                  <p className="m-0 text-[#64748b] text-[0.95rem]">
                    Managing profile layout context rules in {locationHub}.
                  </p>
                </header>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
                  <div className="bg-white p-6 rounded-xl border border-[#e2e8f0] flex items-center gap-5 shadow-sm">
                    <div className="w-12 h-12 bg-[#eff6ff] text-[#2563eb] rounded-lg flex items-center justify-center text-lg flex-shrink-0">
                      <i className="fas fa-briefcase"></i>
                    </div>
                    <div>
                      <h3 className="m-0 text-xl font-bold tracking-tight text-[#0f172a]">R{hourlyRate}/hr</h3>
                      <p className="m-0 mt-1 text-[#64748b] text-sm font-medium">Hourly Rate</p>
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-xl border border-[#e2e8f0] flex items-center gap-5 shadow-sm">
                    <div className="w-12 h-12 bg-[#ecfdf5] text-[#059669] rounded-lg flex items-center justify-center text-lg flex-shrink-0">
                      <i className="fas fa-money-bill-wave"></i>
                    </div>
                    <div>
                      <h3 className="m-0 text-xl font-bold tracking-tight text-[#0f172a]">
                        R{statTotalRevenue.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                      </h3>
                      <p className="m-0 mt-1 text-[#64748b] text-sm font-medium">Total Revenue</p>
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-xl border border-[#e2e8f0] flex flex-col justify-center shadow-sm sm:col-span-2 xl:col-span-1">
                    <h4 className="m-0 text-[#64748b] text-[0.75rem] font-bold uppercase tracking-wider">Total Wallet Balance</h4>
                    <h1 className="m-0 mt-1.5 text-2xl font-extrabold tracking-tight text-[#0f172a]">
                      R{statWalletBalance.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                    </h1>
                    <p className="m-0 mt-2 text-[0.75rem] text-[#64748b] font-medium leading-tight">
                      <i className="fas fa-info-circle text-[#3b82f6] mr-1"></i> Funds held or cleared via escrow.
                    </p>
                  </div>

                  <div className="bg-white p-6 rounded-xl border border-[#e2e8f0] flex items-center gap-5 shadow-sm">
                    <div className="w-12 h-12 bg-[#fffbeb] text-[#d97706] rounded-lg flex items-center justify-center text-lg flex-shrink-0">
                      <i className="fas fa-clock"></i>
                    </div>
                    <div>
                      <h3 className="m-0 text-xl font-bold tracking-tight text-[#0f172a]">{statPendingCount}</h3>
                      <p className="m-0 mt-1 text-[#64748b] text-sm font-medium">Pending Requests</p>
                    </div>
                  </div>
                </div>

                {/* Incoming Assignment Quote Requests Row */}
                <div className="bg-white p-6 md:p-8 rounded-xl border border-[#e2e8f0] shadow-sm">
                  <div className="mb-5">
                    <h3 className="m-0 text-lg font-bold text-[#0f172a] tracking-tight">Incoming Requests</h3>
                  </div>
                  <div className="w-full overflow-x-auto border border-[#e2e8f0] rounded-lg bg-white">
                    <table className="w-full border-collapse min-w-[600px]">
                      <thead>
                        <tr className="border-b border-[#e2e8f0] bg-slate-50/70 text-slate-500 text-[0.75rem] uppercase tracking-wider font-bold">
                          <th className="text-left p-3.5 pb-3">Customer</th>
                          <th className="text-left p-3.5 pb-3">Requested Time Info</th>
                          <th className="text-left p-3.5 pb-3">Service Address</th>
                          <th className="text-left p-3.5 pb-3">Total Price</th>
                          <th className="text-left p-3.5 pb-3">Status</th>
                          <th className="text-center p-3.5 pb-3 w-[110px]">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {isLoadingBookings ? (
                          <tr><td colSpan="6" className="text-center p-6 text-[#64748b] text-sm">Checking for new requests...</td></tr>
                        ) : pendingRequests.length === 0 ? (
                          <tr>
                            <td colSpan="6" className="text-center p-8 text-[#64748b] text-sm font-medium">
                              <i className="far fa-envelope-open text-xl block mb-2 text-slate-300"></i> Inbox clear. No new incoming requests.
                            </td>
                          </tr>
                        ) : (
                          pendingRequests.map((quote) => (
                            <tr key={quote.id} className="border-b border-slate-100 last:border-none hover:bg-slate-50/40 transition-colors">
                              <td className="p-3.5 text-sm font-semibold text-slate-800">{quote.customer_name || 'Client'}</td>
                              <td className="p-3.5 text-sm text-slate-600">{quote.time_slot || 'General Inquiry'}</td>
                              <td className="p-3.5 text-xs text-slate-600">
                                <i className="fas fa-map-marker-alt text-red-500 mr-1"></i> {quote.service_address || 'Not provided'}
                              </td>
                              <td className="p-3.5 text-sm font-bold text-[#064e3b]">
                                {quote.total_price ? `R${parseFloat(quote.total_price).toFixed(2)}` : 'Quote Requested'}
                              </td>
                              <td className="p-3.5 text-sm">
                                <span className="p-1 px-2.5 rounded bg-amber-50 text-amber-700 border border-amber-200 text-[0.72rem] font-bold flex items-center gap-1.5 w-max">
                                  <i className="fas fa-spinner fa-spin text-[0.65rem]"></i> Pending
                                </span>
                              </td>
                              <td className="p-3.5 text-center space-x-1.5">
                                <button 
                                  onClick={() => updateDashboardQuoteStatus(quote.id, 'Accepted')}
                                  className="w-8 h-8 rounded-md bg-[#10b981] hover:bg-[#059669] text-white border-none cursor-pointer transition-all shadow-sm focus:outline-none" 
                                  title="Accept Request"
                                >
                                  <i className="fas fa-check text-xs"></i>
                                </button>
                                <button 
                                  onClick={() => updateDashboardQuoteStatus(quote.id, 'Declined')}
                                  className="w-8 h-8 rounded-md bg-red-50 hover:bg-red-500 text-red-600 hover:text-white border-none cursor-pointer transition-all shadow-sm focus:outline-none" 
                                  title="Decline Request"
                                >
                                  <i className="fas fa-times text-xs"></i>
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Active Jobs Section */}
                <div className="bg-white p-6 md:p-8 rounded-xl border border-[#e2e8f0] shadow-sm">
                  <div className="mb-5">
                    <h3 className="m-0 text-lg font-bold text-[#0f172a] tracking-tight">Accepted &amp; Active Jobs</h3>
                  </div>
                  <div className="w-full overflow-x-auto border border-[#e2e8f0] rounded-lg bg-white">
                    <table className="w-full border-collapse min-w-[600px]">
                      <thead>
                        <tr className="border-b border-[#e2e8f0] bg-slate-50/70 text-slate-500 text-[0.75rem] uppercase tracking-wider font-bold">
                          <th className="text-left p-3.5 pb-3">Customer</th>
                          <th className="text-left p-3.5 pb-3">Job Time Setup</th>
                          <th className="text-left p-3.5 pb-3">Service Address</th>
                          <th className="text-left p-3.5 pb-3">Total Amount</th>
                          <th className="text-left p-3.5 pb-3">Escrow Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {isLoadingBookings ? (
                          <tr><td colSpan="5" className="text-center p-6 text-[#64748b] text-sm">Loading milestones...</td></tr>
                        ) : activeJobs.length === 0 ? (
                          <tr>
                            <td colSpan="5" className="text-center p-8 text-[#64748b] text-sm font-medium">
                              <i className="fas fa-tasks text-xl block mb-2 text-slate-300"></i> No active milestones currently processing.
                            </td>
                          </tr>
                        ) : (
                          activeJobs.map((job) => {
                            const currentStatus = (job.status || '').toLowerCase();
                            let badgeStyles = 'bg-amber-50 text-amber-700 border-amber-200';
                            let displayStatusText = <><i className="fas fa-hourglass-half"></i> Awaiting Customer Payment</>;

                            if (currentStatus === 'confirmed') {
                              badgeStyles = 'bg-blue-50 text-blue-700 border-blue-200';
                              displayStatusText = <><i className="fas fa-check-circle"></i> Paid &amp; Confirmed</>;
                            } else if (currentStatus === 'completed') {
                              badgeStyles = 'bg-emerald-50 text-emerald-700 border-emerald-200';
                              displayStatusText = <><i className="fas fa-handshake"></i> Completed &amp; Payout Cleared</>;
                            }

                            return (
                              <tr key={job.id} className="border-b border-slate-100 last:border-none hover:bg-slate-50/40 transition-colors">
                                <td className="p-3.5 text-sm font-semibold text-slate-800">{job.customer_name || 'Client'}</td>
                                <td className="p-3.5 text-sm text-slate-600">{job.time_slot || 'Custom Date'}</td>
                                <td className="p-3.5 text-xs text-slate-600">
                                  <i className="fas fa-map-marker-alt text-red-500 mr-1"></i> {job.service_address || 'Not provided'}
                                </td>
                                <td className="p-3.5 text-sm font-bold text-[#059669]">
                                  {job.total_price ? `R${parseFloat(job.total_price).toFixed(2)}` : 'R0.00'}
                                </td>
                                <td className="p-3.5 text-sm">
                                  <span className={`p-1 px-2.5 rounded border text-[0.72rem] font-bold flex items-center gap-1.5 w-max ${badgeStyles}`}>
                                    {displayStatusText}
                                  </span>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* SETTINGS PANEL */}
            {activeTab === 'settings' && (
              <div className="max-w-[800px] mx-auto space-y-6 animate-[fadeIn_0.2s_ease-out]">
                <header className="mb-8">
                  <h1 className="m-0 mb-1.5 text-3xl font-extrabold tracking-tight text-[#0f172a]">Account &amp; Profile Settings</h1>
                  <p className="m-0 text-[#64748b] text-[0.95rem]">Manage verification updates, set base pricing structures, and localize service details.</p>
                </header>

                <div className="bg-white rounded-xl p-6 border border-[#e2e8f0] shadow-sm space-y-5">
                  <h3 className="m-0 text-[1.2rem] font-bold text-[#1e293b] flex items-center gap-2">
                    <i className="fas fa-id-card text-[#10b981]"></i> Identity Verification
                  </h3>
                  <p className="text-sm text-[#64748b] leading-relaxed">
                    Upload a clear photograph of your South African ID Document or Passport. Accounts displaying verified identity badges secure higher appointment bookings.
                  </p>
                  
                  <div className={`flex items-center gap-3 p-4 rounded-xl border text-sm font-medium transition-all duration-200 ${
                    isVerified 
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                      : idDocumentUrl 
                        ? 'bg-blue-50 text-blue-700 border-blue-200' 
                        : 'bg-slate-50 text-slate-600 border-slate-200'
                  }`}>
                    {isVerified ? (
                      <><i className="fas fa-check-circle text-base text-emerald-500"></i> Your account identity structure is fully Verified.</>
                    ) : idDocumentUrl ? (
                      <><i className="fas fa-history text-base text-blue-500"></i> Identification document under review by administration rules...</>
                    ) : (
                      <><i className="fas fa-exclamation-triangle text-amber-500 text-base"></i> Unverified Profile. Please submit identification below.</>
                    )}
                  </div>

                  {!isVerified && !idDocumentUrl && (
                    <div className="space-y-4 pt-1">
                      <div>
                        <label className="block mb-2 text-[0.85rem] font-bold text-[#475569] uppercase tracking-wider">Select ID File Attachment</label>
                        <input 
                          type="file" 
                          accept="image/*,application/pdf" 
                          onChange={processIdentityUpload}
                          className="block w-full max-w-[400px] p-2 border border-[#cbd5e1] rounded-md bg-[#f8fafc] text-sm cursor-pointer focus:outline-none focus:border-[#10b981]"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Profile Variable Mapping Parameters Submission Form */}
                <form onSubmit={saveProfessionalProfileVariables} className="bg-white rounded-xl p-6 border border-[#e2e8f0] shadow-sm space-y-5">
                  <h3 className="m-0 text-[1.2rem] font-bold text-[#1e293b] flex items-center gap-2">
                    <i className="fas fa-sliders-h text-[#10b981]"></i> Service Variables
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <label className="block text-[0.85rem] font-bold text-[#475569] uppercase tracking-wider">Hourly Rate (ZAR)</label>
                      <div className="relative flex items-center">
                        <span className="absolute left-3 font-bold text-[#94a3b8] text-[0.95rem]">R</span>
                        <input 
                          type="number" 
                          min="0"
                          value={settingsHourlyRate} 
                          onChange={(e) => setSettingsHourlyRate(e.target.value)}
                          placeholder="450" 
                          className="w-full p-2.5 pl-8 border border-[#cbd5e1] rounded-md text-[0.95rem] font-semibold text-[#1e293b] outline-none focus:border-[#10b981] focus:ring-4 focus:ring-[#ecfdf5]" 
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <label className="block text-[0.85rem] font-bold text-[#475569] uppercase tracking-wider">Operational Location Hub</label>
                      <input 
                        type="text" 
                        value={settingsLocation} 
                        onChange={(e) => setSettingsLocation(e.target.value)}
                        placeholder="e.g. Sandton, Gauteng" 
                        className="w-full p-2.5 border border-[#cbd5e1] rounded-md text-[0.95rem] text-[#1e293b] outline-none focus:border-[#10b981] focus:ring-4 focus:ring-[#ecfdf5]" 
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-[0.85rem] font-bold text-[#475569] uppercase tracking-wider">Specialized Category Profile</label>
                    <input 
                      type="text" 
                      value={settingsCategory} 
                      onChange={(e) => setSettingsCategory(e.target.value)}
                      placeholder="e.g. Electrical Engineering, Appliance Repairs" 
                      className="w-full p-2.5 border border-[#cbd5e1] rounded-md text-[0.95rem] text-[#1e293b] outline-none focus:border-[#10b981] focus:ring-4 focus:ring-[#ecfdf5]" 
                    />
                  </div>

                  <button type="submit" className="bg-[#1e293b] hover:bg-[#0f172a] text-white border-none p-3 px-6 rounded-md font-bold text-[0.9rem] cursor-pointer transition-colors duration-200 shadow-md focus:outline-none">
                    Save Profile Settings
                  </button>
                </form>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}