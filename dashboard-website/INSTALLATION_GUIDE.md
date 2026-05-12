# Grand Plaza Dashboard - Installation & Setup Guide

Complete step-by-step guide to get the dashboard running in your environment.

## Table of Contents
1. [System Requirements](#system-requirements)
2. [Installation Steps](#installation-steps)
3. [Running the Dashboard](#running-the-dashboard)
4. [Building for Production](#building-for-production)
5. [Troubleshooting](#troubleshooting)
6. [Next Steps](#next-steps)

---

## System Requirements

Before you start, ensure you have the following installed:

### Required
- **Node.js** v16.0.0 or higher
  - Download from: https://nodejs.org/
  - Verify installation: `node --version`

- **npm** (comes with Node.js)
  - Verify installation: `npm --version`

### Optional
- **Git** (for version control)
  - Download from: https://git-scm.com/

---

## Installation Steps

### Step 1: Navigate to Project Directory

Open your terminal/command prompt and navigate to the dashboard folder:

```bash
cd d:\PMS-Hotel-Managment-System\dashboard-website
```

### Step 2: Install Dependencies

Install all required npm packages:

```bash
npm install
```

This command will:
- Download React, Recharts, Lucide React, Tailwind CSS, and other dependencies
- Create a `node_modules` folder
- Generate a `package-lock.json` file (lock file for dependency versions)

**Expected time:** 2-5 minutes (depending on your internet speed)

### Step 3: Verify Installation

Check that all dependencies were installed correctly:

```bash
npm list react recharts lucide-react
```

You should see version numbers displayed without errors.

---

## Running the Dashboard

### Start Development Server

Run this command to start the development server:

```bash
npm run dev
```

Expected output:
```
  VITE v5.0.0  ready in XXX ms

  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

### Access the Dashboard

1. Open your web browser
2. Go to: `http://localhost:5173/`
3. The dashboard will load automatically

The browser will automatically reload when you save file changes (hot module replacement).

### Stop the Server

To stop the development server, press `Ctrl+C` in your terminal.

---

## Building for Production

### Create Optimized Build

When you're ready to deploy, create a production-ready build:

```bash
npm run build
```

This will:
- Minify and optimize all JavaScript and CSS
- Generate a `dist/` folder with production files
- Show build statistics

### Preview Production Build

Test the production build locally:

```bash
npm run preview
```

This will serve your `dist/` folder on a local server.

### Deploy to Hosting

The `dist/` folder contains all files needed for deployment:
- Upload the contents of `dist/` to your web server
- Works with any static hosting service (Vercel, Netlify, AWS S3, etc.)

**Deployment Services:**
- [Vercel](https://vercel.com/) - Easiest for Next.js/React
- [Netlify](https://www.netlify.com/) - Great for static sites
- [GitHub Pages](https://pages.github.com/) - Free hosting
- Traditional web servers - Apache, Nginx, IIS

---

## Project Structure

```
dashboard-website/
├── src/
│   ├── components/          # React components
│   │   ├── Dashboard.jsx    # Main component
│   │   ├── Sidebar.jsx
│   │   ├── Header.jsx
│   │   ├── MetricCard.jsx
│   │   ├── RevenueChart.jsx
│   │   ├── OccupancyChart.jsx
│   │   └── RecentBookingsTable.jsx
│   ├── data/
│   │   └── mockData.js      # Dummy data
│   ├── App.jsx              # App root component
│   ├── main.jsx             # Entry point
│   └── index.css            # Global styles
├── index.html               # HTML template
├── package.json             # Dependencies
├── tailwind.config.js       # Tailwind config
├── vite.config.js           # Vite config
└── README.md                # Documentation
```

---

## Customization Guide

### Updating Dashboard Data

Edit `src/data/mockData.js` to change:
- Metric values
- Chart data
- Booking information
- Navigation items
- User profile

Example:
```javascript
export const metricData = [
  {
    id: 1,
    title: 'Total Revenue',
    value: '$128,430.00',  // Change this
    growth: '+12.5%',      // And this
    // ...
  }
];
```

### Changing Colors

Edit `tailwind.config.js` to customize the color scheme:

```javascript
theme: {
  extend: {
    colors: {
      primary: '#3b82f6',    // Change primary color
      secondary: '#8b5cf6',  // Change secondary color
      accent: '#ec4899',     // Change accent color
    },
  },
},
```

### Modifying Component Styles

All components use Tailwind CSS classes. For example, to change a button style:

```jsx
// Before
<button className="bg-blue-600 hover:bg-blue-700">Click Me</button>

// After - Change colors
<button className="bg-purple-600 hover:bg-purple-700">Click Me</button>
```

### Adding New Components

1. Create a new file in `src/components/`:
   ```
   src/components/MyNewComponent.jsx
   ```

2. Write your component:
   ```javascript
   export default function MyNewComponent() {
     return <div>My Component</div>;
   }
   ```

3. Import and use it in `Dashboard.jsx`

---

## Troubleshooting

### Issue: Port 5173 Already in Use

If you get "Port 5173 is already in use":

```bash
# Kill the process using the port, or use a different port:
npm run dev -- --port 3000
```

### Issue: Module Not Found Error

Error: `Cannot find module 'react'`

Solution:
```bash
# Delete node_modules and reinstall
rm -r node_modules    # On Windows: rmdir /s node_modules
npm install
```

### Issue: Tailwind Styles Not Applied

If Tailwind CSS isn't working:

1. Verify `index.html` has the correct `<div id="root"></div>`
2. Check `src/index.css` includes Tailwind directives
3. Rebuild the project:
   ```bash
   npm run dev
   ```

### Issue: Charts Not Displaying

Ensure Recharts is installed:
```bash
npm install recharts
```

### Clear Cache and Rebuild

If you're experiencing persistent issues:

```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and package-lock.json
rm -r node_modules package-lock.json

# Reinstall everything
npm install

# Start fresh
npm run dev
```

### Browser DevTools

Use browser developer tools to debug:
1. Press `F12` or `Ctrl+Shift+I`
2. Check Console for error messages
3. Check Network tab to see what's loading

---

## Environment Variables

For production deployment, create a `.env.local` file:

```bash
# Copy the example
cp .env.example .env.local

# Edit with your settings
nano .env.local
```

Variables available (prefixed with `VITE_`):
- `VITE_API_URL` - Your backend API URL
- `VITE_APP_NAME` - Application name
- `VITE_THEME` - Light/dark theme

---

## Performance Tips

1. **Build Size** - Monitor bundle size:
   ```bash
   npm run build
   ```

2. **Images** - Optimize images for web
3. **Code Splitting** - Vite does this automatically
4. **Caching** - Deploy with proper cache headers

---

## Next Steps

### 1. Customize Your Data
- Update `mockData.js` with real data
- Connect to your backend API
- Implement authentication

### 2. Add More Features
- Real-time data updates
- Dark mode toggle
- PDF export functionality
- User preferences

### 3. Connect to Backend
Replace dummy data with API calls:
```javascript
const [data, setData] = useState(null);
useEffect(() => {
  fetch('http://localhost:8000/api/metrics')
    .then(res => res.json())
    .then(data => setData(data));
}, []);
```

### 4. Testing
Set up testing:
```bash
npm install --save-dev vitest @testing-library/react
```

### 5. Deployment
- Set up CI/CD pipeline
- Deploy to production
- Monitor performance

---

## Common Commands Reference

| Command | Purpose |
|---------|---------|
| `npm install` | Install dependencies |
| `npm run dev` | Start dev server |
| `npm run build` | Create production build |
| `npm run preview` | Preview production build |
| `npm cache clean --force` | Clear npm cache |

---

## Getting Help

- **Documentation:** See `README.md`
- **Component Details:** Check JSDoc comments in components
- **React Help:** https://react.dev
- **Tailwind Help:** https://tailwindcss.com/docs
- **Recharts Examples:** https://recharts.org/examples

---

## Performance Metrics

After deployment, monitor these metrics:
- **First Contentful Paint (FCP)** - Should be < 1.8s
- **Largest Contentful Paint (LCP)** - Should be < 2.5s
- **Cumulative Layout Shift (CLS)** - Should be < 0.1

---

**You're all set! Start building amazing dashboards! 🚀**
