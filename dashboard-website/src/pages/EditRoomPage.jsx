import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Wifi,
  Wind,
  Tv,
  Coffee,
  ShowerHead,
  Dumbbell,
  Utensils,
  Car,
  Star,
  AlertTriangle,
  Wrench,
  CheckCircle2,
  Clock,
  ImagePlus,
  Trash2,
  Save,
} from 'lucide-react';

/* ─── Static mock data for Room 302 ─────────────────────────────────────── */
const ROOM = {
  id: '302',
  number: '302',
  type: 'Suite',
  floor: '3',
  capacity: '2',
  price: '450',
  description:
    'Spacious corner suite with panoramic city views, king-size bed, and premium amenities. Ideal for executive travellers seeking comfort and style.',
  amenities: ['WiFi', 'Air Conditioning', 'Smart TV', 'Mini Bar', 'Rain Shower', 'Gym Access', 'Restaurant', 'Parking'],
  status: 'READY',
  maintenanceLogs: [
    {
      id: 1,
      icon: 'check',
      color: 'emerald',
      title: 'Deep Cleaning Completed',
      time: 'Today, 09:14 AM',
      note: 'Full sanitation & linen replacement done.',
    },
    {
      id: 2,
      icon: 'wrench',
      color: 'blue',
      title: 'AC Filter Replaced',
      time: 'Yesterday, 03:30 PM',
      note: 'Routine maintenance – filter swap.',
    },
    {
      id: 3,
      icon: 'alert',
      color: 'amber',
      title: 'Minibar Restocked',
      time: 'May 10, 11:00 AM',
      note: 'All items replenished and logged.',
    },
    {
      id: 4,
      icon: 'check',
      color: 'emerald',
      title: 'Inspection Passed',
      time: 'May 08, 08:45 AM',
      note: 'Quarterly quality check – no issues found.',
    },
  ],
  gallery: [
    '/images/AB6AXuBLahcPxnVZlmxL_nj6xfhUWwtuDXoIrS77HUFPrr6t4pnBNquJZLW1UNAyHYfPe6F8EFkD73kCaLgFSLuDH-X-xnQKN0KWFJMEHsS0xm7Hq3l63Wpwy-0hwzeCoWgGK7quYi6Fd3gvBrscEIOR4vxzTAcrS134he25nxKqxZrzAPCdUBitciFPitQBG-h1VxPdlFSqsUGLeuMHo0UC3g4plXiv1A.png',
    '/images/AB6AXuCUoHPYfeHGtVsBPFujPIrToIVeEhCLr6NeNCrlDwlMtq8cBcTjCpRXm7xo8pUPibjCGEe1ALwwJ7pAo3J2FTqPVq-R4-fAkCvhz8X7Eh68rW_iYo-TIXFoB6djddcjnyMw52j9OnqBQO5roBDOz8Qe8sw1f4aNxTFbqGObEgqRiIV47DzWumRpWlF0UrQ9t3KtBakyKFd6tNKPwf-T_EduD9fKoB.png',
  ],
};

const AMENITY_ICONS = {
  WiFi: Wifi,
  'Air Conditioning': Wind,
  'Smart TV': Tv,
  'Mini Bar': Coffee,
  'Rain Shower': ShowerHead,
  'Gym Access': Dumbbell,
  Restaurant: Utensils,
  Parking: Car,
};

const LOG_ICON_MAP = {
  check: CheckCircle2,
  wrench: Wrench,
  alert: AlertTriangle,
};
const LOG_COLORS = {
  emerald: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-600',
    ring: 'ring-emerald-200',
    dot: 'bg-emerald-500',
  },
  blue: {
    bg: 'bg-blue-50',
    text: 'text-blue-600',
    ring: 'ring-blue-200',
    dot: 'bg-blue-500',
  },
  amber: {
    bg: 'bg-amber-50',
    text: 'text-amber-600',
    ring: 'ring-amber-200',
    dot: 'bg-amber-500',
  },
};

/* ─── Sub-components ─────────────────────────────────────────────────────── */

