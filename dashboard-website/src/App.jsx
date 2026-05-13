import React from "react";
import { Routes, Route } from "react-router-dom";
import AppShell from "./components/AppShell";
import DashboardPage from "./pages/DashboardPage";
import RoomsPage from "./pages/RoomsPage";
import EditRoomPage from "./pages/EditRoomPage";
import AddRoomPage from "./pages/AddRoomPage";
import ReservationsPage from "./pages/ReservationsPage";
import NewReservationPage from "./pages/NewReservationPage";
import ReservationsCalendarPage from "./pages/ReservationsCalendarPage";
import ReservationDetailPage from "./pages/ReservationDetailPage";
import GuestsPage from "./pages/GuestsPage";
import GuestProfilePage from "./pages/GuestProfilePage";
import PaymentPage from "./pages/PaymentPage";
import PaymentSettlementPage from "./pages/PaymentSettlementPage";
import ComingSoonPage from "./pages/ComingSoonPage";
import "./index.css";

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<DashboardPage />} />
        <Route path="rooms" element={<RoomsPage />} />
        <Route path="reservations" element={<ReservationsPage />} />
        <Route path="reservations/new" element={<NewReservationPage />} />
        <Route path="reservations/calendar" element={<ReservationsCalendarPage />} />
        <Route path="reservations/:id" element={<ReservationDetailPage />} />
        <Route path="guests" element={<GuestsPage />} />
        <Route path="guests/:slug" element={<GuestProfilePage />} />
        <Route path="payment" element={<PaymentPage />} />
        <Route path="payment/:slug" element={<PaymentSettlementPage />} />
        <Route path="rooms/:id/edit" element={<EditRoomPage />} />
        <Route path="rooms/new" element={<AddRoomPage />} />
        <Route path="*" element={<ComingSoonPage />} />
      </Route>
    </Routes>
  );
}
