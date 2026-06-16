import React, { useState } from 'react';
import { Search, Bell, MessageSquare, HelpCircle, Menu } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

function SearchField() {
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const query = new FormData(e.currentTarget).get('dashboard-search');
    if (query?.trim()) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <form onSubmit={handleSearch} className="relative w-full min-w-0">
      <Search className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5 pointer-events-none" />
      <input
        type="search"
        name="dashboard-search"
        placeholder="Search guests, rooms, or transactions..."
        autoComplete="off"
        className="w-full pl-9 sm:pl-11 pr-3 sm:pr-4 py-2 sm:py-2.5 rounded-full bg-[#F3F5F9] border border-transparent text-xs sm:text-sm text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#0052CC]/25 focus:bg-white focus:border-gray-200 transition-all duration-200"
      />
    </form>
  );
}

function AvatarCircle({ userProfile, sizeClass = 'w-10 h-10', textClass = 'text-sm' }) {
  const [failed, setFailed] = useState(false);
  const showImg = userProfile.avatarUrl && !failed;

  return (
    <div
      className={`${sizeClass} rounded-full overflow-hidden ring-2 ring-gray-100 shadow-sm shrink-0 bg-gradient-to-br from-[#0052CC] to-purple-600`}
    >
      {showImg ? (
        <img
          src={userProfile.avatarUrl}
          alt=""
          className="w-full h-full object-cover object-center"
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
        />
      ) : (
        <div className={`w-full h-full flex items-center justify-center text-white font-semibold ${textClass}`}>{userProfile.avatar}</div>
      )}
    </div>
  );
}

function MobileActions({ userProfile }) {
  const navigate = useNavigate();
  return (
    <div className="flex items-center justify-end gap-0.5 shrink-0">
      <button
        type="button"
        onClick={() => navigate('/notifications')}
        className="p-2 hover:bg-gray-100 rounded-xl relative active:scale-95"
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5 text-gray-600" />
        <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full ring-2 ring-white" />
      </button>
      <button type="button" onClick={() => navigate('/messages')} className="p-2 hover:bg-gray-100 rounded-xl active:scale-95" aria-label="Messages">
        <MessageSquare className="w-5 h-5 text-gray-600" />
      </button>
      <button
        type="button"
        onClick={() => navigate('/support')}
        className="p-2 hover:bg-gray-100 rounded-xl active:scale-95 hidden min-[400px]:inline-flex"
        aria-label="Help"
      >
        <HelpCircle className="w-5 h-5 text-gray-600" />
      </button>
      <div className="ml-0.5 shrink-0">
        <AvatarCircle userProfile={userProfile} sizeClass="w-9 h-9 sm:w-10 sm:h-10" textClass="text-xs" />
      </div>
    </div>
  );
}

function DesktopActions({ userProfile }) {
  const navigate = useNavigate();
  return (
    <div className="flex items-center justify-end gap-2 shrink-0">
      <button
        type="button"
        onClick={() => navigate('/notifications')}
        className="p-2.5 hover:bg-gray-100 rounded-xl transition-colors duration-200 relative active:scale-95"
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5 text-gray-600" />
        <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white" />
      </button>
      <button type="button" onClick={() => navigate('/messages')} className="p-2.5 hover:bg-gray-100 rounded-xl transition-colors duration-200 active:scale-95" aria-label="Messages">
        <MessageSquare className="w-5 h-5 text-gray-600" />
      </button>
      <button type="button" onClick={() => navigate('/support')} className="p-2.5 hover:bg-gray-100 rounded-xl transition-colors duration-200 active:scale-95" aria-label="Help">
        <HelpCircle className="w-5 h-5 text-gray-600" />
      </button>
      <div className="flex items-center gap-3 pl-3 ml-1 border-l border-gray-200 shrink-0">
        <AvatarCircle userProfile={userProfile} />
        <div className="text-left">
          <p className="text-sm font-semibold text-gray-900 leading-tight whitespace-nowrap">{userProfile.name}</p>
          <p className="text-xs text-gray-500 whitespace-nowrap">{userProfile.role}</p>
        </div>
      </div>
    </div>
  );
}

export default function Header({ userProfile, onMenuClick = () => {} }) {
  return (
    <header className="bg-white border-b border-gray-100 fixed left-0 right-0 lg:left-64 top-0 z-[60] shadow-sm box-border">
      {/* Mobile / tablet: قائمة + أيقونات ثم بحث بعرض الشاشة */}
      <div
        className={[
          'grid w-full min-w-0 box-border gap-x-2 gap-y-2 px-3 py-2.5 sm:px-5',
          'grid-cols-[auto,minmax(0,1fr),auto]',
          'grid-rows-[auto,auto]',
          'lg:hidden'
        ].join(' ')}
      >
        <button
          type="button"
          onClick={onMenuClick}
          className="col-start-1 row-start-1 shrink-0 p-2.5 rounded-xl text-gray-700 hover:bg-gray-100 active:scale-95 justify-self-start"
          aria-label="Open menu"
        >
          <Menu className="w-6 h-6" />
        </button>

        <div className="col-start-3 row-start-1 justify-self-end min-w-0">
          <MobileActions userProfile={userProfile} />
        </div>

        <div className="col-span-3 row-start-2 min-w-0 w-full">
          <SearchField />
        </div>
      </div>

      {/* Desktop: search centered between left edge and actions, actions always fully visible */}
      <div className="hidden lg:flex h-16 w-full items-center px-6 xl:px-8 box-border gap-4">
        {/* Search — centered in the space left of actions */}
        <div className="flex-1 flex items-center justify-center min-w-0">
          <div className="w-full max-w-md">
            <SearchField />
          </div>
        </div>
        {/* Actions — always shrink-0, never pushed off screen */}
        <div className="shrink-0 flex items-center">
          <DesktopActions userProfile={userProfile} />
        </div>
      </div>
    </header>
  );
}
