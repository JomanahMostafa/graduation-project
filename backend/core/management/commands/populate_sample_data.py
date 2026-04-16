from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from rooms.models import Room
from guests.models import Guest
from bookings.models import Booking
from decimal import Decimal
from datetime import date, timedelta

User = get_user_model()

class Command(BaseCommand):
    help = 'Populate database with sample data for testing'

    def handle(self, *args, **options):
        self.stdout.write('Creating sample data...')
        
        # Create admin user if not exists
        if not User.objects.filter(username='admin').exists():
            admin_user = User.objects.create_superuser(
                username='admin',
                email='admin@stepinn.com',
                password='admin123',
                first_name='Admin',
                last_name='User',
                role='admin'
            )
            self.stdout.write(f'Created admin user: {admin_user.username}')
        else:
            admin_user = User.objects.get(username='admin')
        
        # Create sample rooms
        rooms_data = [
            {
                'number': '101',
                'type': 'single',
                'floor': 1,
                'status': 'available',
                'price': Decimal('120.00'),
                'capacity': 2,
                'amenities': 'WiFi, AC, TV, Mini Bar',
                'description': 'Comfortable single room with city view',
                'size_sqm': 25,
                'has_balcony': False,
                'has_sea_view': False,
                'wifi_available': True,
                'ac_available': True
            },
            {
                'number': '201',
                'type': 'double',
                'floor': 2,
                'status': 'available',
                'price': Decimal('180.00'),
                'capacity': 3,
                'amenities': 'WiFi, AC, TV, Mini Bar, Balcony',
                'description': 'Spacious double room with balcony',
                'size_sqm': 35,
                'has_balcony': True,
                'has_sea_view': False,
                'wifi_available': True,
                'ac_available': True
            },
            {
                'number': '301',
                'type': 'suite',
                'floor': 3,
                'status': 'occupied',
                'price': Decimal('350.00'),
                'capacity': 4,
                'amenities': 'WiFi, AC, TV, Mini Bar, Balcony, Jacuzzi',
                'description': 'Luxury suite with jacuzzi and sea view',
                'size_sqm': 60,
                'has_balcony': True,
                'has_sea_view': True,
                'wifi_available': True,
                'ac_available': True
            },
            {
                'number': '102',
                'type': 'single',
                'floor': 1,
                'status': 'cleaning',
                'price': Decimal('120.00'),
                'capacity': 2,
                'amenities': 'WiFi, AC, TV, Mini Bar',
                'description': 'Comfortable single room with garden view',
                'size_sqm': 25,
                'has_balcony': False,
                'has_sea_view': False,
                'wifi_available': True,
                'ac_available': True
            },
            {
                'number': '401',
                'type': 'deluxe',
                'floor': 4,
                'status': 'available',
                'price': Decimal('250.00'),
                'capacity': 3,
                'amenities': 'WiFi, AC, TV, Mini Bar, Balcony, Safe',
                'description': 'Deluxe room with premium amenities',
                'size_sqm': 40,
                'has_balcony': True,
                'has_sea_view': True,
                'wifi_available': True,
                'ac_available': True
            }
        ]
        
        for room_data in rooms_data:
            room, created = Room.objects.get_or_create(
                number=room_data['number'],
                defaults=room_data
            )
            if created:
                self.stdout.write(f'Created room: {room.number}')
        
        # Create sample guests
        guests_data = [
            {
                'title': 'mr',
                'first_name': 'John',
                'last_name': 'Smith',
                'email': 'john.smith@email.com',
                'phone': '+1234567890',
                'nationality': 'American',
                'passport_id': 'US123456789',
                'date_of_birth': date(1985, 6, 15),
                'address': '123 Main St, Apartment 4B',
                'city': 'New York',
                'country': 'United States',
                'postal_code': '10001',
                'emergency_contact_name': 'Jane Smith',
                'emergency_contact_phone': '+1234567891',
                'preferences': 'Non-smoking room, high floor',
                'notes': 'Frequent business traveler',
                'is_vip': False,
                'blacklisted': False
            },
            {
                'title': 'mrs',
                'first_name': 'Sarah',
                'last_name': 'Johnson',
                'email': 'sarah.j@email.com',
                'phone': '+1234567891',
                'nationality': 'British',
                'passport_id': 'UK987654321',
                'date_of_birth': date(1978, 3, 22),
                'address': '456 Oak Avenue, Suite 12',
                'city': 'Los Angeles',
                'country': 'United States',
                'postal_code': '90210',
                'emergency_contact_name': 'Robert Johnson',
                'emergency_contact_phone': '+1234567892',
                'preferences': 'Vegetarian meals, sea view',
                'notes': 'VIP customer, allergic to shellfish',
                'is_vip': True,
                'blacklisted': False
            },
            {
                'title': 'dr',
                'first_name': 'Mike',
                'last_name': 'Davis',
                'email': 'mike.davis@email.com',
                'phone': '+1234567892',
                'nationality': 'Canadian',
                'passport_id': 'CA456789123',
                'date_of_birth': date(1982, 11, 8),
                'address': '789 Pine Street',
                'city': 'Chicago',
                'country': 'United States',
                'postal_code': '60601',
                'emergency_contact_name': 'Lisa Davis',
                'emergency_contact_phone': '+1234567893',
                'preferences': 'Quiet room, late checkout',
                'notes': 'Doctor attending medical conference',
                'is_vip': False,
                'blacklisted': False
            }
        ]
        
        for guest_data in guests_data:
            guest, created = Guest.objects.get_or_create(
                passport_id=guest_data['passport_id'],
                defaults=guest_data
            )
            if created:
                self.stdout.write(f'Created guest: {guest.display_name}')
        
        # Create sample bookings
        today = date.today()
        john = Guest.objects.get(passport_id='US123456789')
        sarah = Guest.objects.get(passport_id='UK987654321')
        room_101 = Room.objects.get(number='101')
        room_201 = Room.objects.get(number='201')
        room_301 = Room.objects.get(number='301')
        
        bookings_data = [
            {
                'guest': john,
                'room': room_101,
                'check_in': today + timedelta(days=1),
                'check_out': today + timedelta(days=4),
                'num_adults': 2,
                'num_children': 0,
                'room_rate': room_101.price,
                'source': 'website',
                'status': 'confirmed',
                'payment_status': 'paid',
                'special_requests': 'Late check-in requested',
                'notes': 'Corporate booking',
                'created_by': admin_user
            },
            {
                'guest': sarah,
                'room': room_201,
                'check_in': today,
                'check_out': today + timedelta(days=3),
                'num_adults': 2,
                'num_children': 1,
                'room_rate': room_201.price,
                'source': 'phone',
                'status': 'checked_in',
                'payment_status': 'paid',
                'special_requests': 'Ocean view preferred',
                'notes': 'VIP guest - complimentary upgrade',
                'created_by': admin_user
            },
            {
                'guest': sarah,
                'room': room_301,
                'check_in': today - timedelta(days=2),
                'check_out': today + timedelta(days=1),
                'num_adults': 2,
                'num_children': 0,
                'room_rate': room_301.price,
                'source': 'booking_com',
                'status': 'checked_in',
                'payment_status': 'paid',
                'special_requests': 'Honeymoon suite',
                'notes': 'Anniversary celebration',
                'created_by': admin_user
            }
        ]
        
        for booking_data in bookings_data:
            # Check if booking already exists for this guest and dates
            existing = Booking.objects.filter(
                guest=booking_data['guest'],
                room=booking_data['room'],
                check_in=booking_data['check_in']
            ).first()
            
            if not existing:
                booking = Booking.objects.create(**booking_data)
                self.stdout.write(f'Created booking: {booking.booking_reference}')
        
        # Update room statuses based on bookings
        room_301.status = 'occupied'
        room_301.save()
        
        self.stdout.write(
            self.style.SUCCESS('Successfully created sample data!')
        )
        self.stdout.write('You can now test the API endpoints with actual data.')
        self.stdout.write('Admin credentials: admin / admin123') 