from django.contrib import admin
from unfold.admin import ModelAdmin, TabularInline
from .models import Service, ServiceItem, BookingService


class ServiceItemInline(TabularInline):
    model = ServiceItem
    extra = 0
    fields = ('service', 'quantity', 'unit_price', 'total_price', 'status')
    readonly_fields = ('total_price',)


class BookingServiceInline(TabularInline):
    model = BookingService
    extra = 0
    fields = ('service', 'quantity', 'unit_price', 'total_price', 'status', 'tax_amount')
    readonly_fields = ('total_price',)


@admin.register(Service)
class ServiceAdmin(ModelAdmin):
    list_display = ('name', 'category', 'type', 'price', 'is_active', 'is_taxable', 'requires_booking', 'available_24h')
    list_filter = ('category', 'type', 'is_active', 'is_taxable', 'requires_booking', 'available_24h')
    search_fields = ('name', 'description')
    ordering = ('category', 'name')
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('name', 'category', 'type', 'description')
        }),
        ('Pricing & Duration', {
            'fields': ('price', 'is_taxable', 'duration_minutes', 'max_quantity')
        }),
        ('Availability', {
            'fields': ('is_active', 'requires_booking', 'available_24h')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    readonly_fields = ('created_at', 'updated_at')


@admin.register(BookingService)
class BookingServiceAdmin(ModelAdmin):
    list_display = ('service_name', 'booking_reference', 'quantity', 'unit_price', 'total_price', 'tax_amount', 'status', 'added_at')
    list_filter = ('status', 'service__category', 'scheduled_datetime', 'added_at')
    search_fields = ('service__name', 'booking__booking_reference', 'booking__guest__first_name', 'booking__guest__last_name')
    ordering = ('-added_at',)
    
    fieldsets = (
        ('Service Details', {
            'fields': ('service', 'booking', 'quantity', 'unit_price', 'total_price', 'tax_amount')
        }),
        ('Scheduling & Assignment', {
            'fields': ('status', 'scheduled_datetime', 'assigned_to')
        }),
        ('Completion', {
            'fields': ('completed_datetime', 'notes'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('added_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    readonly_fields = ('total_price', 'added_at', 'updated_at')
    
    def service_name(self, obj):
        return obj.service.name
    service_name.short_description = 'Service'
    
    def booking_reference(self, obj):
        return obj.booking.booking_reference
    booking_reference.short_description = 'Booking'


@admin.register(ServiceItem)
class ServiceItemAdmin(ModelAdmin):
    list_display = ('service', 'booking', 'quantity', 'unit_price', 'total_price', 'status', 'scheduled_datetime')
    list_filter = ('status', 'service__category', 'scheduled_datetime')
    search_fields = ('service__name', 'booking__booking_reference', 'booking__guest__first_name', 'booking__guest__last_name')
    ordering = ('-created_at',)
    
    fieldsets = (
        ('Service Details', {
            'fields': ('service', 'booking', 'quantity', 'unit_price', 'total_price')
        }),
        ('Scheduling & Assignment', {
            'fields': ('status', 'scheduled_datetime', 'assigned_to')
        }),
        ('Completion', {
            'fields': ('completed_datetime', 'notes'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    readonly_fields = ('total_price', 'created_at', 'updated_at')
