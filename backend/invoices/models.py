from django.db import models
from django.core.validators import MinValueValidator
from decimal import Decimal
from core.models import TenantAwareModel


class InvoiceItem(models.Model):
    """Invoice item template for menu-style items"""
    
    CATEGORY_CHOICES = [
        ('food', 'Food & Beverage'),
        ('amenity', 'Room Amenities'),
        ('service', 'Services'),
        ('equipment', 'Equipment Rental'),
        ('facility', 'Facility Usage'),
        ('other', 'Other'),
    ]
    
    name = models.CharField(max_length=100, help_text="Item name")
    description = models.TextField(blank=True, help_text="Item description")
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default='other')
    price = models.DecimalField(
        max_digits=10, 
        decimal_places=2,
        validators=[MinValueValidator(0)],
        help_text="Item price"
    )
    is_active = models.BooleanField(default=True, help_text="Item availability")
    is_taxable = models.BooleanField(default=True, help_text="Subject to tax")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    def __str__(self):
        return f"{self.name} (${self.price})"
    
    class Meta:
        db_table = 'invoices_invoiceitem'
        verbose_name = 'Invoice Item'
        verbose_name_plural = 'Invoice Items'
        ordering = ['category', 'name']


class BookingInvoiceItem(models.Model):
    """Invoice items added to specific bookings"""
    
    booking = models.ForeignKey(
        'bookings.Booking', 
        on_delete=models.CASCADE, 
        related_name='invoice_items'
    )
    invoice_item = models.ForeignKey(
        InvoiceItem, 
        on_delete=models.CASCADE, 
        related_name='booking_items'
    )
    quantity = models.PositiveIntegerField(
        default=1,
        validators=[MinValueValidator(1)],
        help_text="Quantity of item"
    )
    unit_price = models.DecimalField(
        max_digits=10, 
        decimal_places=2,
        help_text="Price per unit at time of booking"
    )
    total_price = models.DecimalField(
        max_digits=10, 
        decimal_places=2,
        help_text="Total price (quantity * unit_price)"
    )
    notes = models.TextField(blank=True, help_text="Item notes")
    added_at = models.DateTimeField(auto_now_add=True)
    
    def save(self, *args, **kwargs):
        """Override save to calculate total_price"""
        self.total_price = self.quantity * self.unit_price
        super().save(*args, **kwargs)
    
    def __str__(self):
        return f"{self.invoice_item.name} x{self.quantity} for {self.booking}"
    
    class Meta:
        db_table = 'invoices_bookinginvoiceitem'
        verbose_name = 'Booking Invoice Item'
        verbose_name_plural = 'Booking Invoice Items'
        ordering = ['-added_at']


