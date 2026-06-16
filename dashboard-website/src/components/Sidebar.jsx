import React from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { getHotelName } from "../utils/auth";
import {
  LayoutDashboard,
  Calendar,
  Home,
  Users,
  BarChart3,
  Users2,
  CreditCard,
  Settings,
  Star,
  LifeBuoy,
  LogOut,
  ChevronRight,
} from "lucide-react";

const iconMap = {
  LayoutDashboard,
  Calendar,
  Home,
  Users,
  BarChart3,
  Users2,
  CreditCard,
  Settings,
};

export default function Sidebar({
  navigationItems,
  isOpen,
  onClose,
  isDesktop = false,
  variant = "default",
  onLogout,
}) {
  const { pathname } = useLocation();
  const isRooms = variant === "rooms";
  const isStaff = variant === "staff";
  const primaryLabel = isRooms ? "+ New Room" : isStaff ? "+ New Staff" : "+ New Booking";
  const navigate = useNavigate();
  const hidePrimaryCta = pathname.startsWith("/settings");

  const primaryAction = () => {
    onClose?.();
    if (isRooms) navigate("/rooms/new");
    else if (isStaff) navigate("/staff?new=1");
    else navigate("/reservations/new");
  };

  return (
    <aside
      className={[
        "w-64 max-w-[min(85vw,16rem)] bg-[#F3F5F9] border-r border-gray-200/80 h-[100dvh] max-h-screen flex flex-col",
        "fixed left-0 top-0 z-50 shadow-lg lg:shadow-sm",
        "transition-transform duration-300 ease-out will-change-transform",
        isOpen ? "translate-x-0" : "-translate-x-full",
        "lg:translate-x-0",
      ].join(" ")}
      aria-hidden={!isDesktop && !isOpen}
    >
      <div className="p-4 sm:p-6 border-b border-gray-200/60 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#0052CC] rounded-xl flex items-center justify-center shadow-sm shrink-0">
            <Star className="w-5 h-5 text-white fill-white" strokeWidth={1.5} />
          </div>
          <div className="min-w-0">
            <h1 className="text-gray-900 font-bold text-base sm:text-lg leading-tight truncate">
              {getHotelName()}
            </h1>
            <p className="text-gray-500 text-[10px] font-semibold tracking-widest uppercase mt-0.5">
              Digital Concierge
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto overscroll-contain px-2 sm:px-3 py-4 sm:py-5 space-y-1 min-h-0">
        {navigationItems.map((item) => {
          const IconComponent = iconMap[item.icon];
          const showSettingsSubs = item.id === "settings" && item.subItems && pathname.startsWith("/settings");

          return (
            <div key={item.id} className="space-y-1">
              <NavLink
                to={item.to}
                end={item.to === "/"}
                onClick={() => onClose?.()}
                className={({ isActive }) =>
                  [
                    "group relative w-full flex items-center gap-3 pl-4 pr-4 py-3 rounded-xl text-sm font-medium transition-colors duration-200 ease-out active:scale-[0.98]",
                    isActive
                      ? "text-[#0052CC] bg-white shadow-sm"
                      : "text-gray-600 hover:bg-white/70 hover:text-gray-900",
                  ].join(" ")
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span
                        className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-[#0052CC] rounded-r-full"
                        aria-hidden
                      />
                    )}
                    {IconComponent && (
                      <IconComponent
                        className={`w-5 h-5 shrink-0 ${isActive ? "text-[#0052CC]" : "text-gray-500 group-hover:text-gray-700"}`}
                      />
                    )}
                    <span className="truncate text-left">{item.label}</span>
                  </>
                )}
              </NavLink>

              {showSettingsSubs && (
                <div className="ml-2 space-y-0.5 border-l-2 border-gray-200/80 pl-3 py-1">
                  {item.subItems.map((sub) => (
                    <NavLink
                      key={sub.to + sub.label}
                      to={sub.to}
                      end={sub.end}
                      onClick={() => onClose?.()}
                      className={({ isActive }) =>
                        [
                          "flex w-full items-center gap-2 rounded-lg py-2 pl-2 pr-2 text-xs font-medium transition-colors sm:text-sm",
                          isActive ? "text-[#0052CC] bg-white/90 shadow-sm" : "text-gray-600 hover:bg-white/60 hover:text-gray-900",
                        ].join(" ")
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive ? (
                            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#0052CC]" aria-hidden />
                          ) : (
                            <span className="w-3.5 shrink-0" aria-hidden />
                          )}
                          <span className="truncate text-left">{sub.label}</span>
                        </>
                      )}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className="p-3 sm:p-4 border-t border-gray-200/60 shrink-0 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] space-y-3">
        {!hidePrimaryCta && (
          <button
            type="button"
            onClick={primaryAction}
            className="w-full bg-[#0052CC] hover:bg-[#0047b3] text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2 shadow-md shadow-blue-900/10 transition-colors duration-200 active:scale-[0.98] text-sm sm:text-base"
          >
            {primaryLabel}
          </button>
        )}

        <div
          className={`flex flex-col gap-2 ${hidePrimaryCta ? "" : "pt-1 border-t border-gray-200/60"}`}
        >
          <a
            href="#support"
            className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
            onClick={onClose}
          >
            <LifeBuoy className="w-4 h-4 shrink-0" />
            Support
          </a>
          <button
            onClick={() => {
              onClose?.();
              onLogout?.();
            }}
            className="flex items-center gap-2 text-sm font-medium text-red-600 hover:text-red-700 transition-colors bg-transparent border-0 p-0 text-left cursor-pointer w-full"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {isRooms ? "Logout" : "Sign out"}
          </button>
        </div>

      </div>
    </aside>
  );
}
