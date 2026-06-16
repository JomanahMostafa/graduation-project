from django.contrib import admin
from .models import Plan, Tenant, Subscription, ContactMessage, Lead, Package


@admin.register(Plan)
class PlanAdmin(admin.ModelAdmin):
    list_display = ('display_name', 'name', 'monthly_price', 'max_rooms', 'max_staff', 'is_active')
    list_filter = ('is_active',)


@admin.register(Tenant)
class TenantAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug', 'email', 'city', 'country', 'is_active', 'created_at')
    list_filter = ('is_active', 'country')
    search_fields = ('name', 'slug', 'email')
    readonly_fields = ('id', 'created_at', 'updated_at')


@admin.register(Subscription)
class SubscriptionAdmin(admin.ModelAdmin):
    list_display = ('tenant', 'plan', 'status', 'billing_period', 'trial_end', 'created_at')
    list_filter = ('status', 'billing_period')
    search_fields = ('tenant__name',)


@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ('name', 'email', 'subject', 'created_at')
    list_filter = ('created_at',)
    search_fields = ('name', 'email', 'subject', 'message')
    readonly_fields = ('created_at',)


@admin.register(Lead)
class LeadAdmin(admin.ModelAdmin):
    list_display = ('full_name', 'email', 'hotel_name', 'hotel_size', 'country', 'created_at')
    list_filter = ('hotel_size', 'country', 'created_at')
    search_fields = ('full_name', 'email', 'hotel_name', 'country')
    readonly_fields = ('created_at',)


@admin.register(Package)
class PackageAdmin(admin.ModelAdmin):
    list_display = ('name', 'min_rooms', 'max_rooms', 'price', 'is_active', 'is_highlight')
    list_filter = ('is_active', 'is_highlight')
    search_fields = ('name', 'name_ar')