class Invoice(TenantAwareModel):
    """Hotel invoice model"""
    
    STATUS_CHOICES = [
        ('draft', 'Draft'),
        ('pending', 'Pending'),
        ('paid', 'Paid'),
        ('partial', 'Partially Paid'),
        ('overdue', 'Overdue'),
        ('cancelled', 'Cancelled'),
        ('refunded', 'Refunded'),
    ]
    
    PAYMENT_METHOD_CHOICES = [
        ('cash', 'Cash'),
        ('credit_card', 'Credit Card'),
        ('debit_card', 'Debit Card'),
        ('bank_transfer', 'Bank Transfer'),
        ('check', 'Check'),
        ('online', 'Online Payment'),
        ('corporate', 'Corporate Account'),
        ('other', 'Other'),
    ]
    
    # Relationships
    booking = models.OneToOneField(
        'bookings.Booking', 
        on_delete=models.CASCADE, 
        related_name='invoice'
    )
    guest = models.ForeignKey(
        'guests.Guest', 
        on_delete=models.CASCADE, 
        related_name='invoices'
    )
    created_by = models.ForeignKey(
        'users.CustomUser',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='created_invoices',
        help_text="Staff member who created the invoice"
    )
    
    # Invoice details
    invoice_number = models.CharField(
        max_length=20, 
        unique=True,
        help_text="Unique invoice number"
    )
    issue_date = models.DateField(auto_now_add=True)
    due_date = models.DateField(help_text="Payment due date")
    
    # Amounts
    room_charges = models.DecimalField(
        max_digits=10, 
        decimal_places=2,
        default=Decimal('0.00'),
        help_text="Total room charges"
    )
    service_charges = models.DecimalField(
        max_digits=10, 
        decimal_places=2,
        default=Decimal('0.00'),
        help_text="Total service charges"
    )
    invoice_items_total = models.DecimalField(
        max_digits=10, 
        decimal_places=2,
        default=Decimal('0.00'),
        help_text="Total invoice items charges"
    )
    tax_rate = models.DecimalField(
        max_digits=5, 
        decimal_places=2,
        default=Decimal('0.00'),
        validators=[MinValueValidator(0)],
        help_text="Tax rate percentage"
    )
    tax_amount = models.DecimalField(
        max_digits=10, 
        decimal_places=2,
        default=Decimal('0.00'),
        help_text="Total tax amount"
    )
    discount_rate = models.DecimalField(
        max_digits=5, 
        decimal_places=2,
        default=Decimal('0.00'),
        validators=[MinValueValidator(0)],
        help_text="Discount rate percentage"
    )
    discount_amount = models.DecimalField(
        max_digits=10, 
        decimal_places=2,
        default=Decimal('0.00'),
        help_text="Total discount amount"
    )
    subtotal = models.DecimalField(
        max_digits=10, 
        decimal_places=2,
        default=Decimal('0.00'),
        help_text="Subtotal before tax and discount"
    )
    total_amount = models.DecimalField(
        max_digits=10, 
        decimal_places=2,
        default=Decimal('0.00'),
        help_text="Final total amount"
    )
    paid_amount = models.DecimalField(
        max_digits=10, 
        decimal_places=2,
        default=Decimal('0.00'),
        help_text="Amount already paid"
    )
    balance_due = models.DecimalField(
        max_digits=10, 
        decimal_places=2,
        default=Decimal('0.00'),
        help_text="Remaining balance"
    )
    
    # Status and payment
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='draft')
    payment_method = models.CharField(
        max_length=20, 
        choices=PAYMENT_METHOD_CHOICES, 
        blank=True,
        null=True
    )
    payment_reference = models.CharField(
        max_length=100, 
        blank=True,
        help_text="Payment reference number"
    )
    
    # Additional information
    notes = models.TextField(blank=True, help_text="Invoice notes")
    terms_and_conditions = models.TextField(
        blank=True,
        help_text="Terms and conditions"
    )
    
    # Timestamps
    paid_at = models.DateTimeField(blank=True, null=True)

    def save(self, *args, **kwargs):
        """Override save to generate invoice number and calculate totals"""
        if not self.invoice_number:
            self.invoice_number = self.generate_invoice_number()
        
        if not self.due_date:
            from django.utils import timezone
            self.due_date = timezone.now().date()
        
        # Calculate invoice items total
        if self.booking_id:
            self.invoice_items_total = sum(
                item.total_price for item in self.booking.invoice_items.all()
            )
        
        # Calculate amounts
        self.subtotal = self.room_charges + self.service_charges + self.invoice_items_total
        
        # Calculate discount
        if self.discount_rate > 0:
            self.discount_amount = (self.subtotal * self.discount_rate) / 100
        
        # Calculate tax on discounted amount
        taxable_amount = self.subtotal - self.discount_amount
        if self.tax_rate > 0:
            self.tax_amount = (taxable_amount * self.tax_rate) / 100
        
        # Calculate total
        self.total_amount = taxable_amount + self.tax_amount
        
        # Calculate balance due
        self.balance_due = self.total_amount - self.paid_amount
        
        # Update status based on payment
        if self.paid_amount >= self.total_amount:
            self.status = 'paid'
        elif self.paid_amount > 0:
            self.status = 'partial'
        
        super().save(*args, **kwargs)
    
    def generate_invoice_number(self):
        """Generate unique invoice number"""
        from datetime import datetime
        import uuid
        current_date = datetime.now().strftime('%Y%m%d')
        suffix = uuid.uuid4().hex[:4].upper()
        return f"INV-{current_date}-{suffix}"
    
    @property
    def is_overdue(self):
        """Check if invoice is overdue"""
        from django.utils import timezone
        return (
            self.due_date < timezone.now().date() and
            self.status not in ['paid', 'cancelled', 'refunded']
        )
    
    @property
    def payment_percentage(self):
        """Calculate payment percentage"""
        if self.total_amount > 0:
            return (self.paid_amount / self.total_amount) * 100
        return 0
    
    def add_payment(self, amount, payment_method=None, reference=None):
        """Add a payment to the invoice"""
        self.paid_amount += Decimal(str(amount))
        
        if payment_method:
            self.payment_method = payment_method
        if reference:
            self.payment_reference = reference
        
        if self.paid_amount >= self.total_amount:
            self.status = 'paid'
            self.paid_at = timezone.now()
        elif self.paid_amount > 0:
            self.status = 'partial'
        
        self.save()
    
    def __str__(self):
        return f"Invoice {self.invoice_number} - {self.guest.display_name} - ${self.total_amount}"
    
    class Meta:
        db_table = 'invoices_invoice'
        verbose_name = 'Invoice'
        verbose_name_plural = 'Invoices'
        ordering = ['-created_at']


class Payment(TenantAwareModel):
    """Records individual payment transactions against an invoice."""

    PAYMENT_METHODS = [
        ('cash', 'Cash'),
        ('credit_card', 'Credit Card'),
        ('debit_card', 'Debit Card'),
        ('bank_transfer', 'Bank Transfer'),
        ('check', 'Check'),
        ('online', 'Online Payment'),
        ('corporate', 'Corporate Account'),
        ('other', 'Other'),
    ]

    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
        ('refunded', 'Refunded'),
    ]

    invoice = models.ForeignKey(
        Invoice,
        on_delete=models.CASCADE,
        related_name='payments',
    )
    amount = models.DecimalField(max_digits=10, decimal_places=2, validators=[MinValueValidator(Decimal('0.01'))])
    payment_method = models.CharField(max_length=20, choices=PAYMENT_METHODS, default='cash')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='completed')
    reference = models.CharField(max_length=100, blank=True, help_text='Payment reference / transaction ID')
    notes = models.TextField(blank=True)
    paid_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Payment {self.pk} — {self.invoice.invoice_number} — ${self.amount}"

    class Meta:
        db_table = 'invoices_payment'
        verbose_name = 'Payment'
        verbose_name_plural = 'Payments'
        ordering = ['-paid_at']
