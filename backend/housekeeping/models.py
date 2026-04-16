from django.db import models
from django.utils import timezone
from django.contrib.auth import get_user_model

User = get_user_model()


class HousekeepingUser(models.Model):
    """Dedicated housekeeping staff model"""
    
    STATUS_CHOICES = [
        ('available', 'Available'),
        ('busy', 'Busy'),
        ('on_break', 'On Break'),
        ('off_duty', 'Off Duty'),
    ]
    
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='housekeeping_profile',
        help_text="Associated user account"
    )
    phone = models.CharField(
        max_length=20,
        unique=True,
        help_text="Phone number for WhatsApp communication"
    )
    employee_id = models.CharField(
        max_length=20,
        unique=True,
        help_text="Employee ID"
    )
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='available',
        help_text="Current availability status"
    )
    max_concurrent_tasks = models.PositiveIntegerField(
        default=3,
        help_text="Maximum number of concurrent tasks"
    )
    shift_start = models.TimeField(
        blank=True,
        null=True,
        help_text="Shift start time"
    )
    shift_end = models.TimeField(
        blank=True,
        null=True,
        help_text="Shift end time"
    )
    specializations = models.TextField(
        blank=True,
        help_text="Areas of specialization (JSON format)"
    )
    notes = models.TextField(
        blank=True,
        help_text="Additional notes about the staff member"
    )
    is_active = models.BooleanField(default=True, help_text="Staff member is active")
    hire_date = models.DateField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    @property
    def current_tasks_count(self):
        """Get count of current active tasks"""
        return self.assigned_tasks.filter(
            status__in=['assigned', 'in_progress']
        ).count()
    
    @property
    def is_available_for_tasks(self):
        """Check if staff member can take more tasks"""
        return (
            self.is_active and
            self.status == 'available' and
            self.current_tasks_count < self.max_concurrent_tasks
        )
    
    @property
    def whatsapp_link(self):
        """Generate WhatsApp link for quick messaging"""
        # Remove any non-numeric characters and add country code if needed
        clean_phone = ''.join(filter(str.isdigit, self.phone))
        return f"https://wa.me/{clean_phone}"
    
    def __str__(self):
        return f"{self.user.get_full_name()} ({self.employee_id})"
    
    class Meta:
        db_table = 'housekeeping_housekeepinguser'
        verbose_name = 'Housekeeping User'
        verbose_name_plural = 'Housekeeping Users'
        ordering = ['user__first_name', 'user__last_name']


class Task(models.Model):
    """Housekeeping task model"""
    
    TASK_TYPES = [
        ('cleaning', 'Room Cleaning'),
        ('maintenance', 'Maintenance'),
        ('inspection', 'Room Inspection'),
        ('repair', 'Repair Work'),
        ('setup', 'Room Setup'),
        ('deep_cleaning', 'Deep Cleaning'),
        ('sanitization', 'Sanitization'),
        ('inventory', 'Inventory Check'),
        ('other', 'Other'),
    ]
    
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('assigned', 'Assigned'),
        ('in_progress', 'In Progress'),
        ('completed', 'Completed'),
        ('on_hold', 'On Hold'),
        ('cancelled', 'Cancelled'),
        ('failed', 'Failed'),
    ]
    
    PRIORITY_CHOICES = [
        ('low', 'Low'),
        ('normal', 'Normal'),
        ('high', 'High'),
        ('urgent', 'Urgent'),
    ]
    
    # Relationships
    room = models.ForeignKey(
        'rooms.Room', 
        on_delete=models.CASCADE, 
        related_name='housekeeping_tasks'
    )
    assigned_to = models.ForeignKey(
        HousekeepingUser,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='assigned_tasks',
        help_text="Housekeeping staff member assigned to this task"
    )
    created_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='created_tasks',
        help_text="Staff member who created this task"
    )
    booking = models.ForeignKey(
        'bookings.Booking',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='housekeeping_tasks',
        help_text="Related booking (if applicable)"
    )
    
    # Task details
    title = models.CharField(max_length=200, help_text="Task title")
    type = models.CharField(max_length=20, choices=TASK_TYPES, default='cleaning')
    priority = models.CharField(max_length=10, choices=PRIORITY_CHOICES, default='normal')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    description = models.TextField(blank=True, help_text="Task description")
    notes = models.TextField(blank=True, help_text="Additional notes")
    
    # Scheduling
    due_date = models.DateTimeField(help_text="Task due date and time")
    estimated_duration = models.PositiveIntegerField(
        blank=True,
        null=True,
        help_text="Estimated duration in minutes"
    )
    
    # Completion tracking
    started_at = models.DateTimeField(blank=True, null=True)
    completed_at = models.DateTimeField(blank=True, null=True)
    actual_duration = models.PositiveIntegerField(
        blank=True,
        null=True,
        help_text="Actual duration in minutes"
    )
    
    # Quality control
    quality_check_required = models.BooleanField(
        default=False,
        help_text="Requires quality inspection"
    )
    quality_checked_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='quality_checked_tasks',
        help_text="Staff member who performed quality check"
    )
    quality_check_passed = models.BooleanField(
        default=False,
        help_text="Quality check result"
    )
    quality_notes = models.TextField(
        blank=True,
        help_text="Quality check notes"
    )
    
    # Inventory and supplies
    supplies_needed = models.TextField(
        blank=True,
        help_text="List of supplies needed for this task"
    )
    supplies_used = models.TextField(
        blank=True,
        help_text="List of supplies actually used"
    )
    
    # Images (before/after photos)
    before_image = models.ImageField(
        upload_to='housekeeping/before/',
        blank=True,
        null=True,
        help_text="Before photo"
    )
    after_image = models.ImageField(
        upload_to='housekeeping/after/',
        blank=True,
        null=True,
        help_text="After photo"
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def start_task(self, user=None):
        """Mark task as started"""
        self.status = 'in_progress'
        self.started_at = timezone.now()
        if user and hasattr(user, 'housekeeping_profile'):
            self.assigned_to = user.housekeeping_profile
        self.save()
    
    def complete_task(self, notes=None):
        """Mark task as completed"""
        self.status = 'completed'
        self.completed_at = timezone.now()
        
        # Calculate actual duration
        if self.started_at:
            duration = timezone.now() - self.started_at
            self.actual_duration = int(duration.total_seconds() / 60)
        
        if notes:
            self.notes = notes
        
        # Update room status if this was a cleaning task
        if self.type == 'cleaning' and self.room.status == 'cleaning':
            self.room.status = 'available'
            self.room.save()
        
        self.save()
    
    @property
    def is_overdue(self):
        """Check if task is overdue"""
        return (
            timezone.now() > self.due_date and
            self.status not in ['completed', 'cancelled']
        )
    
    @property
    def time_remaining(self):
        """Calculate time remaining until due date"""
        if self.status in ['completed', 'cancelled']:
            return None
        
        remaining = self.due_date - timezone.now()
        return remaining if remaining.total_seconds() > 0 else None
    
    @property
    def duration_text(self):
        """Get human readable duration"""
        if self.actual_duration:
            hours = self.actual_duration // 60
            minutes = self.actual_duration % 60
            if hours > 0:
                return f"{hours}h {minutes}m"
            return f"{minutes}m"
        return None
    
    def __str__(self):
        return f"{self.get_type_display()} - Room {self.room.number} ({self.get_status_display()})"
    
    class Meta:
        db_table = 'housekeeping_task'
        verbose_name = 'Housekeeping Task'
        verbose_name_plural = 'Housekeeping Tasks'
        ordering = ['due_date', '-priority']
