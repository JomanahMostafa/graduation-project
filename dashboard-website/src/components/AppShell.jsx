import React, { useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { navigationItems } from "../data/navigation";

function decodeJwt(token) {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      window
        .atob(base64)
        .split("")
        .map(function (c) {
          return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
        })
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
}

export default function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isLg = useMediaQuery("(min-width: 1024px)");
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const [user, setUser] = useState({
    name: "Loading...",
    role: "",
    avatar: "U",
    avatarUrl: null
  });

  const accessToken = localStorage.getItem("pms_access_token");

  useEffect(() => {
    if (!accessToken) {
      navigate("/login");
      return;
    }

    const decoded = decodeJwt(accessToken);
    if (decoded) {
      const nameParts = decoded.full_name ? decoded.full_name.split(" ") : [];
      const initials = nameParts
        .map((p) => p[0])
        .slice(0, 2)
        .join("")
        .toUpperCase() || "U";

      setUser({
        name: decoded.full_name || decoded.email || "Hotel Owner",
        role: decoded.role ? decoded.role.toUpperCase() : "STAFF",
        avatar: initials,
        avatarUrl: null,
      });
    } else {
      navigate("/login");
    }
  }, [accessToken, navigate]);

  const handleLogout = () => {
    localStorage.removeItem("pms_access_token");
    localStorage.removeItem("pms_refresh_token");
    navigate("/login");
  };

  const sidebarVariant = pathname.startsWith("/rooms")
    ? "rooms"
    : pathname.startsWith("/staff")
      ? "staff"
      : "default";
  const showFab = pathname === "/" || pathname === "";

  useEffect(() => {
    if (isLg) setSidebarOpen(false);
  }, [isLg]);

  if (!accessToken) {
    return null;
  }

  return (
    <div className="flex min-h-[100dvh] bg-[#F8F9FB] overflow-x-hidden">
      <Sidebar
        navigationItems={navigationItems}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        isDesktop={isLg}
        variant={sidebarVariant}
        onLogout={handleLogout}
      />

      {sidebarOpen && !isLg && (
        <button
          type="button"
          className="fixed inset-0 z-[45] bg-slate-900/40 backdrop-blur-[1px] cursor-default border-0 p-0 appearance-none"
          aria-label="Close menu"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="flex-1 w-0 min-w-0 lg:ml-64 relative">
        <Header
          userProfile={user}
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="pt-[7.5rem] lg:pt-16 px-4 sm:px-6 lg:px-8 pb-20 sm:pb-24 max-w-[100vw] box-border w-full min-w-0">
          <Outlet />
        </main>

        {showFab && (
          <button
            type="button"
            onClick={() => navigate("/reservations/new")}
            className="fab-pulse fixed z-30 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#0052CC] text-white shadow-lg shadow-blue-900/25 flex items-center justify-center hover:bg-[#0047b3] transition-colors duration-200 active:scale-95 touch-manipulation right-4 sm:right-8 bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] sm:bottom-[calc(2rem+env(safe-area-inset-bottom,0px))]"
            aria-label="New booking"
          >
            <Plus className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={2.5} />
          </button>
        )}
      </div>
    </div>
  );
}
