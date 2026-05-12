# Grand Plaza Digital Concierge Dashboard

A premium, production-level SaaS hotel management dashboard built with React, Tailwind CSS, and Recharts. Features a modern, responsive design inspired by industry-leading dashboards like Stripe and Linear.

## 🎨 Features

- **Premium Dashboard UI** - Professional SaaS design with modern aesthetics
- **Fully Responsive** - Optimized for desktop, tablet, and mobile devices
- **Interactive Charts** - Revenue trends and occupancy visualizations using Recharts
- **Real-time Analytics** - Live metric cards with trend indicators
- **Modern Components** - Reusable, well-structured React components
- **Tailwind CSS** - Utility-first styling for rapid UI development
- **Icon Integration** - Beautiful icons from Lucide React
- **Smooth Animations** - Micro-interactions and transitions

## 📊 Dashboard Sections

### 1. Sidebar Navigation
- Fixed left sidebar with logo and navigation menu
- 8 main navigation items with icons
- Active state highlighting
- "New Booking" CTA button at the bottom

### 2. Header
- Search input for guests, rooms, and transactions
- Notification bell with indicator
- Message icon
- User profile section with avatar

### 3. Hero Section
- Dynamic greeting based on time of day
- Export Report button
- Hospitality overview subtitle

### 4. Metric Cards
- **Total Revenue** - $128,430.00 (+12.5%)
- **Active Bookings** - 1,240 (+8.2%)
- **Occupancy Rate** - 94.2% (Optimal)
- **Avg. Daily Rate** - $312.50 (-2.1%)

Each card includes:
- Custom icon and background
- Trend indicator with percentage
- Hover animations

### 5. Analytics Charts
- **Revenue Trends** - 14-day bar chart with gradient fill
- **Occupancy Status** - Donut chart with room type breakdown

### 6. Recent Bookings Table
- Guest information with avatars
- Room type details
- Booking dates
- Total amount
- Status badges (Checked In, Pending, VIP, Cancelled)
- Action menu

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Navigate to the project directory:
```bash
cd dashboard-website
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and visit `http://localhost:5173`

## 📦 Project Structure

```
dashboard-website/
├── src/
│   ├── components/
│   │   ├── Dashboard.jsx          # Main dashboard component
│   │   ├── Sidebar.jsx            # Navigation sidebar
│   │   ├── Header.jsx             # Top header with search and profile
│   │   ├── HeroSection.jsx        # Welcome section
│   │   ├── MetricCard.jsx         # Analytics metric cards
│   │   ├── RevenueChart.jsx       # Revenue trends chart
│   │   ├── OccupancyChart.jsx     # Room occupancy donut chart
│   │   └── RecentBookingsTable.jsx # Bookings data table
│   ├── data/
│   │   └── mockData.js            # Dummy data for the dashboard
│   ├── App.jsx                    # Main app component
│   ├── main.jsx                   # React entry point
│   └── index.css                  # Global styles with Tailwind
├── index.html                      # HTML entry point
├── package.json                    # Dependencies and scripts
├── tailwind.config.js             # Tailwind configuration
├── postcss.config.js              # PostCSS configuration
├── vite.config.js                 # Vite configuration
└── README.md                      # This file
```

## 🛠 Build & Deploy

### Development Build
```bash
npm run dev
```

### Production Build
```bash
npm run build
```

The optimized build will be generated in the `dist/` directory.

### Preview Production Build
```bash
npm run preview
```

## 📋 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Create production build
- `npm run preview` - Preview production build locally

## 🎯 Customization

### Updating Dashboard Data
Edit `src/data/mockData.js` to update:
- Metric values and trends
- Chart data
- Booking information
- Navigation items
- User profile

### Styling
- All styles use Tailwind CSS classes
- Global styles are in `src/index.css`
- Custom Tailwind config in `tailwind.config.js`
- No inline styles or CSS files

### Component Reusability
Each component is designed to be:
- Self-contained and independent
- Configurable via props
- Easy to integrate into other projects
- Well-documented with clear prop usage

## 📚 Dependencies

### Core Dependencies
- **react** (^18.2.0) - UI library
- **react-dom** (^18.2.0) - React DOM rendering
- **recharts** (^2.10.3) - Chart library
- **lucide-react** (^0.294.0) - Icon library

### Dev Dependencies
- **vite** (^5.0.0) - Build tool
- **@vitejs/plugin-react** (^4.2.0) - React plugin for Vite
- **tailwindcss** (^3.3.0) - CSS framework
- **postcss** (^8.4.31) - CSS transformation
- **autoprefixer** (^10.4.16) - CSS vendor prefixes

## 🎨 Design Details

### Color Palette
- **Primary Blue** - #3b82f6
- **Secondary Purple** - #8b5cf6
- **Accent Pink** - #ec4899
- **Success Green** - #10b981
- **Warning Orange** - #f59e0b
- **Danger Red** - #ef4444
- **Neutral Gray** - #6b7280

### Typography
- **Font Family** - System fonts (SF Pro, Segoe UI, Roboto)
- **Headers** - Bold, 3xl to lg sizes
- **Body** - Medium weight for descriptions
- **Labels** - Semibold, uppercase text

### Spacing
- **Sidebar Width** - 16rem (64px)
- **Padding** - 1.5rem (24px) for cards
- **Gap** - 1.5rem (24px) between components
- **Border Radius** - 1rem (16px) for cards

### Shadows
- **Subtle** - `0 1px 2px rgba(0,0,0,0.05)`
- **Medium** - `0 4px 6px rgba(0,0,0,0.1)`
- **Hover** - Slight increase on interaction

## 🔄 Responsive Design

The dashboard is fully responsive:
- **Desktop** - Full multi-column layout
- **Tablet** - Adjusted grid columns (2-col metrics)
- **Mobile** - Single column layout with scrollable content

Breakpoints used:
- `md:` - 768px
- `lg:` - 1024px

## 💡 Features Implemented

✅ Fully responsive layout
✅ Reusable component structure
✅ Modern SaaS UI patterns
✅ Interactive charts with Recharts
✅ Beautiful icons with Lucide React
✅ Smooth animations and transitions
✅ Hover states and micro-interactions
✅ Professional spacing and typography
✅ Clean, maintainable code
✅ Dummy static JSON data
✅ Tailwind CSS utilities
✅ Pixel-perfect design implementation

## 🚀 Performance

- Optimized Vite build configuration
- Tree-shaking for unused code
- Code splitting for better performance
- Minimal bundle size with proper dependencies

## 📝 Notes

- The dashboard uses dummy data from `mockData.js`
- All components are functional React components using hooks
- No TypeScript - pure JavaScript as requested
- All styling uses Tailwind CSS (no inline styles)
- Icons are dynamically imported from Lucide React
- Charts are interactive with custom tooltips

## 🎓 Learning Resources

- [React Documentation](https://react.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [Recharts Documentation](https://recharts.org)
- [Lucide React Icons](https://lucide.dev)
- [Vite Guide](https://vitejs.dev)

## 📄 License

This project is open source and available for educational and commercial use.

---

**Built with ❤️ for premium hotel management dashboards**
