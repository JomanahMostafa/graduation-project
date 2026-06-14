import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  ChevronDown,
  Camera,
  AlertCircle,
  Check,
  Sparkles,
  Eye,
  ShieldCheck,
  Loader2
} from 'lucide-react';
import { api } from '../utils/api';

/* ─── Data ────────────────────────────────────────────────────────────────── */
const ROOM_TYPES = [
  { value: 'single',       label: 'Single Room',        maxPrice: 200,   defaultCapacity: 1 },
  { value: 'double',       label: 'Double Room',        maxPrice: 300,   defaultCapacity: 2 },
  { value: 'triple',       label: 'Triple Room',        maxPrice: 400,   defaultCapacity: 3 },
  { value: 'suite',        label: 'Suite',              maxPrice: 800,   defaultCapacity: 4 },
  { value: 'family',       label: 'Family Room',        maxPrice: 500,   defaultCapacity: 5 },
  { value: 'deluxe',       label: 'Deluxe Room',        maxPrice: 600,   defaultCapacity: 2 },
  { value: 'presidential', label: 'Presidential Suite', maxPrice: 1500,  defaultCapacity: 6 },
];

const AMENITIES = ['WiFi', 'AC', 'TV', 'Mini Bar', 'Rain Shower', 'Gym Access', 'Parking'];

/* ─── Animation helpers ──────────────────────────────────────────────────── */
const fadeUp = (delay = 0) => ({
  animation: `fade-slide-up 0.55s cubic-bezier(0.22,1,0.36,1) ${delay}s both`,
});

