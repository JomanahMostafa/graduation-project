// Mock data aligned with Grand Plaza Digital Concierge dashboard reference

export const metricData = [
  {
    id: 1,
    title: 'Total Revenue',
    countUp: 128430,
    countUpFormat: 'currency',
    growth: '+12.5%',
    trend: 'up',
    icon: 'CreditCard',
    iconBg: 'bg-blue-50',
    iconColor: 'text-[#0052CC]'
  },
  {
    id: 2,
    title: 'Active Bookings',
    countUp: 1240,
    countUpFormat: 'integer',
    growth: '+8.2%',
    trend: 'up',
    icon: 'Calendar',
    iconBg: 'bg-purple-50',
    iconColor: 'text-purple-600'
  },
  {
    id: 3,
    title: 'Occupancy Rate',
    countUp: 94.2,
    countUpFormat: 'percent',
    label: 'Optimal',
    trend: 'neutral',
    icon: 'Bed',
    iconBg: 'bg-emerald-50',
    iconColor: 'text-emerald-600'
  },
  {
    id: 4,
    title: 'Avg. Daily Rate',
    countUp: 312.5,
    countUpFormat: 'currency',
    growth: '-2.1%',
    trend: 'down',
    icon: 'Star',
    iconBg: 'bg-orange-50',
    iconColor: 'text-orange-500'
  }
];

export const revenueChartData = [
  { day: 'Oct 1', current: 4200, previous: 3600 },
  { day: 'Oct 2', current: 3800, previous: 3100 },
  { day: 'Oct 3', current: 4000, previous: 3400 },
  { day: 'Oct 4', current: 4500, previous: 3900 },
  { day: 'Oct 5', current: 3900, previous: 3500 },
  { day: 'Oct 6', current: 4300, previous: 3700 },
  { day: 'Oct 7', current: 4100, previous: 3600 },
  { day: 'Oct 8', current: 4700, previous: 4000 },
  { day: 'Oct 9', current: 4400, previous: 3900 },
  { day: 'Oct 10', current: 4000, previous: 3600 },
  { day: 'Oct 11', current: 4800, previous: 4100 },
  { day: 'Oct 12', current: 4600, previous: 4000 },
  { day: 'Oct 13', current: 4300, previous: 3800 },
  { day: 'Oct 14', current: 5400, previous: 4200 }
];

export const occupancyData = [
  { name: 'Deluxe Suite', value: 124, color: '#2563EB' },
  { name: 'Executive', value: 86, color: '#7C3AED' },
  { name: 'Standard', value: 38, color: '#CBD5E1' }
];

export const recentBookings = [
  {
    id: 1,
    guestName: 'Nada',
    guestId: 'M-20243',
    roomType: 'Deluxe Ocean Suite',
    dates: 'Oct 12 - Oct 18',
    total: '$2,450.00',
    status: 'CHECKED IN',
    statusVariant: 'checked-in',
    avatar: 'N',
    image: '/images/Guest.png'
  },
  {
    id: 2,
    guestName: 'Jomanah',
    guestId: 'M-20241',
    roomType: 'Executive King',
    dates: 'Oct 14 - Oct 16',
    total: '$980.00',
    status: 'PENDING',
    statusVariant: 'pending',
    avatar: 'J',
    image: '/images/Guest (1).png'
  },
  {
    id: 3,
    guestName: 'Donia',
    guestId: 'M-20242',
    roomType: 'Penthouse Loft',
    dates: 'Oct 14 - Oct 20',
    total: '$5,200.00',
    status: 'VIP',
    statusVariant: 'vip',
    avatar: 'D',
    image: '/images/Guest (2).png'
  },
  {
    id: 4,
    guestName: 'Nour',
    guestId: 'M-20382',
    roomType: 'Standard Twin',
    dates: 'Oct 15 - Oct 17',
    total: '$450.00',
    status: 'CANCELLED',
    statusVariant: 'cancelled',
    avatar: 'N',
    image: null
  }
];

export const userProfile = {
  name: 'Farid Ahmed',
  role: 'General Manager',
  avatar: 'FA',
  avatarUrl: '/images/farid-ahmed.png'
};
