import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createClient } from '@supabase/supabase-js';
import { 
  ClipboardList, 
  PlusCircle, 
  Wallet, 
  UserCircle, 
  LogOut, 
  Loader2, 
  Hourglass, 
  CheckCircle, 
  XCircle, 
  CreditCard, 
  ShieldCheck, 
  Calendar, 
  Wrench, 
  Tag,
  Menu,
  X,
  AlertCircle
} from 'lucide-react';

// Supabase Environment Initialization 
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const _supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export default function CustomerDashboard() {
  const navigate = useNavigate();

  // Navigation & UI Layout States
  const [activeTab, setActiveTab] = useState('my-requests');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Authentication & Dynamic User Information States
  const [currentClientId, setCurrentClientId] = useState(null);
  const [greetingName, setGreetingName] = useState('Client');
  const [cardHolderName, setCardHolderName] = useState('Client Account');
  const [clientEmail, setClientEmail] = useState('');
  const [authError, setAuthError] = useState(false);

  // Core Data Lists & State Management Engine
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [targetCheckoutBookingId, setTargetCheckoutBookingId] = useState(null);
  const [checkoutAmount, setCheckoutAmount] = useState('0.00');

  useEffect(() => {
    initDashboard();
  }, []);

  // Set up Realtime listener once client ID is verified and loaded
  useEffect(() => {
    if (!currentClientId) return;

    const channel = _supabase
      .channel('live-customer-alerts')
      .on('postgres_changes', { 
        event: 'UPDATE', 
        schema: 'public', 
        table: 'Bookings',
        filter: `client_id=eq.${currentClientId}`
      }, (payload) => {
        setBookings(prev => prev.map(b => b.id === payload.new.id ? payload.new : b));
      })
      .subscribe();

    return () => {
      _supabase.removeChannel(channel);
    };
  }, [currentClientId]);

  async function initDashboard() {
    try {
      const { data: { user }, error: authFault } = await _supabase.auth.getUser();
      
      if (authFault || !user) {
        setAuthError(true);
        setIsLoading(false);
        return;
      }

      setCurrentClientId(user.id); 
      setClientEmail(user.email || '');
      
      if (user.user_metadata?.full_name) {
        setGreetingName(user.user_metadata.full_name.split(' ')[0]);
        setCardHolderName(user.user_metadata.full_name);
      }

      // Fetch operational client history logs
      const { data: clientBookings, error: dbError } = await _supabase
        .from('Bookings') 
        .select('*')
        .eq('client_id', user.id);

      if (dbError) throw dbError;
      setBookings(clientBookings || []);

    } catch (err) {
      console.error("Dashboard table pipeline configuration execution error:", err);
    } finally {
      setIsLoading(false);
    }
  }

  // Navigation interceptor to safely flush stale payment states cleanly
  const switchTab = (tabName) => {
    setActiveTab(tabName);
    setMobileMenuOpen(false);
    if (tabName !== 'payment-methods') {
      setTargetCheckoutBookingId(null);
      setCheckoutAmount('0.00');
    }
  };

  const initiatePayNowFlow = (bookingId, dynamicPrice) => {
    setTargetCheckoutBookingId(bookingId);
    setCheckoutAmount(parseFloat(dynamicPrice || 0).toFixed(2));
    setActiveTab('payment-methods');
  };

  const handleConfirmEscrow = async () => {
    if (!targetCheckoutBookingId) return;

    try {
      const { error } = await _supabase
        .from('Bookings')
        .update({ status: 'Confirmed' }) 
        .eq('id', targetCheckoutBookingId);

      if (error) throw error;

      alert("Transaction Authorized! Milestone escrow secured successfully.");
      setTargetCheckoutBookingId(null);
      setCheckoutAmount('0.00');
      
      // Refresh matching components natively
      const { data: updatedBookings } = await _supabase
        .from('Bookings')
        .select('*')
        .eq('client_id', currentClientId);
        
      setBookings(updatedBookings || []);
      setActiveTab('my-requests');

    } catch (err) {
      alert("Database transaction block failure: " + err.message);
    }
  };

  const handleSignOut = async () => {
    await _supabase.auth.signOut();
    navigate('/login');
  };

  const getStatusBadgeStyles = (status) => {
    switch(status) {
      case 'Accepted':
        return 'bg-[#eff6ff] text-[#1d4ed8]';
      case 'Confirmed':
      case 'Paid':
        return 'bg-[#ecfdf5] text-[#047857]';
      case 'Declined':
        return 'bg-[#fef2f2] text-[#b91c1c]';
      default:
        return 'bg-[#fff7ed] text-[#c2410c]';
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#0f172a] font-sans flex flex-col lg:flex-row">
      
      {/* Mobile Sticky Navbar Layout */}
      <div className="lg:hidden bg-white border-b border-[#e2e8f0] px-6 py-4 flex items-center justify-between sticky top-0 z-50">
        <div className="text-xl font-extrabold text-[#064e3b] flex items-center gap-2">
          SwiftHire <span className="text-xs font-bold text-[#10b981] bg-[#ecfdf5] px-2 py-0.5 rounded uppercase tracking-wide">Client</span>
        </div>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-[#64748b] hover:text-[#0f172a]">
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Navigation Sidebar Canvas Component */}
      <nav className={`w-full lg:w-[280px] bg-white border-r border-[#e2e8f0] flex flex-col p-6 fixed lg:h-screen z-40 transition-transform duration-200 lg:translate-x-0 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:block'}`}>
        <div className="hidden lg:flex text-2xl font-extrabold text-[#064e3b] items-center gap-2 mb-10 tracking-tight">
          SwiftHire <span className="text-xs font-bold text-[#10b981] bg-[#ecfdf5] px-2 py-0.5 rounded uppercase tracking-wide">Client</span>
        </div>

        <ul className="space-y-2 flex-1">
          <button 
            onClick={() => switchTab('my-requests')}
            className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl font-semibold text-sm transition-all ${activeTab === 'my-requests' ? 'bg-[#ecfdf5] text-[#059669]' : 'text-[#64748b] hover:bg-[#ecfdf5] hover:text-[#059669]'}`}
          >
            <ClipboardList size={18} /> My Requests
          </button>
          
          <button 
            onClick={() => navigate('/services')}
            className="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl font-semibold text-sm text-[#64748b] hover:bg-[#ecfdf5] hover:text-[#059669] transition-all"
          >
            <PlusCircle size={18} /> Request New Service
          </button>

          <button 
            onClick={() => switchTab('payment-methods')}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl font-semibold text-sm transition-all ${activeTab === 'payment-methods' ? 'bg-[#ecfdf5] text-[#059669]' : 'text-[#64748b] hover:bg-[#ecfdf5] hover:text-[#059669]'}`}
          >
            <div className="flex items-center gap-3.5">
              <Wallet size={18} /> Payment Methods
            </div>
            {targetCheckoutBookingId && (
              <span className="bg-[#f59e0b] text-white text-[10px] px-2 py-0.5 rounded-full font-bold animate-pulse">
                1 Pending
              </span>
            )}
          </button>

          <button 
            onClick={() => switchTab('profile')}
            className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl font-semibold text-sm transition-all ${activeTab === 'profile' ? 'bg-[#ecfdf5] text-[#059669]' : 'text-[#64748b] hover:bg-[#ecfdf5] hover:text-[#059669]'}`}
          >
            <UserCircle size={18} /> My Profile
          </button>
        </ul>

        <div className="pt-4 mt-auto">
          <button 
            onClick={handleSignOut}
            className="w-full flex items-center justify-center gap-2 p-3.5 bg-[#fff5f5] text-[#c53030] border border-[#fed7d7] rounded-xl font-bold text-sm hover:border-[#feb2b2] hover:shadow-sm transition-all"
          >
            <LogOut size={18} /> Logout
          </button>
        </div>
      </nav>

      {/* Main Framework Content Panel Area */}
      <main className="flex-1 lg:ml-[280px] p-6 md:p-12 max-w-5xl w-full box-border">
        <header className="mb-10">
          <h1 className="text-3xl font-extrabold tracking-tight mb-2">{authError ? 'Authentication Required' : `Hello, ${greetingName}!`}</h1>
          <p className="text-[#64748b] text-base font-normal">Track your hire requests and complete secure escrow payments locally.</p>
        </header>

        {isLoading ? (
          <div className="bg-white border-2 border-dashed border-[#cbd5e1] rounded-2xl p-16 text-center text-[#64748b]">
            <Loader2 className="animate-spin text-[#10b981] mx-auto mb-4" size={48} />
            <p className="font-medium">Securing table logs and structural updates...</p>
          </div>
        ) : authError ? (
          <div className="bg-[#fef2f2] border border-[#fca5a5] rounded-2xl p-12 text-center text-[#b91c1c]">
            <XCircle className="mx-auto mb-4" size={48} />
            <p className="font-bold text-lg">Authentication missing. Please log in to your account.</p>
          </div>
        ) : (
          <>
            {/* Active Workspace View: Requests Feed */}
            {activeTab === 'my-requests' && (
              <div className="animate-fadeIn">
                <h2 className="text-xl font-extrabold flex items-center gap-3 mb-6">
                  <ClipboardList size={20} className="text-[#64748b]" /> Active Tracking Feed
                </h2>
                
                {bookings.length === 0 ? (
                  <div className="bg-white border-2 border-dashed border-[#cbd5e1] rounded-2xl p-16 text-center text-[#64748b]">
                    <PlusCircle className="text-[#cbd5e1] mx-auto mb-4" size={56} />
                    <p className="font-medium text-base">No job assignments requested yet. Submit a booking request to see updates here!</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {bookings.map((booking) => {
                      const price = booking.total_price || booking.price || 0;
                      return (
                        <div key={booking.id} className="bg-white border border-[#e2e8f0] rounded-2xl p-6 md:p-7 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
                          <div className="flex flex-col sm:flex-row justify-between items-start gap-4 border-b border-[#e2e8f0] pb-5 mb-5">
                            <div>
                              <h3 className="text-xl font-bold mb-2">{booking.professional_name || 'Service Specialist'}</h3>
                              <div className="text-sm text-[#64748b] flex flex-wrap gap-x-5 gap-y-2 font-medium">
                                <span className="flex items-center gap-1.5"><Calendar size={16} className="text-[#94a3b8]" /> {booking.time_slot || 'Flexible Appointment'}</span>
                                <span className="flex items-center gap-1.5"><Wrench size={16} className="text-[#94a3b8]" /> {booking.service_type || 'General Request'}</span>
                                <span className="flex items-center gap-1.5 text-[#10b981] font-bold"><Tag size={16} /> R{parseFloat(price).toFixed(2)}</span>
                              </div>
                            </div>
                            <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider ${getStatusBadgeStyles(booking.status)}`}>
                              {booking.status === 'Paid' ? 'Confirmed' : booking.status || 'Pending'}
                            </span>
                          </div>

                          {/* Conditional Render Based on System Flags */}
                          <div>
                            {(!booking.status || booking.status === 'Pending') && (
                              <div className="text-sm font-semibold text-[#f97316] flex items-center gap-2">
                                <Hourglass size={16} className="animate-pulse" /> Waiting for professional approval...
                              </div>
                            )}
                            {booking.status === 'Accepted' && (
                              <div className="bg-[#f0fdf4] border border-[#bbf7d0] rounded-xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                                <div>
                                  <h4 className="text-[#146c43] font-bold mb-1">🎉 Booking Approved!</h4>
                                  <p className="text-[#166534] text-xs md:text-sm leading-relaxed">To secure your service booking time and place funds securely into milestone escrow, proceed to checkout.</p>
                                </div>
                                <button 
                                  onClick={() => initiatePayNowFlow(booking.id, price)}
                                  className="bg-[#10b981] hover:bg-[#059669] text-white flex items-center gap-2 px-5 py-2.5 rounded-lg font-bold text-sm shadow-sm transition-all whitespace-nowrap self-stretch md:self-auto justify-center"
                                >
                                  <CreditCard size={16} /> Pay Now
                                </button>
                              </div>
                            )}
                            {(booking.status === 'Confirmed' || booking.status === 'Paid') && (
                              <div className="text-sm font-semibold text-[#047857] flex items-center gap-2">
                                <CheckCircle size={16} /> Paid & Confirmed. Waiting for specialist completion task execution.
                              </div>
                            )}
                            {booking.status === 'Declined' && (
                              <div className="text-sm font-semibold text-[#b91c1c] flex items-center gap-2">
                                <XCircle size={16} /> This request was declined by the service provider.
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Active Workspace View: Payment Config */}
            {activeTab === 'payment-methods' && (
              <div className="animate-fadeIn">
                <h2 className="text-xl font-extrabold flex items-center gap-3 mb-1">
                  <CreditCard size={20} className="text-[#64748b]" /> Your Payment Methods
                </h2>
                <p className="text-[#64748b] text-sm mb-6">Manage your local secure escrow billing profiles.</p>

                <div className="flex flex-col md:flex-row gap-8 items-start">
                  {/* Local Payment Card Component Layer */}
                  <div className="bg-gradient-to-br from-[#0f172a] to-[#1e293b] text-white w-full max-w-[380px] h-[210px] rounded-2xl p-6 shadow-lg flex flex-col justify-between relative overflow-hidden shrink-0">
                    <div className="absolute -right-5 -top-5 w-36 h-36 bg-white/5 rounded-full pointer-events-none" />
                    <div className="flex justify-between items-center">
                      <div className="bg-gradient-to-br from-[#e2e8f0] to-[#94a3b8] w-12 h-8 rounded-md" />
                      <span className="italic font-black text-lg text-[#10b981]">SwiftPay</span>
                    </div>
                    <div className="text-xl tracking-[3.5px] font-mono font-semibold my-4">
                      •••• •••• •••• 9010
                    </div>
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="text-[10px] uppercase opacity-50 tracking-wider mb-0.5">Card Holder</div>
                        <div className="text-sm font-bold tracking-wide">{cardHolderName}</div>
                      </div>
                      <div>
                        <div className="text-[10px] uppercase opacity-50 tracking-wider mb-0.5">Expires</div>
                        <div className="text-sm font-bold tracking-wide">12/28</div>
                      </div>
                    </div>
                  </div>

                  {/* Inline Authorization Box */}
                  {targetCheckoutBookingId ? (
                    <div className="bg-[#fffbeb] border border-[#fde68a] p-6 rounded-2xl max-w-[380px] w-full shadow-sm animate-fadeIn">
                      <h4 className="text-[#92400e] font-bold text-base flex items-center gap-2 mb-2">
                        <ShieldCheck size={18} /> Escrow Authorization
                      </h4>
                      <p className="text-sm text-[#78350f] leading-relaxed mb-5">
                        Authorise escrow allocation for <strong className="text-[#059669] font-bold">R{checkoutAmount}</strong> using this linked card?
                      </p>
                      <button 
                        onClick={handleConfirmEscrow}
                        className="bg-[#10b981] hover:bg-[#059669] w-full text-white font-bold py-3 px-4 rounded-xl text-sm flex items-center justify-center gap-2 shadow-sm transition-all"
                      >
                        <ShieldCheck size={16} /> Authorize & Pay
                      </button>
                    </div>
                  ) : (
                    <div className="bg-white border border-[#e2e8f0] p-6 rounded-2xl text-sm text-[#64748b] flex items-center gap-3 max-w-[380px]">
                      <AlertCircle size={20} className="text-[#94a3b8] shrink-0" />
                      <p>No transactions are pending validation right now. Select "Pay Now" on an active request to clear milestones.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Active Workspace View: Profile Controls */}
            {activeTab === 'profile' && (
              <div className="animate-fadeIn">
                <h2 className="text-xl font-extrabold flex items-center gap-3 mb-4">
                  <UserCircle size={20} className="text-[#64748b]" /> My Profile Settings
                </h2>
                <div className="bg-white border border-[#e2e8f0] p-6 md:p-8 rounded-2xl max-w-xl space-y-5">
                  <div>
                    <label className="block text-xs font-bold uppercase text-[#475569] tracking-wider mb-2">Full Name</label>
                    <input type="text" readOnly value={cardHolderName} className="w-full p-3 bg-[#f8fafc] border border-[#e2e8f0] rounded-xl text-sm outline-none text-[#334155] font-semibold" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-[#475569] tracking-wider mb-2">Email Address</label>
                    <input type="email" readOnly value={clientEmail} className="w-full p-3 bg-[#f8fafc] border border-[#e2e8f0] rounded-xl text-sm outline-none text-[#334155] font-semibold" />
                  </div>
                  <p className="text-xs text-[#94a3b8] pt-2">Account profile parameters are synced directly via your digital identity provider credentials.</p>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}