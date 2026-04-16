from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.utils import timezone
from django.db.models import Count, Q
from rooms.models import Room
from bookings.models import Booking
from guests.models import Guest
from housekeeping.models import Task


@api_view(['GET'])
@permission_classes([])
def dashboard_stats(request):
    """
    Dashboard API endpoint that returns hotel statistics
    """
    today = timezone.now().date()
    
    # Room statistics
    total_rooms = Room.objects.count()
    occupied_rooms = Room.objects.filter(status='occupied').count()
    available_rooms = Room.objects.filter(status='available').count()
    cleaning_rooms = Room.objects.filter(status='cleaning').count()
    maintenance_rooms = Room.objects.filter(status='maintenance').count()
    
    # Guest statistics
    active_guests = Booking.objects.filter(
        status='checked_in',
        check_in__lte=today,
        check_out__gte=today
    ).count()
    
    # Today's check-ins and check-outs
    todays_checkins = Booking.objects.filter(
        check_in=today,
        status__in=['confirmed', 'checked_in']
    ).count()
    
    todays_checkouts = Booking.objects.filter(
        check_out=today,
        status__in=['checked_in', 'checked_out']
    ).count()
    
    # Upcoming arrivals (next 3 days)
    upcoming_arrivals = Booking.objects.filter(
        check_in__range=[today, today + timezone.timedelta(days=3)],
        status='confirmed'
    ).count()
    
    # Housekeeping tasks
    pending_tasks = Task.objects.filter(status='pending').count()
    overdue_tasks = Task.objects.filter(
        due_date__lt=timezone.now(),
        status__in=['pending', 'assigned', 'in_progress']
    ).count()
    
    # Revenue statistics (basic)
    total_bookings_today = Booking.objects.filter(created_at__date=today).count()
    total_revenue_today = sum(
        booking.total_price for booking in 
        Booking.objects.filter(created_at__date=today, status__in=['confirmed', 'checked_in', 'checked_out'])
    )
    
    # Occupancy rate
    occupancy_rate = (occupied_rooms / total_rooms * 100) if total_rooms > 0 else 0
    
    # Room type breakdown
    room_types = Room.objects.values('type').annotate(
        total=Count('id'),
        occupied=Count('id', filter=Q(status='occupied')),
        available=Count('id', filter=Q(status='available'))
    )
    
    return Response({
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
    })
