"""
Tools the AI assistant can call to read live hotel data.

Every tool takes a ``tenant`` as its first argument and returns a JSON-serialisable
result. All queries are filtered by that tenant, so the assistant can never see
another hotel's data. The query logic mirrors the existing dashboard / analytics
endpoints (dashboardapi/views.py, analytics/views.py).

``TOOL_SCHEMAS`` is the list of function definitions handed to Groq (OpenAI-style
function-calling format). ``TOOL_REGISTRY`` maps each tool name to its implementation.
"""
from datetime import datetime, timedelta
from decimal import Decimal

from django.utils import timezone
from django.db.models import Count, Q, Sum


def _qs(model, tenant):
    """Tenant-scoped base queryset."""
    if tenant:
        return model.objects.filter(tenant=tenant)
    return model.objects.all()


# ── Tool implementations ────────────────────────────────────────────────────

def get_dashboard_overview(tenant):
    """Top-level KPIs: rooms, today's guest activity, housekeeping, today's revenue."""
    from rooms.models import Room
    from bookings.models import Booking
    from housekeeping.models import Task

    today = timezone.now().date()
    rooms = _qs(Room, tenant)
    bookings = _qs(Booking, tenant)
    tasks = _qs(Task, tenant)

    total_rooms = rooms.count()
    occupied = rooms.filter(status='occupied').count()
    occupancy_rate = round(occupied / total_rooms * 100, 2) if total_rooms else 0

    return {
        'rooms': {
            'total': total_rooms,
            'occupied': occupied,
            'available': rooms.filter(status='available').count(),
            'cleaning': rooms.filter(status='cleaning').count(),
            'maintenance': rooms.filter(status='maintenance').count(),
            'occupancy_rate': occupancy_rate,
        },
        'guests': {
            'checked_in_now': bookings.filter(
                status='checked_in', check_in__lte=today, check_out__gte=today
            ).count(),
            'todays_checkins': bookings.filter(
                check_in=today, status__in=['confirmed', 'checked_in']
            ).count(),
            'todays_checkouts': bookings.filter(
                check_out=today, status__in=['checked_in', 'checked_out']
            ).count(),
            'upcoming_arrivals_3d': bookings.filter(
                check_in__range=[today, today + timedelta(days=3)], status='confirmed'
            ).count(),
        },
        'housekeeping': {
            'pending_tasks': tasks.filter(status='pending').count(),
            'overdue_tasks': tasks.filter(
                due_date__lt=timezone.now(),
                status__in=['pending', 'assigned', 'in_progress'],
            ).count(),
        },
        'revenue_today': float(
            bookings.filter(
                created_at__date=today,
                status__in=['confirmed', 'checked_in', 'checked_out'],
            ).aggregate(t=Sum('total_price'))['t'] or 0
        ),
    }


def get_room_stats(tenant):
    """Room counts by status and a breakdown by room type."""
    from rooms.models import Room

    rooms = _qs(Room, tenant)
    total = rooms.count()
    occupied = rooms.filter(status='occupied').count()
    by_type = list(
        rooms.values('type').annotate(
            total=Count('id'),
            occupied=Count('id', filter=Q(status='occupied')),
            available=Count('id', filter=Q(status='available')),
        ).order_by('type')
    )
    return {
        'total': total,
        'occupied': occupied,
        'available': rooms.filter(status='available').count(),
        'cleaning': rooms.filter(status='cleaning').count(),
        'maintenance': rooms.filter(status='maintenance').count(),
        'out_of_order': rooms.filter(status='out_of_order').count(),
        'occupancy_rate': round(occupied / total * 100, 2) if total else 0,
        'by_type': by_type,
    }


def list_rooms(tenant, status=None, type=None, limit=50):
    """List individual rooms, optionally filtered by status and/or type."""
    from rooms.models import Room

    rooms = _qs(Room, tenant)
    if status:
        rooms = rooms.filter(status=status)
    if type:
        rooms = rooms.filter(type=type)
    rooms = rooms.order_by('number')[: int(limit)]
    return [
        {
            'number': r.number,
            'type': r.type,
            'floor': r.floor,
            'status': r.status,
            'price': float(r.price) if r.price is not None else None,
            'capacity': r.capacity,
        }
        for r in rooms
    ]


