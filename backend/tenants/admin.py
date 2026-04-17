from django.contrib import admin
from .models import Plan, Tenant, Subscription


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
