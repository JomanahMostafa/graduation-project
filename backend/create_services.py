import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from services.models import Service
from invoices.models import InvoiceItem
from decimal import Decimal

# Create services
services_data = [
    {'name': 'Room Service', 'price': Decimal('25.00'), 'category': 'food', 'is_active': True, 'is_taxable': True},
    {'name': 'Laundry Service', 'price': Decimal('15.00'), 'category': 'cleaning', 'is_active': True, 'is_taxable': False},
    {'name': 'Spa Treatment', 'price': Decimal('100.00'), 'category': 'wellness', 'is_active': True, 'is_taxable': True},
]

for service_data in services_data:
    service, created = Service.objects.get_or_create(
        name=service_data['name'],
        defaults=service_data
    )
    if created:
        print(f'Created service: {service.name}')
    else:
        print(f'Service already exists: {service.name}')

# Create invoice items
items_data = [
    {'name': 'Mini Bar', 'price': Decimal('20.00'), 'category': 'food', 'is_active': True, 'is_taxable': True},
    {'name': 'Phone Calls', 'price': Decimal('5.00'), 'category': 'communication', 'is_active': True, 'is_taxable': False},
    {'name': 'Movie Rental', 'price': Decimal('8.00'), 'category': 'entertainment', 'is_active': True, 'is_taxable': True},
]

for item_data in items_data:
    item, created = InvoiceItem.objects.get_or_create(
        name=item_data['name'],
        defaults=item_data
    )
    if created:
        print(f'Created invoice item: {item.name}')
    else:
        print(f'Invoice item already exists: {item.name}')

print('Sample data creation completed!') 