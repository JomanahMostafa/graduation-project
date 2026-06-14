"""
Management command: seed_pms
Creates 30 hotel tenants, each with:
  - 1 owner, 1 manager, 2 housekeeping staff
  - 50 rooms (varied types)
  - 100 guests
  - 200 reservations (varied statuses, spanning last 18 months)
  - Invoices & payments for completed/active bookings
  - 15-25 housekeeping tasks

Usage:
    python manage.py seed_pms [--clear] [--hotels N]

Owner login credentials:
    Email:    owner@hotel<N>.com
    Password: pms12345
"""

import random
import uuid
from datetime import date, timedelta, time as dt_time
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from tenants.models import Tenant, Plan
from rooms.models import Room
from guests.models import Guest
from bookings.models import Booking, generate_booking_reference
from housekeeping.models import HousekeepingUser, Task
from invoices.models import Invoice, Payment

User = get_user_model()

# ─── Data pools ───────────────────────────────────────────────────────────────

FIRST_NAMES = [
    "James", "John", "Robert", "Michael", "William", "David", "Richard",
    "Joseph", "Thomas", "Charles", "Daniel", "Matthew", "Anthony", "Mark",
    "Donald", "Steven", "Paul", "Andrew", "Joshua", "Kenneth", "Mary",
    "Patricia", "Jennifer", "Linda", "Barbara", "Elizabeth", "Susan",
    "Jessica", "Sarah", "Karen", "Lisa", "Nancy", "Betty", "Dorothy",
    "Sandra", "Ashley", "Emily", "Donna", "Michelle", "Carol", "Ahmed",
    "Mohamed", "Omar", "Youssef", "Fatima", "Layla", "Nour", "Hassan",
    "Ali", "Sara", "Lucas", "Emma", "Liam", "Olivia", "Noah", "Ava",
    "Ethan", "Isabella", "Mason", "Sophia", "Logan", "Mia", "Aiden",
    "Charlotte", "Caden", "Amelia", "Elijah", "Harper", "Grayson", "Evelyn",
    "Oliver", "Abigail", "Benjamin", "Luna", "Henry", "Camila",
]

LAST_NAMES = [
    "Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller",
    "Davis", "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez",
    "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin",
    "Lee", "Perez", "Thompson", "White", "Harris", "Sanchez", "Clark",
    "Ramirez", "Lewis", "Robinson", "Walker", "Young", "Allen", "King",
    "Wright", "Scott", "Torres", "Nguyen", "Hill", "Flores", "Green",
    "Adams", "Nelson", "Baker", "Hall", "Rivera", "Campbell", "Mitchell",
    "Carter", "Roberts", "Hassan", "Ali", "Ibrahim", "Khalil", "Mostafa",
    "Sayed", "Osman", "Mahmoud", "Patel", "Shah", "Sharma", "Singh",
    "Kumar", "Gupta", "Nair", "Reddy", "Rao", "Bose", "Pillai",
]

COUNTRIES = [
    "United States", "United Kingdom", "Germany", "France", "Italy",
    "Spain", "Egypt", "Saudi Arabia", "UAE", "Kuwait", "Jordan",
    "Canada", "Australia", "Japan", "China", "India", "Brazil",
    "Mexico", "Netherlands", "Sweden", "Norway", "Switzerland",
    "Turkey", "Russia", "South Korea", "Argentina", "South Africa",
    "Nigeria", "Morocco", "Tunisia", "Lebanon", "Qatar", "Bahrain",
]

NATIONALITIES = [
    "American", "British", "German", "French", "Italian", "Spanish",
    "Egyptian", "Saudi", "Emirati", "Kuwaiti", "Jordanian", "Canadian",
    "Australian", "Japanese", "Chinese", "Indian", "Brazilian", "Mexican",
    "Dutch", "Swedish", "Norwegian", "Swiss", "Turkish", "Russian",
    "South Korean", "Argentinian", "South African", "Moroccan",
]

