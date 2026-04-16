from django.shortcuts import render
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.utils import timezone
from datetime import datetime, timedelta
from bookings.models import Booking
from rooms.models import Room
from django.db.models import Q


# Create your views here.


@api_view(['GET'])
@permission_classes([])
def calendar_feed(request):
    """
    Calendar API endpoint that returns bookings for FullCalendar
    Returns bookings per room as JSON feed
    """
    # Get date range from query parameters
    start_date = request.GET.get('start')
    end_date = request.GET.get('end')
    room_id = request.GET.get('room_id')
    
    # Default to current month if no dates provided
    if not start_date:
        start_date = timezone.now().date().replace(day=1)
    else:
        start_date = datetime.fromisoformat(start_date.replace('Z', '')).date()
    
    if not end_date:
        # End of current month + 1 month
        next_month = start_date.replace(day=28) + timedelta(days=4)
        end_date = next_month - timedelta(days=next_month.day)
    else:
        end_date = datetime.fromisoformat(end_date.replace('Z', '')).date()
    
    # Build query
    bookings_query = Booking.objects.filter(
        Q(check_in__lte=end_date) & Q(check_out__gte=start_date)
    ).exclude(status='cancelled').select_related('room', 'guest')
    
    # Filter by room if specified
    if room_id:
        bookings_query = bookings_query.filter(room_id=room_id)
    
    # Prepare calendar events
    events = []
    
    for booking in bookings_query:
        # Determine event color based on status
        color_map = {
            'pending': '#ffc107',      # Warning yellow
            'confirmed': '#28a745',    # Success green
            'checked_in': '#007bff',   # Primary blue
            'checked_out': '#6c757d',  # Secondary gray
            'no_show': '#dc3545',      # Danger red
        }
        
        guest_name = f"{booking.guest.first_name} {booking.guest.last_name}".strip()
        
        events.append({
            'id': booking.id,
            'title': f"Room {booking.room.number} - {guest_name}",
            'start': booking.check_in.isoformat(),
            'end': booking.check_out.isoformat(),
            'color': color_map.get(booking.status, '#6c757d'),
            'textColor': '#ffffff',
            'extendedProps': {
                'bookingId': booking.id,
                'booking_reference': booking.booking_reference,
                'guest_name': guest_name,
                'guest_phone': booking.guest.phone,
                'roomNumber': booking.room.number,
                'room_number': booking.room.number,
                'room_type': booking.room.get_type_display(),
                'status': booking.get_status_display(),
                'payment_status': booking.get_payment_status_display(),
                'totalAmount': float(booking.total_price),
                'num_adults': booking.num_adults,
                'num_children': booking.num_children,
                'special_requests': booking.special_requests,
                'notes': booking.notes,
                'nights': (booking.check_out - booking.check_in).days,
            }
        })
    
    return Response(events)


@api_view(['GET'])
@permission_classes([])
def room_timeline(request):
    """
    Room timeline view for horizontal calendar display
    Returns rooms with their bookings for timeline view
    """
    # Get date range from query parameters
    start_date = request.GET.get('start')
    end_date = request.GET.get('end')
    
    # Default to current month if no dates provided
    if not start_date:
        start_date = timezone.now().date()
    else:
        start_date = datetime.fromisoformat(start_date.replace('Z', '')).date()
    
    if not end_date:
        end_date = start_date + timedelta(days=30)
    else:
        end_date = datetime.fromisoformat(end_date.replace('Z', '')).date()
    
    # Get all rooms
    rooms = Room.objects.all().order_by('number')
    
    timeline_data = []
    
    for room in rooms:
        # Get bookings for this room in the date range
        bookings = Booking.objects.filter(
            room=room,
            check_in__lte=end_date,
            check_out__gte=start_date
        ).exclude(status='cancelled').order_by('check_in')
        
        room_bookings = []
        for booking in bookings:
            room_bookings.append({
                'id': booking.id,
                'booking_reference': booking.booking_reference,
                'guest_name': booking.guest.display_name,
                'check_in': booking.check_in.isoformat(),
                'check_out': booking.check_out.isoformat(),
                'status': booking.status,
                'status_display': booking.get_status_display(),
                'payment_status': booking.payment_status,
                'total_price': float(booking.total_price),
                'nights': booking.nights
            })
        
        timeline_data.append({
            'room_id': room.id,
            'room_number': room.number,
            'room_type': room.get_type_display(),
            'room_status': room.status,
            'room_status_display': room.get_status_display(),
            'capacity': room.capacity,
            'price': float(room.price),
            'bookings': room_bookings
        })
    
    return Response({
        'start_date': start_date.isoformat(),
        'end_date': end_date.isoformat(),
        'rooms': timeline_data
    })
