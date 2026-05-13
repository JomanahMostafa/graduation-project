export const navigationItems = [
  { id: "dashboard", label: "Dashboard", icon: "LayoutDashboard", to: "/" },
  { id: "reservations", label: "Reservations", icon: "Calendar", to: "/reservations" },
  { id: "rooms", label: "Rooms", icon: "Home", to: "/rooms" },
  { id: "guests", label: "Guests", icon: "Users", to: "/guests" },
  { id: "revenue", label: "Revenue", icon: "BarChart3", to: "/revenue" },
  { id: "staff", label: "Staff", icon: "Users2", to: "/staff" },
  { id: "payment", label: "Payment", icon: "CreditCard", to: "/payment" },
  {
    id: "settings",
    label: "Settings",
    icon: "Settings",
    to: "/settings",
    subItems: [
      { to: "/settings", label: "General setting", end: true },
      { to: "/settings/pricing", label: "Pricing" },
      { to: "/settings/notifications", label: "Notifications" },
    ],
  },
];
