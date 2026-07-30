import React from 'react';
import { Outlet } from 'react-router-dom';
import LandingHeader from '../components/landing/LandingHeader';
import LandingFooter from '../components/landing/LandingFooter';

export default function PublicLayout() {
  return (
    <div className="min-h-screen bg-slate-50">
      <LandingHeader />
      <Outlet />
      <LandingFooter />
    </div>
  );
}