HOTEL_ADJECTIVES = [
    "Grand", "Royal", "Imperial", "Luxury", "Premier", "Elite",
    "Prestige", "Azure", "Golden", "Crystal", "Pearl", "Diamond",
    "Sapphire", "Emerald", "Coral", "Amber", "Platinum", "Silver",
    "Skyline", "Harbor", "Riviera", "Paradise", "Oasis", "Serene",
    "Majestic", "Regal", "Noble", "Sovereign", "Summit", "Pinnacle",
]

HOTEL_NOUNS = [
    "Plaza", "Palace", "Tower", "Resort", "Inn", "Suites", "Hotel",
    "Lodge", "Manor", "Estate", "Retreat", "Haven", "Sanctuary",
    "Oasis", "Crown", "Court", "Residences", "Boutique",
]

CITIES = [
    "New York", "London", "Paris", "Dubai", "Cairo", "Rome",
    "Tokyo", "Sydney", "Toronto", "Berlin", "Madrid", "Barcelona",
    "Amsterdam", "Vienna", "Prague", "Istanbul", "Singapore", "Bangkok",
    "Riyadh", "Doha", "Kuwait City", "Beirut", "Casablanca", "Nairobi",
    "Mumbai", "Shanghai", "Seoul", "Mexico City", "Buenos Aires",
    "Sao Paulo",
]

SOURCES = [
    'website', 'booking_com', 'expedia', 'agoda', 'airbnb',
    'phone', 'walk_in', 'corporate', 'travel_agent', 'pms',
]
SOURCE_WEIGHTS = [20, 25, 15, 10, 5, 10, 5, 5, 3, 2]

BOOKING_STATUSES = [
    'confirmed', 'checked_in', 'checked_out', 'cancelled', 'pending', 'no_show',
]
STATUS_WEIGHTS = [15, 10, 45, 15, 10, 5]

PAYMENT_METHODS = [
    'cash', 'credit_card', 'debit_card', 'bank_transfer', 'online',
]

ROOM_TYPES = ['single', 'double', 'triple', 'suite', 'family', 'deluxe', 'presidential']
ROOM_TYPE_WEIGHTS = [25, 30, 10, 15, 10, 7, 3]

ROOM_PRICES = {
    'single': (89, 160),
    'double': (140, 220),
    'triple': (200, 280),
    'suite': (300, 600),
    'family': (230, 350),
    'deluxe': (200, 350),
    'presidential': (500, 1200),
}

ROOM_CAPACITIES = {
    'single': 2,
    'double': 3,
    'triple': 4,
    'suite': 4,
    'family': 6,
    'deluxe': 3,
    'presidential': 6,
}

TASK_TITLES = [
    "Deep clean room", "Change bed linen", "Sanitize bathroom",
    "Restock minibar", "Check HVAC filter", "Fix leaking tap",
    "Replace broken lamp", "Clean balcony", "Inspect smoke detector",
    "Replenish toiletries", "Vacuum carpets", "Mop floors",
    "Clean windows", "Polish furniture", "Check TV remote batteries",
    "Inspect fire extinguisher", "Check safe functionality",
    "Replace shower head", "Paint touch-up", "Pest inspection",
]

TASK_TYPES = ['cleaning', 'maintenance', 'inspection', 'repair', 'setup',
              'deep_cleaning', 'sanitization', 'inventory', 'other']

TASK_PRIORITIES = ['low', 'normal', 'high', 'urgent']
TASK_PRIORITY_WEIGHTS = [20, 50, 20, 10]

TASK_STATUSES = ['pending', 'assigned', 'in_progress', 'completed', 'on_hold', 'cancelled']
TASK_STATUS_WEIGHTS = [25, 15, 15, 35, 5, 5]

SPECIAL_REQUESTS = [
    "Late check-in requested",
    "Early check-in if available",
    "High floor preferred",
    "Non-smoking room",
    "Extra towels and pillows",
    "Baby cot required",
    "Vegan meal option",
    "Airport shuttle needed",
    "Birthday decoration",
    "Anniversary surprise setup",
    "Connecting rooms requested",
    "Sea view preferred",
    "Quiet room away from elevators",
    "Allergy-friendly bedding",
    "",
]