function SectionHeader({ label, title }) {
  return (
    <div className="mb-5">
      <p className="text-[10px] font-bold tracking-widest uppercase text-[#0052CC] mb-1">{label}</p>
      <h2 className="text-base font-bold text-gray-900">{title}</h2>
    </div>
  );
}

function FormField({ label, children, span2 = false }) {
  return (
    <div className={span2 ? 'col-span-2' : ''}>
      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">{label}</label>
      {children}
    </div>
  );
}

const inputCls =
  'w-full rounded-xl border border-gray-200 bg-[#F8F9FB] px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0052CC]/20 focus:border-[#0052CC]/50 transition-all';

const selectCls =
  'w-full rounded-xl border border-gray-200 bg-[#F8F9FB] px-3.5 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC]/20 focus:border-[#0052CC]/50 transition-all appearance-none';

/* ─── Main Page ──────────────────────────────────────────────────────────── */

export default function EditRoomPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    number: ROOM.number,
    type: ROOM.type,
    floor: ROOM.floor,
    capacity: ROOM.capacity,
    price: ROOM.price,
    description: ROOM.description,
  });

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  return (
    <div className="space-y-6">
      {/* ── Page header ─────────────────────────────────────────────────── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Back + title */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigate('/rooms')}
            className="shrink-0 w-9 h-9 rounded-xl border border-gray-200 bg-white flex items-center justify-center text-gray-500 hover:bg-gray-50 hover:text-gray-700 transition-colors shadow-sm"
            aria-label="Back to rooms"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <p className="text-[10px] font-bold tracking-widest uppercase text-[#0052CC]">Edit Room</p>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 leading-tight truncate">
              Room {form.number} — Details
            </h1>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 font-semibold text-sm transition-colors border border-red-100 active:scale-[0.98]"
          >
            <Trash2 className="w-4 h-4" />
            Delete Room
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0052CC] hover:bg-[#0047b3] text-white font-semibold text-sm transition-colors shadow-sm shadow-blue-900/10 active:scale-[0.98]"
          >
            <Save className="w-4 h-4" />
            Save Changes
          </button>
        </div>
      </div>

      {/* ── Two-column layout ────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-6">
        {/* ═══ LEFT COLUMN ═══════════════════════════════════════════════ */}
        <div className="space-y-5">

          {/* Core Information */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <SectionHeader label="Section 01" title="Core Information" />
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Room Number">
                <input
                  type="text"
                  name="number"
                  value={form.number}
                  onChange={handleChange}
                  className={inputCls}
                  placeholder="e.g. 302"
                />
              </FormField>

              <FormField label="Room Type">
                <div className="relative">
                  <select
                    name="type"
                    value={form.type}
                    onChange={handleChange}
                    className={selectCls}
                    style={{
                      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2364748b'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`,
                      backgroundRepeat: 'no-repeat',
                      backgroundPosition: 'right 0.75rem center',
                      backgroundSize: '1rem',
                      paddingRight: '2.5rem',
                    }}
                  >
                    <option>Suite</option>
                    <option>Deluxe</option>
                    <option>Standard</option>
                  </select>
                </div>
              </FormField>

              <FormField label="Description" span2>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={3}
                  className={`${inputCls} resize-none`}
                  placeholder="Room description..."
                />
              </FormField>
            </div>
          </div>

          {/* Financials & Logistics */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <SectionHeader label="Section 02" title="Financials & Logistics" />
            <div className="grid grid-cols-3 gap-4">
              <FormField label="Price / Night ($)">
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">$</span>
                  <input
                    type="number"
                    name="price"
                    value={form.price}
                    onChange={handleChange}
                    className={`${inputCls} pl-7`}
                    placeholder="0"
                    min={0}
                  />
                </div>
              </FormField>

              <FormField label="Capacity (Guests)">
                <input
                  type="number"
                  name="capacity"
                  value={form.capacity}
                  onChange={handleChange}
                  className={inputCls}
                  placeholder="1"
                  min={1}
                />
              </FormField>

              <FormField label="Floor">
                <input
                  type="number"
                  name="floor"
                  value={form.floor}
                  onChange={handleChange}
                  className={inputCls}
                  placeholder="1"
                  min={1}
                />
              </FormField>
            </div>
          </div>

          {/* Active Amenities */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <SectionHeader label="Section 03" title="Active Amenities" />
            <div className="flex flex-wrap gap-2">
              {ROOM.amenities.map((name) => {
                const Icon = AMENITY_ICONS[name] || Star;
                return (
                  <span
                    key={name}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F0F5FF] border border-[#D0E0FF] text-[#0052CC] text-xs font-semibold"
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    {name}
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        {/* ═══ RIGHT COLUMN ══════════════════════════════════════════════ */}
        <div className="space-y-5">

          {/* Current Status */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <p className="text-xs font-bold tracking-widest uppercase text-gray-400 mb-3">Current Status</p>
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-gray-700">Room Condition</p>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold uppercase tracking-wide">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                READY
              </span>
            </div>
            <div className="mt-3 pt-3 border-t border-gray-100 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#F8F9FB] px-3 py-2.5">
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-0.5">Floor</p>
                <p className="text-sm font-bold text-gray-900">{form.floor}</p>
              </div>
              <div className="rounded-xl bg-[#F8F9FB] px-3 py-2.5">
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-0.5">Capacity</p>
                <p className="text-sm font-bold text-gray-900">{form.capacity} guests</p>
              </div>
              <div className="rounded-xl bg-[#F8F9FB] px-3 py-2.5">
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-0.5">Type</p>
                <p className="text-sm font-bold text-gray-900">{form.type}</p>
              </div>
              <div className="rounded-xl bg-[#F8F9FB] px-3 py-2.5">
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-0.5">Rate</p>
                <p className="text-sm font-bold text-gray-900">${form.price}/night</p>
              </div>
            </div>
          </div>

          {/* Maintenance Logs */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <p className="text-xs font-bold tracking-widest uppercase text-gray-400 mb-4">Maintenance Logs</p>
            <div className="space-y-3">
              {ROOM.maintenanceLogs.map((log, idx) => {
                const Icon = LOG_ICON_MAP[log.icon];
                const colors = LOG_COLORS[log.color];
                const isLast = idx === ROOM.maintenanceLogs.length - 1;
                return (
                  <div key={log.id} className="flex gap-3">
                    {/* Timeline line + icon */}
                    <div className="flex flex-col items-center shrink-0">
                      <div
                        className={`w-7 h-7 rounded-full ${colors.bg} ring-1 ${colors.ring} flex items-center justify-center shrink-0`}
                      >
                        <Icon className={`w-3.5 h-3.5 ${colors.text}`} />
                      </div>
                      {!isLast && <div className="w-px flex-1 bg-gray-100 mt-1" style={{ minHeight: '16px' }} />}
                    </div>
                    {/* Content */}
                    <div className={`pb-3 min-w-0 ${isLast ? '' : ''}`}>
                      <p className="text-xs font-semibold text-gray-800 leading-snug">{log.title}</p>
                      <p className="text-[10px] text-gray-400 mt-0.5 flex items-center gap-1">
                        <Clock className="w-2.5 h-2.5 shrink-0" />
                        {log.time}
                      </p>
                      <p className="text-[11px] text-gray-500 mt-1 leading-snug">{log.note}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Gallery Assets */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-bold tracking-widest uppercase text-gray-400">Gallery Assets</p>
              <button
                type="button"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0052CC] hover:text-[#0047b3] transition-colors"
              >
                <ImagePlus className="w-3.5 h-3.5" />
                Add Photo
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {ROOM.gallery.map((src, i) => (
                <div
                  key={i}
                  className="relative rounded-xl overflow-hidden aspect-[4/3] bg-gray-100 group border border-gray-100"
                >
                  <img
                    src={src}
                    alt={`Room ${ROOM.number} photo ${i + 1}`}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-200 flex items-center justify-center">
                    <button
                      type="button"
                      className="opacity-0 group-hover:opacity-100 transition-opacity w-7 h-7 rounded-full bg-white/90 flex items-center justify-center text-red-500 hover:bg-white"
                      aria-label="Remove photo"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
