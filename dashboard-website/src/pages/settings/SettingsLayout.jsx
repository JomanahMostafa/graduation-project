import React from "react";
import { Outlet } from "react-router-dom";
import { Save } from "lucide-react";

export default function SettingsLayout() {
  const handleSave = () => {
    window.dispatchEvent(new CustomEvent("settings-save"));
  };

  return (
    <div className="pb-24 lg:pb-28">
      <Outlet />
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-end px-4 pb-[max(1rem,env(safe-area-inset-bottom))] lg:left-64">
        <div className="pointer-events-auto w-full max-w-lg rounded-2xl border border-gray-200 bg-white/95 p-3 shadow-lg backdrop-blur sm:max-w-xs">
          <button
            type="button"
            onClick={handleSave}
            className="btn-primary flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm active:scale-95 transition-transform"
          >
            <Save className="h-4 w-4" />
            Save changes
          </button>
        </div>
      </div>
    </div>
  );
}
