export const roomsInventory = [
  {
    id: '304',
    number: '304',
    details: 'North Wing • King Bed',
    type: 'Suite',
    typeVariant: 'suite',
    status: 'AVAILABLE',
    statusVariant: 'available',
    floor: '03',
    price: '$450.00',
    image: '/images/room-1.png',
    highlight: false
  },
  {
    id: '212',
    number: '212',
    details: 'East Wing • Queen Bed',
    type: 'Deluxe',
    typeVariant: 'deluxe',
    status: 'OCCUPIED',
    statusVariant: 'occupied',
    floor: '02',
    price: '$320.00',
    image: '/images/room-2.png',
    highlight: true
  },
  {
    id: '115',
    number: '115',
    details: 'South Wing • Twin Beds',
    type: 'Standard',
    typeVariant: 'standard',
    status: 'MAINTENANCE',
    statusVariant: 'maintenance',
    floor: '01',
    price: '$180.00',
    image: '/images/room-3.png',
    highlight: false
  },
  {
    id: '501',
    number: '501',
    details: 'Penthouse • King + Lounge',
    type: 'Deluxe',
    typeVariant: 'deluxe',
    status: 'AVAILABLE',
    statusVariant: 'available',
    floor: '05',
    price: '$290.00',
    image: '/images/room-4.png',
    highlight: false
  }
];

export const roomsSummary = {
  available: 42,
  occupied: 118,
  totalListed: 165,
  pageSize: 4
};
