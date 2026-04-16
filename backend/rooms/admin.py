from django.contrib import admin
from unfold.admin import ModelAdmin
from .models import Room


@admin.register(Room)
class RoomAdmin(ModelAdmin):
    list_display = ('number', 'type', 'floor', 'status', 'price', 'capacity', 'is_available')
    list_filter = ('type', 'status', 'floor', 'has_balcony', 'has_sea_view', 'wifi_available', 'ac_available')
    search_fields = ('number', 'type', 'description')
    ordering = ('number',)
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('number', 'type', 'floor', 'status')
        }),
        ('Pricing & Capacity', {
            'fields': ('price', 'capacity', 'size_sqm')
        }),
        ('Features & Amenities', {
            'fields': ('has_balcony', 'has_sea_view', 'wifi_available', 'ac_available', 'amenities')
        }),
        ('Media & Description', {
            'fields': ('image', 'description')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    readonly_fields = ('created_at', 'updated_at')
    
    def is_available(self, obj):
        return obj.is_available
    is_available.boolean = True
    is_available.short_description = 'Available'
