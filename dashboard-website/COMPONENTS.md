# Component Documentation

Complete guide to all components in the Grand Plaza Dashboard.

## Table of Contents
1. [Dashboard](#dashboard-component)
2. [Sidebar](#sidebar-component)
3. [Header](#header-component)
4. [HeroSection](#herosection-component)
5. [MetricCard](#metriccard-component)
6. [RevenueChart](#revenuechart-component)
7. [OccupancyChart](#occupancychart-component)
8. [RecentBookingsTable](#recentbookingstable-component)

---

## Dashboard Component

**File:** `src/components/Dashboard.jsx`

**Purpose:** Main orchestrator component that brings all sections together.

**Props:** None

**Usage:**
```jsx
import Dashboard from './components/Dashboard';

function App() {
  return <Dashboard />;
}
```

**What it Does:**
- Imports and organizes all sub-components
- Manages the overall two-column layout (Sidebar + Content)
- Passes data to child components
- Handles main content area spacing and padding

**Layout Structure:**
```
┌─────────────────────────────────────────────┐
│           App                               │
├─────────┬───────────────────────────────────┤
│         │                                   │
│ Sidebar │         Main Content              │
│         │  ┌──────────────────────────────┐ │
│         │  │ Header                       │ │
│         │  ├──────────────────────────────┤ │
│         │  │ Hero Section                 │ │
│         │  ├──────────────────────────────┤ │
│         │  │ Metric Cards (4 col grid)    │ │
│         │  ├──────────────────────────────┤ │
│         │  │ Charts (2 col)               │ │
│         │  ├──────────────────────────────┤ │
│         │  │ Recent Bookings Table        │ │
│         │  └──────────────────────────────┘ │
└─────────┴───────────────────────────────────┘
```

---

## Sidebar Component

**File:** `src/components/Sidebar.jsx`

**Purpose:** Fixed left navigation panel with menu items and CTA button.

**Props:**
```jsx
{
  navigationItems: [
    {
      id: number,
      label: string,
      icon: string,      // Icon name from iconMap
      active?: boolean   // Optional: set active state
    }
  ]
}
```

**Example:**
```jsx
import Sidebar from './components/Sidebar';
import { navigationItems } from './data/mockData';

<Sidebar navigationItems={navigationItems} />
```

**Features:**
- ✅ Logo and branding section at top
- ✅ Dynamic menu items with icons
- ✅ Active item highlighting
- ✅ "New Booking" CTA button fixed at bottom
- ✅ Responsive icon rendering
- ✅ Hover effects

**Customization:**

Add new menu items:
```jsx
const navigationItems = [
  { id: 1, label: 'Dashboard', icon: 'LayoutDashboard', active: true },
  { id: 2, label: 'Bookings', icon: 'Calendar' },
  { id: 3, label: 'Analytics', icon: 'BarChart3' }, // ← New item
];
```

Change logo:
```jsx
// In Sidebar.jsx, update the logo section:
<div className="w-10 h-10 bg-purple-600 rounded-lg"> {/* Change color */}
  <span className="text-white font-bold text-lg">YH</span> {/* Change text */}
</div>
```

---

## Header Component

**File:** `src/components/Header.jsx`

**Purpose:** Top navigation bar with search, notifications, and user profile.

**Props:**
```jsx
{
  userProfile: {
    name: string,       // User's full name
    role: string,       // User's role/title
    avatar: string      // 2-3 letter avatar initials
  }
}
```

**Example:**
```jsx
import Header from './components/Header';
import { userProfile } from './data/mockData';

<Header userProfile={userProfile} />
```

**Features:**
- ✅ Search input with icon
- ✅ Notification bell with indicator dot
- ✅ Message icon
- ✅ User profile section
- ✅ Responsive design
- ✅ Hover effects on interactive elements

**Customization:**

Update user profile:
```jsx
const userProfile = {
  name: 'John Doe',      // ← Change name
  role: 'Hotel Manager', // ← Change role
  avatar: 'JD'           // ← Change avatar
};
```

Modify search placeholder:
```jsx
// In Header.jsx, find the input and change placeholder:
<input
  placeholder="Custom search text..."
  // ...
/>
```

Add more icons to header:
```jsx
{/* Add new button before divider */}
<button className="p-2 hover:bg-gray-100 rounded-xl">
  <YourIcon className="w-5 h-5 text-gray-600" />
</button>
```

---

## HeroSection Component

**File:** `src/components/HeroSection.jsx`

**Purpose:** Welcome section with greeting and export CTA.

**Props:** None

**Usage:**
```jsx
import HeroSection from './components/HeroSection';

<HeroSection />
```

**Features:**
- ✅ Dynamic greeting (Morning/Afternoon/Evening)
- ✅ Time-based greeting logic
- ✅ "Export Report" button
- ✅ Subtitle text
- ✅ Responsive layout

**Customization:**

Change greeting text:
```jsx
// In HeroSection.jsx, update:
<h1 className="text-4xl font-bold text-gray-900 mb-2">
  {greeting}, Sir {/* ← Change "Sir" to other text */}
</h1>
```

Modify subtitle:
```jsx
<p className="text-gray-600">
  Here's your <span className="font-semibold">daily hospitality report</span>. {/* ← Change text */}
</p>
```

Change button action:
```jsx
<button 
  onClick={() => {
    // Add your export logic here
    console.log('Export clicked');
  }}
>
  {/* ... */}
</button>
```

---

## MetricCard Component

**File:** `src/components/MetricCard.jsx`

**Purpose:** Display KPI with icon, value, and trend indicator.

**Props:**
```jsx
{
  metric: {
    id: number,
    title: string,       // Card label (e.g., "Total Revenue")
    value: string,       // Main value (e.g., "$128,430.00")
    growth?: string,     // Trend value (e.g., "+12.5%")
    label?: string,      // Optional label (e.g., "Optimal")
    trend: string,       // "up" | "down" | "neutral"
    icon: string,        // Icon name from iconMap
    bgColor: string,     // Background color class
    iconColor: string    // Icon color class
  }
}
```

**Example:**
```jsx
import MetricCard from './components/MetricCard';

const metric = {
  id: 1,
  title: 'Total Revenue',
  value: '$128,430.00',
  growth: '+12.5%',
  trend: 'up',
  icon: 'TrendingUp',
  bgColor: 'bg-blue-50',
  iconColor: 'text-blue-600'
};

<MetricCard metric={metric} />
```

**Features:**
- ✅ Icon with colored background
- ✅ Trend arrow and percentage
- ✅ Hover animation
- ✅ Semantic color coding
- ✅ Neutral trend badge support

**Supported Icons:**
```javascript
// Available in iconMap:
- TrendingUp      // For positive trends
- TrendingDown    // For negative trends
- Calendar        // For bookings
- Home            // For rooms
- DollarSign      // For revenue
```

**Color Combinations:**
```jsx
// Revenue (Blue)
bgColor: 'bg-blue-50'
iconColor: 'text-blue-600'

// Bookings (Purple)
bgColor: 'bg-purple-50'
iconColor: 'text-purple-600'

// Occupancy (Green)
bgColor: 'bg-green-50'
iconColor: 'text-green-600'

// Rate (Orange)
bgColor: 'bg-orange-50'
iconColor: 'text-orange-600'
```

---

## RevenueChart Component

**File:** `src/components/RevenueChart.jsx`

**Purpose:** Display 14-day revenue trends in a bar chart.

**Props:**
```jsx
{
  data: Array<{
    day: string,        // Day label (e.g., "Oct 1")
    revenue: number     // Revenue amount (e.g., 4000)
  }>
}
```

**Example:**
```jsx
import RevenueChart from './components/RevenueChart';
import { revenueChartData } from './data/mockData';

<RevenueChart data={revenueChartData} />
```

**Data Format:**
```javascript
const revenueChartData = [
  { day: 'Oct 1', revenue: 4000 },
  { day: 'Oct 2', revenue: 3200 },
  { day: 'Oct 3', revenue: 3800 },
  // ... up to 14 days
];
```

**Features:**
- ✅ Recharts BarChart integration
- ✅ Custom tooltip with currency formatting
- ✅ Gradient blue fill
- ✅ Rounded bar corners
- ✅ Responsive sizing
- ✅ Animation on load

**Customization:**

Change gradient colors:
```jsx
// In the defs section:
<linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
  <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.9} />  {/* Purple */}
  <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.3} />
</linearGradient>
```

Modify bar radius:
```jsx
<Bar
  dataKey="revenue"
  fill="url(#colorRevenue)"
  radius={[12, 12, 0, 0]} {/* ← Change radius */}
/>
```

Update chart title:
```jsx
<h2 className="text-gray-900 font-bold text-lg">Your Chart Title</h2>
```

---

## OccupancyChart Component

**File:** `src/components/OccupancyChart.jsx`

**Purpose:** Display room occupancy breakdown as a donut chart.

**Props:**
```jsx
{
  data: Array<{
    name: string,       // Room type (e.g., "Deluxe Suite")
    value: number,      // Count (e.g., 124)
    color: string       // Hex color (e.g., "#3B82F6")
  }>
}
```

**Example:**
```jsx
import OccupancyChart from './components/OccupancyChart';
import { occupancyData } from './data/mockData';

<OccupancyChart data={occupancyData} />
```

**Data Format:**
```javascript
const occupancyData = [
  { name: 'Deluxe Suite', value: 124, color: '#3B82F6' },
  { name: 'Executive', value: 86, color: '#8B5CF6' },
  { name: 'Standard', value: 38, color: '#EC4899' }
];
```

**Features:**
- ✅ Recharts PieChart with inner radius (donut)
- ✅ Center total count display
- ✅ Color-coded legend
- ✅ Custom tooltip
- ✅ Segment padding
- ✅ Responsive sizing

**Customization:**

Change inner/outer radius:
```jsx
<Pie
  innerRadius={65}  {/* ← Adjust hole size */}
  outerRadius={90}  {/* ← Adjust ring size */}
  paddingAngle={2}
  dataKey="value"
>
```

Modify legend position:
```jsx
// Move legend to bottom:
<div className="flex flex-col"> {/* Was flex-row */}
  {/* Chart on top */}
  {/* Legend below */}
</div>
```

Change center label:
```jsx
<p className="text-3xl font-bold text-gray-900">{total}</p>
<p className="text-xs text-gray-600">YOUR TEXT HERE</p> {/* ← Update */}
```

---

## RecentBookingsTable Component

**File:** `src/components/RecentBookingsTable.jsx`

**Purpose:** Display recent guest bookings in a data table.

**Props:**
```jsx
{
  bookings: Array<{
    id: number,
    guestName: string,        // Guest name
    guestId: string,          // Booking ID
    roomType: string,         // Room type
    dates: string,            // Date range
    total: string,            // Total amount
    status: string,           // Status (uppercase)
    statusColor: string,      // Tailwind classes
    avatar: string            // Avatar initials
  }>
}
```

**Example:**
```jsx
import RecentBookingsTable from './components/RecentBookingsTable';
import { recentBookings } from './data/mockData';

<RecentBookingsTable bookings={recentBookings} />
```

**Data Format:**
```javascript
const recentBookings = [
  {
    id: 1,
    guestName: 'Nada',
    guestId: 'M-20243',
    roomType: 'Deluxe Ocean Suite',
    dates: 'Oct 12 - Oct 18',
    total: '$2,450.00',
    status: 'CHECKED IN',
    statusColor: 'bg-green-100 text-green-700',
    avatar: 'N'
  },
  // ... more bookings
];
```

**Features:**
- ✅ 6-column data table
- ✅ Guest avatars with initials
- ✅ Status badges with color coding
- ✅ Row hover effects
- ✅ Action menu (three dots)
- ✅ Responsive table scroll
- ✅ Professional typography

**Status Colors:**
```javascript
{
  status: 'CHECKED IN',
  statusColor: 'bg-green-100 text-green-700'  // Green
}

{
  status: 'PENDING',
  statusColor: 'bg-blue-100 text-blue-700'    // Blue
}

{
  status: 'VIP',
  statusColor: 'bg-purple-100 text-purple-700' // Purple
}

{
  status: 'CANCELLED',
  statusColor: 'bg-red-100 text-red-700'      // Red
}
```

**Customization:**

Add new column:
```jsx
// Add header:
<th className="px-6 py-3 text-left">
  <span className="text-gray-700 text-xs font-semibold uppercase">
    New Column
  </span>
</th>

// Add cell data:
<td className="px-6 py-4">
  <p className="text-gray-900 text-sm">{booking.newField}</p>
</td>
```

Change row hover color:
```jsx
<tr className="... hover:bg-blue-50 ..."> {/* Change color */}
```

Update "View All" link:
```jsx
<a href="#" className="text-blue-600 hover:text-blue-700 text-sm font-semibold">
  View All Bookings → {/* Update text/link */}
</a>
```

---

## Component Relationship Map

```
Dashboard
├── Sidebar
│   └── navigationItems (from mockData)
├── Header
│   └── userProfile (from mockData)
└── Main Content
    ├── HeroSection
    ├── Grid of MetricCards
    │   └── metricData (from mockData)
    ├── Charts Section
    │   ├── RevenueChart
    │   │   └── revenueChartData (from mockData)
    │   └── OccupancyChart
    │       └── occupancyData (from mockData)
    └── RecentBookingsTable
        └── recentBookings (from mockData)
```

---

## Icon Names Reference

Use these names in components that accept `icon` prop:

```javascript
// Available in iconMap
'TrendingUp'      // ↑ Upward arrow
'TrendingDown'    // ↓ Downward arrow
'Calendar'        // 📅 Calendar
'Home'            // 🏠 Home/Rooms
'DollarSign'      // 💵 Currency
```

To add more icons:
1. Import from lucide-react
2. Add to iconMap in component
3. Use name in data

Example:
```jsx
import { Plus, Users, Settings } from 'lucide-react';

const iconMap = {
  Plus: Plus,
  Users: Users,
  Settings: Settings,
  // ... existing icons
};
```

---

## Styling Reference

All components use Tailwind CSS classes. Common patterns:

```jsx
// Spacing
p-4     // Padding 1rem
m-4     // Margin 1rem
gap-4   // Grid/Flex gap 1rem

// Colors
bg-white       // Background white
text-gray-900  // Dark text
text-blue-600  // Accent color

// Typography
text-sm        // Small (14px)
text-lg        // Large (18px)
font-semibold  // Bold text
font-medium    // Semi-bold

// Borders
border border-gray-100     // Subtle border
rounded-xl                 // Rounded corners
rounded-2xl                // More rounded

// Effects
shadow-sm          // Subtle shadow
hover:shadow-md    // Hover shadow
transition-colors  // Smooth color transition
```

---

## Common Tasks

### Change a metric value
```jsx
// In mockData.js
export const metricData = [
  {
    title: 'Total Revenue',
    value: '$999,999.00', // ← Change this
  },
];
```

### Add a new booking
```jsx
// In mockData.js
export const recentBookings = [
  // ... existing bookings
  {
    id: 5,
    guestName: 'New Guest',
    guestId: 'M-99999',
    roomType: 'Suite Type',
    dates: 'Date Range',
    total: '$0.00',
    status: 'PENDING',
    statusColor: 'bg-blue-100 text-blue-700',
    avatar: 'NG'
  }
];
```

### Change color scheme
```jsx
// In tailwind.config.js
colors: {
  primary: '#YOUR-COLOR',
}

// In components, update class references:
// bg-blue-600 → bg-primary
```

---

**For more details, see [ARCHITECTURE.md](ARCHITECTURE.md)**
