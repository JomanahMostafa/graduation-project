from django.shortcuts import render
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Q, Sum, Count
from django.utils import timezone
from .models import Invoice, InvoiceItem, BookingInvoiceItem
from .serializers import (
    InvoiceSerializer, InvoiceListSerializer, 
    InvoiceCreateSerializer, PaymentSerializer,
    InvoiceItemSerializer, InvoiceItemListSerializer,
    BookingInvoiceItemSerializer, BookingInvoiceItemCreateSerializer
)


class InvoiceItemViewSet(viewsets.ModelViewSet):
    """ViewSet for managing invoice item templates"""
    queryset = InvoiceItem.objects.all()
    permission_classes = []
    
    def get_serializer_class(self):
        if self.action == 'list':
            return InvoiceItemListSerializer
        return InvoiceItemSerializer
    
    def get_queryset(self):
        queryset = self.queryset
        
        # Filter by category
        category = self.request.query_params.get('category', None)
        if category:
            queryset = queryset.filter(category=category)
        
        # Filter by active status
        is_active = self.request.query_params.get('is_active', None)
        if is_active is not None:
            queryset = queryset.filter(is_active=is_active.lower() == 'true')
        
        # Search by name
        search = self.request.query_params.get('search', None)
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) | Q(description__icontains=search)
            )
        
        return queryset.order_by('category', 'name')


class BookingInvoiceItemViewSet(viewsets.ModelViewSet):
    """ViewSet for managing booking invoice items"""
    queryset = BookingInvoiceItem.objects.all().select_related('invoice_item', 'booking')
    permission_classes = []
    
    def get_serializer_class(self):
        if self.action == 'create':
            return BookingInvoiceItemCreateSerializer
        return BookingInvoiceItemSerializer
    
    def get_queryset(self):
        queryset = self.queryset
        
        # Tenant isolation
        tenant = getattr(self.request, 'tenant', None)
        if tenant:
            queryset = queryset.filter(booking__tenant=tenant)
        
        # Filter by booking
        booking_id = self.request.query_params.get('booking', None)
        if booking_id:
            queryset = queryset.filter(booking_id=booking_id)
        
        # Filter by invoice item category
        category = self.request.query_params.get('category', None)
        if category:
            queryset = queryset.filter(invoice_item__category=category)
        
        return queryset.order_by('-added_at')


