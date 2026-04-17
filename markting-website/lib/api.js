import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000",
  headers: { "Content-Type": "application/json" },
  withCredentials: false,
});

/**
 * Register a new hotel tenant.
 * POST /api/register/
 * Returns { token, redirect_url }
 */
export async function registerHotel(payload) {
  const { data } = await api.post("/api/register/", payload);
  return data;
}

export default api;
