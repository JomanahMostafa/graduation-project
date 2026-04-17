from django.contrib import admin
from unfold.admin import ModelAdmin
from .models import Guest


@admin.register(Guest)
class GuestAdmin(ModelAdmin):
    list_display = ('full_name', 'email', 'phone', 'nationality', 'passport_id', 'is_vip', 'is_blacklisted')
    list_filter = ('nationality', 'is_vip', 'is_blacklisted', 'created_at')
    search_fields = ('first_name', 'last_name', 'email', 'phone', 'passport_id')
    ordering = ('last_name', 'first_name')
    
    fieldsets = (
        ('Personal Information', {
            'fields': ('title', 'first_name', 'last_name', 'date_of_birth')
        }),
        ('Contact Information', {
            'fields': ('email', 'phone', 'address', 'city', 'country', 'postal_code')
        }),
        ('Identity & Travel', {
            'fields': ('nationality', 'passport_id')
        }),
        ('Emergency Contact', {
            'fields': ('emergency_contact_name', 'emergency_contact_phone'),
            'classes': ('collapse',)
        }),
        ('Guest Status', {
            'fields': ('is_vip', 'is_blacklisted', 'preferences', 'notes')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    readonly_fields = ('created_at', 'updated_at')
