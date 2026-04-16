from django.apps import AppConfig


class BookingsConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'bookings'
    
    def ready(self):
        # Auto-update will be handled via management command or API calls
        # You can add a cron job: */30 * * * * python manage.py auto_update_bookings
        pass
