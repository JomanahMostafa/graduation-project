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
import StaffPage from "./pages/StaffPage";
import StaffRolesPage from "./pages/StaffRolesPage";
import RevenueReportPage from "./pages/RevenueReportPage";
import SettingsLayout from "./pages/settings/SettingsLayout";
import GeneralSettingsPage from "./pages/settings/GeneralSettingsPage";
import PricingSettingsPage from "./pages/settings/PricingSettingsPage";
import NotificationSettingsPage from "./pages/settings/NotificationSettingsPage";
import ComingSoonPage from "./pages/ComingSoonPage";
import LoginPage from "./pages/LoginPage";
import "./index.css";

export default function App() {
  return (
    <Routes>
      <Route path="login" element={<LoginPage />} />
      <Route element={<AppShell />}>
        <Route index element={<DashboardPage />} />
        <Route path="rooms" element={<RoomsPage />} />
        <Route path="reservations" element={<ReservationsPage />} />
        <Route path="reservations/new" element={<NewReservationPage />} />
        <Route path="reservations/calendar" element={<ReservationsCalendarPage />} />
        <Route path="reservations/:id" element={<ReservationDetailPage />} />
        <Route path="guests" element={<GuestsPage />} />
        <Route path="guests/:id" element={<GuestProfilePage />} />
        <Route path="payment" element={<PaymentPage />} />
        <Route path="payment/:slug" element={<PaymentSettlementPage />} />
        <Route path="staff" element={<StaffPage />} />
        <Route path="staff/roles" element={<StaffRolesPage />} />
        <Route path="revenue" element={<RevenueReportPage />} />
        <Route path="settings" element={<SettingsLayout />}>
          <Route index element={<GeneralSettingsPage />} />
          <Route path="pricing" element={<PricingSettingsPage />} />
          <Route path="notifications" element={<NotificationSettingsPage />} />
        </Route>
        <Route path="rooms/:id/edit" element={<EditRoomPage />} />
        <Route path="rooms/new" element={<AddRoomPage />} />
        <Route path="*" element={<ComingSoonPage />} />
      </Route>
    </Routes>
  );
}
