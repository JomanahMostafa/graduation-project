from django.shortcuts import render
from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action, permission_classes
from rest_framework.response import Response
from django.utils.dateparse import parse_date
from django.db.models import Q
from django.utils import timezone
from .models import Room
from .serializers import RoomSerializer
from bookings.models import Booking


class RoomViewSet(viewsets.ModelViewSet):
    """ViewSet for managing rooms"""
    queryset = Room.objects.all().order_by('number')
    # Default permissions are authenticated; override per action for public read
    permission_classes = [permissions.IsAuthenticated]
    lookup_field = 'number'
    search_fields = ['number', 'type', 'description']
    
    def get_serializer_class(self):
        return RoomSerializer
    
    def perform_create(self, serializer):
        """Automatically assign tenant when creating a room."""
        tenant = getattr(self.request, 'tenant', None)
        serializer.save(tenant=tenant)
    
    def get_permissions(self):
        # Allow unauthenticated access to safe read-only endpoints used by the public site
        public_actions = ['list', 'retrieve', 'available', 'availability_calendar']
        if self.action in public_actions and self.request.method in ['GET']:
            return [permissions.AllowAny()]
        return super().get_permissions()
    
    def get_queryset(self):
        queryset = Room.objects.all()

        # Multi-tenant isolation: filter by the requesting user's tenant
        tenant = getattr(self.request, 'tenant', None)
        if tenant:
            queryset = queryset.filter(tenant=tenant)
        
        # Filter by status
        status_filter = self.request.query_params.get('status', None)
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        # Filter by type
        room_type = self.request.query_params.get('type', None)
        if room_type:
            queryset = queryset.filter(type=room_type)
        
        # Filter by floor
        floor = self.request.query_params.get('floor', None)
        if floor:
            queryset = queryset.filter(floor=floor)
        
        # Filter by capacity
        min_capacity = self.request.query_params.get('min_capacity', None)
        if min_capacity:
            queryset = queryset.filter(capacity__gte=min_capacity)
        
        # Filter by amenities
        amenities = self.request.query_params.get('amenities', None)
        if amenities:
            amenities_list = amenities.split(',')
            for amenity in amenities_list:
                queryset = queryset.filter(amenities__icontains=amenity.strip())
        
        return queryset.order_by('number')
    
    @action(detail=False, methods=['get'])
    def available(self, request):
        """Get rooms available for specific dates and guest count"""
        check_in_str = request.query_params.get('check_in')
        check_out_str = request.query_params.get('check_out')
        guests = request.query_params.get('guests', 1)
        
        if not check_in_str or not check_out_str:
            return Response({
                'error': 'check_in and check_out dates are required'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            check_in = parse_date(check_in_str)
            check_out = parse_date(check_out_str)
            guests = int(guests)
        except (ValueError, TypeError):
            return Response({
                'error': 'Invalid date format or guest count'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        if check_in >= check_out:
            return Response({
                'error': 'Check-out date must be after check-in date'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Get rooms that can accommodate the guest count regardless of current transient status
        # Exclude hard blocks like maintenance or out_of_order, but allow 'cleaning' rooms
        suitable_rooms = self.get_queryset().filter(
            capacity__gte=guests
        ).exclude(status__in=['maintenance', 'out_of_order']).order_by('number')
        
        # Find rooms that are NOT booked during the requested period
        conflicting_bookings = Booking.objects.filter(
            Q(check_in__lt=check_out) & Q(check_out__gt=check_in),
            status__in=['confirmed', 'checked_in', 'pending']  # Exclude cancelled
        ).values_list('room_id', flat=True)
        
        # Filter out rooms with conflicting bookings
        available_rooms = suitable_rooms.exclude(id__in=conflicting_bookings)
        
        serializer = RoomSerializer(available_rooms, many=True)
        
        return Response({
            'results': serializer.data,
            'check_in': check_in_str,
            'check_out': check_out_str,
            'guests': guests,
            'total_available': len(serializer.data),
            'total_suitable': suitable_rooms.count(),
            'conflicting_rooms': len(conflicting_bookings)
        })
    
    @action(detail=True, methods=['get'])
    def availability_calendar(self, request, pk=None):
        """Get booking calendar for a specific room"""
        room = self.get_object()
        start_date_str = request.query_params.get('start_date')
        end_date_str = request.query_params.get('end_date')
        
        # Default to current month if no dates provided
        if not start_date_str:
            start_date = timezone.now().date().replace(day=1)
        else:
            start_date = parse_date(start_date_str)
            
        if not end_date_str:
            # End of current month + 1 month
            next_month = start_date.replace(day=28) + timezone.timedelta(days=4)
            end_date = next_month - timezone.timedelta(days=next_month.day)
        else:
            end_date = parse_date(end_date_str)
        
        # Get bookings for this room in the date range
        bookings = Booking.objects.filter(
            room=room,
            check_in__lte=end_date,
            check_out__gte=start_date
        ).exclude(status='cancelled').order_by('check_in')
        
        booking_data = []
        for booking in bookings:
            booking_data.append({
                'id': booking.id,
                'booking_reference': booking.booking_reference,
                'guest_name': f"{booking.guest.first_name} {booking.guest.last_name}",
                'check_in': booking.check_in.isoformat(),
                'check_out': booking.check_out.isoformat(),
                'status': booking.status,
                'status_display': booking.get_status_display(),
                'nights': (booking.check_out - booking.check_in).days
            })
        
        return Response({
            'room': RoomSerializer(room).data,
            'start_date': start_date.isoformat(),
            'end_date': end_date.isoformat(),
            'bookings': booking_data,
            'total_bookings': len(booking_data)
        })
    
    @action(detail=False, methods=['post'])
    def check_availability(self, request):
        """Check if a specific room is available for given dates"""
        room_id = request.data.get('room_id')
        check_in_str = request.data.get('check_in')
        check_out_str = request.data.get('check_out')
        exclude_booking_id = request.data.get('exclude_booking_id')  # For editing existing bookings
        
        if not all([room_id, check_in_str, check_out_str]):
            return Response({
                'error': 'room_id, check_in, and check_out are required'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            room = self.get_queryset().get(id=room_id)
            check_in = parse_date(check_in_str)
            check_out = parse_date(check_out_str)
        except (Room.DoesNotExist, ValueError, TypeError):
            return Response({
                'error': 'Invalid room ID or date format'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Check for conflicting bookings
        conflicts = Booking.objects.filter(
            Q(check_in__lt=check_out) & Q(check_out__gt=check_in),
            room=room,
            status__in=['confirmed', 'checked_in', 'pending']
        )
        
        # Exclude current booking if editing
        if exclude_booking_id:
            conflicts = conflicts.exclude(id=exclude_booking_id)
        
        is_available = not conflicts.exists()
        
        conflict_details = []
        if conflicts.exists():
            for conflict in conflicts:
                conflict_details.append({
                    'booking_id': conflict.id,
                    'booking_reference': conflict.booking_reference,
                    'guest_name': f"{conflict.guest.first_name} {conflict.guest.last_name}",
                    'check_in': conflict.check_in.isoformat(),
                    'check_out': conflict.check_out.isoformat(),
                    'status': conflict.status
                })
        
        return Response({
            'available': is_available,
            'room': RoomSerializer(room).data,
            'check_in': check_in_str,
            'check_out': check_out_str,
            'conflicts': conflict_details,
            'message': 'Room is available' if is_available else f'Room has {len(conflict_details)} conflicting booking(s)'
        })
    
    @action(detail=True, methods=['post'])
    def change_status(self, request, pk=None):
        """Change room status"""
        room = self.get_object()
        new_status = request.data.get('status')
        
        if new_status not in dict(Room.STATUS_CHOICES):
            return Response(
                {'error': 'Invalid status'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Check if room can be changed to this status
        if new_status == 'occupied':
            # Check if there's an active booking
            active_booking = Booking.objects.filter(
                room=room,
                status='checked_in',
                check_in__lte=timezone.now().date(),
                check_out__gte=timezone.now().date()
            ).exists()
            
            if not active_booking:
                return Response(
                    {'error': 'Cannot mark room as occupied without active booking'}, 
                    status=status.HTTP_400_BAD_REQUEST
                )
        
        room.status = new_status
        room.save()
        
        serializer = self.get_serializer(room)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def stats(self, request):
        """Get room statistics"""
        tenant = getattr(request, 'tenant', None)

        def rqs():
            qs = Room.objects.all()
            return qs.filter(tenant=tenant) if tenant else qs

        total_rooms = rqs().count()
        available_rooms = rqs().filter(status='available').count()
        occupied_rooms = rqs().filter(status='occupied').count()
        maintenance_rooms = rqs().filter(status='maintenance').count()
        cleaning_rooms = rqs().filter(status='cleaning').count()
        
        # Current occupancy based on today's bookings
        today = timezone.now().date()
        bqs = Booking.objects.all()
        if tenant:
            bqs = bqs.filter(tenant=tenant)
        current_bookings = bqs.filter(
            check_in__lte=today,
            check_out__gt=today,
            status__in=['confirmed', 'checked_in']
        ).count()
        
        occupancy_rate = (current_bookings / total_rooms * 100) if total_rooms > 0 else 0
        
        return Response({
            'total_rooms': total_rooms,
            'available_rooms': available_rooms,
            'occupied_rooms': occupied_rooms,
            'maintenance_rooms': maintenance_rooms,
            'cleaning_rooms': cleaning_rooms,
            'current_bookings': current_bookings,
            'occupancy_rate': round(occupancy_rate, 2)
        })
