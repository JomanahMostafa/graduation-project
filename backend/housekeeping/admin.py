from django.contrib import admin
from unfold.admin import ModelAdmin
from .models import Task, HousekeepingUser


@admin.register(HousekeepingUser)
class HousekeepingUserAdmin(ModelAdmin):
    list_display = ('user_name', 'employee_id', 'phone', 'status', 'current_tasks_count', 'is_available_for_tasks', 'is_active')
    list_filter = ('status', 'is_active', 'shift_start', 'shift_end', 'hire_date')
    search_fields = ('user__first_name', 'user__last_name', 'employee_id', 'phone')
    ordering = ('user__first_name', 'user__last_name')
    
    fieldsets = (
        ('User Information', {
            'fields': ('user', 'employee_id', 'phone')
        }),
        ('Work Details', {
            'fields': ('status', 'max_concurrent_tasks', 'shift_start', 'shift_end')
        }),
        ('Additional Information', {
            'fields': ('specializations', 'notes', 'hire_date', 'is_active')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    readonly_fields = ('created_at', 'updated_at')
    
    def user_name(self, obj):
        return obj.user.get_full_name()
    user_name.short_description = 'Name'
    
    def current_tasks_count(self, obj):
        return obj.current_tasks_count
    current_tasks_count.short_description = 'Current Tasks'
    
    def is_available_for_tasks(self, obj):
        return obj.is_available_for_tasks
    is_available_for_tasks.boolean = True
    is_available_for_tasks.short_description = 'Available'


@admin.register(Task)
class TaskAdmin(ModelAdmin):
    list_display = ('title', 'room_number', 'type', 'priority', 'status', 'assigned_to_name', 'due_date', 'is_overdue')
    list_filter = ('type', 'priority', 'status', 'quality_check_required', 'due_date')
    search_fields = ('title', 'room__number', 'assigned_to__user__first_name', 'assigned_to__user__last_name', 'description')
    ordering = ('due_date', '-priority')
    date_hierarchy = 'due_date'
    
    fieldsets = (
        ('Task Information', {
            'fields': ('title', 'type', 'priority', 'room', 'booking')
        }),
        ('Assignment & Scheduling', {
            'fields': ('assigned_to', 'created_by', 'due_date', 'estimated_duration')
        }),
        ('Description & Notes', {
            'fields': ('description', 'notes')
        }),
        ('Status & Progress', {
            'fields': ('status', 'started_at', 'completed_at', 'actual_duration')
        }),
        ('Quality Control', {
            'fields': ('quality_check_required', 'quality_checked_by', 'quality_check_passed', 'quality_notes'),
            'classes': ('collapse',)
        }),
        ('Supplies & Inventory', {
            'fields': ('supplies_needed', 'supplies_used'),
            'classes': ('collapse',)
        }),
        ('Photos', {
            'fields': ('before_image', 'after_image'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    readonly_fields = ('actual_duration', 'created_at', 'updated_at')
    
    def room_number(self, obj):
        return obj.room.number
    room_number.short_description = 'Room'
    
    def assigned_to_name(self, obj):
        return obj.assigned_to.user.get_full_name() if obj.assigned_to else 'Unassigned'
    assigned_to_name.short_description = 'Assigned To'
    
    def is_overdue(self, obj):
        return obj.is_overdue
    is_overdue.boolean = True
    is_overdue.short_description = 'Overdue'
