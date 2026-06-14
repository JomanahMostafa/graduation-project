import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../utils/api";
import { Lock, Mail, AlertCircle, Building2, Eye, EyeOff, Loader2 } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Django CustomTokenObtainPairView expects username to be the email
      const data = await api.post("auth/login/", {
        username: email,
        password: password,
      });

      if (data.access) {
        localStorage.setItem("pms_access_token", data.access);
        localStorage.setItem("pms_refresh_token", data.refresh);
        navigate("/");
      } else {
        setError("Invalid response format from server.");
      }
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to connect to backend server. Please verify it is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-[#0B192C] via-[#1E3E62] to-[#0052CC] relative overflow-hidden px-4 sm:px-6 py-12">
      {/* Abstract background decorative elements */}
      <div className="absolute w-[400px] h-[400px] rounded-full bg-blue-500/10 blur-[100px] -top-20 -left-20 animate-pulse pointer-events-none" />
      <div className="absolute w-[400px] h-[400px] rounded-full bg-purple-500/10 blur-[100px] -bottom-20 -right-20 animate-pulse pointer-events-none" />

      {/* Main Glassmorphic Card */}
      <div className="w-full max-w-md bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl p-6 sm:p-10 relative z-10 text-white">
        
        {/* Brand logo & header */}
        <div className="flex flex-col items-center mb-8 text-center">
          <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20 mb-4 ring-2 ring-white/10">
            <Building2 className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-white via-blue-100 to-white bg-clip-text text-transparent">
            Grand Plaza
          </h1>
          <p className="text-sm text-blue-200/80 mt-1.5 font-medium">
            Property Management Console
          </p>
        </div>

        {/* Error alert */}
        {error && (
          <div className="mb-6 p-4 bg-red-500/25 border border-red-500/40 rounded-2xl flex items-start gap-3 animate-fade-in text-red-200 text-xs sm:text-sm">
            <AlertCircle className="w-5 h-5 shrink-0 text-red-300" />
            <div className="leading-relaxed">{error}</div>
          </div>
        )}

        {/* Login form */}
        <form onSubmit={handleLogin} className="space-y-5">
          {/* Email field */}
          <div className="space-y-2">
            <label className="text-xs sm:text-sm font-semibold tracking-wide text-blue-100/90 block pl-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-200/60 w-5 h-5 pointer-events-none" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="manager@grandplaza.com"
                className="w-full bg-white/5 border border-white/10 rounded-2xl pl-12 pr-4 py-3.5 text-sm sm:text-base text-white placeholder-blue-200/40 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-400 focus:bg-white/10 transition-all duration-200 shadow-inner"
              />
            </div>
          </div>

          {/* Password field */}
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <label className="text-xs sm:text-sm font-semibold tracking-wide text-blue-100/90">
                Password
              </label>
              <a
                href="#forgot"
                className="text-xs text-blue-300 hover:text-blue-200 transition-colors font-medium hover:underline"
                onClick={(e) => {
                  e.preventDefault();
                  alert("Please contact your system administrator to reset your password.");
                }}
              >
                Forgot?
              </a>
            </div>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-200/60 w-5 h-5 pointer-events-none" />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-white/5 border border-white/10 rounded-2xl pl-12 pr-12 py-3.5 text-sm sm:text-base text-white placeholder-blue-200/40 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-400 focus:bg-white/10 transition-all duration-200 shadow-inner"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-blue-200/60 hover:text-white transition-colors"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Submit button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-6 bg-[#0052CC] hover:bg-[#0047b3] disabled:opacity-75 disabled:hover:bg-[#0052CC] text-white py-4 rounded-2xl text-sm sm:text-base font-semibold transition-all duration-200 shadow-lg shadow-blue-500/25 active:scale-[0.98] flex items-center justify-center gap-2.5 ring-2 ring-white/10 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Signing in...
              </>
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        {/* Footer info */}
        <div className="mt-8 text-center border-t border-white/10 pt-6">
          <p className="text-xs text-blue-200/60">
            Secure connection encrypted with SSL/TLS.
          </p>
        </div>
      </div>
    </div>
  );
}
