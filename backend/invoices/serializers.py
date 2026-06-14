from rest_framework import serializers
from .models import Invoice, InvoiceItem, BookingInvoiceItem
from bookings.serializers import BookingListSerializer, BookingSerializer
from guests.serializers import GuestListSerializer


class InvoiceItemSerializer(serializers.ModelSerializer):
    """Serializer for invoice item templates"""
    category_display = serializers.CharField(source='get_category_display', read_only=True)
    
    class Meta:
        model = InvoiceItem
        fields = '__all__'
        read_only_fields = ('id', 'created_at', 'updated_at')


class InvoiceItemListSerializer(serializers.ModelSerializer):
    """Simplified serializer for invoice item listings"""
    category_display = serializers.CharField(source='get_category_display', read_only=True)
    
    class Meta:
        model = InvoiceItem
        fields = (
            'id', 'name', 'description', 'category', 'category_display',
            'price', 'is_active', 'is_taxable'
        )


class BookingInvoiceItemSerializer(serializers.ModelSerializer):
    """Serializer for booking invoice items"""
    item_name = serializers.CharField(source='invoice_item.name', read_only=True)
    item_category = serializers.CharField(source='invoice_item.get_category_display', read_only=True)
    booking_reference = serializers.CharField(source='booking.booking_reference', read_only=True)
    
    class Meta:
        model = BookingInvoiceItem
        fields = '__all__'
        read_only_fields = ('id', 'total_price', 'added_at')


class BookingInvoiceItemCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating booking invoice items"""
    
    class Meta:
        model = BookingInvoiceItem
        fields = ('invoice_item', 'booking', 'quantity', 'notes')
    
    def create(self, validated_data):
        # Auto-fill unit_price from invoice item
        invoice_item = validated_data['invoice_item']
        validated_data['unit_price'] = invoice_item.price
        return super().create(validated_data)


class InvoiceSerializer(serializers.ModelSerializer):
    """Serializer for invoice objects"""
    booking_details = BookingSerializer(source='booking', read_only=True)
    guest_details = GuestListSerializer(source='guest', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    payment_method_display = serializers.CharField(source='get_payment_method_display', read_only=True)
    created_by_name = serializers.CharField(source='created_by.full_name', read_only=True, default="System")
    is_overdue = serializers.ReadOnlyField()
    payment_percentage = serializers.ReadOnlyField()
    
    class Meta:
        model = Invoice
        fields = '__all__'
        read_only_fields = (
            'id', 'invoice_number', 'subtotal', 'total_amount', 'invoice_items_total',
            'balance_due', 'created_at', 'updated_at'
        )


class InvoiceListSerializer(serializers.ModelSerializer):
    """Simplified serializer for invoice listings"""
    guest_name = serializers.CharField(source='guest.display_name', read_only=True)
    booking_reference = serializers.CharField(source='booking.booking_reference', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    is_overdue = serializers.ReadOnlyField()
    payment_percentage = serializers.ReadOnlyField()
    
    class Meta:
        model = Invoice
        fields = (
            'id', 'invoice_number', 'guest_name', 'booking_reference',
            'issue_date', 'due_date', 'total_amount', 'paid_amount',
            'balance_due', 'status', 'status_display', 'is_overdue',
            'payment_percentage', 'created_at'
        )


class InvoiceCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating invoices"""
    
    class Meta:
        model = Invoice
        fields = (
            'booking', 'due_date', 'room_charges', 'service_charges',
            'tax_rate', 'discount_rate', 'notes', 'terms_and_conditions'
        )
    
    def create(self, validated_data):
        # Auto-set guest from booking
        booking = validated_data['booking']
        validated_data['guest'] = booking.guest
        validated_data['created_by'] = self.context['request'].user
        
        return super().create(validated_data)


class PaymentSerializer(serializers.Serializer):
    """Serializer for recording payments"""
    amount = serializers.DecimalField(max_digits=10, decimal_places=2, min_value=0.01)
    payment_method = serializers.ChoiceField(choices=Invoice.PAYMENT_METHOD_CHOICES)
    payment_reference = serializers.CharField(max_length=100, required=False)
    notes = serializers.CharField(required=False)
    
    def validate_amount(self, value):
        invoice = self.context['invoice']
        if value > invoice.balance_due:
            raise serializers.ValidationError("Payment amount cannot exceed balance due")
        return value 