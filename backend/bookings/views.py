from django.shortcuts import render
from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action, permission_classes, api_view, permission_classes as drf_permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from django.db.models import Q
from django.utils import timezone
from .models import Booking
from .serializers import (
    BookingSerializer,
    BookingListSerializer,
    BookingCreateSerializer,
    PublicBookingCreateSerializer,
)


class BookingViewSet(viewsets.ModelViewSet):
    """ViewSet for managing bookings"""
    queryset = Booking.objects.all().select_related('guest', 'room').order_by('-created_at')
    permission_classes = [permissions.IsAuthenticated]
    
    def get_serializer_class(self):
        if self.action == 'create':
            return BookingCreateSerializer
        elif self.action == 'list':
            return BookingListSerializer
        return BookingSerializer
    
    def get_queryset(self):
        queryset = super().get_queryset()

        # Multi-tenant isolation
        tenant = getattr(self.request, 'tenant', None)
        if tenant:
            queryset = queryset.filter(tenant=tenant)
        
        # Search functionality
        search = self.request.query_params.get('search', None)
        if search:
            queryset = queryset.filter(
                Q(guest__first_name__icontains=search) |
                Q(guest__last_name__icontains=search) |
                Q(guest__email__icontains=search) |
                Q(room__number__icontains=search) |
                Q(booking_reference__icontains=search) |
                Q(id__icontains=search)
            )
        
        # Status filter
        status_filter = self.request.query_params.get('status', None)
        if status_filter:
            queryset = queryset.filter(status=status_filter)
            
        # Date filters
        check_in_from = self.request.query_params.get('check_in_from', None)
        if check_in_from:
            queryset = queryset.filter(check_in__gte=check_in_from)
            
        check_in_to = self.request.query_params.get('check_in_to', None)
        if check_in_to:
            queryset = queryset.filter(check_in__lte=check_in_to)
        
        return queryset
    
    @action(detail=False, methods=['get'])
    def stats(self, request):
        """Get booking statistics"""
        total_bookings = self.get_queryset().count()
        
        status_breakdown = {}
        for status_choice in Booking.STATUS_CHOICES:
            status_key = status_choice[0]
            count = self.get_queryset().filter(status=status_key).count()
            status_breakdown[status_key] = {
                'count': count,
                'label': status_choice[1]
            }
        
        return Response({
            'total_bookings': total_bookings,
            'status_breakdown': status_breakdown
        })

    def perform_create(self, serializer):
        """Automatically assign tenant and created_by on booking creation."""
        tenant = getattr(self.request, 'tenant', None)
        serializer.save(
            tenant=tenant,
            created_by=self.request.user
        )

    @action(detail=False, methods=['get'])
    def recent(self, request):
        """Get recent bookings"""
        limit = int(request.query_params.get('limit', 5))
        recent_bookings = self.get_queryset().order_by('-created_at')[:limit]
        serializer = BookingListSerializer(recent_bookings, many=True)
        return Response({
            'results': serializer.data,
            'count': len(serializer.data)
        })
    
    @action(detail=False, methods=['post'])
    def auto_update_statuses(self, request):
        """Manually trigger automatic status updates for all bookings"""
        try:
            updated_count = Booking.auto_update_all_statuses()
            return Response({
                'success': True,
                'message': f'Successfully updated {updated_count} booking(s)',
                'updated_count': updated_count,
                'timestamp': timezone.now()
            })
        except Exception as e:
            return Response({
                'success': False,
                'message': f'Error updating booking statuses: {str(e)}'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    @action(detail=True, methods=['patch'])
    def update_status(self, request, pk=None):
        """Update only the status of a specific booking"""
        booking = self.get_object()
        new_status = request.data.get('status')
        
        if not new_status:
            return Response({
                'error': 'Status is required'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Validate status
        valid_statuses = [choice[0] for choice in Booking.STATUS_CHOICES]
        if new_status not in valid_statuses:
            return Response({
                'error': f'Invalid status. Valid options: {valid_statuses}'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        old_status = booking.status
        booking.status = new_status
        
        # Update timestamps based on status change
        now = timezone.now()
        if new_status == 'checked_in' and old_status != 'checked_in':
            booking.actual_check_in = now
        elif new_status == 'checked_out' and old_status != 'checked_out':
            booking.actual_check_out = now
        
        booking.save()
        
        serializer = self.get_serializer(booking)
        return Response({
            'success': True,
            'message': f'Booking status updated from {old_status} to {new_status}',
            'booking': serializer.data
        })
    
    @action(detail=True, methods=['post'])
    def check_in(self, request, pk=None):
        """Check in a guest"""
        booking = self.get_object()
        
        if not booking.can_check_in:
            return Response(
                {'error': 'Booking cannot be checked in'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Update booking status
        booking.status = 'checked_in'
        booking.actual_check_in = timezone.now()
        booking.save()
        
        # Update room status
        booking.room.status = 'occupied'
        booking.room.save()
        
        serializer = self.get_serializer(booking)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def check_out(self, request, pk=None):
        """Check out a guest"""
        booking = self.get_object()
        
        if not booking.can_check_out:
            return Response(
                {'error': 'Booking cannot be checked out'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Update booking status
        booking.status = 'checked_out'
        booking.actual_check_out = timezone.now()
        booking.save()
        
        # Update room status to cleaning
        booking.room.status = 'cleaning'
        booking.room.save()
        
        # Create housekeeping task for room cleaning
        from housekeeping.models import Task
        Task.objects.create(
            title=f"Clean room {booking.room.number} after checkout",
            type='cleaning',
            room=booking.room,
            booking=booking,
            priority='normal',
            due_date=timezone.now() + timezone.timedelta(hours=2),
            estimated_duration=60,
            created_by=request.user,
            description=f"Post-checkout cleaning for {booking.guest.display_name}"
        )
        
        serializer = self.get_serializer(booking)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        """Cancel a booking"""
        booking = self.get_object()
        
        if booking.status in ['checked_out', 'cancelled']:
            return Response(
                {'error': 'Booking cannot be cancelled'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        booking.status = 'cancelled'
        booking.cancelled_at = timezone.now()
        booking.save()
        
        # If room was occupied, make it available
        if booking.room.status == 'occupied':
            booking.room.status = 'available'
            booking.room.save()
        
        serializer = self.get_serializer(booking)
        return Response(serializer.data)
    
    @action(detail=False, methods=['post'])
    def bulk_check_in(self, request):
        """Bulk check-in for multiple bookings"""
        booking_ids = request.data.get('booking_ids', [])
        
        if not booking_ids:
            return Response(
                {'error': 'No booking IDs provided'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        bookings = Booking.objects.filter(id__in=booking_ids)
        checked_in = []
        errors = []
        
        for booking in bookings:
            if booking.can_check_in:
                booking.status = 'checked_in'
                booking.check_in_time = timezone.now()
                booking.save()
                
                booking.room.status = 'occupied'
                booking.room.save()
                
                checked_in.append(booking.id)
            else:
                errors.append({
                    'booking_id': booking.id,
                    'error': 'Cannot check in this booking'
                })
        
        return Response({
            'checked_in': checked_in,
            'errors': errors,
            'total_processed': len(checked_in)
        })

    def create(self, request, *args, **kwargs):
        """Create a new booking with overbooking prevention"""
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        # Check for overbooking before creating
        room_id = serializer.validated_data.get('room_id')
        check_in = serializer.validated_data.get('check_in')
        check_out = serializer.validated_data.get('check_out')
        
        # Check for conflicting bookings
        conflicting_bookings = Booking.objects.filter(
            room_id=room_id,
            status__in=['confirmed', 'checked_in', 'pending']
        ).filter(
            Q(check_in__lt=check_out) & Q(check_out__gt=check_in)
        )
        
        if conflicting_bookings.exists():
            conflict = conflicting_bookings.first()
            return Response({
                'error': 'Room is not available for the selected dates',
                'message': f'Room is already booked from {conflict.check_in} to {conflict.check_out}',
                'conflicting_booking': {
                    'id': conflict.id,
                    'booking_reference': conflict.booking_reference,
                    'guest_name': f"{conflict.guest.first_name} {conflict.guest.last_name}",
                    'check_in': conflict.check_in.isoformat(),
                    'check_out': conflict.check_out.isoformat(),
                    'status': conflict.status
                }
            }, status=status.HTTP_409_CONFLICT)
        
        # If no conflicts, proceed with creation
        self.perform_create(serializer)
        headers = self.get_success_headers(serializer.data)
        return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)
    
    def update(self, request, *args, **kwargs):
        """Update booking with overbooking prevention"""
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        
        # Only check for conflicts if room or dates are being changed
        room_changed = 'room' in request.data or 'room_id' in request.data
        dates_changed = 'check_in' in request.data or 'check_out' in request.data
        
        if room_changed or dates_changed:
            # Get new values or keep existing ones
            room_id = serializer.validated_data.get('room_id') or serializer.validated_data.get('room', instance.room).id
            check_in = serializer.validated_data.get('check_in', instance.check_in)
            check_out = serializer.validated_data.get('check_out', instance.check_out)
            
            # Check for conflicting bookings (excluding current booking)
            conflicting_bookings = Booking.objects.filter(
                room_id=room_id,
                status__in=['confirmed', 'checked_in', 'pending']
            ).filter(
                Q(check_in__lt=check_out) & Q(check_out__gt=check_in)
            ).exclude(id=instance.id)
            
            if conflicting_bookings.exists():
                conflict = conflicting_bookings.first()
                return Response({
                    'error': 'Room is not available for the selected dates',
                    'message': f'Room is already booked from {conflict.check_in} to {conflict.check_out}',
                    'conflicting_booking': {
                        'id': conflict.id,
                        'booking_reference': conflict.booking_reference,
                        'guest_name': f"{conflict.guest.first_name} {conflict.guest.last_name}",
                        'check_in': conflict.check_in.isoformat(),
                        'check_out': conflict.check_out.isoformat(),
                        'status': conflict.status
                    }
                }, status=status.HTTP_409_CONFLICT)
        
        # If no conflicts, proceed with update
        self.perform_update(serializer)
        return Response(serializer.data)


@api_view(['POST'])
@drf_permission_classes([AllowAny])
def public_create_booking(request):
    """Public endpoint to create a booking (no auth)."""
    serializer = PublicBookingCreateSerializer(data=request.data)
    if serializer.is_valid():
        booking = serializer.save()
        return Response(BookingSerializer(booking).data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
