import { Link } from 'react-router-dom';
import React, { useState } from 'react';

export default function Home() {
  // State to manage mobile menu toggle cleanly without raw DOM selectors
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Hardcoded arrays mapped dynamically to keep JSX highly readable and professional
  const features = [
    {
      icon: "fa-user-check",
      title: "Vetted Ecosystem",
      desc: "Every single entity on our network passes direct background check clearances and systematic manual review metrics."
    },
    {
      icon: "fa-bolt",
      title: "Instant Response",
      desc: "Deploy digital talent assignments or order local maintenance dispatchers cleanly in minutes with fluid communication tools."
    },
    {
      icon: "fa-shield-alt",
      title: "Escrow Protections",
      desc: "Payments stay entirely locked inside our safe digital ledger structures until completion terms are completely satisfied."
    }
  ];

  const pricingTiers = [
    {
      title: "Customer",
      tagline: "For everyday service booking needs.",
      price: "Free",
      period: " / lifetime",
      featured: false,
      buttonText: "Get Started",
      link: "/customer-signup", // Fixed path
      perks: [
        "Access to all verified categories",
        "Transparent upfront booking rates",
        "Secure escrow payment protection",
        "24/7 Basic support access"
      ]
    },
    {
      title: "Individual Pro",
      tagline: "For solo independent providers.",
      price: "R299",
      period: " / month",
      featured: true,
      buttonText: "Go Pro Now",
      link: "/signup", // Fixed path
      perks: [
        "Premium Verified Profile Badge",
        "Unlimited client lead interactions",
        "Custom calendar & scheduling suite",
        "Reduced platform booking fee (5%)",
        "Direct in-app customer messaging"
      ]
    },
    {
      title: "Business",
      tagline: "For commercial agencies & teams.",
      price: "R899",
      period: " / month",
      featured: false,
      buttonText: "Join as Business",
      link: "/company-signup", // Fixed path
      perks: [
        "Includes all Individual Pro features",
        "Manage up to 10 operator accounts",
        "Priority commercial contracts tier",
        "Lowest platform booking fee (2.5%)",
        "Complete VAT invoicing integrations"
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-[#E1F0EA] text-[#333333] font-sans antialiased selection:bg-[#075E43] selection:text-white">
      
      {/* Hero & Header Wrapper Block */}
      <div className="bg-gradient-to-b from-[#075E43] to-[#023424] text-white pb-20 relative">
        <header className="w-full">
          <div className="max-w-6xl mx-auto flex justify-between items-center px-6 py-6 relative">
            
            {/* Branding Logo */}
            <div className="flex items-center gap-3">
              <div className="bg-white text-[#075E43] w-10 h-10 rounded-full flex items-center justify-center text-xl">
                <i className="fas fa-bolt"></i>
              </div>
              <div className="flex flex-col leading-tight">
                <span className="text-2xl font-bold tracking-tight">SwiftHire</span>
                <span className="text-xs text-[#A3C9BE] font-medium">South Africa</span>
              </div>
            </div>

            {/* Mobile Hamburg Button Toggle */}
            <div 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
              className="md:hidden text-2xl cursor-pointer hover:text-[#A3C9BE] transition-colors"
            >
              <i className={`fas ${mobileMenuOpen ? 'fa-times' : 'fa-bars'}`}></i>
            </div>

            {/* Navigation Menus (Desktop + Responsive State Toggle) */}
            <nav className={`
              ${mobileMenuOpen ? 'flex flex-col absolute top-full left-0 right-0 bg-[#023424] p-6 gap-4 text-center shadow-2xl z-50 animate-fadeIn' : 'hidden'} 
              md:flex md:flex-row md:static md:bg-transparent md:p-0 md:gap-8 md:shadow-none items-center
            `}>
              <ul className="flex items-center list-none m-0 p-0 gap-[15px] sm:gap-[25px]">
                <li>
                  <Link to="/" className="text-[#e2e8f0] no-underline font-semibold text-[0.85rem] md:text-[0.95rem] hover:text-white transition-colors duration-200">
                    Home
                  </Link>
                </li>
                <li>
                  <Link to="/services" className="text-white no-underline font-semibold text-[0.85rem] md:text-[0.95rem] border-b-2 border-white pb-[4px] transition-colors duration-200">
                    Services
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="text-[#e2e8f0] no-underline font-semibold text-[0.85rem] md:text-[0.95rem] hover:text-white transition-colors duration-200">
                    About
                  </Link>
                </li>
                <li>
                  <Link to="/signup" className="text-[#e2e8f0] no-underline font-semibold text-[0.85rem] md:text-[0.95rem] hover:text-white transition-colors duration-200">
                    Sign Up
                  </Link>
                </li>
              </ul>
            </nav>
          </div>
        </header>

        {/* Hero Copywriting View */}
        <section className="max-w-3xl mx-auto text-center px-6 pt-16 pb-6">
          <h1 className="text-3xl md:text-5xl font-light leading-tight mb-6">
            On-Demand Service Ecosystem in <strong className="font-bold">South Africa</strong>
          </h1>
          <p className="text-base md:text-lg text-[#A3C9BE] leading-relaxed mb-8 max-w-2xl mx-auto">
            Connecting verified independent experts and top-tier local talents with companies and clients needing immediate, high-quality execution.
          </p>
          <Link to="/services" className="inline-block bg-white text-[#0B4636] px-8 py-3.5 rounded-lg font-semibold text-base shadow-sm hover:bg-gray-100 hover:-translate-y-0.5 transition-all duration-200">
            Explore Available Services
          </Link>
        </section>
      </div>

      {/* Grid Block: Platform Core Value Metrics */}
      <section className="max-w-6xl mx-auto px-6 -mt-10 pb-10 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((feat, index) => (
            <div key={index} className="bg-white rounded-xl p-8 shadow-md hover:-translate-y-1 transition-transform duration-300">
              <div className="text-[#075E43] text-3xl mb-4">
                <i className={`fas ${feat.icon}`}></i>
              </div>
              <h3 className="text-xl font-bold text-[#0B4636] mb-2">{feat.title}</h3>
              <div className="text-sm text-gray-600 leading-relaxed">{feat.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Subscription Pricing Arrays Area */}
      <section className="max-w-6xl mx-auto px-6 pb-16" id="pricing">
        <div className="text-center my-12">
          <h2 className="text-2xl md:text-3xl font-bold text-[#0B4636]">Membership & Subscription Tiers</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {pricingTiers.map((tier, index) => (
            <div 
              key={index} 
              className={`bg-white rounded-2xl shadow-sm flex flex-col overflow-hidden border-2 relative ${tier.featured ? 'border-[#0B4636] scale-102 shadow-lg md:z-10' : 'border-transparent'}`}
            >
              {tier.featured && (
                <span className="absolute top-3 right-5 bg-[#075E43] text-white text-[10px] font-bold tracking-wider px-3 py-1 rounded-full uppercase">
                  Popular
                </span>
              )}

              {/* Box Top Section */}
              <div className="bg-[#F4F9F6] p-8 border-b border-[#E8EFEA]">
                <h3 className="text-2xl font-bold text-[#0B4636]">{tier.title}</h3>
                <p className="text-gray-500 text-sm mt-1">{tier.tagline}</p>
                <div className="text-3xl font-bold text-[#0B4636] mt-4">
                  {tier.price}
                  <span className="text-sm text-gray-500 font-normal">{tier.period}</span>
                </div>
              </div>

              {/* Loopable Bullet Lists Container */}
              <ul className="p-8 space-y-4 flex-grow">
                {tier.perks.map((perk, i) => (
                  <li key={i} className="text-sm text-gray-700 flex items-center gap-3">
                    <i className="fas fa-check text-[#075E43] text-base"></i>
                    <span>{perk}</span>
                  </li>
                ))}
              </ul>

              {/* CTA Action Block */}
              <div className="p-8 pt-0">
                <Link 
                  to={tier.link} 
                  className={`block w-full text-center py-3 rounded-lg font-semibold text-sm transition-all duration-200 ${
                    tier.featured 
                      ? 'bg-[#0B4636] text-white hover:bg-[#023424]' 
                      : 'border border-[#0B4636] text-[#0B4636] hover:bg-[#F4F9F6]'
                  }`}
                >
                  {tier.buttonText}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Unified Enterprise Footer */}
      <footer className="bg-[#023424] text-white pt-16 pb-8">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-10 mb-12">
          
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="bg-white text-[#023424] w-8 h-8 rounded-full flex items-center justify-center text-sm">
                <i className="fas fa-bolt"></i>
              </div>
              <span className="text-xl font-bold tracking-tight">SwiftHire</span>
            </div>
            <p className="text-sm text-[#A3C9BE] leading-relaxed">
              Revolutionizing localized service ecosystems across South Africa through speed, security, and digital transparency.
            </p>
          </div>

          <div className="md:ml-auto">
            <h4 className="text-lg font-semibold mb-4 text-white">Explore</h4>
            <ul className="space-y-3 list-none p-0 m-0">
              <li><Link to="/" className="text-sm text-[#A3C9BE] hover:text-white transition-colors">Home</Link></li>
              <li><Link to="/services" className="text-sm text-[#A3C9BE] hover:text-white transition-colors">Services Marketplace</Link></li>
              <li><a href="#pricing" className="text-sm text-[#A3C9BE] hover:text-white transition-colors">Membership Plans</a></li>
            </ul>
          </div>

          <div className="md:ml-auto">
            <h4 className="text-lg font-semibold mb-4 text-white">Legal</h4>
            <ul className="space-y-3 list-none p-0 m-0">
              <li><Link to="/terms" className="text-sm text-[#A3C9BE] hover:text-white transition-colors">Terms of Service</Link></li>
              <li><Link to="/privacy" className="text-sm text-[#A3C9BE] hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link to="/security" className="text-sm text-[#A3C9BE] hover:text-white transition-colors">Platform Security</Link></li>
            </ul>
          </div>

        </div>

        <div className="max-w-6xl mx-auto px-6 pt-8 border-t border-white/10 text-center text-xs text-[#A3C9BE]/80">
          &copy; {new Date().getFullYear()} SwiftHire South Africa. All rights reserved.
        </div>
      </footer>

    </div>
  );
}