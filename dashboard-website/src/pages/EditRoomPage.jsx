import React, { useEffect, useState } from 'react';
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
  Loader2,
  ChevronDown
} from 'lucide-react';
import { api } from '../utils/api';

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
  const { id } = useParams(); // id is the unique room number (e.g. "304")
  const navigate = useNavigate();

  const [form, setForm] = useState({
    number: '',
    type: 'single',
    floor: '1',
    capacity: '1',
    price: '0.00',
    description: '',
  });

  const [status, setStatus] = useState("available");
  const [amenities, setAmenities] = useState([]);
  const [maintenanceLogs, setMaintenanceLogs] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadRoomDetails() {
      setLoading(true);
      setError("");
      try {
        const data = await api.get(`rooms/${id}/`);
        setForm({
          number: data.number,
          type: data.type,
          floor: data.floor.toString(),
          capacity: data.capacity.toString(),
          price: data.price,
          description: data.description || "",
        });
        setStatus(data.status);
        
        if (data.amenities) {
          // parse comma-separated text into array
          setAmenities(
            data.amenities
              .split(",")
              .map((a) => a.trim())
              .filter(Boolean)
          );
        } else {
          setAmenities([]);
        }

        setGallery(data.image ? [data.image] : ['/images/room-1.png']);
        
        // Mock timelines for logs
        setMaintenanceLogs([
          {
            id: 1,
            icon: 'check',
            color: 'emerald',
            title: 'Details Fetched Successfully',
            time: 'Just now',
            note: `Room status is currently ${data.status_display || data.status}.`,
          },
          {
            id: 2,
            icon: 'wrench',
            color: 'blue',
            title: 'Room Registered',
            time: 'Database Record',
            note: `Stored capacity limit: ${data.capacity} guests.`,
          }
        ]);
      } catch (err) {
        console.error(err);
        setError(err.message || "Failed to load room profile. Verify if this room number exists.");
      } finally {
        setLoading(false);
      }
    }

    loadRoomDetails();
  }, [id]);

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSave = async () => {
    setError("");
    setSaving(true);
    try {
      const payload = {
        number: form.number,
        type: form.type,
        floor: parseInt(form.floor, 10),
        capacity: parseInt(form.capacity, 10),
        price: parseFloat(form.price),
        description: form.description,
        status: status,
        amenities: amenities.join(", "),
        wifi_available: amenities.includes("WiFi"),
        ac_available: amenities.includes("Air Conditioning") || amenities.includes("AC"),
      };

      // Since lookup_field is number, we PUT using the original route param 'id'
      await api.put(`rooms/${id}/`, payload);
      navigate('/rooms');
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to save room details.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Are you absolutely sure you want to delete Room ${form.number}?`)) {
      return;
    }
    setError("");
    setDeleting(true);
    try {
      await api.delete(`rooms/${id}/`);
      navigate('/rooms');
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to delete room profile.");
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 text-gray-500">
        <Loader2 className="w-10 h-10 animate-spin text-[#0052CC]" />
        <p className="text-sm font-semibold tracking-wide">Retrieving room details...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        
        {/* Back + title */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigate('/rooms')}
            className="shrink-0 w-9 h-9 rounded-xl border border-gray-200 bg-white flex items-center justify-center text-gray-500 hover:bg-gray-50 hover:text-gray-700 transition-colors shadow-sm cursor-pointer"
            aria-label="Back to rooms"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <p className="text-[10px] font-bold tracking-widest uppercase text-[#0052CC]">Edit Room</p>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 leading-tight truncate">
              Room {form.number || id} — Details
            </h1>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={deleting || saving}
            onClick={handleDelete}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 font-semibold text-sm transition-colors border border-red-100 active:scale-[0.98] cursor-pointer disabled:opacity-50"
          >
            {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
            Delete Room
          </button>
          <button
            type="button"
            disabled={deleting || saving}
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0052CC] hover:bg-[#0047b3] text-white font-semibold text-sm transition-colors shadow-sm shadow-blue-900/10 active:scale-[0.98] cursor-pointer disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Changes
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-2xl flex items-center gap-3 text-xs sm:text-sm">
          <AlertCircle className="w-5 h-5 shrink-0 text-red-600" />
          <div>{error}</div>
        </div>
      )}

      {/* Two-column layout */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-6">
        
        {/* LEFT COLUMN */}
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
                    <option value="single">Single Room</option>
                    <option value="double">Double Room</option>
                    <option value="triple">Triple Room</option>
                    <option value="suite">Suite</option>
                    <option value="family">Family Room</option>
                    <option value="deluxe">Deluxe Room</option>
                    <option value="presidential">Presidential Suite</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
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
                    step={0.01}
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
              {Object.keys(AMENITY_ICONS).map((name) => {
                const Icon = AMENITY_ICONS[name] || Star;
                const checked = amenities.includes(name);
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => {
                      setAmenities((prev) =>
                        prev.includes(name)
                          ? prev.filter((a) => a !== name)
                          : [...prev, name]
                      );
                    }}
                    className={[
                      'flex items-center gap-2 px-3.5 py-1.5 rounded-xl border text-xs font-semibold',
                      'transition-all duration-200 active:scale-95 cursor-pointer',
                      checked
                        ? 'border-[#0052CC] bg-[#EEF4FF] text-[#0052CC]'
                        : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300',
                    ].join(' ')}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    {name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="space-y-5">

          {/* Current Status */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <p className="text-xs font-bold tracking-widest uppercase text-gray-400 mb-3">Current Status</p>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-gray-700">Room Condition</p>
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide border bg-white`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
                  {status}
                </span>
              </div>
              <div className="relative">
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className={`${selectCls} bg-white`}
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2364748b'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`,
                    backgroundRepeat: 'no-repeat',
                    backgroundPosition: 'right 0.75rem center',
                    backgroundSize: '1rem',
                  }}
                >
                  <option value="available">Available</option>
                  <option value="occupied">Occupied</option>
                  <option value="cleaning">Under Cleaning</option>
                  <option value="maintenance">Under Maintenance</option>
                  <option value="out_of_order">Out of Order</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              </div>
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
                <p className="text-sm font-bold text-gray-900 capitalize">{form.type}</p>
              </div>
              <div className="rounded-xl bg-[#F8F9FB] px-3 py-2.5">
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-0.5">Rate</p>
                <p className="text-sm font-bold text-gray-900">${parseFloat(form.price).toFixed(2)}</p>
              </div>
            </div>
          </div>

          {/* Maintenance Logs */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <p className="text-xs font-bold tracking-widest uppercase text-gray-400 mb-4">Maintenance Logs</p>
            <div className="space-y-3">
              {maintenanceLogs.map((log, idx) => {
                const Icon = LOG_ICON_MAP[log.icon] || CheckCircle2;
                const colors = LOG_COLORS[log.color] || LOG_COLORS.emerald;
                const isLast = idx === maintenanceLogs.length - 1;
                return (
                  <div key={log.id} className="flex gap-3">
                    <div className="flex flex-col items-center shrink-0">
                      <div
                        className={`w-7 h-7 rounded-full ${colors.bg} ring-1 ${colors.ring} flex items-center justify-center shrink-0`}
                      >
                        <Icon className={`w-3.5 h-3.5 ${colors.text}`} />
                      </div>
                      {!isLast && <div className="w-px flex-1 bg-gray-100 mt-1" style={{ minHeight: '16px' }} />}
                    </div>
                    <div className="pb-3 min-w-0">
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
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0052CC] hover:text-[#0047b3] transition-colors cursor-pointer"
              >
                <ImagePlus className="w-3.5 h-3.5" />
                Add Photo
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {gallery.map((src, i) => (
                <div
                  key={i}
                  className="relative rounded-xl overflow-hidden aspect-[4/3] bg-gray-100 group border border-gray-100"
                >
                  <img
                    src={src}
                    alt={`Room photo ${i + 1}`}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-200 flex items-center justify-center">
                    <button
                      type="button"
                      className="opacity-0 group-hover:opacity-100 transition-opacity w-7 h-7 rounded-full bg-white/90 flex items-center justify-center text-red-500 hover:bg-white cursor-pointer"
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