# ─── Helpers ──────────────────────────────────────────────────────────────────

def rng_name():
    return random.choice(FIRST_NAMES), random.choice(LAST_NAMES)


def unique_email(first, last, idx):
    return f"{first.lower()}.{last.lower()}.{idx}@guestmail.com"


def unique_phone(hotel_idx, guest_idx):
    area = 200 + hotel_idx
    line = 1000 + guest_idx
    return f"+1{area:03d}{line:07d}"


def unique_passport(hotel_idx, guest_idx):
    return f"PP{hotel_idx:03d}{guest_idx:05d}"


def random_dob():
    start = date(1950, 1, 1)
    end = date(2000, 12, 31)
    return start + timedelta(days=random.randint(0, (end - start).days))


def room_number_for(hotel_idx, room_idx):
    """Generate a globally-unique room number by embedding hotel index."""
    floor = (room_idx // 10) + 1
    room = (room_idx % 10) + 1
    return f"H{hotel_idx:02d}-{floor}{room:02d}"


def weighted_choice(choices, weights):
    return random.choices(choices, weights=weights, k=1)[0]


def random_checkin_checkout(base_date=None):
    """Return (check_in, check_out) spanning last 18 months."""
    if base_date is None:
        base_date = date.today()
    days_back = random.randint(0, 540)
    check_in = base_date - timedelta(days=days_back)
    nights = random.randint(1, 14)
    check_out = check_in + timedelta(days=nights)
    return check_in, check_out


# ─── Main command ──────────────────────────────────────────────────────────────

class Command(BaseCommand):
    help = "Seed 30 hotel tenants with rooms, guests, bookings, and more."

    def add_arguments(self, parser):
        parser.add_argument(
            '--clear',
            action='store_true',
            help='Delete all seeded data before re-seeding.',
        )
        parser.add_argument(
            '--hotels',
            type=int,
            default=30,
            help='Number of hotels to create (default: 30).',
        )

    def handle(self, *args, **options):
        num_hotels = options['hotels']

        if options['clear']:
            self.stdout.write(self.style.WARNING("Clearing existing seeded data..."))
            Tenant.objects.filter(slug__startswith='hotel-seed-').delete()
            User.objects.filter(email__endswith='@hotelseed.com').delete()
            self.stdout.write(self.style.SUCCESS("Cleared."))

        # Ensure we have at least one Plan
        plan, _ = Plan.objects.get_or_create(
            name='pro',
            defaults={
                'display_name': 'Professional',
                'monthly_price': Decimal('199.00'),
                'annual_price': Decimal('1990.00'),
                'max_rooms': -1,
                'max_staff': -1,
            }
        )

        today = date.today()

        for hotel_idx in range(1, num_hotels + 1):
            self.stdout.write(f"\n[{hotel_idx}/{num_hotels}] Seeding Hotel {hotel_idx}...")
            try:
                self._seed_hotel(hotel_idx, plan, today)
            except Exception as e:
                self.stdout.write(self.style.ERROR(f"  ERROR on hotel {hotel_idx}: {e}"))

        self.stdout.write(self.style.SUCCESS(
            f"\nDone! Seeded {num_hotels} hotels.\n"
            f"Login: owner@hotel1.com / pms12345"
        ))

    # ─── Per-hotel seeder (wrapped in its own atomic block) ───────────────

    @transaction.atomic
    def _seed_hotel(self, hotel_idx, plan, today):
        adj = HOTEL_ADJECTIVES[(hotel_idx - 1) % len(HOTEL_ADJECTIVES)]
        noun = HOTEL_NOUNS[(hotel_idx - 1) % len(HOTEL_NOUNS)]
        city = CITIES[(hotel_idx - 1) % len(CITIES)]
        hotel_name = f"{adj} {noun} {city}"
        slug = f"hotel-seed-{hotel_idx}"

        # ── Tenant ────────────────────────────────────────────────────────
        tenant, _ = Tenant.objects.get_or_create(
            slug=slug,
            defaults={
                'name': hotel_name,
                'email': f"info@hotel{hotel_idx}.example.com",
                'phone': f"+1800{hotel_idx:07d}",
                'city': city,
                'country': random.choice(COUNTRIES),
                'description': f"A premier hospitality experience at {hotel_name}.",
                'check_in_time': dt_time(14, 0),
                'check_out_time': dt_time(12, 0),
                'currency': 'USD',
                'tax_rate': Decimal(str(round(random.uniform(5, 15), 2))),
                'is_active': True,
                'is_setup_complete': True,
            }
        )

        # ── Owner user ────────────────────────────────────────────────────
        owner_email = f"owner@hotel{hotel_idx}.com"
        owner, created = User.objects.get_or_create(
            email=owner_email,
            defaults={
                'username': f"owner_hotel{hotel_idx}",
                'first_name': 'Hotel',
                'last_name': f'Owner {hotel_idx}',
                'role': 'owner',
                'is_owner': True,
                'tenant': tenant,
            }
        )
        if created:
            owner.set_password('pms12345')
            owner.save()

        # ── Manager user ──────────────────────────────────────────────────
        mgr_fn, mgr_ln = rng_name()
        manager, created = User.objects.get_or_create(
            email=f"manager{hotel_idx}@hotelseed.com",
            defaults={
                'username': f"manager_hotel{hotel_idx}",
                'first_name': mgr_fn,
                'last_name': mgr_ln,
                'role': 'manager',
                'tenant': tenant,
            }
        )
        if created:
            manager.set_password('pms12345')
            manager.save()

        # ── Housekeeping staff (2) ─────────────────────────────────────────
        hk_users = []
        for hk_idx in range(1, 3):
            hk_fn, hk_ln = rng_name()
            hk_email = f"hk{hk_idx}.hotel{hotel_idx}@hotelseed.com"
            hk_user, created = User.objects.get_or_create(
                email=hk_email,
                defaults={
                    'username': f"hk{hk_idx}_hotel{hotel_idx}",
                    'first_name': hk_fn,
                    'last_name': hk_ln,
                    'role': 'housekeeping',
                    'tenant': tenant,
                }
            )
            if created:
                hk_user.set_password('pms12345')
                hk_user.save()

            hk_profile, _ = HousekeepingUser.objects.get_or_create(
                user=hk_user,
                defaults={
                    'tenant': tenant,
                    'phone': f"+1555{hotel_idx:03d}{hk_idx:04d}",
                    'employee_id': f"HK{hotel_idx:03d}{hk_idx:02d}",
                    'status': 'available',
                    'max_concurrent_tasks': 5,
                    'is_active': True,
                    'hire_date': today - timedelta(days=random.randint(90, 730)),
                }
            )
            hk_users.append(hk_profile)

        # ── Rooms (50) ────────────────────────────────────────────────────
        rooms = []
        for room_idx in range(50):
            rtype = weighted_choice(ROOM_TYPES, ROOM_TYPE_WEIGHTS)
            price_min, price_max = ROOM_PRICES[rtype]
            price = Decimal(str(round(random.uniform(price_min, price_max), 2)))
            room_num = room_number_for(hotel_idx, room_idx)
            floor = (room_idx // 10) + 1
            capacity = ROOM_CAPACITIES[rtype]
            has_balcony = random.random() > 0.5
            has_sea_view = random.random() > 0.7

            room, _ = Room.objects.get_or_create(
                number=room_num,
                defaults={
                    'tenant': tenant,
                    'type': rtype,
                    'floor': floor,
                    'status': 'available',
                    'price': price,
                    'capacity': capacity,
                    'description': (
                        f"{'Sea view ' if has_sea_view else ''}"
                        f"{'balcony ' if has_balcony else ''}"
                        f"{rtype.capitalize()} room on floor {floor}."
                    ),
                    'size_sqm': ROOM_CAPACITIES[rtype] * 12 + random.randint(0, 20),
                    'has_balcony': has_balcony,
                    'has_sea_view': has_sea_view,
                    'wifi_available': True,
                    'ac_available': True,
                    'amenities': 'WiFi, AC, TV, Mini Bar' + (', Balcony' if has_balcony else ''),
                }
            )
            rooms.append(room)

        # ── Guests (100) ──────────────────────────────────────────────────
        guests = []
        for g_idx in range(100):
            fn, ln = rng_name()
            email = unique_email(fn, ln, hotel_idx * 1000 + g_idx)
            phone = unique_phone(hotel_idx, g_idx)
            passport = unique_passport(hotel_idx, g_idx)
            nationality = random.choice(NATIONALITIES)
            country = random.choice(COUNTRIES)
            is_vip = random.random() < 0.08
            is_blacklisted = random.random() < 0.02

            guest, _ = Guest.objects.get_or_create(
                passport_id=passport,
                defaults={
                    'tenant': tenant,
                    'title': random.choice(['mr', 'mrs', 'ms', 'dr']),
                    'first_name': fn,
                    'last_name': ln,
                    'email': email,
                    'phone': phone,
                    'nationality': nationality,
                    'country': country,
                    'date_of_birth': random_dob(),
                    'is_vip': is_vip,
                    'is_blacklisted': is_blacklisted,
                    'notes': 'Frequent traveler' if is_vip else '',
                    'preferences': 'High floor, non-smoking' if is_vip else '',
                }
            )
            guests.append(guest)

        self.stdout.write(f"  Rooms: {len(rooms)} | Guests: {len(guests)}")

        # ── Bookings (200) ────────────────────────────────────────────────
        bookings_created = 0
        invoices_created = 0
        occupied_room_ids = set()

        for b_idx in range(200):
            guest = random.choice(guests)
            room = random.choice(rooms)
            check_in, check_out = random_checkin_checkout(today)
            status = weighted_choice(BOOKING_STATUSES, STATUS_WEIGHTS)
            source = weighted_choice(SOURCES, SOURCE_WEIGHTS)

            # Adjust status based on dates
            if check_out <= today and status in ('confirmed', 'pending'):
                status = 'checked_out'
            if check_in > today and status in ('checked_in', 'checked_out'):
                status = 'confirmed'
            if check_in <= today <= check_out and status == 'checked_out':
                status = 'checked_in'

            nights = (check_out - check_in).days or 1
            room_rate = room.price
            total_room_cost = room_rate * nights
            tax_rate = Decimal(str(round(random.uniform(0.05, 0.15), 4)))
            tax_amount = (total_room_cost * tax_rate).quantize(Decimal('0.01'))
            discount = Decimal('0.00')
            total_price = (total_room_cost + tax_amount - discount).quantize(Decimal('0.01'))

            payment_status = 'paid'
            if status in ('pending', 'cancelled', 'no_show'):
                payment_status = random.choice(['pending', 'paid', 'partial'])
            if status == 'no_show':
                payment_status = 'partial'

            # Use savepoint so a collision doesn't abort the whole hotel transaction
            try:
                with transaction.atomic():
                    booking = Booking(
                        tenant=tenant,
                        guest=guest,
                        room=room,
                        check_in=check_in,
                        check_out=check_out,
                        num_adults=random.randint(1, min(room.capacity, 4)),
                        num_children=random.randint(0, 2),
                        room_rate=room_rate,
                        total_room_cost=total_room_cost,
                        tax_amount=tax_amount,
                        discount_amount=discount,
                        total_price=total_price,
                        service_charges=Decimal('0.00'),
                        source=source,
                        status=status,
                        payment_status=payment_status,
                        special_requests=random.choice(SPECIAL_REQUESTS),
                        notes='',
                        created_by=owner,
                        booking_reference=generate_booking_reference(),
                    )
                    # Use bulk_create to bypass save() recalculations (already pre-computed)
                    Booking.objects.bulk_create([booking])
                    booking = Booking.objects.filter(
                        booking_reference=booking.booking_reference
                    ).first()
                    if not booking:
                        continue
                    bookings_created += 1

                    if status == 'checked_in' and check_in <= today <= check_out:
                        occupied_room_ids.add(room.id)

            except Exception:
                continue  # skip duplicate booking_reference

            # Create invoice (separate savepoint)
            if status not in ('cancelled', 'no_show', 'pending'):
                try:
                    with transaction.atomic():
                        inv_due = check_out + timedelta(days=3)
                        invoice = Invoice(
                            tenant=tenant,
                            booking=booking,
                            guest=guest,
                            created_by=owner,
                            due_date=inv_due,
                            room_charges=total_room_cost,
                            service_charges=Decimal('0.00'),
                            tax_rate=(tax_rate * 100).quantize(Decimal('0.01')),
                            tax_amount=tax_amount,
                            discount_rate=Decimal('0.00'),
                            discount_amount=Decimal('0.00'),
                            subtotal=total_room_cost,
                            total_amount=total_price,
                            paid_amount=total_price if payment_status == 'paid' else Decimal('0.00'),
                            balance_due=Decimal('0.00') if payment_status == 'paid' else total_price,
                            status='paid' if payment_status == 'paid' else 'pending',
                            payment_method=random.choice(PAYMENT_METHODS),
                            notes='',
                            invoice_number=Invoice(
                                booking=booking
                            ).generate_invoice_number(),
                        )
                        Invoice.objects.bulk_create([invoice])
                        invoice = Invoice.objects.filter(
                            invoice_number=invoice.invoice_number
                        ).first()
                        if invoice:
                            invoices_created += 1
                            if payment_status == 'paid':
                                Payment.objects.create(
                                    tenant=tenant,
                                    invoice=invoice,
                                    amount=total_price,
                                    payment_method=invoice.payment_method,
                                    status='completed',
                                    reference=f"REF-{uuid.uuid4().hex[:8].upper()}",
                                )
                except Exception:
                    pass  # skip duplicate invoice_number

        # Update room statuses based on current occupancy
        if occupied_room_ids:
            Room.objects.filter(id__in=occupied_room_ids).update(status='occupied')

        # Mark some additional rooms as cleaning / maintenance
        non_occupied = [r for r in rooms if r.id not in occupied_room_ids]
        num_cleaning = min(3, len(non_occupied))
        num_maint = min(2, max(0, len(non_occupied) - num_cleaning))
        cleaning_sample = random.sample(non_occupied, num_cleaning)
        remaining = [r for r in non_occupied if r not in cleaning_sample]
        maint_sample = random.sample(remaining, num_maint) if remaining else []

        if cleaning_sample:
            Room.objects.filter(id__in=[r.id for r in cleaning_sample]).update(status='cleaning')
        if maint_sample:
            Room.objects.filter(id__in=[r.id for r in maint_sample]).update(status='maintenance')

        self.stdout.write(f"  Bookings: {bookings_created} | Invoices: {invoices_created}")

        # ── Housekeeping tasks (15-25) ─────────────────────────────────────
        num_tasks = random.randint(15, 25)
        tasks_to_create = []
        for _t in range(num_tasks):
            task_room = random.choice(rooms)
            task_type = random.choice(TASK_TYPES)
            task_status = weighted_choice(TASK_STATUSES, TASK_STATUS_WEIGHTS)
            priority = weighted_choice(TASK_PRIORITIES, TASK_PRIORITY_WEIGHTS)
            days_offset = random.randint(-10, 7)
            due_dt = timezone.now() + timedelta(days=days_offset, hours=random.randint(-4, 4))
            assignee = random.choice(hk_users) if hk_users else None

            tasks_to_create.append(Task(
                tenant=tenant,
                room=task_room,
                assigned_to=assignee,
                created_by=owner,
                title=random.choice(TASK_TITLES),
                type=task_type,
                priority=priority,
                status=task_status,
                description='',
                notes='',
                due_date=due_dt,
                estimated_duration=random.choice([30, 45, 60, 90, 120]),
                quality_check_required=random.random() > 0.7,
            ))

        Task.objects.bulk_create(tasks_to_create, ignore_conflicts=True)
        self.stdout.write(f"  Housekeeping tasks: {len(tasks_to_create)}")
