#!/usr/bin/env python3
"""
Cron script for automatically updating booking statuses.

Add this to your crontab to run every 30 minutes:
*/30 * * * * cd /path/to/step-inn/backend && python cron_status_update.py

Or run the Django management command:
*/30 * * * * cd /path/to/step-inn/backend && python manage.py auto_update_bookings
"""

import os
import sys
import django

# Add the project directory to the Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

# Set the Django settings module
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')

# Setup Django
django.setup()

# Now we can import Django models
from bookings.models import Booking
from django.utils import timezone

def main():
    print(f"Starting automatic booking status update at {timezone.now()}")
    
    try:
        updated_count = Booking.auto_update_all_statuses()
        print(f"Successfully updated {updated_count} booking(s)")
        
        if updated_count > 0:
            print("Bookings updated - check Django logs for details")
        else:
            print("No bookings required status updates")
            
    except Exception as e:
        print(f"Error updating booking statuses: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main() 