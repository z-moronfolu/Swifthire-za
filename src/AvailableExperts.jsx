import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { createClient } from '@supabase/supabase-js';
import { supabase } from './SupabaseClient';

// SECURITY FIX: Decoupled plaintext initialization keys into environment variables
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export default function AvailableExperts() {
  const [searchParams] = useSearchParams();
  
  // URL Query Decoders
  const searchQuery = searchParams.get('search');
  const selectedService = searchParams.get('service');
  const selectedLocation = searchParams.get('location');

  // Application UI State Layout
  const [professionals, setProfessionals] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'companies' | 'professionals'

  // Dynamic Headline Content Computations
  const getPageHeadlines = () => {
    if (searchQuery) {
      return {
        title: `Results for "${searchQuery}"`,
        subtitle: "Direct local expert matching parameters synchronized seamlessly."
      };
    }
    if (selectedService) {
      return {
        title: `${selectedService} Experts`,
        subtitle: `Active professionals operating in ${selectedLocation || 'South Africa'}`
      };
    }
    return {
      title: "Available Experts",
      subtitle: "Connecting you with rated local service professionals directly."
    };
  };

  const headlines = getPageHeadlines();

  // Async Database Payload Stream Fetcher
  useEffect(() => {
    const loadResults = async () => {
      try {
        setLoading(true);
        setErrorMsg('');

        let proQuery = supabase.from('Professionals').select('*');
        let compQuery = supabase.from('Companies').select('*');

        // Parameter Sync Pipeline
        if (searchQuery) {
          const matchedString = `%${searchQuery}%`;
          proQuery = proQuery.or(`service.ilike.${matchedString},location.ilike.${matchedString},full_name.ilike.${matchedString}`);
          compQuery = compQuery.or(`company_name.ilike.${matchedString},location.ilike.${matchedString},province.ilike.${matchedString}`);
        } else {
          if (selectedService) {
            proQuery = proQuery.ilike('service', `%${selectedService}%`);
          }
          if (selectedLocation) {
            proQuery = proQuery.ilike('location', `%${selectedLocation}%`);
            compQuery = compQuery.or(`location.ilike.%${selectedLocation}%,province.ilike.%${selectedLocation}%`);
          }
        }

        // Fire Concurrent Actions Across Database Cluster
        const [proResponse, compResponse] = await Promise.all([proQuery, compQuery]);

        if (proResponse.error) throw proResponse.error;
        if (compResponse.error) throw compResponse.error;

        setProfessionals(proResponse.data || []);
        setCompanies(compResponse.data || []);
      } catch (err) {
        console.error("Database Engine Fault:", err.message);
        setErrorMsg(`Network runtime synchronization rejected: ${err.message}`);
      } finally {
        setLoading(false);
      }
    };

    loadResults();
  }, [searchQuery, selectedService, selectedLocation]);

  // Tab Filtering Calculations
  const showCompanies = activeTab === 'all' || activeTab === 'companies';
  const showProfessionals = activeTab === 'all' || activeTab === 'professionals';
  const hasNoRecords = companies.length === 0 && professionals.length === 0;

  return (
    <div className="min-h-screen bg-[#f0fdf4] text-[#062f22] antialiased font-sans">
      
      {/* Global Navigation Header Frame */}
      <nav className="bg-gradient-to-r from-[#064e3b] to-[#047857] px-6 py-4 border-b-4 border-[#10b981] shadow-md sticky top-0 z-50">
        <div className="max-w-5xl mx-auto flex justify-between items-center">
          <Link to="/" className="text-white text-xl font-extrabold tracking-wide no-underline hover:opacity-90">
            SwiftHire <span className="text-[#10b981] text-xs font-bold uppercase bg-white/10 px-2 py-0.5 rounded ml-1">PRO</span>
          </Link>
          <Link 
            to="/" 
            className="inline-flex items-center gap-2 text-sm font-bold text-emerald-100 hover:text-white transition-colors no-underline"
          >
            ← Back to Search
          </Link>
        </div>
      </nav>

      {/* Main Container Assembly */}
      <main className="max-w-3xl mx-auto py-12 px-4">
        
        {/* Dynamic Context Header */}
        <header className="mb-8 text-center md:text-left">
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-[#062f22] mb-2">
            {headlines.title}
          </h2>
          <p className="text-base md:text-lg text-[#3f6257] font-medium">
            {headlines.subtitle}
          </p>
        </header>

        {/* Navigation Segments Toggle Bar */}
        {!loading && !errorMsg && !hasNoRecords && (
          <div className="flex border-b border-[#d1fae5] gap-2 mb-8 overflow-x-auto pb-1">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-2 text-sm font-bold rounded-t-lg transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'all'
                  ? 'bg-white text-[#10b981] border-t-2 border-x border-[#d1fae5] -mb-[5px]'
                  : 'text-[#3f6257] hover:text-[#062f22]'
              }`}
            >
              All Results ({companies.length + professionals.length})
            </button>
            <button
              onClick={() => setActiveTab('companies')}
              className={`px-4 py-2 text-sm font-bold rounded-t-lg transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'companies'
                  ? 'bg-white text-[#10b981] border-t-2 border-x border-[#d1fae5] -mb-[5px]'
                  : 'text-[#3f6257] hover:text-[#062f22]'
              }`}
            >
              Corporate Partners ({companies.length})
            </button>
            <button
              onClick={() => setActiveTab('professionals')}
              className={`px-4 py-2 text-sm font-bold rounded-t-lg transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'professionals'
                  ? 'bg-white text-[#10b981] border-t-2 border-x border-[#d1fae5] -mb-[5px]'
                  : 'text-[#3f6257] hover:text-[#062f22]'
              }`}
            >
              Individual Experts ({professionals.length})
            </button>
          </div>
        )}

        {/* Asynchronous Rendering Engine Workspace */}
        <div className="space-y-6">
          {loading && (
            <div className="flex flex-col items-center justify-center py-16 gap-4 text-[#3f6257] font-semibold text-lg">
              <div className="w-10 h-10 border-4 border-[#d1fae5] border-t-[#10b981] rounded-full animate-spin" />
              Syncing active local database records...
            </div>
          )}

          {errorMsg && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center text-red-700 font-medium">
              ⚠️ {errorMsg}
            </div>
          )}

          {!loading && !errorMsg && hasNoRecords && (
            <div className="bg-white border border-[#d1fae5] rounded-xl p-10 text-center shadow-sm">
              <h3 className="text-xl font-bold text-[#062f22] mb-2">No Verified Accounts Dispatched</h3>
              <p className="text-[#3f6257] mb-6">We couldn't track down matching listings based on your location parameters.</p>
              <Link 
                to="/" 
                className="inline-block bg-[#10b981] hover:bg-[#059669] text-white font-bold px-6 py-2.5 rounded-lg transition-all shadow-sm no-underline"
              >
                Modify Search Criteria
              </Link>
            </div>
          )}

          {!loading && !errorMsg && (
            <>
              {/* COMPANIES DATA STREAM */}
              {showCompanies && companies.map((comp) => {
                const companyInitials = comp.company_name ? comp.company_name.slice(0, 2).toUpperCase() : 'CO';
                return (
                  <div 
                    key={comp.id} 
                    className="bg-white border border-[#d1fae5] hover:border-emerald-200 rounded-xl p-6 shadow-[0_4px_20px_-2px_rgba(6,78,59,0.03)] hover:shadow-[0_12px_30px_-4px_rgba(6,78,59,0.08)] transition-all duration-200 relative group"
                  >
                    <span className="absolute top-4 right-4 bg-[#10b981] text-white text-[10px] font-extrabold tracking-wider px-2.5 py-1 rounded-md shadow-sm">
                      CORPORATE PARTNER
                    </span>

                    <div className="flex items-start gap-4 mb-5">
                      <div className="w-14 h-14 bg-[#064e3b] text-white rounded-full flex items-center justify-center font-bold text-lg border-2 border-white shadow-sm flex-shrink-0">
                        {companyInitials}
                      </div>
                      <div className="pr-24">
                        <h3 className="text-xl font-bold text-[#062f22] leading-tight mb-1">
                          {comp.company_name}
                        </h3>
                        <p className="text-sm font-bold text-[#059669]">
                          Verified Business Enterprise
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-[#4b5563] mb-5 font-medium">
                      <span>📍 {comp.location || 'Gauteng'}{comp.province ? `, ${comp.province}` : ''}</span>
                    </div>

                    <Link 
                      to={`/company-profile?id=${comp.id}`} 
                      className="w-full bg-[#10b981] hover:bg-[#059669] text-white py-3 px-4 rounded-lg font-bold text-sm text-center inline-flex items-center justify-center gap-2 transition-all shadow-sm no-underline"
                    >
                      View Corporate Profile <span className="group-hover:translate-x-1 transition-transform">→</span>
                    </Link>
                  </div>
                );
              })}

              {/* INDIVIDUAL PROFESSIONALS DATA STREAM */}
              {showProfessionals && professionals.map((pro) => {
                const initials = pro.full_name ? pro.full_name.slice(0, 2).toUpperCase() : 'PRO';
                const rateDisplay = pro.hourly_rate ? `R ${parseInt(pro.hourly_rate).toLocaleString('en-ZA')}/hr` : 'Rate on request';
                const isVerified = pro.is_verified === true;

                return (
                  <div 
                    key={pro.id} 
                    className="bg-white border border-[#d1fae5] hover:border-emerald-200 rounded-xl p-6 shadow-[0_4px_20px_-2px_rgba(6,78,59,0.03)] hover:shadow-[0_12px_30px_-4px_rgba(6,78,59,0.08)] transition-all duration-200 group"
                  >
                    <div className="flex justify-between items-start gap-4 mb-4 flex-wrap sm:flex-nowrap">
                      <div className="flex items-start gap-4">
                        <div className="w-14 h-14 bg-[#e8fdf4] text-[#10b981] rounded-full flex items-center justify-center font-bold text-lg border-2 border-white shadow-sm flex-shrink-0">
                          {initials}
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-[#062f22] mb-1 leading-tight">
                            {pro.full_name}
                          </h3>
                          <p className="text-sm font-bold text-[#059669]">
                            {pro.service || 'General Contractor'}
                          </p>
                        </div>
                      </div>

                      <div className="bg-[#ecfdf5] text-[#059669] font-extrabold text-sm px-3 py-1.5 rounded-lg border border-emerald-200 shadow-sm whitespace-nowrap">
                        {rateDisplay}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-4 items-center text-xs font-semibold text-slate-500 mb-5 border-t border-slate-50 pt-3">
                      <span>📍 {pro.location || 'Gauteng'}</span>
                      {isVerified ? (
                        <span className="text-[#10b981] flex items-center gap-1">
                          🛡️ Verified Account Partner
                        </span>
                      ) : (
                        <span className="text-amber-600 flex items-center gap-1">
                          ⚠️ Unverified Account Partner
                        </span>
                      )}
                    </div>

                    <Link 
                      to={`/profile?id=${pro.id}`} 
                      className="w-full bg-[#10b981] hover:bg-[#059669] text-white py-3 px-4 rounded-lg font-bold text-sm text-center inline-flex items-center justify-center gap-2 transition-all shadow-sm no-underline"
                    >
                      View Profile & Schedule <span className="group-hover:translate-x-1 transition-transform">→</span>
                    </Link>
                  </div>
                );
              })}
            </>
          )}
        </div>
      </main>
    </div>
  );
}