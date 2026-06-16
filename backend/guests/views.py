from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action, permission_classes
from rest_framework.response import Response
from django.db.models import Q, Count, Sum, Exists, OuterRef, Value, DecimalField
from django.db.models.functions import Coalesce
from django.utils import timezone
from .models import Guest
from .serializers import GuestSerializer, GuestListSerializer, GuestCreateSerializer
from bookings.models import Booking
from bookings.serializers import BookingListSerializer


class GuestViewSet(viewsets.ModelViewSet):
    """ViewSet for managing guests"""
    queryset = Guest.objects.all()
    permission_classes = []
    
    def get_serializer_class(self):
        if self.action == 'list':
            return GuestListSerializer
        elif self.action == 'create':
            return GuestCreateSerializer
        return GuestSerializer
    
    def perform_create(self, serializer):
        """Automatically assign tenant when creating a guest."""
        tenant = getattr(self.request, 'tenant', None)
        serializer.save(tenant=tenant)
    
    def get_queryset(self):
        queryset = Guest.objects.all().order_by('-created_at')

        # Multi-tenant isolation
        tenant = getattr(self.request, 'tenant', None)
        if tenant:
            queryset = queryset.filter(tenant=tenant)
        
        # Search functionality
        search = self.request.query_params.get('search', None)
        if search:
            queryset = queryset.filter(
                Q(first_name__icontains=search) |
                Q(last_name__icontains=search) |
                Q(phone__icontains=search) |
                Q(email__icontains=search) |
                Q(passport_id__icontains=search)
            )
        
        # Filter by phone number specifically
        phone = self.request.query_params.get('phone', None)
        if phone:
            queryset = queryset.filter(phone__icontains=phone)
        
        # Filter by email
        email = self.request.query_params.get('email', None)
        if email:
            queryset = queryset.filter(email__icontains=email)
        
        # Filter by is_vip
        is_vip = self.request.query_params.get('is_vip', None)
        if is_vip is not None:
            queryset = queryset.filter(is_vip=is_vip.lower() == 'true')

        # Filter by is_blacklisted
        is_blacklisted = self.request.query_params.get('is_blacklisted', None)
        if is_blacklisted is not None:
            queryset = queryset.filter(is_blacklisted=is_blacklisted.lower() == 'true')

        # Filter by status (active, checked_out, returning)
        status_filter = self.request.query_params.get('status', None)
        if status_filter:
            today = timezone.now().date()
            if status_filter.lower() == 'active':
                queryset = queryset.filter(
                    bookings__status='checked_in',
                    bookings__check_in__lte=today,
                    bookings__check_out__gte=today
                ).distinct()
            elif status_filter.lower() == 'checked_out':
                queryset = queryset.filter(bookings__status='checked_out').distinct()
            elif status_filter.lower() == 'returning':
                queryset = queryset.annotate(num_bookings=Count('bookings')).filter(num_bookings__gt=1)

        # Annotate with stays count, total spent, and is_active flag
        today = timezone.now().date()
        active_booking_exists = Booking.objects.filter(
            guest=OuterRef('pk'),
            status='checked_in',
            check_in__lte=today,
            check_out__gte=today
        )
        
        queryset = queryset.annotate(
            stays_count=Count('bookings', filter=Q(bookings__status='checked_out')),
            total_spent=Coalesce(
                Sum('bookings__total_price', filter=Q(bookings__status='checked_out')),
                Value(0.00),
                output_field=DecimalField(max_digits=10, decimal_places=2)
            ),
            is_active=Exists(active_booking_exists)
        )
        
        return queryset
    
    @action(detail=True, methods=['get'])
    def bookings(self, request, pk=None):
        """Get all bookings for a guest"""
        guest = self.get_object()
        bookings = guest.bookings.all().order_by('-created_at')
        
        # Filter by status if provided
        status_filter = request.query_params.get('status', None)
        if status_filter:
            bookings = bookings.filter(status=status_filter)
        
        serializer = BookingListSerializer(bookings, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def history(self, request, pk=None):
        """Get guest's stay history and statistics"""
        guest = self.get_object()
        bookings = guest.bookings.all()
        
        # Calculate statistics
        total_bookings = bookings.count()
        completed_stays = bookings.filter(status='checked_out').count()
        cancelled_bookings = bookings.filter(status='cancelled').count()
        no_shows = bookings.filter(status='no_show').count()
        
        # Calculate total revenue and nights
        completed_bookings = bookings.filter(status='checked_out')
        total_revenue = sum(booking.total_price for booking in completed_bookings)
        total_nights = sum(booking.nights for booking in completed_bookings)
        
        # Recent bookings
        recent_bookings = bookings.order_by('-created_at')[:5]
        recent_bookings_data = BookingListSerializer(recent_bookings, many=True).data
        
        # Favorite room types
        from django.db.models import Count
        room_types = bookings.values('room__type').annotate(
            count=Count('room__type')
        ).order_by('-count')[:3]
        
        return Response({
            'guest': GuestSerializer(guest).data,
            'statistics': {
                'total_bookings': total_bookings,
                'completed_stays': completed_stays,
                'cancelled_bookings': cancelled_bookings,
                'no_shows': no_shows,
                'total_revenue': float(total_revenue),
                'total_nights': total_nights,
                'average_stay_length': total_nights / completed_stays if completed_stays > 0 else 0
            },
            'recent_bookings': recent_bookings_data,
            'favorite_room_types': list(room_types)
        })
    
    @action(detail=True, methods=['post'])
    def toggle_vip(self, request, pk=None):
        """Toggle VIP status for a guest"""
        guest = self.get_object()
        guest.is_vip = not guest.is_vip
        guest.save()
        
        serializer = self.get_serializer(guest)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def toggle_blacklist(self, request, pk=None):
        """Toggle blacklist status for a guest"""
        guest = self.get_object()
        guest.is_blacklisted = not guest.is_blacklisted
        guest.save()
        
        serializer = self.get_serializer(guest)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def stats(self, request):
        """Get guest statistics"""
        from django.utils import timezone
        today = timezone.now().date()
        tenant = getattr(request, 'tenant', None)

        def gqs():
            qs = Guest.objects.all()
            return qs.filter(tenant=tenant) if tenant else qs

        total_guests = gqs().count()
        vip_guests = gqs().filter(is_vip=True).count()
        blacklisted_guests = gqs().filter(is_blacklisted=True).count()
        
        # Active guests (currently staying)
        active_guests = gqs().filter(
            bookings__status='checked_in',
            bookings__check_in__lte=today,
            bookings__check_out__gte=today
        ).distinct().count()
        
        # New guests this month
        this_month_start = today.replace(day=1)
        new_guests_this_month = gqs().filter(
            created_at__gte=this_month_start
        ).count()
        
        # Top nationalities
        nationalities = gqs().values('nationality').annotate(
            count=Count('id')
        ).order_by('-count')[:5]
        
        return Response({
            'total_guests': total_guests,
            'vip_guests': vip_guests,
            'blacklisted_guests': blacklisted_guests,
            'active_guests': active_guests,
            'new_guests_this_month': new_guests_this_month,
            'top_nationalities': list(nationalities)
        })


from django.db.models import Count