def get_revenue_summary(tenant, period='all'):
    """
    Revenue totals (rooms + services + invoice items).

    ``period`` is one of: 'today', 'month', 'all' (default).
    """
    from bookings.models import Booking
    from services.models import BookingService
    from invoices.models import BookingInvoiceItem

    now = timezone.now()
    if period == 'today':
        start = now.replace(hour=0, minute=0, second=0, microsecond=0)
    elif period == 'month':
        start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    else:
        start = None

    valid = ['confirmed', 'checked_in', 'checked_out']

    bookings = Booking.objects.filter(status__in=valid)
    if tenant:
        bookings = bookings.filter(tenant=tenant)
    if start:
        bookings = bookings.filter(created_at__gte=start)
    room_revenue = bookings.aggregate(t=Sum('total_price'))['t'] or Decimal('0.00')

    svc = BookingService.objects.filter(
        booking__status__in=valid, status__in=['confirmed', 'completed']
    )
    if tenant:
        svc = svc.filter(booking__tenant=tenant)
    if start:
        svc = svc.filter(added_at__gte=start)
    services_revenue = svc.aggregate(t=Sum('total_price'))['t'] or Decimal('0.00')

    items = BookingInvoiceItem.objects.filter(booking__status__in=valid)
    if tenant:
        items = items.filter(booking__tenant=tenant)
    if start:
        items = items.filter(added_at__gte=start)
    items_revenue = items.aggregate(t=Sum('total_price'))['t'] or Decimal('0.00')

    total = room_revenue + services_revenue + items_revenue
    booking_count = bookings.count()
    return {
        'period': period,
        'total_revenue': float(total),
        'room_revenue': float(room_revenue),
        'services_revenue': float(services_revenue),
        'items_revenue': float(items_revenue),
        'booking_count': booking_count,
        'average_booking_value': float(room_revenue / booking_count) if booking_count else 0,
    }


def get_occupancy(tenant, start_date=None, end_date=None):
    """Average occupancy rate over a date range (defaults to the last 30 days)."""
    from rooms.models import Room
    from bookings.models import Booking

    try:
        end = (
            datetime.strptime(end_date, '%Y-%m-%d').date()
            if end_date else timezone.now().date()
        )
        start = (
            datetime.strptime(start_date, '%Y-%m-%d').date()
            if start_date else end - timedelta(days=29)
        )
    except ValueError:
        return {'error': 'Invalid date format. Use YYYY-MM-DD.'}

    total_rooms = (_qs(Room, tenant)).count()
    bookings = _qs(Booking, tenant)

    rates = []
    current = start
    while current <= end:
        occupied = bookings.filter(
            status__in=['confirmed', 'checked_in', 'checked_out'],
            check_in__lte=current,
            check_out__gt=current,
        ).count()
        rates.append(round(occupied / total_rooms * 100, 2) if total_rooms else 0)
        current += timedelta(days=1)

    avg = round(sum(rates) / len(rates), 2) if rates else 0
    return {
        'start_date': start.isoformat(),
        'end_date': end.isoformat(),
        'total_rooms': total_rooms,
        'average_occupancy_rate': avg,
        'peak_occupancy_rate': max(rates) if rates else 0,
        'lowest_occupancy_rate': min(rates) if rates else 0,
    }


def search_bookings(tenant, status=None, guest_name=None, date_from=None, date_to=None, limit=10):
    """Search bookings by status, guest name, and/or check-in date range."""
    from bookings.models import Booking

    bookings = _qs(Booking, tenant).select_related('guest', 'room')
    if status:
        bookings = bookings.filter(status=status)
    if guest_name:
        bookings = bookings.filter(
            Q(guest__first_name__icontains=guest_name)
            | Q(guest__last_name__icontains=guest_name)
        )
    if date_from:
        bookings = bookings.filter(check_in__gte=date_from)
    if date_to:
        bookings = bookings.filter(check_in__lte=date_to)

    bookings = bookings.order_by('-check_in')[: int(limit)]
    return [
        {
            'reference': b.booking_reference,
            'guest': b.guest.full_name if b.guest else None,
            'room': b.room.number if b.room else None,
            'check_in': b.check_in.isoformat() if b.check_in else None,
            'check_out': b.check_out.isoformat() if b.check_out else None,
            'nights': b.nights,
            'status': b.status,
            'payment_status': b.payment_status,
            'total_price': float(b.total_price) if b.total_price is not None else None,
        }
        for b in bookings
    ]


def get_guest_stats(tenant):
    """Overall guest counts."""
    from guests.models import Guest

    guests = _qs(Guest, tenant)
    return {
        'total_guests': guests.count(),
        'vip_guests': guests.filter(is_vip=True).count(),
        'blacklisted_guests': guests.filter(is_blacklisted=True).count(),
    }


def search_guests(tenant, query, limit=10):
    """Search guests by name, email, or phone."""
    from guests.models import Guest

    guests = _qs(Guest, tenant).filter(
        Q(first_name__icontains=query)
        | Q(last_name__icontains=query)
        | Q(email__icontains=query)
        | Q(phone__icontains=query)
    ).order_by('first_name')[: int(limit)]
    return [
        {
            'name': g.full_name,
            'email': g.email,
            'phone': g.phone,
            'nationality': g.nationality,
            'is_vip': g.is_vip,
            'is_blacklisted': g.is_blacklisted,
        }
        for g in guests
    ]


def get_housekeeping_tasks(tenant, status=None, limit=20):
    """List housekeeping tasks, optionally filtered by status, plus counts."""
    from housekeeping.models import Task

    tasks = _qs(Task, tenant).select_related('room')
    counts = {
        'pending': tasks.filter(status='pending').count(),
        'in_progress': tasks.filter(status='in_progress').count(),
        'completed': tasks.filter(status='completed').count(),
        'overdue': tasks.filter(
            due_date__lt=timezone.now(),
            status__in=['pending', 'assigned', 'in_progress'],
        ).count(),
    }
    if status:
        tasks = tasks.filter(status=status)
    tasks = tasks.order_by('due_date')[: int(limit)]
    return {
        'counts': counts,
        'tasks': [
            {
                'title': t.title,
                'type': t.type,
                'priority': t.priority,
                'status': t.status,
                'room': t.room.number if t.room else None,
                'due_date': t.due_date.isoformat() if t.due_date else None,
            }
            for t in tasks
        ],
    }


