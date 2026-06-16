import random
from datetime import timedelta
from django.core.management.base import BaseCommand
from django.utils import timezone
from django.db import transaction
from faker import Faker
from core.models import TenantAwareModel
from tenants.models import Tenant
from users.models import CustomUser
from rooms.models import Room
from guests.models import Guest
from bookings.models import Booking

fake = Faker()

class Command(BaseCommand):
    help = 'Seed database with 30 hotels, 50 rooms each, 100 guests, and 200 reservations.'

    def handle(self, *args, **kwargs):
        self.stdout.write('Starting database seeding...')
        
        # We need to make sure we don't blow up memory
        with transaction.atomic():
            for i in range(30):
                self.stdout.write(f'Creating hotel {i+1}/30...')
                
                # 1. Create Tenant (Hotel)
                hotel_name = f"{fake.company()} Hotel & Spa"
                tenant = Tenant.objects.create(
                    name=hotel_name,
                    slug=f"hotel-{fake.unique.random_int(min=10000, max=99999)}",
                    is_active=True
                )
                
                # 2. Create Owner User
                owner = CustomUser.objects.create_user(
                    email=f"owner{i}@hotel.com",
                    username=f"owner_{tenant.slug.replace('-', '_')}",
                    password="password123",
                    first_name=fake.first_name(),
                    last_name=fake.last_name(),
                    role='owner',
                    tenant=tenant,
                    is_staff=True
                )
                
                # Create some staff
                for _ in range(3):
                    CustomUser.objects.create_user(
                        email=fake.unique.email(),
                        username=fake.unique.user_name(),
                        password="password123",
                        first_name=fake.first_name(),
                        last_name=fake.last_name(),
                        role=random.choice(['manager', 'receptionist', 'housekeeping']),
                        tenant=tenant
                    )
                
                # 3. Create 50 Rooms
                room_types = ['standard', 'deluxe', 'suite', 'penthouse']
                statuses = ['available', 'occupied', 'maintenance', 'cleaning']
                rooms = []
                for r in range(50):
                    room = Room(
                        tenant=tenant,
                        number=f"H{i+1:02d}-{r+1:03d}",
                        type=random.choice(room_types),
                        status=random.choices(statuses, weights=[0.7, 0.2, 0.05, 0.05])[0],
                        floor=random.randint(1, 10),
                        capacity=random.randint(1, 4),
                        price=random.randint(50, 500)
                    )
                    rooms.append(room)
                Room.objects.bulk_create(rooms)
                created_rooms = list(Room.objects.filter(tenant=tenant))
                
                # 4. Create 100 Guests
                guests = []
                for _ in range(100):
                    guest = Guest(
                        tenant=tenant,
                        title=random.choice(['mr', 'mrs', 'ms', 'dr']),
                        first_name=fake.first_name(),
                        last_name=fake.last_name(),
                        email=fake.unique.email(),
                        phone=fake.phone_number()[:20],
                        nationality=fake.country()[:50],
                        passport_id=fake.ean13(),
                        is_vip=random.random() < 0.1
                    )
                    guests.append(guest)
                Guest.objects.bulk_create(guests)
                created_guests = list(Guest.objects.filter(tenant=tenant))
                
                # 5. Create 200 Bookings
                sources = ['website', 'booking_com', 'expedia', 'walk_in']
                b_statuses = ['pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled']
                bookings = []
                now = timezone.now()
                
                for _ in range(200):
                    check_in = now + timedelta(days=random.randint(-30, 30))
                    check_out = check_in + timedelta(days=random.randint(1, 7))
                    room = random.choice(created_rooms)
                    guest = random.choice(created_guests)
                    
                    booking = Booking(
                        tenant=tenant,
                        room=room,
                        guest=guest,
                        created_by=owner,
                        booking_reference=f"BKG-{i+1:02d}{len(bookings):04d}-{fake.unique.random_int(min=1000, max=9999)}",
                        source=random.choice(sources),
                        status=random.choice(b_statuses),
                        payment_status=random.choice(['pending', 'partial', 'paid']),
                        check_in=check_in.date(),
                        check_out=check_out.date(),
                        num_adults=random.randint(1, 2),
                        num_children=0,
                        room_rate=room.price,
                        total_room_cost=room.price * (check_out - check_in).days,
                        total_price=room.price * (check_out - check_in).days,
                        notes=fake.text()[:100]
                    )
                    bookings.append(booking)
                Booking.objects.bulk_create(bookings)
        
        self.stdout.write(self.style.SUCCESS('Successfully seeded the database!'))
