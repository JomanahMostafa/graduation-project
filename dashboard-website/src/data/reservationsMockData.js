export const reservations = [
  {
    id: 8829,
    guest: { name: 'Nada',    ref: 'Reservation #8829', image: '/images/Guest.png',      initials: 'N' },
    room:  { number: '402',   type: 'Executive Suite' },
    checkIn: 'Oct 12', checkOut: 'Oct 15',
    amount: '$1,240.00', paymentStatus: 'Paid',
    status: 'CHECKED-IN', statusVariant: 'checked-in',
  },
  {
    id: 8834,
    guest: { name: 'Jomanah', ref: 'Reservation #8834', image: '/images/Guest (1).png', initials: 'J' },
    room:  { number: '105',   type: 'Deluxe King' },
    checkIn: 'Oct 14', checkOut: 'Oct 20',
    amount: '$2,800.00', paymentStatus: 'Pending',
    status: 'CONFIRMED', statusVariant: 'confirmed',
  },
  {
    id: 8831,
    guest: { name: 'Donia',   ref: 'Reservation #8831', image: '/images/Guest (2).png', initials: 'D' },
    room:  { number: '210',   type: 'Ocean View Double' },
    checkIn: 'Oct 13', checkOut: 'Oct 16',
    amount: '$950.00', paymentStatus: 'Invoiced',
    status: 'PENDING', statusVariant: 'pending',
  },
  {
    id: 8812,
    guest: { name: 'Nour',    ref: 'Reservation #8812', image: '/images/farid-ahmed.png', initials: 'N' },
    room:  { number: '308',   type: 'Standard Queen' },
    checkIn: 'Oct 11', checkOut: 'Oct 12',
    amount: '$320.00', paymentStatus: 'Refunded',
    status: 'CANCELLED', statusVariant: 'cancelled',
  },
];
