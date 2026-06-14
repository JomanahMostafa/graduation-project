import React, { useState, useEffect } from "react";
import { CalendarDays, Users, Check, Loader2, AlertCircle } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { api } from "../utils/api";

const parseGuests = (selection) => {
  let num_adults = 1;
  let num_children = 0;
  if (selection.includes("2 Adults")) num_adults = 2;
  if (selection.includes("3 Adults")) num_adults = 3;
  if (selection.includes("1 Adult")) num_adults = 1;
  if (selection.includes("1 Child")) num_children = 1;
  return { num_adults, num_children };
};

export default function NewReservationPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const preSelected = location.state || {};

  // Form states
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  
  // Default dates: check-in is today, check-out is tomorrow
  const getTodayStr = () => preSelected.preSelectedCheckIn || new Date().toISOString().split("T")[0];
  const getTomorrowStr = () => {
    if (preSelected.preSelectedCheckIn) {
      const checkInDate = new Date(preSelected.preSelectedCheckIn + "T00:00:00");
      checkInDate.setDate(checkInDate.getDate() + 1);
      return checkInDate.toISOString().split("T")[0];
    }
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split("T")[0];
  };

  const [checkIn, setCheckIn] = useState(getTodayStr());
  const [checkOut, setCheckOut] = useState(getTomorrowStr());
  const [guestSelection, setGuestSelection] = useState("2 Adults");
  
  // Room states
  const [availableRooms, setAvailableRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [roomsLoading, setRoomsLoading] = useState(false);
  const [roomsError, setRoomsError] = useState("");

  // Submit states
  const [submitLoading, setSubmitLoading] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const fetchAvailableRooms = async () => {
    if (!checkIn || !checkOut) return;
    if (new Date(checkIn) >= new Date(checkOut)) {
      setRoomsError("Check-out date must be after check-in date.");
      setAvailableRooms([]);
      return;
    }

    setRoomsLoading(true);
    setRoomsError("");
    try {
      const { num_adults, num_children } = parseGuests(guestSelection);
      const totalGuests = num_adults + num_children;
      const data = await api.get(
        `rooms/available/?check_in=${checkIn}&check_out=${checkOut}&guests=${totalGuests}`
      );
      setAvailableRooms(data.results || []);
      
      // Auto-deselect if the previously selected room is no longer in the available rooms list
      if (selectedRoom && !data.results.some((r) => r.id === selectedRoom.id)) {
        setSelectedRoom(null);
      }
    } catch (err) {
      console.error("Failed to load available rooms:", err);
      setRoomsError(err.message || "Failed to load available rooms from backend.");
    } finally {
      setRoomsLoading(false);
    }
  };

  useEffect(() => {
    fetchAvailableRooms();
  }, [checkIn, checkOut, guestSelection]);

  // Auto-select preselected room when availableRooms loads
  useEffect(() => {
    if (preSelected.preSelectedRoomId && availableRooms.length > 0) {
      const matched = availableRooms.find((r) => r.id === preSelected.preSelectedRoomId);
      if (matched) {
        setSelectedRoom(matched);
      }
    }
  }, [availableRooms, preSelected.preSelectedRoomId]);

  // Pricing calculations
  const calculateNights = () => {
    if (!checkIn || !checkOut) return 0;
    const diff = new Date(checkOut) - new Date(checkIn);
    const nights = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return nights > 0 ? nights : 0;
  };

  const nights = calculateNights();
  const roomRate = selectedRoom ? parseFloat(selectedRoom.price) : 0;
  const roomCost = roomRate * nights;
  const serviceFee = selectedRoom ? 45.0 : 0; // static convenience fee
  const occupancyTax = roomCost * 0.12; // 12% tax
  const totalCost = roomCost + serviceFee + occupancyTax;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedRoom) {
      setSubmitError("Please select an available room from the list.");
      return;
    }
    if (!fullName.trim()) {
      setSubmitError("Guest Full Name is required.");
      return;
    }
    const nameParts = fullName.trim().split(/\s+/);
    if (!nameParts[0]) {
      setSubmitError("First name is required.");
      return;
    }
    if (!phone.trim()) {
      setSubmitError("Phone number is required.");
      return;
    }

    setSubmitLoading(true);
    setSubmitError("");

    try {
      const guest_first_name = nameParts[0];
      const guest_last_name = nameParts.slice(1).join(" ") || "Guest";
      const { num_adults, num_children } = parseGuests(guestSelection);

      const payload = {
        room_id: selectedRoom.id,
        check_in: checkIn,
        check_out: checkOut,
        num_adults,
        num_children,
        guest_first_name,
        guest_last_name,
        guest_email: email,
        guest_phone: phone,
        guest_nationality: "Unknown",
        guest_passport_id: `TEMP_${phone}`,
        source: "pms",
        special_requests: "Created via PMS Dashboard",
        notes: "",
      };

      await api.post("bookings/", payload);
      navigate("/reservations");
    } catch (err) {
      console.error("Booking creation failed:", err);
      setSubmitError(err.message || "Failed to create booking. Room might have been booked in parallel.");
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight">
          New Reservation
        </h1>
        <p className="text-gray-500 text-sm mt-2 max-w-2xl leading-relaxed">
          Configure guest details and room allocation for a premium stay
          experience.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-6 xl:grid-cols-[1.6fr_0.95fr]">
        <div className="space-y-6">
          {/* Guest Information */}
          <section className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center gap-3 text-[#0052CC] font-semibold mb-6">
              <Users className="w-5 h-5" />
              <span className="text-sm uppercase tracking-[0.28em]">
                Guest Information
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-2 text-sm text-gray-700">
                <span className="block text-xs font-semibold uppercase tracking-[0.24em] text-gray-500">
                  Full Name *
                </span>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Julianne Moore"
                  required
                  className="w-full rounded-2xl border border-gray-200 bg-slate-50 px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[#0052CC] focus:ring-2 focus:ring-[#0052CC]/10"
                />
              </label>
              <label className="space-y-2 text-sm text-gray-700">
                <span className="block text-xs font-semibold uppercase tracking-[0.24em] text-gray-500">
                  Email Address
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="j.moore@example.com"
                  className="w-full rounded-2xl border border-gray-200 bg-slate-50 px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[#0052CC] focus:ring-2 focus:ring-[#0052CC]/10"
                />
              </label>
              <label className="space-y-2 text-sm text-gray-700 sm:col-span-2">
                <span className="block text-xs font-semibold uppercase tracking-[0.24em] text-gray-500">
                  Phone Number *
                </span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  required
                  className="w-full rounded-2xl border border-gray-200 bg-slate-50 px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[#0052CC] focus:ring-2 focus:ring-[#0052CC]/10"
                />
              </label>
            </div>
          </section>

          {/* Stay Duration */}
          <section className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center gap-3 text-[#0052CC] font-semibold mb-6">
              <CalendarDays className="w-5 h-5" />
              <span className="text-sm uppercase tracking-[0.28em]">
                Stay Duration
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <label className="space-y-2 text-sm text-gray-700">
                <span className="block text-xs font-semibold uppercase tracking-[0.24em] text-gray-500">
                  Check-in
                </span>
                <input
                  type="date"
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  required
                  className="w-full rounded-2xl border border-gray-200 bg-slate-50 px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[#0052CC] focus:ring-2 focus:ring-[#0052CC]/10"
                />
              </label>
              <label className="space-y-2 text-sm text-gray-700">
                <span className="block text-xs font-semibold uppercase tracking-[0.24em] text-gray-500">
                  Check-out
                </span>
                <input
                  type="date"
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  required
                  className="w-full rounded-2xl border border-gray-200 bg-slate-50 px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[#0052CC] focus:ring-2 focus:ring-[#0052CC]/10"
                />
              </label>
              <label className="space-y-2 text-sm text-gray-700">
                <span className="block text-xs font-semibold uppercase tracking-[0.24em] text-gray-500">
                  Guests
                </span>
                <select
                  value={guestSelection}
                  onChange={(e) => setGuestSelection(e.target.value)}
                  className="w-full rounded-2xl border border-gray-200 bg-slate-50 px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[#0052CC] focus:ring-2 focus:ring-[#0052CC]/10"
                >
                  <option value="1 Adult">1 Adult</option>
                  <option value="2 Adults">2 Adults</option>
                  <option value="3 Adults">3 Adults</option>
                  <option value="2 Adults, 1 Child">2 Adults, 1 Child</option>
                </select>
              </label>
            </div>
          </section>

          {/* Room Selection */}
          <section className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center gap-3 text-[#0052CC] font-semibold mb-5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-2xl bg-[#EEF4FF] text-[#0052CC]">
                <CalendarDays className="w-4 h-4" />
              </span>
              <span className="text-sm uppercase tracking-[0.28em]">
                Room Selection
              </span>
            </div>

            {roomsLoading ? (
              <div className="flex items-center justify-center py-10">
                <Loader2 className="w-6 h-6 text-[#0052CC] animate-spin" />
                <span className="text-sm text-gray-400 ml-2">Checking vacant rooms...</span>
              </div>
            ) : roomsError ? (
              <div className="bg-rose-50 border border-rose-100 text-rose-700 p-4 rounded-2xl flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <p className="text-sm">{roomsError}</p>
              </div>
            ) : availableRooms.length === 0 ? (
              <div className="text-center py-8 border border-dashed border-gray-200 rounded-3xl">
                <p className="text-sm text-gray-400">No rooms available for the selected parameters.</p>
                <p className="text-xs text-gray-400 mt-1">Try changing dates or guest capacity.</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {availableRooms.map((room) => {
                  const isSelected = selectedRoom?.id === room.id;
                  return (
                    <button
                      key={room.id}
                      type="button"
                      onClick={() => setSelectedRoom(room)}
                      className={`group overflow-hidden rounded-3xl border text-left shadow-sm transition duration-200 ${
                        isSelected
                          ? "border-[#0052CC] bg-blue-50/20 ring-2 ring-[#0052CC]/10"
                          : "border-gray-200 bg-white hover:border-[#0052CC] hover:shadow-lg"
                      }`}
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between p-5">
                        <div className="flex items-center gap-4">
                          <div className="h-24 w-28 overflow-hidden rounded-3xl bg-slate-200 shrink-0">
                            <img
                              src={`/images/${room.type.toLowerCase().includes("suite") ? "Executive Suite.png" : "Deluxe Room.png"}`}
                              alt={room.number}
                              className="h-full w-full object-cover"
                              onError={(e) => {
                                e.currentTarget.src = "/images/Deluxe Room.png";
                              }}
                            />
                          </div>
                          <div>
                            {room.status === "cleaning" && (
                              <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#0052CC]">
                                CLEANING IN PROGRESS
                              </p>
                            )}
                            <h3 className="text-xl font-bold text-gray-900 mt-1">
                              Room {room.number}
                            </h3>
                            <p className="text-sm text-gray-500 mt-1 uppercase font-semibold text-xs">
                              {room.type} · Floor {room.floor} · Max Guests {room.capacity}
                            </p>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-lg font-bold text-gray-900">
                            ${parseFloat(room.price).toFixed(2)}
                          </p>
                          <p className="text-xs text-gray-400">per night</p>
                        </div>
                      </div>
                      {isSelected && (
                        <div className="border-t border-[#0052CC]/20 bg-blue-50/50 px-5 py-2.5 flex items-center justify-between">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                            <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500" />{" "}
                            SELECTED
                          </span>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Sidebar Summary */}
        <aside className="space-y-5">
          <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 sticky top-6">
            <p className="text-xs uppercase tracking-[0.28em] text-gray-500 font-semibold">
              Summary
            </p>
            <div className="mt-5 space-y-4">
              {selectedRoom ? (
                <div className="rounded-3xl bg-slate-50 p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-bold text-gray-900">
                        Room {selectedRoom.number}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5 uppercase font-medium">{selectedRoom.type}</p>
                      <p className="text-xs text-gray-500 mt-1.5">(${roomRate.toFixed(2)} x {nights} night{nights > 1 ? "s" : ""})</p>
                    </div>
                    <p className="text-sm font-bold text-gray-900">
                      ${roomCost.toFixed(2)}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="rounded-3xl border border-dashed border-gray-200 p-5 text-center text-gray-400 text-xs">
                  No room selected yet.
                </div>
              )}

              <div className="flex items-center justify-between text-sm text-gray-600">
                <span>Service Fee</span>
                <span>${serviceFee.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between text-sm text-gray-600">
                <span>Occupancy Tax (12%)</span>
                <span>${occupancyTax.toFixed(2)}</span>
              </div>
              
              <div className="border-t border-gray-200 pt-4 flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-700">
                  TOTAL
                </span>
                <span className="text-3xl font-bold text-[#0052CC]">
                  ${totalCost.toFixed(2)}
                </span>
              </div>
            </div>

            {submitError && (
              <div className="mt-4 bg-rose-50 border border-rose-100 text-rose-700 p-3 rounded-2xl text-xs flex items-start gap-2">
                <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                <p>{submitError}</p>
              </div>
            )}

            <div className="mt-6 space-y-3">
              <button
                type="submit"
                disabled={submitLoading || roomsLoading}
                className="w-full rounded-2xl bg-[#0052CC] px-4 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[#0047b3] transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {submitLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                {submitLoading ? "Creating Reservation..." : "Create Booking"}
              </button>
              <button
                type="button"
                onClick={() => navigate("/reservations")}
                className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>

          <div className="rounded-3xl border border-emerald-100 bg-emerald-50 p-5 text-sm text-emerald-900">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-white text-emerald-700 shadow-sm">
                <Check className="w-4 h-4" />
              </span>
              <div>
                <p className="font-semibold">Dynamic Availability</p>
                <p className="mt-1 text-xs text-emerald-800/90 leading-relaxed">
                  Available rooms are checked in real-time from the central PMS inventory to prevent double-booking.
                </p>
              </div>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}

