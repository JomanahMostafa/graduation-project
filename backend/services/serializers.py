from rest_framework import serializers
from .models import Service, ServiceItem, BookingService


class ServiceSerializer(serializers.ModelSerializer):
    """Serializer for service objects"""
    type_display = serializers.CharField(source='get_type_display', read_only=True)
    category_display = serializers.CharField(source='get_category_display', read_only=True)
    
    class Meta:
        model = Service
        fields = '__all__'
        read_only_fields = ('id', 'created_at', 'updated_at')


class ServiceListSerializer(serializers.ModelSerializer):
    """Simplified serializer for service listings"""
    type_display = serializers.CharField(source='get_type_display', read_only=True)
    category_display = serializers.CharField(source='get_category_display', read_only=True)
    
    class Meta:
        model = Service
        fields = (
            'id', 'name', 'category', 'category_display', 'type', 'type_display',
            'price', 'description', 'is_active', 'is_taxable', 'duration_minutes', 
            'requires_booking', 'available_24h'
        )


class BookingServiceSerializer(serializers.ModelSerializer):
    """Serializer for booking service objects"""
    service_name = serializers.CharField(source='service.name', read_only=True)
    service_category = serializers.CharField(source='service.get_category_display', read_only=True)
    booking_reference = serializers.CharField(source='booking.booking_reference', read_only=True)
    assigned_to_name = serializers.CharField(source='assigned_to.full_name', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    
    class Meta:
        model = BookingService
        fields = '__all__'
        read_only_fields = ('id', 'total_price', 'added_at', 'updated_at')
    
    def validate(self, attrs):
        """Validate booking service data"""
        service = attrs.get('service')
        quantity = attrs.get('quantity', 1)
        
        # Check max quantity limit
        if service and service.max_quantity and quantity > service.max_quantity:
            raise serializers.ValidationError(f"Maximum quantity for this service is {service.max_quantity}")
        
        return attrs


class BookingServiceCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating booking services"""
    
    class Meta:
        model = BookingService
        fields = (
            'service', 'booking', 'quantity', 'scheduled_datetime', 'notes'
        )
    
    def create(self, validated_data):
        # Auto-fill unit_price from service
        service = validated_data['service']
        validated_data['unit_price'] = service.price
        return super().create(validated_data)


class ServiceItemSerializer(serializers.ModelSerializer):
    """Serializer for service item objects (DEPRECATED - use BookingService)"""
    service_name = serializers.CharField(source='service.name', read_only=True)
    service_category = serializers.CharField(source='service.get_category_display', read_only=True)
    booking_reference = serializers.CharField(source='booking.booking_reference', read_only=True)
    assigned_to_name = serializers.CharField(source='assigned_to.full_name', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    
    class Meta:
        model = ServiceItem
        fields = '__all__'
        read_only_fields = ('id', 'total_price', 'created_at', 'updated_at')
    
    def validate(self, attrs):
        """Validate service item data"""
        service = attrs.get('service')
        quantity = attrs.get('quantity', 1)
        
        # Check max quantity limit
        if service and service.max_quantity and quantity > service.max_quantity:
            raise serializers.ValidationError(f"Maximum quantity for this service is {service.max_quantity}")
        
        return attrs


class ServiceItemCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating service items (DEPRECATED - use BookingServiceCreateSerializer)"""
    
    class Meta:
        model = ServiceItem
        fields = (
            'service', 'booking', 'quantity', 'scheduled_datetime', 'notes'
        )
    
    def create(self, validated_data):
        # Auto-fill unit_price from service
        service = validated_data['service']
        validated_data['unit_price'] = service.price
        return super().create(validated_data) 