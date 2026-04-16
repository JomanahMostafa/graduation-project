from rest_framework import serializers
from .models import Room


class RoomSerializer(serializers.ModelSerializer):
    """Serializer for room objects"""
    amenities_list = serializers.ReadOnlyField()
    is_available = serializers.ReadOnlyField()
    type_display = serializers.CharField(source='get_type_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    
    class Meta:
        model = Room
        fields = '__all__'
        read_only_fields = ('id', 'created_at', 'updated_at')


class RoomListSerializer(serializers.ModelSerializer):
    """Simplified serializer for room listings"""
    amenities_list = serializers.ReadOnlyField()
    is_available = serializers.ReadOnlyField()
    type_display = serializers.CharField(source='get_type_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    
    class Meta:
        model = Room
        fields = (
            'id', 'number', 'type', 'type_display', 'status', 'status_display',
            'price', 'capacity', 'floor', 'amenities_list', 'is_available',
            'has_balcony', 'has_sea_view', 'wifi_available', 'ac_available'
        )


class RoomAvailabilitySerializer(serializers.Serializer):
    """Serializer for checking room availability"""
    check_in = serializers.DateField()
    check_out = serializers.DateField()
    room_type = serializers.CharField(required=False)
    capacity = serializers.IntegerField(required=False)
    
    def validate(self, attrs):
        check_in = attrs.get('check_in')
        check_out = attrs.get('check_out')
        
        if check_in >= check_out:
            raise serializers.ValidationError("Check-out date must be after check-in date")
        
        return attrs 