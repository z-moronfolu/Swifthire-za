import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Import all your components directly from the src folder with exact filenames
import Home from './Home.jsx';
import Signup from './Signup.jsx'; 
import Login from './Login.jsx';
import CustomerSignup from './CustomerSignup.jsx'; 
import CompanySignup from './CompanySignup.jsx'; 
import ProDashboard from './ProDashboard.jsx'; 
import BookingsScheduler from './BookingsScheduler.jsx';
import ProjectShowcases from "./ProjectShowcases.jsx";
import CustomerDashboard from './CustomerDashboard.jsx'; 

// ✅ IMPORT THE NEW DIRECT INTERFACE
import Services from './Services.jsx'; 

// Import your location component
import LocationSelector from './LocationSelector.jsx';

// Import your corporate page component
import CompanyDashboard from './CompanyDashboard.jsx'; 
import CompanyBookings from './CompanyBookings.jsx';
import CompanyPosts from './CompanyPosts.jsx';

import AvailableExperts from './AvailableExperts.jsx';
import ProfessionalProfile from './ProfessionalProfile.jsx';
import PartnerProfile from './PartnerProfile.jsx'; 

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/customer-signup" element={<CustomerSignup />} />
        <Route path="/company-signup" element={<CompanySignup />} />

        {/* Location Routing Endpoint */}
        <Route path="/locations" element={<LocationSelector />} />

        {/* Professional Dashboard Routes */}
        <Route path="/dashboard" element={<ProDashboard />} />
        <Route path="/showcases" element={<ProjectShowcases />} />
        <Route path="/bookings" element={<BookingsScheduler />} />

        {/* Customer Dashboard Route */}
        <Route path="/customer-dashboard" element={<CustomerDashboard />} />

        {/* Corporate Dashboard Links */}
        <Route path="/company-dashboard" element={<CompanyDashboard />} />
        <Route path="/company-bookings" element={<CompanyBookings />} />
        <Route path="/company-posts" element={<CompanyPosts />} />

        {/* Expert & Profile Search Targets */}
        <Route path="/available-experts" element={<AvailableExperts />} />
        
        {/* ✅ FIXED: Now safely maps the clean service categories catalog catalog component page */}
        <Route path="/services" element={<Services />} /> 

        <Route path="/profile" element={<ProfessionalProfile />} />
        <Route path="/partner-profile" element={<PartnerProfile />} />
        
        {/* Maps legacy/alternative incoming dashboard navigation clicks seamlessly */}
        <Route path="/company-profile" element={<PartnerProfile />} />
      </Routes>
    </Router>
  );
}