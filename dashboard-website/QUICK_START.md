# Grand Plaza Dashboard - Quick Start (2 Minutes)

Get the dashboard running in under 2 minutes!

## Prerequisites
- Node.js installed ([download](https://nodejs.org/))
- Terminal/Command Prompt

## Quick Start

### 1️⃣ Navigate to Project
```bash
cd dashboard-website
```

### 2️⃣ Install Dependencies
```bash
npm install
```

### 3️⃣ Start Development Server
```bash
npm run dev
```

### 4️⃣ Open in Browser
The browser will automatically open at: **http://localhost:5173**

## That's It! 🎉

Your dashboard is now running with:
- ✅ Live hot reload (changes auto-refresh)
- ✅ All metrics and charts working
- ✅ Responsive design active
- ✅ Ready for customization

## Common Customizations

### Update Metric Values
Edit: `src/data/mockData.js`
```javascript
export const metricData = [
  {
    title: 'Total Revenue',
    value: '$128,430.00', // ← Change this
  },
  // ...
];
```

### Change Colors
Edit: `tailwind.config.js`
```javascript
colors: {
  primary: '#3b82f6',    // ← Change to your color
}
```

### Modify Data
- Revenue data: `mockData.js` → `revenueChartData`
- Bookings: `mockData.js` → `recentBookings`
- Navigation: `mockData.js` → `navigationItems`

## Production Build

When ready to deploy:

```bash
npm run build
```

Upload the `dist/` folder to your hosting service.

## Useful Links

- 📖 [Full Documentation](README.md)
- 🏗️ [Architecture Guide](ARCHITECTURE.md)
- 📋 [Installation Guide](INSTALLATION_GUIDE.md)
- 🚀 [Deployed on Vercel?](https://vercel.com)

## Need Help?

1. Check the **Console** (F12) for errors
2. See **[INSTALLATION_GUIDE.md](INSTALLATION_GUIDE.md)** for detailed setup
3. See **[ARCHITECTURE.md](ARCHITECTURE.md)** for component details

## Stop the Server

Press `Ctrl+C` in your terminal.

---

**Happy building!** ✨