export default function AddRoomPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    number: '',
    type: 'single',
    floor: '1',
    price: '99.00',
    capacity: '1',
    description: '',
    amenities: ['WiFi', 'AC'],
  });

  const [dragOver, setDragOver] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  /* Live validation */
  const selectedType = ROOM_TYPES.find(t => t.value === form.type);
  const priceValue = parseFloat(form.price) || 0;
  const priceError = priceValue > (selectedType?.maxPrice ?? Infinity);

  const set = (key) => (e) => {
    const val = e.target.value;
    setForm((prev) => {
      const next = { ...prev, [key]: val };
      // Auto-update default capacity if room type changes
      if (key === 'type') {
        const typeInfo = ROOM_TYPES.find(t => t.value === val);
        if (typeInfo) {
          next.capacity = typeInfo.defaultCapacity.toString();
        }
      }
      return next;
    });
  };

  const toggleAmenity = (a) =>
    setForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(a)
        ? prev.amenities.filter((x) => x !== a)
        : [...prev.amenities, a],
    }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (priceError) return;
    setError("");
    setSaving(true);

    try {
      const payload = {
        number: form.number,
        type: form.type,
        floor: parseInt(form.floor, 10),
        price: parseFloat(form.price),
        capacity: parseInt(form.capacity, 10),
        description: form.description,
        amenities: form.amenities.join(", "),
        wifi_available: form.amenities.includes("WiFi"),
        ac_available: form.amenities.includes("AC"),
        has_balcony: form.amenities.includes("Balcony") || false,
        has_sea_view: form.amenities.includes("Sea View") || false,
      };

      await api.post("rooms/", payload);
      navigate('/rooms');
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to create room profile. Ensure the room number is unique.");
    } finally {
      setSaving(false);
    }
  };

  /* shared input base classes */
  const inputBase =
    'w-full rounded-xl border bg-white px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 ' +
    'focus:outline-none focus:ring-2 transition-all duration-200';
  const inputNormal = `${inputBase} border-gray-200 focus:ring-[#0052CC]/20 focus:border-[#0052CC]/50`;
  const inputError  = `${inputBase} border-red-400 focus:ring-red-200 focus:border-red-400`;

  return (
    <div className="space-y-6 pb-10">

      {/* Breadcrumb */}
      <div style={fadeUp(0)} className="flex items-center gap-1.5 text-sm">
        <span className="text-gray-500 cursor-pointer hover:text-gray-700 transition-colors"
          onClick={() => navigate('/rooms')}>
          Inventory
        </span>
        <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
        <span className="text-[#0052CC] font-medium">Add New Room</span>
      </div>

      {/* Title */}
      <div style={fadeUp(0.06)}>
        <h1 className="text-[2rem] font-bold text-gray-900 tracking-tight leading-tight">
          Create Room Profile
        </h1>
        <p className="text-gray-500 text-sm mt-1.5">
          Define the specifications for the new property asset.
        </p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-2xl flex items-center gap-3 text-xs sm:text-sm">
          <AlertCircle className="w-5 h-5 shrink-0 text-red-600" />
          <div>{error}</div>
        </div>
      )}

      {/* Main Form Card */}
      <form onSubmit={handleSubmit} style={fadeUp(0.12)} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8 space-y-6">
        
        {/* Row 1: Room Number + Room Type */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Room Number
            </label>
            <input
              type="text"
              required
              value={form.number}
              onChange={set('number')}
              placeholder="e.g. 304"
              className={inputNormal}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Room Type
            </label>
            <div className="relative">
              <select
                value={form.type}
                onChange={set('type')}
                className={`${inputNormal} appearance-none pr-9 cursor-pointer`}
              >
                {ROOM_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            </div>
          </div>
        </div>

        {/* Row 2: Floor + Capacity + Price */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Floor
            </label>
            <input
              type="number"
              required
              value={form.floor}
              onChange={set('floor')}
              min={1}
              className={inputNormal}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Capacity (Guests)
            </label>
            <input
              type="number"
              required
              value={form.capacity}
              onChange={set('capacity')}
              min={1}
              max={10}
              className={inputNormal}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Base Price (USD)
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm select-none">
                $
              </span>
              <input
                type="number"
                required
                value={form.price}
                onChange={set('price')}
                min={0}
                step={0.01}
                className={`${priceError ? inputError : inputNormal} pl-7`}
              />
            </div>
            {priceError && (
              <p className="flex items-center gap-1 mt-1.5 text-xs text-red-500 animate-[fade-slide-up_0.3s_ease_both]">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                Price exceeds maximum for this room type.
              </p>
            )}
          </div>
        </div>

        {/* Included Amenities */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Included Amenities
          </label>
          <div className="flex flex-wrap gap-3">
            {AMENITIES.map((amenity) => {
              const checked = form.amenities.includes(amenity);
              return (
                <button
                  key={amenity}
                  type="button"
                  onClick={() => toggleAmenity(amenity)}
                  className={[
                    'flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium',
                    'transition-all duration-200 active:scale-95 select-none cursor-pointer',
                    checked
                      ? 'border-[#0052CC] bg-[#EEF4FF] text-[#0052CC]'
                      : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300',
                  ].join(' ')}
                >
                  <span
                    className={[
                      'w-4 h-4 rounded flex items-center justify-center border shrink-0 transition-all duration-150',
                      checked
                        ? 'bg-[#0052CC] border-[#0052CC]'
                        : 'bg-white border-gray-300',
                    ].join(' ')}
                  >
                    {checked && (
                      <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />
                    )}
                  </span>
                  {amenity}
                </button>
              );
            })}
          </div>
        </div>

        {/* Room Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Room Description
          </label>
          <textarea
            rows={4}
            value={form.description}
            onChange={set('description')}
            placeholder="Describe the room features, view, and unique selling points..."
            className={`${inputNormal} resize-none`}
          />
        </div>

        {/* Upload Room Gallery */}
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => { e.preventDefault(); setDragOver(false); }}
          className={[
            'border-2 border-dashed rounded-2xl py-12 px-8 flex flex-col items-center justify-center text-center',
            'transition-all duration-200 cursor-pointer',
            dragOver
              ? 'border-[#0052CC] bg-[#EEF4FF] scale-[1.01]'
              : 'border-gray-200 bg-gray-50/60 hover:border-gray-300 hover:bg-gray-50',
          ].join(' ')}
        >
          <div className={`mb-3 transition-transform duration-200 ${dragOver ? 'scale-110' : ''}`}>
            <Camera
              className={`w-9 h-9 transition-colors duration-200 ${dragOver ? 'text-[#0052CC]' : 'text-[#0052CC]/70'}`}
            />
          </div>
          <p className="font-semibold text-gray-900 text-sm">Upload Room Gallery</p>
          <p className="text-xs text-gray-500 mt-1">
            High-resolution JPG or PNG. Max 10MB per file.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-4 pt-1">
          <button
            type="button"
            disabled={saving}
            onClick={() => navigate('/rooms')}
            className="px-5 py-2.5 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors rounded-xl hover:bg-gray-100 active:scale-95 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={priceError || saving}
            className={[
              'px-8 py-2.5 text-white text-sm font-semibold rounded-xl',
              'shadow-sm active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer',
              priceError || saving
                ? 'bg-[#0052CC]/40 cursor-not-allowed'
                : 'bg-[#0052CC] hover:bg-[#0047b3] shadow-blue-900/10',
            ].join(' ')}
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            Save Room
          </button>
        </div>
      </form>

      {/* Bottom Feature Cards */}
      <div
        style={fadeUp(0.22)}
        className="grid grid-cols-1 sm:grid-cols-3 gap-4"
      >
        {/* Smart Pricing */}
        <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-5 hover:shadow-sm transition-shadow duration-200">
          <Sparkles className="w-5 h-5 text-emerald-600 mb-3" />
          <p className="text-sm font-bold text-gray-900">Smart Pricing</p>
          <p className="text-xs text-gray-500 mt-1 leading-relaxed">
            Base price is automatically adjusted for peak seasons.
          </p>
        </div>

        {/* Live Preview */}
        <div className="bg-white border border-gray-200 rounded-2xl p-5 hover:shadow-sm transition-shadow duration-200">
          <Eye className="w-5 h-5 text-purple-600 mb-3" />
          <p className="text-sm font-bold text-purple-700">Live Preview</p>
          <p className="text-xs text-gray-500 mt-1 leading-relaxed">
            Rooms become bookable immediately upon saving.
          </p>
        </div>

        {/* Validation */}
        <div className="bg-white border border-gray-200 rounded-2xl p-5 hover:shadow-sm transition-shadow duration-200">
          <ShieldCheck className="w-5 h-5 text-[#0052CC] mb-3" />
          <p className="text-sm font-bold text-[#0052CC]">Validation</p>
          <p className="text-xs text-gray-500 mt-1 leading-relaxed">
            Each room is audited for safety compliance automatically.
          </p>
        </div>
      </div>
    </div>
  );
}
