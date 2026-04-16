from django.contrib import admin
from unfold.admin import ModelAdmin, TabularInline
from .models import Booking


class BookingInvoiceItemInline(TabularInline):
    model = None  # Will be set after import
    extra = 0
    fields = ('invoice_item', 'quantity', 'unit_price', 'total_price', 'notes')
    readonly_fields = ('total_price',)
    verbose_name = 'Invoice Item'
    verbose_name_plural = 'Invoice Items'

# Import related models
try:
    from invoices.models import BookingInvoiceItem
    BookingInvoiceItemInline.model = BookingInvoiceItem
except ImportError:
    # If invoices app is not available, disable the inline
    BookingInvoiceItemInline = None


class BookingServiceInline(TabularInline):
    model = None  # Will be set after import
    extra = 0
    fields = ('service', 'quantity', 'unit_price', 'total_price', 'status', 'scheduled_datetime', 'notes')
    readonly_fields = ('total_price',)
    verbose_name = 'Service'
    verbose_name_plural = 'Services'

# Import BookingService model
try:
    from services.models import BookingService
    BookingServiceInline.model = BookingService
except ImportError:
    # If services app is not available, disable the inline
    BookingServiceInline = None


@admin.register(Booking)
class BookingAdmin(ModelAdmin):
    list_display = ('booking_reference', 'guest_name', 'room_number', 'check_in', 'check_out', 'status', 'payment_status', 'total_price')
    list_filter = ('status', 'payment_status', 'source', 'check_in', 'check_out', 'created_at')
    search_fields = ('booking_reference', 'guest__first_name', 'guest__last_name', 'room__number')
    ordering = ('-created_at',)
    date_hierarchy = 'check_in'
    inlines = [inline for inline in [BookingInvoiceItemInline, BookingServiceInline] if inline is not None]
    
    fieldsets = (
        ('Booking Information', {
            'fields': ('booking_reference', 'guest', 'room', 'created_by')
        }),
        ('Stay Details', {
            'fields': ('check_in', 'check_out', 'num_adults', 'num_children')
        }),
        ('Pricing', {
            'fields': ('room_rate', 'total_room_cost', 'service_charges', 'tax_amount', 'discount_amount', 'total_price')
        }),
        ('Status & Source', {
            'fields': ('status', 'payment_status', 'source')
        }),
        ('Additional Information', {
            'fields': ('special_requests', 'notes'),
            'classes': ('collapse',)
        }),
        ('Check-in/out Times', {
            'fields': ('check_in_time', 'check_out_time', 'cancelled_at'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    readonly_fields = ('booking_reference', 'total_room_cost', 'total_price', 'created_at', 'updated_at')
    
    def guest_name(self, obj):
        return obj.guest.display_name
    guest_name.short_description = 'Guest'
    
    def room_number(self, obj):
        return obj.room.number
    room_number.short_description = 'Room'
