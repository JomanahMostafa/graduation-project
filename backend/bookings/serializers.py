from rest_framework import serializers
from django.utils import timezone
import random
import string
from .models import Booking
from rooms.models import Room
from guests.models import Guest
from guests.serializers import GuestListSerializer
from rooms.serializers import RoomListSerializer
from decimal import Decimal


class BookingSerializer(serializers.ModelSerializer):
    """Serializer for booking objects"""
    guest_details = GuestListSerializer(source='guest', read_only=True)
    room_details = RoomListSerializer(source='room', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    payment_status_display = serializers.CharField(source='get_payment_status_display', read_only=True)
    source_display = serializers.CharField(source='get_source_display', read_only=True)
    nights = serializers.ReadOnlyField()
    is_current = serializers.ReadOnlyField()
    can_check_in = serializers.ReadOnlyField()
    can_check_out = serializers.ReadOnlyField()
    
    # Related services and invoice items
    booking_services = serializers.SerializerMethodField()
    invoice_items = serializers.SerializerMethodField()
    
    class Meta:
        model = Booking
        fields = '__all__'
        read_only_fields = (
            'id', 'booking_reference', 'total_room_cost', 'total_price', 
            'created_at', 'updated_at'
        )
    
    def get_booking_services(self, obj):
        """Get booking services with service details"""
        services = obj.booking_services.all().select_related('service')
        return [{
            'id': service.id,
            'service_name': service.service.name,
            'service_category': service.service.get_category_display(),
            'quantity': service.quantity,
            'unit_price': service.unit_price,
            'total_price': service.total_price,
            'status': service.status,
            'status_display': service.get_status_display(),
            'scheduled_datetime': service.scheduled_datetime,
            'notes': service.notes
        } for service in services]
    
    def get_invoice_items(self, obj):
        """Get invoice items with item details"""
        items = obj.invoice_items.all().select_related('invoice_item')
        return [{
            'id': item.id,
            'invoice_item_name': item.invoice_item.name,
            'invoice_item_category': item.invoice_item.get_category_display(),
            'quantity': item.quantity,
            'unit_price': item.unit_price,
            'total_price': item.total_price,
            'notes': item.notes,
            'added_at': item.added_at
        } for item in items]


class BookingListSerializer(serializers.ModelSerializer):
    """Simplified serializer for booking listings"""
    guest_name = serializers.CharField(source='guest.display_name', read_only=True)
    room_number = serializers.CharField(source='room.number', read_only=True)
    room_type = serializers.CharField(source='room.get_type_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    payment_status_display = serializers.CharField(source='get_payment_status_display', read_only=True)
    nights = serializers.ReadOnlyField()
    
    class Meta:
        model = Booking
        fields = (
            'id', 'booking_reference', 'guest_name', 'room_number', 'room_type',
            'check_in', 'check_out', 'nights', 'status', 'status_display',
            'payment_status', 'payment_status_display', 'total_price', 'created_at'
        )


class BookingCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating bookings"""
    guest_id = serializers.IntegerField(write_only=True, required=False)
    room_id = serializers.IntegerField(write_only=True)
    
    # Guest creation fields (if new guest)
    guest_first_name = serializers.CharField(write_only=True, required=False)
    guest_last_name = serializers.CharField(write_only=True, required=False)
    guest_email = serializers.EmailField(write_only=True, required=False, allow_blank=True)
    guest_phone = serializers.CharField(write_only=True, required=False)
    guest_nationality = serializers.CharField(write_only=True, required=False, allow_blank=True)
    guest_passport_id = serializers.CharField(write_only=True, required=False, allow_blank=True)
    
    class Meta:
        model = Booking
        fields = (
            'guest_id', 'room_id', 'check_in', 'check_out', 'num_adults', 
            'num_children', 'source', 'special_requests', 'notes',
            'guest_first_name', 'guest_last_name', 'guest_email', 
            'guest_phone', 'guest_nationality', 'guest_passport_id'
        )
    
    def validate(self, attrs):
        check_in = attrs.get('check_in')
        check_out = attrs.get('check_out')
        room_id = attrs.get('room_id')
        guest_id = attrs.get('guest_id')
        
        # Validate dates
        if check_in >= check_out:
            raise serializers.ValidationError("Check-out date must be after check-in date")
        
        # Allow past dates for testing/admin purposes
        # if check_in < timezone.now().date():
        #     raise serializers.ValidationError("Check-in date cannot be in the past")
        
        # Validate room availability
        try:
            room = Room.objects.get(id=room_id)
        except Room.DoesNotExist:
            raise serializers.ValidationError("Room not found")
            
        overlapping_bookings = Booking.objects.filter(
            room=room,
            check_in__lt=check_out,
            check_out__gt=check_in,
            status__in=['confirmed', 'checked_in', 'pending']
        )
        
        if overlapping_bookings.exists():
            raise serializers.ValidationError("Room is not available for the selected dates")
        
        # Store room object for use in create method
        attrs['room'] = room
        
        # Validate guest
        if not guest_id:
            # Check if all required guest fields are provided for new guest
            required_guest_fields = ['guest_first_name', 'guest_last_name', 'guest_phone']
            for field in required_guest_fields:
                if not attrs.get(field):
                    raise serializers.ValidationError(f"{field} is required when creating a new guest")
        
        return attrs
    
    def create(self, validated_data):
        # Extract guest and room data
        room_id = validated_data.pop('room_id')
        guest_id = validated_data.pop('guest_id', None)
        
        # Extract guest creation fields
        guest_data = {}
        guest_fields = ['guest_first_name', 'guest_last_name', 'guest_email', 
                       'guest_phone', 'guest_nationality', 'guest_passport_id']
        for field in guest_fields:
            if field in validated_data:
                clean_field = field.replace('guest_', '')
                guest_data[clean_field] = validated_data.pop(field)
        
        # Get or create guest
        if guest_id:
            guest = Guest.objects.get(id=guest_id)
        else:
            # Set default values for missing fields
            if 'passport_id' not in guest_data:
                guest_data['passport_id'] = f"TEMP_{guest_data['phone']}"
            if 'nationality' not in guest_data:
                guest_data['nationality'] = 'Unknown'
            guest = Guest.objects.create(**guest_data)
        
        # Get room and set room rate  
        room = validated_data['room']  # Room object is already set in validate method
        validated_data['guest'] = guest
        validated_data['room_rate'] = room.price
        
        # Calculate nights and pricing
        check_in = validated_data['check_in']
        check_out = validated_data['check_out']
        nights = (check_out - check_in).days
        total_room_cost = room.price * nights
        
        validated_data['total_room_cost'] = total_room_cost
        validated_data['total_price'] = total_room_cost  # Start with room cost, can add services later
        
        # Generate unique booking reference
        while True:
            booking_ref = ''.join(random.choices(string.ascii_uppercase + string.digits, k=8))
            if not Booking.objects.filter(booking_reference=booking_ref).exists():
                validated_data['booking_reference'] = booking_ref
                break
        
        # Set default status
        if 'status' not in validated_data:
            validated_data['status'] = 'confirmed'
        
        return super().create(validated_data)


class PublicBookingCreateSerializer(serializers.Serializer):
    """Serializer for public website booking creation (unauthenticated)."""
    room_id = serializers.IntegerField()
    check_in = serializers.DateField()
    check_out = serializers.DateField()
    num_adults = serializers.IntegerField(min_value=1, default=1)
    num_children = serializers.IntegerField(min_value=0, default=0)
    # Minimal guest fields
    first_name = serializers.CharField()
    last_name = serializers.CharField()
    phone = serializers.CharField()
    email = serializers.EmailField(required=False, allow_blank=True)
    nationality = serializers.CharField(required=False, allow_blank=True)
    passport_id = serializers.CharField(required=False, allow_blank=True)
    special_requests = serializers.CharField(required=False, allow_blank=True)

    def validate(self, attrs):
        check_in = attrs['check_in']
        check_out = attrs['check_out']
        if check_in >= check_out:
            raise serializers.ValidationError('Check-out must be after check-in')
        # Verify room
        try:
            room = Room.objects.get(id=attrs['room_id'])
        except Room.DoesNotExist:
            raise serializers.ValidationError('Room not found')
        # Check availability
        overlap = Booking.objects.filter(
            room=room,
            check_in__lt=check_out,
            check_out__gt=check_in,
            status__in=['confirmed','checked_in','pending']
        ).exists()
        if overlap:
            raise serializers.ValidationError('Room is not available for the selected dates')
        attrs['room'] = room
        return attrs

    def create(self, validated_data):
        room = validated_data['room']
        # Create or reuse guest by phone or email
        guest, _ = Guest.objects.get_or_create(
            phone=validated_data['phone'],
            defaults={
                'first_name': validated_data['first_name'],
                'last_name': validated_data['last_name'],
                'email': validated_data.get('email') or None,
                'nationality': validated_data.get('nationality') or '',
                'passport_id': validated_data.get('passport_id') or f"TEMP_{validated_data['phone']}",
                'country': validated_data.get('nationality') or 'Unknown',
            }
        )

        nights = (validated_data['check_out'] - validated_data['check_in']).days
        total_room_cost = Decimal(room.price) * nights

        booking = Booking.objects.create(
            guest=guest,
            room=room,
            check_in=validated_data['check_in'],
            check_out=validated_data['check_out'],
            num_adults=validated_data.get('num_adults', 1),
            num_children=validated_data.get('num_children', 0),
            special_requests=validated_data.get('special_requests', ''),
            source='website',
            room_rate=room.price,
            total_room_cost=total_room_cost,
            total_price=total_room_cost,
            status='pending'
        )
        return booking


class BookingUpdateSerializer(serializers.ModelSerializer):
    """Serializer for updating bookings"""
    
    class Meta:
        model = Booking
        fields = (
            'check_in', 'check_out', 'num_adults', 'num_children',
            'status', 'payment_status', 'special_requests', 'notes',
            'service_charges', 'tax_amount', 'discount_amount'
        )
    
    def validate(self, attrs):
        check_in = attrs.get('check_in', self.instance.check_in)
        check_out = attrs.get('check_out', self.instance.check_out)
        
        if check_in >= check_out:
            raise serializers.ValidationError("Check-out date must be after check-in date")
        
        return attrs 