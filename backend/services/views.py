from django.shortcuts import render
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Q
from .models import Service, ServiceItem, BookingService
from .serializers import (
    ServiceSerializer, ServiceListSerializer,
    ServiceItemSerializer, ServiceItemCreateSerializer,
    BookingServiceSerializer, BookingServiceCreateSerializer
)


class ServiceViewSet(viewsets.ModelViewSet):
    """ViewSet for managing services"""
    queryset = Service.objects.all()
    permission_classes = []
    
    def get_serializer_class(self):
        if self.action == 'list':
            return ServiceListSerializer
        return ServiceSerializer
    
    def get_queryset(self):
        queryset = Service.objects.all()
        
        # Filter by category
        category = self.request.query_params.get('category', None)
        if category:
            queryset = queryset.filter(category=category)
        
        # Filter by type
        service_type = self.request.query_params.get('type', None)
        if service_type:
            queryset = queryset.filter(type=service_type)
        
        # Filter by active status
        if self.request.query_params.get('active', None) == 'true':
            queryset = queryset.filter(is_active=True)
        
        # Filter by availability
        if self.request.query_params.get('available_24h', None) == 'true':
            queryset = queryset.filter(available_24h=True)
        
        # Search functionality
        search = self.request.query_params.get('search', None)
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) |
                Q(description__icontains=search)
            )
        
        return queryset.order_by('category', 'name')
    
    @action(detail=False, methods=['get'])
    def categories(self, request):
        """Get all service categories with counts"""
        from django.db.models import Count
        
        categories = Service.objects.values('category').annotate(
            count=Count('id'),
            active_count=Count('id', filter=Q(is_active=True))
        ).order_by('category')
        
        # Add display names
        category_choices = dict(Service.CATEGORY_CHOICES)
        for category in categories:
            category['display_name'] = category_choices.get(category['category'], category['category'])
        
        return Response(list(categories))
    
    @action(detail=False, methods=['get'])
    def stats(self, request):
        """Get service statistics"""
        total_services = Service.objects.count()
        active_services = Service.objects.filter(is_active=True).count()
        
        # Popular services (by usage)
        from django.db.models import Count
        popular_services = Service.objects.annotate(
            usage_count=Count('booking_services') + Count('service_items')
        ).order_by('-usage_count')[:5]
        
        popular_data = []
        for service in popular_services:
            popular_data.append({
                'id': service.id,
                'name': service.name,
                'category': service.get_category_display(),
                'usage_count': service.usage_count,
                'price': float(service.price)
            })
        
        # Revenue by service category
        from django.db.models import Sum
        category_revenue = ServiceItem.objects.filter(
            status='completed'
        ).values('service__category').annotate(
            total_revenue=Sum('total_price')
        ).order_by('-total_revenue')
        
        return Response({
            'total_services': total_services,
            'active_services': active_services,
            'popular_services': popular_data,
            'category_revenue': list(category_revenue)
        })


