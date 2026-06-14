from django.shortcuts import render
from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action, permission_classes
from rest_framework.response import Response
from django.utils import timezone
from django.db.models import Sum, Count, Q, F
from django.db.models.functions import TruncDay, TruncMonth, TruncYear
from datetime import datetime, timedelta
from decimal import Decimal
from django.http import HttpResponse
import csv
from bookings.models import Booking
from services.models import BookingService, ServiceItem
from invoices.models import Invoice, BookingInvoiceItem
from rooms.models import Room


class RevenueAnalyticsViewSet(viewsets.ViewSet):
    """ViewSet for revenue analytics and reporting"""
    # Keep analytics readable by authenticated users by default
    permission_classes = [permissions.IsAuthenticated]
    
    @action(detail=False, methods=['get'])
    def overview(self, request):
        """Get overall revenue overview"""
        tenant = getattr(request, 'tenant', None)

        def bqs():
            qs = Booking.objects.filter(status__in=['confirmed', 'checked_in', 'checked_out'])
            return qs.filter(tenant=tenant) if tenant else qs

        # Get total revenue from all sources
        total_bookings_revenue = bqs().aggregate(
            total=Sum('total_price')
        )['total'] or Decimal('0.00')
        
        # Total from booking services
        _bsvc = BookingService.objects.filter(
            booking__status__in=['confirmed', 'checked_in', 'checked_out'],
            status__in=['confirmed', 'completed']
        )
        if tenant:
            _bsvc = _bsvc.filter(booking__tenant=tenant)
        total_services_revenue = _bsvc.aggregate(total=Sum('total_price'))['total'] or Decimal('0.00')

        # Total from invoice items
        _biitems = BookingInvoiceItem.objects.filter(
            booking__status__in=['confirmed', 'checked_in', 'checked_out']
        )
        if tenant:
            _biitems = _biitems.filter(booking__tenant=tenant)
        total_invoice_items_revenue = _biitems.aggregate(total=Sum('total_price'))['total'] or Decimal('0.00')

        # Total from legacy service items
        _legacysvc = ServiceItem.objects.filter(
            booking__status__in=['confirmed', 'checked_in', 'checked_out'],
            status__in=['confirmed', 'completed']
        )
        if tenant:
            _legacysvc = _legacysvc.filter(booking__tenant=tenant)
        total_legacy_services_revenue = _legacysvc.aggregate(total=Sum('total_price'))['total'] or Decimal('0.00')
        
        # Calculate total revenue
        total_revenue = (
            total_bookings_revenue + 
            total_services_revenue + 
            total_invoice_items_revenue +
            total_legacy_services_revenue
        )
        
        # Get current month revenue
        current_month_start = timezone.now().replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        _cm_bkgs = bqs().filter(created_at__gte=current_month_start)
        current_month_bookings = _cm_bkgs.aggregate(total=Sum('total_price'))['total'] or Decimal('0.00')

        _cm_svc = BookingService.objects.filter(
            booking__status__in=['confirmed', 'checked_in', 'checked_out'],
            status__in=['confirmed', 'completed'],
            added_at__gte=current_month_start
        )
        if tenant:
            _cm_svc = _cm_svc.filter(booking__tenant=tenant)
        current_month_services = _cm_svc.aggregate(total=Sum('total_price'))['total'] or Decimal('0.00')

        _cm_items = BookingInvoiceItem.objects.filter(
            booking__status__in=['confirmed', 'checked_in', 'checked_out'],
            added_at__gte=current_month_start
        )
        if tenant:
            _cm_items = _cm_items.filter(booking__tenant=tenant)
        current_month_items = _cm_items.aggregate(total=Sum('total_price'))['total'] or Decimal('0.00')

        _cm_legacy = ServiceItem.objects.filter(
            booking__status__in=['confirmed', 'checked_in', 'checked_out'],
            status__in=['confirmed', 'completed'],
            created_at__gte=current_month_start
        )
        if tenant:
            _cm_legacy = _cm_legacy.filter(booking__tenant=tenant)
        current_month_legacy = _cm_legacy.aggregate(total=Sum('total_price'))['total'] or Decimal('0.00')
        
        current_month_revenue = (
            current_month_bookings + 
            current_month_services + 
            current_month_items +
            current_month_legacy
        )
        
        # Get today's revenue
        today_start = timezone.now().replace(hour=0, minute=0, second=0, microsecond=0)
        _today_bkgs = bqs().filter(created_at__gte=today_start)
        today_bookings = _today_bkgs.aggregate(total=Sum('total_price'))['total'] or Decimal('0.00')

        _today_svc = BookingService.objects.filter(
            booking__status__in=['confirmed', 'checked_in', 'checked_out'],
            status__in=['confirmed', 'completed'],
            added_at__gte=today_start
        )
        if tenant:
            _today_svc = _today_svc.filter(booking__tenant=tenant)
        today_services = _today_svc.aggregate(total=Sum('total_price'))['total'] or Decimal('0.00')

        _today_items = BookingInvoiceItem.objects.filter(
            booking__status__in=['confirmed', 'checked_in', 'checked_out'],
            added_at__gte=today_start
        )
        if tenant:
            _today_items = _today_items.filter(booking__tenant=tenant)
        today_items = _today_items.aggregate(total=Sum('total_price'))['total'] or Decimal('0.00')

        _today_legacy = ServiceItem.objects.filter(
            booking__status__in=['confirmed', 'checked_in', 'checked_out'],
            status__in=['confirmed', 'completed'],
            created_at__gte=today_start
        )
        if tenant:
            _today_legacy = _today_legacy.filter(booking__tenant=tenant)
        today_legacy = _today_legacy.aggregate(total=Sum('total_price'))['total'] or Decimal('0.00')
        
        today_revenue = (
            today_bookings + 
            today_services + 
            today_items +
            today_legacy
        )
        
        # Get statistics
        total_bookings = bqs().count()
        avg_booking_value = total_bookings_revenue / total_bookings if total_bookings > 0 else Decimal('0.00')
        
        return Response({
            'total_revenue': float(total_revenue),
            'current_month_revenue': float(current_month_revenue),
            'today_revenue': float(today_revenue),
            'total_bookings': total_bookings,
            'average_booking_value': float(avg_booking_value),
            'revenue_breakdown': {
                'room_revenue': float(total_bookings_revenue),
                'services_revenue': float(total_services_revenue + total_legacy_services_revenue),
                'items_revenue': float(total_invoice_items_revenue)
            }
        })
    
    @action(detail=False, methods=['get'])
    def daily_revenue(self, request):
        """Get daily revenue breakdown"""
        tenant = getattr(request, 'tenant', None)
        days = int(request.query_params.get('days', 30))
        start_date = timezone.now() - timedelta(days=days)

        # Daily booking revenue
        _dbkgs = Booking.objects.filter(
            status__in=['confirmed', 'checked_in', 'checked_out'],
            created_at__gte=start_date
        )
        if tenant:
            _dbkgs = _dbkgs.filter(tenant=tenant)
        daily_bookings = _dbkgs.annotate(
            day=TruncDay('created_at')
        ).values('day').annotate(
            revenue=Sum('total_price'),
            count=Count('id')
        ).order_by('day')
        
        # Daily services revenue
        _dsvc = BookingService.objects.filter(
            booking__status__in=['confirmed', 'checked_in', 'checked_out'],
            status__in=['confirmed', 'completed'],
            added_at__gte=start_date
        )
        if tenant:
            _dsvc = _dsvc.filter(booking__tenant=tenant)
        daily_services = _dsvc.annotate(
            day=TruncDay('added_at')
        ).values('day').annotate(
            revenue=Sum('total_price'),
            count=Count('id')
        ).order_by('day')

        # Daily invoice items revenue
        _ditems = BookingInvoiceItem.objects.filter(
            booking__status__in=['confirmed', 'checked_in', 'checked_out'],
            added_at__gte=start_date
        )
        if tenant:
            _ditems = _ditems.filter(booking__tenant=tenant)
        daily_items = _ditems.annotate(
            day=TruncDay('added_at')
        ).values('day').annotate(
            revenue=Sum('total_price'),
            count=Count('id')
        ).order_by('day')
        
        # Combine all daily revenue data
        daily_revenue = {}
        
        # Process bookings
        for item in daily_bookings:
            day_str = item['day'].strftime('%Y-%m-%d')
            if day_str not in daily_revenue:
                daily_revenue[day_str] = {
                    'date': day_str,
                    'total_revenue': 0,
                    'room_revenue': 0,
                    'services_revenue': 0,
                    'items_revenue': 0,
                    'total_transactions': 0
                }
            daily_revenue[day_str]['room_revenue'] = float(item['revenue'] or 0)
            daily_revenue[day_str]['total_transactions'] += item['count']
        
        # Process services
        for item in daily_services:
            day_str = item['day'].strftime('%Y-%m-%d')
            if day_str not in daily_revenue:
                daily_revenue[day_str] = {
                    'date': day_str,
                    'total_revenue': 0,
                    'room_revenue': 0,
                    'services_revenue': 0,
                    'items_revenue': 0,
                    'total_transactions': 0
                }
            daily_revenue[day_str]['services_revenue'] += float(item['revenue'] or 0)
            daily_revenue[day_str]['total_transactions'] += item['count']
        
        # Process invoice items
        for item in daily_items:
            day_str = item['day'].strftime('%Y-%m-%d')
            if day_str not in daily_revenue:
                daily_revenue[day_str] = {
                    'date': day_str,
                    'total_revenue': 0,
                    'room_revenue': 0,
                    'services_revenue': 0,
                    'items_revenue': 0,
                    'total_transactions': 0
                }
            daily_revenue[day_str]['items_revenue'] += float(item['revenue'] or 0)
            daily_revenue[day_str]['total_transactions'] += item['count']
        
        # Calculate total revenue for each day
        for day_data in daily_revenue.values():
            day_data['total_revenue'] = (
                day_data['room_revenue'] + 
                day_data['services_revenue'] + 
                day_data['items_revenue']
            )
        
        # Sort by date
        sorted_revenue = sorted(daily_revenue.values(), key=lambda x: x['date'])
        
        return Response({
            'daily_revenue': sorted_revenue,
            'period_days': days,
            'start_date': start_date.strftime('%Y-%m-%d'),
            'end_date': timezone.now().strftime('%Y-%m-%d')
        })
    
    @action(detail=False, methods=['get'])
    def monthly_revenue(self, request):
        """Get monthly revenue breakdown"""
        tenant = getattr(request, 'tenant', None)
        months = int(request.query_params.get('months', 12))
        start_date = timezone.now() - timedelta(days=months * 30)

        # Monthly booking revenue
        _mbkgs = Booking.objects.filter(
            status__in=['confirmed', 'checked_in', 'checked_out'],
            created_at__gte=start_date
        )
        if tenant:
            _mbkgs = _mbkgs.filter(tenant=tenant)
        monthly_bookings = _mbkgs.annotate(
            month=TruncMonth('created_at')
        ).values('month').annotate(
            revenue=Sum('total_price'),
            count=Count('id')
        ).order_by('month')
        
        # Monthly services revenue
        _msvc = BookingService.objects.filter(
            booking__status__in=['confirmed', 'checked_in', 'checked_out'],
            status__in=['confirmed', 'completed'],
            added_at__gte=start_date
        )
        if tenant:
            _msvc = _msvc.filter(booking__tenant=tenant)
        monthly_services = _msvc.annotate(
            month=TruncMonth('added_at')
        ).values('month').annotate(
            revenue=Sum('total_price'),
            count=Count('id')
        ).order_by('month')

        # Monthly invoice items revenue
        _mitems = BookingInvoiceItem.objects.filter(
            booking__status__in=['confirmed', 'checked_in', 'checked_out'],
            added_at__gte=start_date
        )
        if tenant:
            _mitems = _mitems.filter(booking__tenant=tenant)
        monthly_items = _mitems.annotate(
            month=TruncMonth('added_at')
        ).values('month').annotate(
            revenue=Sum('total_price'),
            count=Count('id')
        ).order_by('month')
        
        # Combine monthly data
        monthly_revenue = {}
        
        # Process bookings
        for item in monthly_bookings:
            month_str = item['month'].strftime('%Y-%m')
            if month_str not in monthly_revenue:
                monthly_revenue[month_str] = {
                    'month': month_str,
                    'month_name': item['month'].strftime('%B %Y'),
                    'total_revenue': 0,
                    'room_revenue': 0,
                    'services_revenue': 0,
                    'items_revenue': 0,
                    'total_transactions': 0
                }
            monthly_revenue[month_str]['room_revenue'] = float(item['revenue'] or 0)
            monthly_revenue[month_str]['total_transactions'] += item['count']
        
        # Process services
        for item in monthly_services:
            month_str = item['month'].strftime('%Y-%m')
            if month_str not in monthly_revenue:
                monthly_revenue[month_str] = {
                    'month': month_str,
                    'month_name': item['month'].strftime('%B %Y'),
                    'total_revenue': 0,
                    'room_revenue': 0,
                    'services_revenue': 0,
                    'items_revenue': 0,
                    'total_transactions': 0
                }
            monthly_revenue[month_str]['services_revenue'] += float(item['revenue'] or 0)
            monthly_revenue[month_str]['total_transactions'] += item['count']
        
        # Process invoice items
        for item in monthly_items:
            month_str = item['month'].strftime('%Y-%m')
            if month_str not in monthly_revenue:
                monthly_revenue[month_str] = {
                    'month': month_str,
                    'month_name': item['month'].strftime('%B %Y'),
                    'total_revenue': 0,
                    'room_revenue': 0,
                    'services_revenue': 0,
                    'items_revenue': 0,
                    'total_transactions': 0
                }
            monthly_revenue[month_str]['items_revenue'] += float(item['revenue'] or 0)
            monthly_revenue[month_str]['total_transactions'] += item['count']
        
        # Calculate total revenue for each month
        for month_data in monthly_revenue.values():
            month_data['total_revenue'] = (
                month_data['room_revenue'] + 
                month_data['services_revenue'] + 
                month_data['items_revenue']
            )
        
        # Sort by month
        sorted_revenue = sorted(monthly_revenue.values(), key=lambda x: x['month'])
        
        return Response({
            'monthly_revenue': sorted_revenue,
            'period_months': months,
            'start_date': start_date.strftime('%Y-%m-%d'),
            'end_date': timezone.now().strftime('%Y-%m-%d')
        })
    
    @action(detail=False, methods=['get'])
    def revenue_sources(self, request):
        """Get revenue breakdown by source"""
        tenant = getattr(request, 'tenant', None)

        # Room revenue by booking source
        _src_bkgs = Booking.objects.filter(status__in=['confirmed', 'checked_in', 'checked_out'])
        if tenant:
            _src_bkgs = _src_bkgs.filter(tenant=tenant)
        booking_sources = _src_bkgs.values('source').annotate(
            revenue=Sum('total_price'),
            count=Count('id')
        ).order_by('-revenue')

        # Service revenue by category
        _src_svc = BookingService.objects.filter(
            booking__status__in=['confirmed', 'checked_in', 'checked_out'],
            status__in=['confirmed', 'completed']
        )
        if tenant:
            _src_svc = _src_svc.filter(booking__tenant=tenant)
        service_categories = _src_svc.values('service__category').annotate(
            revenue=Sum('total_price'),
            count=Count('id')
        ).order_by('-revenue')

        # Invoice items by category
        _src_items = BookingInvoiceItem.objects.filter(
            booking__status__in=['confirmed', 'checked_in', 'checked_out']
        )
        if tenant:
            _src_items = _src_items.filter(booking__tenant=tenant)
        invoice_categories = _src_items.values('invoice_item__category').annotate(
            revenue=Sum('total_price'),
            count=Count('id')
        ).order_by('-revenue')
        
        # Format booking sources
        booking_source_choices = dict(Booking.SOURCE_CHOICES)
        formatted_booking_sources = []
        for item in booking_sources:
            formatted_booking_sources.append({
                'source': item['source'],
                'source_display': booking_source_choices.get(item['source'], item['source']),
                'revenue': float(item['revenue'] or 0),
                'transaction_count': item['count']
            })
        
        # Format service categories
        from services.models import Service
        service_category_choices = dict(Service.CATEGORY_CHOICES)
        formatted_service_categories = []
        for item in service_categories:
            formatted_service_categories.append({
                'category': item['service__category'],
                'category_display': service_category_choices.get(item['service__category'], item['service__category']),
                'revenue': float(item['revenue'] or 0),
                'transaction_count': item['count']
            })
        
        # Format invoice categories
        from invoices.models import InvoiceItem
        invoice_category_choices = dict(InvoiceItem.CATEGORY_CHOICES)
        formatted_invoice_categories = []
        for item in invoice_categories:
            formatted_invoice_categories.append({
                'category': item['invoice_item__category'],
                'category_display': invoice_category_choices.get(item['invoice_item__category'], item['invoice_item__category']),
                'revenue': float(item['revenue'] or 0),
                'transaction_count': item['count']
            })
        
        return Response({
            'booking_sources': formatted_booking_sources,
            'service_categories': formatted_service_categories,
            'invoice_categories': formatted_invoice_categories
        })
    
    @action(detail=False, methods=['get'])
    def top_performing(self, request):
        """Get top performing rooms, services, and items"""
        tenant = getattr(request, 'tenant', None)

        # Top performing rooms by revenue
        _top_bkgs = Booking.objects.filter(status__in=['confirmed', 'checked_in', 'checked_out'])
        if tenant:
            _top_bkgs = _top_bkgs.filter(tenant=tenant)
        top_rooms = _top_bkgs.values('room__number', 'room__type').annotate(
            revenue=Sum('total_price'),
            bookings_count=Count('id')
        ).order_by('-revenue')[:10]

        # Top performing services
        _top_svc = BookingService.objects.filter(
            booking__status__in=['confirmed', 'checked_in', 'checked_out'],
            status__in=['confirmed', 'completed']
        )
        if tenant:
            _top_svc = _top_svc.filter(booking__tenant=tenant)
        top_services = _top_svc.values('service__name', 'service__category').annotate(
            revenue=Sum('total_price'),
            orders_count=Count('id')
        ).order_by('-revenue')[:10]

        # Top performing invoice items
        _top_items = BookingInvoiceItem.objects.filter(
            booking__status__in=['confirmed', 'checked_in', 'checked_out']
        )
        if tenant:
            _top_items = _top_items.filter(booking__tenant=tenant)
        top_items = _top_items.values('invoice_item__name', 'invoice_item__category').annotate(
            revenue=Sum('total_price'),
            orders_count=Count('id')
        ).order_by('-revenue')[:10]
        
        # Format results
        formatted_rooms = []
        for room in top_rooms:
            formatted_rooms.append({
                'room_number': room['room__number'],
                'room_type': room['room__type'],
                'revenue': float(room['revenue'] or 0),
                'bookings_count': room['bookings_count']
            })
        
        formatted_services = []
        for service in top_services:
            formatted_services.append({
                'service_name': service['service__name'],
                'category': service['service__category'],
                'revenue': float(service['revenue'] or 0),
                'orders_count': service['orders_count']
            })
        
        formatted_items = []
        for item in top_items:
            formatted_items.append({
                'item_name': item['invoice_item__name'],
                'category': item['invoice_item__category'],
                'revenue': float(item['revenue'] or 0),
                'orders_count': item['orders_count']
            })
        
        return Response({
            'top_rooms': formatted_rooms,
            'top_services': formatted_services,
            'top_items': formatted_items
        })

    @action(detail=False, methods=['get'], url_path='occupancy')
    def occupancy(self, request):
        """
        Return occupancy rate per day for the requested date range.
        Query params: start_date (YYYY-MM-DD), end_date (YYYY-MM-DD)
        Defaults to the last 30 days.
        """
        tenant = getattr(request, 'tenant', None)

        try:
            end_date = datetime.strptime(
                request.query_params.get('end_date', timezone.now().date().isoformat()),
                '%Y-%m-%d'
            ).date()
            start_date = datetime.strptime(
                request.query_params.get('start_date', (end_date - timedelta(days=29)).isoformat()),
                '%Y-%m-%d'
            ).date()
        except ValueError:
            return Response({'error': 'Invalid date format. Use YYYY-MM-DD.'}, status=400)

        room_qs = Room.objects.filter(tenant=tenant) if tenant else Room.objects.all()
        total_rooms = room_qs.count()

        results = []
        current = start_date
        booking_qs = Booking.objects.filter(tenant=tenant) if tenant else Booking.objects.all()

        while current <= end_date:
            occupied = booking_qs.filter(
                status__in=['confirmed', 'checked_in', 'checked_out'],
                check_in__lte=current,
                check_out__gt=current,
            ).count()
            rate = round(occupied / total_rooms * 100, 2) if total_rooms > 0 else 0
            results.append({'date': current.isoformat(), 'occupied': occupied, 'occupancy_rate': rate})
            current += timedelta(days=1)

        return Response({'start_date': start_date, 'end_date': end_date, 'total_rooms': total_rooms, 'data': results})

    @action(detail=False, methods=['get'], url_path='export-csv')
    def export_csv(self, request):
        """
        Export revenue summary as CSV.
        Query params: start_date, end_date (YYYY-MM-DD). Defaults to last 30 days.
        """
        tenant = getattr(request, 'tenant', None)

        try:
            end_date = datetime.strptime(
                request.query_params.get('end_date', timezone.now().date().isoformat()),
                '%Y-%m-%d'
            ).date()
            start_date = datetime.strptime(
                request.query_params.get('start_date', (end_date - timedelta(days=29)).isoformat()),
                '%Y-%m-%d'
            ).date()
        except ValueError:
            return Response({'error': 'Invalid date format. Use YYYY-MM-DD.'}, status=400)

        booking_qs = Booking.objects.filter(tenant=tenant) if tenant else Booking.objects.all()
        bookings = booking_qs.filter(
            check_in__range=[start_date, end_date],
            status__in=['confirmed', 'checked_in', 'checked_out'],
        ).select_related('guest', 'room').order_by('check_in')

        response = HttpResponse(content_type='text/csv')
        response['Content-Disposition'] = (
            f'attachment; filename="revenue_{start_date}_{end_date}.csv"'
        )

        writer = csv.writer(response)
        writer.writerow(['Booking Reference', 'Guest', 'Room', 'Check-in', 'Check-out', 'Total Price', 'Status'])
        for b in bookings:
            writer.writerow([
                b.booking_reference,
                b.guest.full_name if b.guest else '',
                b.room.number if b.room else '',
                b.check_in,
                b.check_out,
                b.total_price,
                b.status,
            ])

        return response