# ── Registry + schemas handed to the model ──────────────────────────────────

TOOL_REGISTRY = {
    'get_dashboard_overview': get_dashboard_overview,
    'get_room_stats': get_room_stats,
    'list_rooms': list_rooms,
    'get_revenue_summary': get_revenue_summary,
    'get_occupancy': get_occupancy,
    'search_bookings': search_bookings,
    'get_guest_stats': get_guest_stats,
    'search_guests': search_guests,
    'get_housekeeping_tasks': get_housekeeping_tasks,
}

TOOL_SCHEMAS = [
    {
        'type': 'function',
        'function': {
            'name': 'get_dashboard_overview',
            'description': (
                'High-level snapshot of the hotel right now: room counts by status & '
                'occupancy rate, today\'s check-ins/check-outs, guests currently in-house, '
                'upcoming arrivals, housekeeping task counts, and today\'s revenue. '
                'Use this for broad "how is the hotel doing" questions.'
            ),
            'parameters': {'type': 'object', 'properties': {}},
        },
    },
    {
        'type': 'function',
        'function': {
            'name': 'get_room_stats',
            'description': 'Room totals and counts by status, plus a breakdown by room type.',
            'parameters': {'type': 'object', 'properties': {}},
        },
    },
    {
        'type': 'function',
        'function': {
            'name': 'list_rooms',
            'description': 'List individual rooms with their number, type, floor, status and price.',
            'parameters': {
                'type': 'object',
                'properties': {
                    'status': {
                        'type': 'string',
                        'description': 'Filter by status',
                        'enum': ['available', 'occupied', 'cleaning', 'maintenance', 'out_of_order'],
                    },
                    'type': {
                        'type': 'string',
                        'description': 'Filter by room type (e.g. single, double, suite)',
                    },
                    'limit': {'type': 'integer', 'description': 'Max rooms to return (default 50)'},
                },
            },
        },
    },
    {
        'type': 'function',
        'function': {
            'name': 'get_revenue_summary',
            'description': (
                'Revenue totals broken down into room, services and invoice-item revenue, '
                'for a given period.'
            ),
            'parameters': {
                'type': 'object',
                'properties': {
                    'period': {
                        'type': 'string',
                        'description': 'Time window for revenue',
                        'enum': ['today', 'month', 'all'],
                    },
                },
            },
        },
    },
    {
        'type': 'function',
        'function': {
            'name': 'get_occupancy',
            'description': (
                'Average / peak / lowest occupancy rate over a date range. '
                'Dates are YYYY-MM-DD. Defaults to the last 30 days.'
            ),
            'parameters': {
                'type': 'object',
                'properties': {
                    'start_date': {'type': 'string', 'description': 'Start date YYYY-MM-DD'},
                    'end_date': {'type': 'string', 'description': 'End date YYYY-MM-DD'},
                },
            },
        },
    },
    {
        'type': 'function',
        'function': {
            'name': 'search_bookings',
            'description': 'Find bookings filtered by status, guest name, and/or check-in date range.',
            'parameters': {
                'type': 'object',
                'properties': {
                    'status': {
                        'type': 'string',
                        'enum': ['pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled', 'no_show'],
                    },
                    'guest_name': {'type': 'string', 'description': 'Part of the guest first or last name'},
                    'date_from': {'type': 'string', 'description': 'Earliest check-in date YYYY-MM-DD'},
                    'date_to': {'type': 'string', 'description': 'Latest check-in date YYYY-MM-DD'},
                    'limit': {'type': 'integer', 'description': 'Max bookings to return (default 10)'},
                },
            },
        },
    },
    {
        'type': 'function',
        'function': {
            'name': 'get_guest_stats',
            'description': 'Total number of guests, plus VIP and blacklisted counts.',
            'parameters': {'type': 'object', 'properties': {}},
        },
    },
    {
        'type': 'function',
        'function': {
            'name': 'search_guests',
            'description': 'Search guests by name, email or phone.',
            'parameters': {
                'type': 'object',
                'properties': {
                    'query': {'type': 'string', 'description': 'Name, email or phone to search for'},
                    'limit': {'type': 'integer', 'description': 'Max guests to return (default 10)'},
                },
                'required': ['query'],
            },
        },
    },
    {
        'type': 'function',
        'function': {
            'name': 'get_housekeeping_tasks',
            'description': 'Housekeeping task counts (pending/in-progress/completed/overdue) and a task list.',
            'parameters': {
                'type': 'object',
                'properties': {
                    'status': {
                        'type': 'string',
                        'enum': ['pending', 'assigned', 'in_progress', 'completed', 'on_hold', 'cancelled', 'failed'],
                    },
                    'limit': {'type': 'integer', 'description': 'Max tasks to return (default 20)'},
                },
            },
        },
    },
]
