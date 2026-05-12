import React from "react";
import { Routes, Route } from "react-router-dom";
import AppShell from "./components/AppShell";
import DashboardPage from "./pages/DashboardPage";
import RoomsPage from "./pages/RoomsPage";
import EditRoomPage from "./pages/EditRoomPage";
import AddRoomPage from "./pages/AddRoomPage";
import ReservationsPage from "./pages/ReservationsPage";
import NewReservationPage from "./pages/NewReservationPage";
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
        <Route path="rooms/:id/edit" element={<EditRoomPage />} />
        <Route path="rooms/new" element={<AddRoomPage />} />
        <Route path="*" element={<ComingSoonPage />} />
      </Route>
    </Routes>
  );
}