class BookingServiceViewSet(viewsets.ModelViewSet):
    """ViewSet for managing booking services"""
    queryset = BookingService.objects.all().select_related('service', 'booking', 'assigned_to')
    permission_classes = []
    
    def get_serializer_class(self):
        if self.action == 'create':
            return BookingServiceCreateSerializer
        return BookingServiceSerializer
    
    def get_queryset(self):
        queryset = self.queryset
        
        # Filter by booking
        booking_id = self.request.query_params.get('booking', None)
        if booking_id:
            queryset = queryset.filter(booking_id=booking_id)
        
        # Filter by service
        service_id = self.request.query_params.get('service', None)
        if service_id:
            queryset = queryset.filter(service_id=service_id)
        
        # Filter by status
        status_filter = self.request.query_params.get('status', None)
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        # Filter by assigned user
        assigned_to = self.request.query_params.get('assigned_to', None)
        if assigned_to:
            queryset = queryset.filter(assigned_to_id=assigned_to)
        
        # Filter by date range
        scheduled_from = self.request.query_params.get('scheduled_from', None)
        scheduled_to = self.request.query_params.get('scheduled_to', None)
        if scheduled_from:
            queryset = queryset.filter(scheduled_datetime__gte=scheduled_from)
        if scheduled_to:
            queryset = queryset.filter(scheduled_datetime__lte=scheduled_to)
        
        return queryset.order_by('-added_at')
    
    @action(detail=True, methods=['post'])
    def complete(self, request, pk=None):
        """Mark booking service as completed"""
        booking_service = self.get_object()
        
        if booking_service.status == 'completed':
            return Response(
                {'error': 'Booking service is already completed'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        from django.utils import timezone
        booking_service.status = 'completed'
        booking_service.completed_datetime = timezone.now()
        booking_service.notes = request.data.get('notes', booking_service.notes)
        booking_service.save()
        
        serializer = self.get_serializer(booking_service)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def calculate_tax(self, request, pk=None):
        """Calculate tax for booking service at checkout"""
        booking_service = self.get_object()
        tax_rate = request.data.get('tax_rate', 0)
        
        try:
            tax_rate = float(tax_rate)
        except (ValueError, TypeError):
            return Response(
                {'error': 'Invalid tax rate'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        booking_service.calculate_tax(tax_rate)
        
        serializer = self.get_serializer(booking_service)
        return Response(serializer.data)


class ServiceItemViewSet(viewsets.ModelViewSet):
    """ViewSet for managing service items (DEPRECATED - use BookingServiceViewSet)"""
    queryset = ServiceItem.objects.all().select_related('service', 'booking', 'assigned_to')
    permission_classes = [permissions.IsAuthenticated]
    
    def get_serializer_class(self):
        if self.action == 'create':
            return ServiceItemCreateSerializer
        return ServiceItemSerializer
    
    def get_queryset(self):
        queryset = self.queryset
        
        # Filter by booking
        booking_id = self.request.query_params.get('booking', None)
        if booking_id:
            queryset = queryset.filter(booking_id=booking_id)
        
        # Filter by service
        service_id = self.request.query_params.get('service', None)
        if service_id:
            queryset = queryset.filter(service_id=service_id)
        
        # Filter by status
        status_filter = self.request.query_params.get('status', None)
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        # Filter by assigned user
        assigned_to = self.request.query_params.get('assigned_to', None)
        if assigned_to:
            queryset = queryset.filter(assigned_to_id=assigned_to)
        
        # Filter by date range
        scheduled_from = self.request.query_params.get('scheduled_from', None)
        scheduled_to = self.request.query_params.get('scheduled_to', None)
        if scheduled_from:
            queryset = queryset.filter(scheduled_datetime__gte=scheduled_from)
        if scheduled_to:
            queryset = queryset.filter(scheduled_datetime__lte=scheduled_to)
        
        return queryset.order_by('-created_at')
    
    def perform_create(self, serializer):
        serializer.save(assigned_to=self.request.user)
    
    @action(detail=True, methods=['post'])
    def complete(self, request, pk=None):
        """Mark service item as completed"""
        service_item = self.get_object()
        
        if service_item.status == 'completed':
            return Response(
                {'error': 'Service item is already completed'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        from django.utils import timezone
        service_item.status = 'completed'
        service_item.completed_datetime = timezone.now()
        service_item.notes = request.data.get('notes', service_item.notes)
        service_item.save()
        
        serializer = self.get_serializer(service_item)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def assign(self, request, pk=None):
        """Assign service item to a staff member"""
        service_item = self.get_object()
        assigned_to_id = request.data.get('assigned_to')
        
        if not assigned_to_id:
            return Response(
                {'error': 'assigned_to is required'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        from users.models import CustomUser
        try:
            assigned_user = CustomUser.objects.get(id=assigned_to_id)
            service_item.assigned_to = assigned_user
            service_item.status = 'confirmed'
            service_item.save()
        except CustomUser.DoesNotExist:
            return Response(
                {'error': 'User not found'}, 
                status=status.HTTP_404_NOT_FOUND
            )
        
        serializer = self.get_serializer(service_item)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def my_tasks(self, request):
        """Get service items assigned to current user"""
        service_items = self.get_queryset().filter(
            assigned_to=request.user,
            status__in=['confirmed', 'in_progress']
        ).order_by('scheduled_datetime')
        
        serializer = self.get_serializer(service_items, many=True)
        return Response(serializer.data)
