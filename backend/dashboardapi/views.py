from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.utils import timezone
from django.db.models import Count, Q
from django.core.cache import cache
from rooms.models import Room
from bookings.models import Booking
from guests.models import Guest
from housekeeping.models import Task


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def dashboard_stats(request):
    """
    Dashboard KPI endpoint. Results are cached per tenant for 5 minutes.
    """
    tenant = getattr(request, 'tenant', None)
    tenant_id = tenant.pk if tenant else 'global'
    cache_key = f'dashboard_kpis_{tenant_id}'

    cached = cache.get(cache_key)
    if cached is not None:
        return Response(cached)

    today = timezone.now().date()

    # Determine base querysets scoped to tenant
    def qs(model):
        if tenant:
            return model.objects.filter(tenant=tenant)
        return model.objects.all()
    
    # Room statistics
    total_rooms = qs(Room).count()
    occupied_rooms = qs(Room).filter(status='occupied').count()
    available_rooms = qs(Room).filter(status='available').count()
    cleaning_rooms = qs(Room).filter(status='cleaning').count()
    maintenance_rooms = qs(Room).filter(status='maintenance').count()
    
    # Guest statistics
    active_guests = qs(Booking).filter(
        status='checked_in',
        check_in__lte=today,
        check_out__gte=today
    ).count()
    
    # Today's check-ins and check-outs
    todays_checkins = qs(Booking).filter(
        check_in=today,
        status__in=['confirmed', 'checked_in']
    ).count()
    
    todays_checkouts = qs(Booking).filter(
        check_out=today,
        status__in=['checked_in', 'checked_out']
    ).count()
    
    # Upcoming arrivals (next 3 days)
    upcoming_arrivals = qs(Booking).filter(
        check_in__range=[today, today + timezone.timedelta(days=3)],
        status='confirmed'
    ).count()
    
    # Housekeeping tasks
    pending_tasks = qs(Task).filter(status='pending').count()
    overdue_tasks = qs(Task).filter(
        due_date__lt=timezone.now(),
        status__in=['pending', 'assigned', 'in_progress']
    ).count()
    
    # Revenue statistics (basic)
    total_bookings_today = qs(Booking).filter(created_at__date=today).count()
    total_revenue_today = sum(
        booking.total_price for booking in 
        qs(Booking).filter(created_at__date=today, status__in=['confirmed', 'checked_in', 'checked_out'])
    )
    
    # Occupancy rate
    occupancy_rate = (occupied_rooms / total_rooms * 100) if total_rooms > 0 else 0
    
    # Room type breakdown
    room_types = qs(Room).values('type').annotate(
        total=Count('id'),
        occupied=Count('id', filter=Q(status='occupied')),
        available=Count('id', filter=Q(status='available'))
    )
    
    data = {
        'rooms': {
            'total': total_rooms,
            'occupied': occupied_rooms,
            'available': available_rooms,
            'cleaning': cleaning_rooms,
            'maintenance': maintenance_rooms,
            'occupancy_rate': round(occupancy_rate, 2)
        },
        'guests': {
            'active': active_guests,
            'todays_checkins': todays_checkins,
            'todays_checkouts': todays_checkouts,
            'upcoming_arrivals': upcoming_arrivals
        },
        'housekeeping': {
            'pending_tasks': pending_tasks,
            'overdue_tasks': overdue_tasks
        },
        'revenue': {
            'total_bookings_today': total_bookings_today,
            'total_revenue_today': float(total_revenue_today)
        },
        'room_breakdown': list(room_types),
        'last_updated': timezone.now().isoformat()
    }

    cache.set(cache_key, data, timeout=300)  # 5-minute TTL
    return Response(data)