class InvoiceViewSet(viewsets.ModelViewSet):
    """ViewSet for managing invoices"""
    queryset = Invoice.objects.all().select_related('booking', 'guest', 'created_by')
    permission_classes = []
    
    def get_serializer_class(self):
        if self.action == 'list':
            return InvoiceListSerializer
        elif self.action == 'create':
            return InvoiceCreateSerializer
        return InvoiceSerializer
    
    def get_queryset(self):
        queryset = self.queryset
        
        # Tenant isolation
        tenant = getattr(self.request, 'tenant', None)
        if tenant:
            queryset = queryset.filter(tenant=tenant)
        
        # Search by guest name or invoice number
        search = self.request.query_params.get('search', None)
        if search:
            queryset = queryset.filter(
                Q(guest__first_name__icontains=search) |
                Q(guest__last_name__icontains=search) |
                Q(invoice_number__icontains=search)
            )

        # Filter by status
        status_filter = self.request.query_params.get('status', None)
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        # Filter by payment method
        payment_method = self.request.query_params.get('payment_method', None)
        if payment_method:
            queryset = queryset.filter(payment_method=payment_method)
        
        # Filter by guest
        guest_id = self.request.query_params.get('guest', None)
        if guest_id:
            queryset = queryset.filter(guest_id=guest_id)
        
        # Filter by booking
        booking_id = self.request.query_params.get('booking', None)
        if booking_id:
            queryset = queryset.filter(booking_id=booking_id)
        
        # Filter by date range
        issue_date_from = self.request.query_params.get('issue_date_from', None)
        issue_date_to = self.request.query_params.get('issue_date_to', None)
        if issue_date_from:
            queryset = queryset.filter(issue_date__gte=issue_date_from)
        if issue_date_to:
            queryset = queryset.filter(issue_date__lte=issue_date_to)
        
        # Filter overdue invoices
        if self.request.query_params.get('overdue', None) == 'true':
            today = timezone.now().date()
            queryset = queryset.filter(
                due_date__lt=today,
                status__in=['pending', 'partial']
            )
        
        # Filter unpaid invoices
        if self.request.query_params.get('unpaid', None) == 'true':
            queryset = queryset.filter(status__in=['pending', 'partial'])
        
        return queryset.order_by('-created_at')
    
    @action(detail=True, methods=['post'])
    def add_payment(self, request, pk=None):
        """Add a payment to an invoice"""
        invoice = self.get_object()
        serializer = PaymentSerializer(
            data=request.data, 
            context={'invoice': invoice}
        )
        
        if serializer.is_valid():
            amount = serializer.validated_data['amount']
            payment_method = serializer.validated_data['payment_method']
            payment_reference = serializer.validated_data.get('payment_reference', '')
            
            # Add payment to invoice
            invoice.add_payment(amount, payment_method, payment_reference)
            
            invoice_serializer = self.get_serializer(invoice)
            return Response({
                'invoice': invoice_serializer.data,
                'message': f'Payment of ${amount} added successfully'
            })
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=True, methods=['post'])
    def mark_paid(self, request, pk=None):
        """Mark invoice as fully paid"""
        invoice = self.get_object()
        
        if invoice.status == 'paid':
            return Response(
                {'error': 'Invoice is already marked as paid'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Set paid amount to total amount
        invoice.paid_amount = invoice.total_amount
        invoice.status = 'paid'
        invoice.paid_at = timezone.now()
        invoice.payment_method = request.data.get('payment_method', 'cash')
        invoice.payment_reference = request.data.get('payment_reference', '')
        invoice.save()
        
        serializer = self.get_serializer(invoice)
        return Response(serializer.data)
    
    @action(detail=False, methods=['post'])
    def generate(self, request):
        """Generate invoice from booking"""
        booking_id = request.data.get('booking_id')
        
        if not booking_id:
            return Response(
                {'error': 'booking_id is required'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            from bookings.models import Booking
            booking = Booking.objects.select_related('guest', 'room').get(id=booking_id)
        except Booking.DoesNotExist:
            return Response(
                {'error': 'Booking not found'}, 
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Check if invoice already exists for this booking
        if hasattr(booking, 'invoice') and booking.invoice:
            return Response(
                {'error': 'Invoice already exists for this booking'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Calculate room charges
        from datetime import datetime
        from decimal import Decimal
        
        check_in = datetime.strptime(str(booking.check_in), '%Y-%m-%d').date()
        check_out = datetime.strptime(str(booking.check_out), '%Y-%m-%d').date()
        nights = (check_out - check_in).days or 1
        
        room_charges = Decimal(str(booking.total_price or 0))
        
        # Calculate service charges
        service_charges = sum(
            Decimal(str(service.total_price or 0)) 
            for service in booking.booking_services.all()
        )
        
        # Calculate due date (30 days from now)
        from datetime import timedelta
        due_date = datetime.now().date() + timedelta(days=30)
        
        # Create invoice
        invoice = Invoice.objects.create(
            booking=booking,
            guest=booking.guest,
            created_by=request.user if hasattr(request, 'user') and request.user.is_authenticated else None,
            due_date=due_date,
            room_charges=room_charges,
            service_charges=service_charges,
            tax_rate=Decimal('14.0'),  # 14% tax rate
            discount_rate=Decimal('0.0'),
            notes=f"Invoice for booking #{booking.id}",
            terms_and_conditions="Payment due within 30 days."
        )
        
        serializer = self.get_serializer(invoice)
        return Response({
            'invoice': serializer.data,
            'message': 'Invoice generated successfully'
        })

    @action(detail=True, methods=['post'])
    def refund(self, request, pk=None):
        """Process a refund for an invoice"""
        invoice = self.get_object()
        refund_amount = request.data.get('amount')
        
        if not refund_amount:
            return Response(
                {'error': 'Refund amount is required'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            refund_amount = float(refund_amount)
        except ValueError:
            return Response(
                {'error': 'Invalid refund amount'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if refund_amount > invoice.paid_amount:
            return Response(
                {'error': 'Refund amount cannot exceed paid amount'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Process refund
        invoice.paid_amount -= refund_amount
        if invoice.paid_amount == 0:
            invoice.status = 'refunded'
        elif invoice.paid_amount < invoice.total_amount:
            invoice.status = 'partial'
        
        invoice.save()
        
        serializer = self.get_serializer(invoice)
        return Response({
            'invoice': serializer.data,
            'message': f'Refund of ${refund_amount} processed successfully'
        })
    
    @action(detail=False, methods=['get'])
    def stats(self, request):
        """Get invoice statistics"""
        today = timezone.now().date()
        tenant = getattr(request, 'tenant', None)
        def iqs():
            qs = Invoice.objects.all()
            return qs.filter(tenant=tenant) if tenant else qs
        
        # Basic counts
        total_invoices = iqs().count()
        paid_invoices = iqs().filter(status='paid').count()
        overdue_invoices = iqs().filter(
            due_date__lt=today,
            status__in=['pending', 'partial']
        ).count()
        
        # Revenue statistics
        total_revenue = iqs().filter(
            status__in=['paid', 'partial']
        ).aggregate(Sum('paid_amount'))['paid_amount__sum'] or 0
        
        outstanding_amount = iqs().filter(
            status__in=['pending', 'partial']
        ).aggregate(Sum('balance_due'))['balance_due__sum'] or 0
        
        # This month statistics
        this_month_start = today.replace(day=1)
        this_month_revenue = iqs().filter(
            paid_at__gte=this_month_start,
            status__in=['paid', 'partial']
        ).aggregate(Sum('paid_amount'))['paid_amount__sum'] or 0
        
        # Payment method breakdown
        payment_methods = iqs().filter(
            status__in=['paid', 'partial']
        ).values('payment_method').annotate(
            count=Count('id'),
            total_amount=Sum('paid_amount')
        ).order_by('-total_amount')
        
        # Status breakdown
        status_breakdown = {}
        for status_choice, display_name in Invoice.STATUS_CHOICES:
            count = iqs().filter(status=status_choice).count()
            total_amount = iqs().filter(
                status=status_choice
            ).aggregate(Sum('total_amount'))['total_amount__sum'] or 0
            
            status_breakdown[status_choice] = {
                'name': display_name,
                'count': count,
                'total_amount': float(total_amount)
            }
        
        return Response({
            'total_invoices': total_invoices,
            'paid_invoices': paid_invoices,
            'overdue_invoices': overdue_invoices,
            'total_revenue': float(total_revenue),
            'outstanding_amount': float(outstanding_amount),
            'this_month_revenue': float(this_month_revenue),
            'payment_methods': list(payment_methods),
            'status_breakdown': status_breakdown
        })
    
    @action(detail=False, methods=['get'])
    def overdue(self, request):
        """Get all overdue invoices"""
        today = timezone.now().date()
        overdue_invoices = self.get_queryset().filter(
            due_date__lt=today,
            status__in=['pending', 'partial']
        ).order_by('due_date')
        
        serializer = self.get_serializer(overdue_invoices, many=True)
        return Response(serializer.data)
