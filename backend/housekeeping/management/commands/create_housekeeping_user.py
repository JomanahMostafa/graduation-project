from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from housekeeping.models import HousekeepingUser

User = get_user_model()

class Command(BaseCommand):
    help = 'Create a housekeeping user with both CustomUser and HousekeepingUser profile'

    def add_arguments(self, parser):
        parser.add_argument('--email', type=str, required=True, help='Email address')
        parser.add_argument('--password', type=str, required=True, help='Password')
        parser.add_argument('--first_name', type=str, required=True, help='First name')
        parser.add_argument('--last_name', type=str, required=True, help='Last name')
        parser.add_argument('--phone', type=str, required=True, help='Phone number')
        parser.add_argument('--employee_id', type=str, required=True, help='Employee ID')

    def handle(self, *args, **options):
        email = options['email']
        password = options['password']
        first_name = options['first_name']
        last_name = options['last_name']
        phone = options['phone']
        employee_id = options['employee_id']

        # Check if user already exists
        if User.objects.filter(email=email).exists():
            self.stdout.write(self.style.ERROR(f'User with email {email} already exists'))
            return

        # Create CustomUser with housekeeping role
        try:
            user = User.objects.create_user(
                username=email,  # Use email as username
                email=email,
                password=password,
                first_name=first_name,
                last_name=last_name,
                role='housekeeping',
                is_active=True
            )
            self.stdout.write(self.style.SUCCESS(f'Created CustomUser: {user.email}'))

            # Create HousekeepingUser profile
            housekeeping_user = HousekeepingUser.objects.create(
                user=user,
                phone=phone,
                employee_id=employee_id,
                status='available',
                max_concurrent_tasks=3,
                is_active=True
            )
            self.stdout.write(self.style.SUCCESS(f'Created HousekeepingUser profile: {housekeeping_user.employee_id}'))
            
            self.stdout.write(
                self.style.SUCCESS(
                    f'\nHousekeeping user created successfully!\n'
                    f'Email: {email}\n'
                    f'Password: {password}\n'
                    f'Employee ID: {employee_id}\n'
                    f'Phone: {phone}\n'
                    f'You can now login with this user in the PMS frontend.'
                )
            )

        except Exception as e:
            self.stdout.write(self.style.ERROR(f'Error creating housekeeping user: {str(e)}')) 