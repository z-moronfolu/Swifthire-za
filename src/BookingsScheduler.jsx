import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createClient } from '@supabase/supabase-js';
import { 
  LayoutGrid, 
  CalendarCheck, 
  Wallet, 
  Camera, 
  Settings, 
  LogOut, 
  Plus, 
  Trash2, 
  Menu, 
  X,
  Loader2,
  CalendarX,
  Inbox
} from 'lucide-react';

// ✅ SECURITY FIX: Extract configuration environment maps out of component files
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
const _supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export default function BookingsScheduler() {
  const navigate = useNavigate();

  // Navigation UI Drawer Toggles
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoadingSlots, setIsLoadingSlots] = useState(true);
  const [isLoadingBookings, setIsLoadingBookings] = useState(true);

  // Core Data States
  const [availabilitySlots, setAvailabilitySlots] = useState([]);
  const [incomingBookings, setIncomingBookings] = useState([]);
  const [currentUserId, setCurrentUserId] = useState(null);

  // Form Field Inbound States
  const [selectedDay, setSelectedDay] = useState('Monday');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');

  // Initial Core Lifecycle Execution
  useEffect(() => {
    initializeDashboard();
  }, []);

  async function initializeDashboard() {
    try {
      const { data: { user }, error: authError } = await _supabase.auth.getUser();

      if (authError || !user) {
        console.warn("Session tracking exception mismatch contextual reference.");
        setIsLoadingSlots(false);
        setIsLoadingBookings(false);
        return;
      }

      setCurrentUserId(user.id);
      await Promise.all([
        fetchActiveAvailability(user.id),
        fetchIncomingBookings(user.id)
      ]);
    } catch (err) {
      console.error("Dashboard lifecycle crash:", err);
      setIsLoadingSlots(false);
      setIsLoadingBookings(false);
    }
  }

  // Fetch Availability Slots
  async function fetchActiveAvailability(userId) {
    setIsLoadingSlots(true);
    const { data: slots, error: dbError } = await _supabase
      .from('Availability')
      .select('*')
      .eq('professional_id', userId)
      .order('day', { ascending: true });

    if (!dbError && slots) {
      setAvailabilitySlots(slots);
    } else {
      console.error("Error retrieving slots distribution mapping rows:", dbError?.message);
    }
    setIsLoadingSlots(false);
  }

  // Fetch Client Bookings Allocated to this professional
  async function fetchIncomingBookings(userId) {
    setIsLoadingBookings(true);
    const { data: bookings, error: dbError } = await _supabase
      .from('Bookings')
      .select('*')
      .eq('professional_id', userId)
      .order('booking_date', { ascending: true });

    if (!dbError && bookings) {
      setIncomingBookings(bookings);
    } else {
      console.error("Error fetching incoming schedule allocations:", dbError?.message);
    }
    setIsLoadingBookings(false);
  }

  // Handle addition of new data slots layout mapping
  async function handleAddSlotSubmit(e) {
    e.preventDefault();
    if (!currentUserId || !startTime || !endTime) return;

    // Format input string to guarantee it fits the expected hh:mm:ss format pattern
    const formatTimeWithSeconds = (t) => t.length === 5 ? `${t}:00` : t;

    const { error } = await _supabase
      .from('Availability')
      .insert([
        {
          professional_id: currentUserId,
          day: selectedDay,
          start_time: formatTimeWithSeconds(startTime),
          end_time: formatTimeWithSeconds(endTime)
        }
      ]);

    if (!error) {
      setIsModalOpen(false);
      setStartTime('');
      setEndTime('');
      fetchActiveAvailability(currentUserId);
    } else {
      alert("Error saving scheduling metric layout configuration: " + error.message);
    }
  }

  // Row context absolute delete script mapping
  async function handleDeleteSlot(slotId) {
    if (!window.confirm("Are you sure you want to remove this availability time window?")) return;

    const { error } = await _supabase
      .from('Availability')
      .delete()
      .eq('id', slotId);

    if (!error) {
      setAvailabilitySlots(prev => prev.filter(item => item.id !== slotId));
    } else {
      alert("Failure executing structural table extraction operations: " + error.message);
    }
  }

  // Handle status actions for incoming job requests
  async function handleUpdateBookingStatus(bookingId, newStatus) {
    const { error } = await _supabase
      .from('Bookings')
      .update({ status: newStatus })
      .eq('id', bookingId);

    if (!error) {
      setIncomingBookings(prev =>
        prev.map(b => (b.id === bookingId ? { ...b, status: newStatus } : b))
      );
    } else {
      alert("Could not transition scheduling operational status: " + error.message);
    }
  }

  async function handleSignOut() {
    await _supabase.auth.signOut();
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
          className="bg-none border-none text-white text-xl cursor-pointer p-1 focus:outline-none flex items-center justify-center"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar Navigation Link Channels Drawer */}
      <nav className={`
        w-[260px] bg-[#064e3b] text-[#a7f3d0] flex flex-col p-7 px-5 h-screen fixed left-0 top-0 z-[1000] border-r border-white/5 box-border transition-transform duration-300 lg:translate-x-0
        ${mobileMenuOpen ? 'translate-x-0 mt-[60px] lg:mt-0' : '-translate-x-[260px] lg:translate-x-0'}
      `}>
        <div className="hidden lg:block text-2xl font-extrabold tracking-tight mb-10 text-white">
          SwiftHire<span className="text-[#10b981] text-xs font-bold uppercase bg-[#10b981]/15 p-1 px-2 rounded ml-1.5 align-middle">PRO</span>
        </div>

        <ul className="list-none p-0 m-0 space-y-1.5">
          <li 
            onClick={() => { navigate('/dashboard'); setMobileMenuOpen(false); }}
            className="rounded-lg cursor-pointer transition-all duration-200 text-[#a7f3d0] hover:bg-[#047857] hover:text-white"
          >
            <span className="flex items-center gap-3 p-3 px-4 text-[0.95rem] font-medium w-full">
              <LayoutGrid size={18} /> Overview
            </span>
          </li>
          
          <li className="bg-[#10b981] text-white font-semibold shadow-md shadow-[#10b981]/30 rounded-lg cursor-pointer">
            <span className="flex items-center gap-3 p-3 px-4 text-[0.95rem] font-medium w-full">
              <CalendarCheck size={18} /> My Bookings
            </span>
          </li>
          
          <li className="text-[#a7f3d0] hover:bg-[#047857] hover:text-white rounded-lg cursor-pointer transition-all duration-200">
            <span className="flex items-center gap-3 p-3 px-4 text-[0.95rem] font-medium w-full">
              <Wallet size={18} /> Wallet &amp; Payouts
            </span>
          </li>
          
          <li 
            onClick={() => { navigate('/showcases'); setMobileMenuOpen(false); }}
            className="text-[#a7f3d0] hover:bg-[#047857] hover:text-white rounded-lg cursor-pointer transition-all duration-200"
          >
            <span className="flex items-center gap-3 p-3 px-4 text-[0.95rem] font-medium w-full">
              <Camera size={18} /> Project Showcases
            </span>
          </li>
          
          <li 
            onClick={() => { navigate('/dashboard', { state: { defaultTab: 'settings' } }); setMobileMenuOpen(false); }}
            className="text-[#a7f3d0] hover:bg-[#047857] hover:text-white rounded-lg cursor-pointer transition-all duration-200"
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

      {/* Primary Workspace Content Frame area */}
      <main className="flex-1 lg:ml-[260px] p-6 md:p-10 lg:p-12 w-full lg:w-[calc(100%-260px)] box-border space-y-10">
        
        <header>
          <h1 className="m-0 mb-1.5 text-3xl font-extrabold tracking-tight text-[#062f22]">
            Schedule &amp; Bookings
          </h1>
          <p className="m-0 text-[#3f6257] text-[1rem]">
            Configure operational time frames and view incoming schedule allocations.
          </p>
        </header>

        {/* SECTION 1: Manage Availability Cards */}
        <section className="bg-white p-6 md:p-9 rounded-xl border border-[#d1fae5] shadow-sm shadow-[#064e3b]/5">
          <h2 className="m-0 mb-2 text-xl font-bold text-[#062f22]">Manage My Availability</h2>
          <p className="m-0 mb-6 text-[#3f6257] text-sm">
            Set the days and times you are available for bookings in your location framework.
          </p>

          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-[#10b981] hover:bg-[#059669] text-white p-3 px-6 rounded-md font-semibold text-sm inline-flex items-center gap-2 border-none cursor-pointer transition-all duration-200 shadow-md shadow-[#10b981]/20 hover:-translate-y-[1px] focus:outline-none"
          >
            <Plus size={16} /> Add Time Slot
          </button>

          <div className="mt-8 overflow-x-auto border border-[#d1fae5] rounded-xl bg-white">
            <table className="w-full border-collapse min-w-[500px]">
              <thead>
                <tr className="border-b border-[#d1fae5] bg-[#f0fdf4] text-[#3f6257] text-[0.8rem] uppercase tracking-wider font-bold">
                  <th className="text-left p-4 px-6">Day</th>
                  <th className="text-left p-4 px-6">Start</th>
                  <th className="text-left p-4 px-6">End</th>
                  <th className="text-center p-4 px-6 w-[120px]">Action</th>
                </tr>
              </thead>
              <tbody>
                {isLoadingSlots ? (
                  <tr>
                    <td colSpan="4" className="text-center p-8 text-[#3f6257] text-sm font-medium italic">
                      <Loader2 size={20} className="animate-spin inline mr-2 text-[#10b981]" /> Loading active availability slots...
                    </td>
                  </tr>
                ) : availabilitySlots.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="text-center p-10 text-[#3f6257] text-sm font-medium">
                      <CalendarX size={32} className="mx-auto block mb-2 text-emerald-200" /> No availability slots active. Add a time parameter to receive local jobs.
                    </td>
                  </tr>
                ) : (
                  availabilitySlots.map((slot) => (
                    <tr key={slot.id} className="border-b border-[#d1fae5] last:border-none hover:bg-[#f7fee7] transition-colors">
                      <td className="p-4 px-6 text-sm font-bold text-[#062f22]">{slot.day}</td>
                      <td className="p-4 px-6 text-sm text-[#062f22] font-medium">{slot.start_time}</td>
                      <td className="p-4 px-6 text-sm text-[#062f22] font-medium">{slot.end_time}</td>
                      <td className="p-4 px-6 text-center">
                        <button 
                          onClick={() => handleDeleteSlot(slot.id)}
                          className="bg-red-50 hover:bg-[#ef4444] text-[#ef4444] hover:text-white border border-red-100 p-1.5 px-3.5 rounded-md font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer transition-all focus:outline-none"
                        >
                          <Trash2 size={14} /> Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* SECTION 2: Incoming Client Bookings Allocation */}
        <section className="bg-white p-6 md:p-9 rounded-xl border border-[#d1fae5] shadow-sm shadow-[#064e3b]/5">
          <h2 className="m-0 mb-2 text-xl font-bold text-[#062f22]">Incoming Client Bookings</h2>
          <p className="m-0 mb-6 text-[#3f6257] text-sm">
            Review and coordinate specific employment reservations scheduled by customers.
          </p>

          <div className="overflow-x-auto border border-[#d1fae5] rounded-xl bg-white">
            <table className="w-full border-collapse min-w-[650px]">
              <thead>
                <tr className="border-b border-[#d1fae5] bg-[#f0fdf4] text-[#3f6257] text-[0.8rem] uppercase tracking-wider font-bold">
                  <th className="text-left p-4 px-6">Client Ref</th>
                  <th className="text-left p-4 px-6">Date</th>
                  <th className="text-left p-4 px-6">Time Framework</th>
                  <th className="text-left p-4 px-6">Status</th>
                  <th className="text-center p-4 px-6 w-[200px]">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoadingBookings ? (
                  <tr>
                    <td colSpan="5" className="text-center p-8 text-[#3f6257] text-sm font-medium italic">
                      <Loader2 size={20} className="animate-spin inline mr-2 text-[#10b981]" /> Loading incoming reservations...
                    </td>
                  </tr>
                ) : incomingBookings.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center p-10 text-[#3f6257] text-sm font-medium">
                      <Inbox size={32} className="mx-auto block mb-2 text-emerald-200" /> No customer assignments pending. Complete your showcases to draw traffic.
                    </td>
                  </tr>
                ) : (
                  incomingBookings.map((booking) => (
                    <tr key={booking.id} className="border-b border-[#d1fae5] last:border-none hover:bg-[#f7fee7] transition-colors">
                      <td className="p-4 px-6 text-sm font-bold text-[#062f22]">
                        #{booking.client_id?.slice(0, 8) || "Internal"}
                      </td>
                      <td className="p-4 px-6 text-sm text-[#062f22] font-medium">{booking.booking_date}</td>
                      <td className="p-4 px-6 text-sm text-[#3f6257] font-medium">
                        {booking.start_time} - {booking.end_time}
                      </td>
                      <td className="p-4 px-6 text-sm">
                        <span className={`inline-block px-2.5 py-1 text-xs font-bold rounded-full ${
                          booking.status === 'Confirmed' ? 'bg-emerald-100 text-emerald-800' :
                          booking.status === 'Cancelled' ? 'bg-red-100 text-red-800' :
                          'bg-amber-100 text-amber-800'
                        }`}>
                          {booking.status || 'Pending'}
                        </span>
                      </td>
                      <td className="p-4 px-6 text-center space-x-2">
                        {booking.status !== 'Confirmed' && booking.status !== 'Cancelled' && (
                          <>
                            <button 
                              onClick={() => handleUpdateBookingStatus(booking.id, 'Confirmed')}
                              className="bg-[#10b981] hover:bg-[#059669] text-white p-1 px-2.5 rounded font-semibold text-xs transition-all focus:outline-none"
                            >
                              Accept
                            </button>
                            <button 
                              onClick={() => handleUpdateBookingStatus(booking.id, 'Cancelled')}
                              className="bg-white hover:bg-red-50 text-red-500 border border-red-200 p-1 px-2.5 rounded font-semibold text-xs transition-all focus:outline-none"
                            >
                              Decline
                            </button>
                          </>
                        )}
                        {(booking.status === 'Confirmed' || booking.status === 'Cancelled') && (
                          <span className="text-xs italic text-[#3f6257]">No action needed</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {/* Availability Selection Overlay Modal Frame Dialog */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-[#062f22]/50 backdrop-blur-sm flex justify-center items-center z-[2000] p-4 box-border">
          <div className="bg-white p-6 md:p-8 rounded-xl w-full max-w-[440px] border border-[#d1fae5] shadow-2xl box-border">
            <h3 className="m-0 mb-6 text-xl font-bold text-[#062f22]">Add Availability</h3>
            
            <form onSubmit={handleAddSlotSubmit} className="flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <label className="font-bold text-[0.8rem] uppercase tracking-wider text-[#3f6257]">Day of the Week</label>
                <select 
                  value={selectedDay}
                  onChange={(e) => setSelectedDay(e.target.value)}
                  className="p-3 border border-[#d1fae5] rounded-lg text-sm bg-white text-[#062f22] font-medium outline-none focus:border-[#10b981] focus:ring-4 focus:ring-[#d1fae5]"
                  required
                >
                  <option value="Monday">Monday</option>
                  <option value="Tuesday">Tuesday</option>
                  <option value="Wednesday">Wednesday</option>
                  <option value="Thursday">Thursday</option>
                  <option value="Friday">Friday</option>
                  <option value="Saturday">Saturday</option>
                  <option value="Sunday">Sunday</option>
                </select>
              </div>

              <div className="flex flex-col gap-2">
                <label className="font-bold text-[0.8rem] uppercase tracking-wider text-[#3f6257]">Start Time</label>
                <input 
                  type="time" 
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="p-3 border border-[#d1fae5] rounded-lg text-sm text-[#062f22] font-medium outline-none focus:border-[#10b981] focus:ring-4 focus:ring-[#d1fae5]"
                  required
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="font-bold text-[0.8rem] uppercase tracking-wider text-[#3f6257]">End Time</label>
                <input 
                  type="time" 
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="p-3 border border-[#d1fae5] rounded-lg text-sm text-[#062f22] font-medium outline-none focus:border-[#10b981] focus:ring-4 focus:ring-[#d1fae5]"
                  required
                />
              </div>

              <div className="flex justify-end gap-3 mt-2">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="bg-[#f0fdf4] text-[#166534] px-5 py-2.5 border border-[#d1fae5] rounded-lg font-semibold text-sm transition-all hover:bg-[#d1fae5] hover:text-[#062f22] cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="bg-[#10b981] text-white px-5 py-2.5 border-none rounded-lg font-semibold text-sm shadow-[0_2px_4px_rgba(16,185,129,0.1)] hover:bg-[#059669] transition-all cursor-pointer"
                >
                  Save Slot
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}