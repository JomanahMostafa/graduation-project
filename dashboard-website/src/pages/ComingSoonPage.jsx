import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { getHotelName } from "../utils/auth";

function titleFromPath(pathname) {
  const segment = pathname.replace(/^\//, '').split('/')[0];
  if (!segment) return 'Page';
  return segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, ' ');
}

export default function ComingSoonPage() {
  const { pathname } = useLocation();
  const title = titleFromPath(pathname);

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6">
      <div className="max-w-md w-full text-center" style={{ animation: "fade-slide-up 0.5s cubic-bezier(0.22,1,0.36,1) both" }}>
        <p className="text-[#0052CC] text-xs font-bold tracking-widest uppercase mb-2">{getHotelName()}</p>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">{title}</h1>
        <p className="text-gray-600 mb-8">This section is under construction. Check back soon.</p>
        <Link to="/" className="inline-flex items-center justify-center bg-[#0052CC] text-white font-semibold px-6 py-3 rounded-xl hover:bg-[#0047b3] transition-colors">
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
