from django.contrib import admin
from unfold.admin import ModelAdmin, TabularInline
from .models import Invoice, InvoiceItem, BookingInvoiceItem


@admin.register(InvoiceItem)
class InvoiceItemAdmin(ModelAdmin):
    list_display = ('name', 'category', 'price', 'is_active', 'is_taxable', 'created_at')
    list_filter = ('category', 'is_active', 'is_taxable', 'created_at')
    search_fields = ('name', 'description')
    ordering = ('category', 'name')
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('name', 'description', 'category')
        }),
        ('Pricing & Tax', {
            'fields': ('price', 'is_taxable')
        }),
        ('Status', {
            'fields': ('is_active',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    readonly_fields = ('created_at', 'updated_at')


@admin.register(BookingInvoiceItem)
class BookingInvoiceItemAdmin(ModelAdmin):
    list_display = ('item_name', 'booking_reference', 'quantity', 'unit_price', 'total_price', 'added_at')
    list_filter = ('invoice_item__category', 'added_at')
    search_fields = ('invoice_item__name', 'booking__booking_reference', 'booking__guest__first_name', 'booking__guest__last_name')
    ordering = ('-added_at',)
    
    fieldsets = (
        ('Item Details', {
            'fields': ('invoice_item', 'booking', 'quantity', 'unit_price', 'total_price')
        }),
        ('Additional Information', {
            'fields': ('notes',)
        }),
        ('Timestamps', {
            'fields': ('added_at',),
            'classes': ('collapse',)
        }),
    )
    
    readonly_fields = ('total_price', 'added_at')
    
    def item_name(self, obj):
        return obj.invoice_item.name
    item_name.short_description = 'Item'
    
    def booking_reference(self, obj):
        return obj.booking.booking_reference
    booking_reference.short_description = 'Booking'


@admin.register(Invoice)
class InvoiceAdmin(ModelAdmin):
    list_display = ('invoice_number', 'guest_name', 'booking_reference', 'issue_date', 'due_date', 'total_amount', 'paid_amount', 'status')
    list_filter = ('status', 'payment_method', 'issue_date', 'due_date')
    search_fields = ('invoice_number', 'guest__first_name', 'guest__last_name', 'booking__booking_reference')
    ordering = ('-created_at',)
    date_hierarchy = 'issue_date'
    
    fieldsets = (
        ('Invoice Information', {
            'fields': ('invoice_number', 'booking', 'guest', 'created_by')
        }),
        ('Dates', {
            'fields': ('due_date',)
        }),
        ('Charges', {
            'fields': ('room_charges', 'service_charges', 'invoice_items_total', 'subtotal')
        }),
        ('Tax & Discount', {
            'fields': ('tax_rate', 'tax_amount', 'discount_rate', 'discount_amount')
        }),
        ('Payment', {
            'fields': ('total_amount', 'paid_amount', 'balance_due', 'status', 'payment_method', 'payment_reference')
        }),
        ('Additional Information', {
            'fields': ('notes', 'terms_and_conditions'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('issue_date', 'paid_at', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    readonly_fields = ('invoice_number', 'issue_date', 'subtotal', 'total_amount', 'balance_due', 'invoice_items_total', 'created_at', 'updated_at')
    
    def guest_name(self, obj):
        return obj.guest.display_name
    guest_name.short_description = 'Guest'
    
    def booking_reference(self, obj):
        return obj.booking.booking_reference
    booking_reference.short_description = 'Booking'
