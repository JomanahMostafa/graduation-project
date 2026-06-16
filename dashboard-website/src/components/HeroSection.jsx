import React from 'react';
import { Download, Calendar, ChevronDown } from 'lucide-react';

export default function HeroSection({ daysFilter, onDaysFilterChange, onExport }) {
  return (
    <header className="mb-8 w-full max-w-[100%] stagger-hero">
      <div className="flex w-full flex-col gap-4 md:flex-row md:items-start md:justify-between md:gap-6">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-2 tracking-tight">
            Morning, Sir
          </h1>
          <p className="text-gray-600 text-sm sm:text-base max-w-2xl leading-relaxed">
            Here is what&apos;s happening at The Hospitality Curator today.
          </p>
        </div>

        <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:flex-nowrap sm:items-center sm:justify-end sm:gap-3 md:pt-0.5 w-full md:w-auto">
          <div className="relative w-full sm:w-auto flex">
            <select
              value={daysFilter || 14}
              onChange={(e) => onDaysFilterChange && onDaysFilterChange(parseInt(e.target.value))}
              className="appearance-none inline-flex items-center justify-between gap-2 bg-white border border-gray-200 text-gray-800 font-semibold py-2.5 pl-10 pr-8 rounded-xl shadow-sm hover:bg-gray-50 transition-all duration-200 w-full text-sm sm:text-base cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#0052CC]/20"
            >
              <option value={7}>Last 7 Days</option>
              <option value={14}>Last 14 Days</option>
              <option value={30}>Last 30 Days</option>
              <option value={90}>Last 90 Days</option>
            </select>
            <Calendar className="w-4 h-4 text-gray-600 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <ChevronDown className="w-4 h-4 text-gray-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
          <button
            type="button"
            onClick={onExport}
            className="inline-flex items-center justify-center gap-2 bg-[#0052CC] hover:bg-[#0047b3] text-white font-semibold py-2.5 px-5 rounded-xl shadow-md shadow-blue-900/15 transition-colors duration-200 active:scale-[0.98] w-full sm:w-auto text-sm sm:text-base whitespace-nowrap"
          >
            <Download className="w-4 h-4 shrink-0" />
            Export Report
          </button>
        </div>
      </div>
    </header>
  );
}
