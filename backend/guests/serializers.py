from rest_framework import serializers
from .models import Guest


class GuestSerializer(serializers.ModelSerializer):
    """Serializer for guest objects"""
    full_name = serializers.ReadOnlyField()
    display_name = serializers.ReadOnlyField()
    title_display = serializers.CharField(source='get_title_display', read_only=True)
    is_active = serializers.BooleanField(read_only=True, required=False)
    
    class Meta:
        model = Guest
        fields = '__all__'
        read_only_fields = ('id', 'created_at', 'updated_at')
    
    def validate_email(self, value):
        """Ensure email is unique if provided"""
        if value and Guest.objects.filter(email=value).exclude(pk=self.instance.pk if self.instance else None).exists():
            raise serializers.ValidationError("A guest with this email already exists")
        return value
    
    def validate_phone(self, value):
        """Ensure phone is unique"""
        if Guest.objects.filter(phone=value).exclude(pk=self.instance.pk if self.instance else None).exists():
            raise serializers.ValidationError("A guest with this phone number already exists")
        return value


class GuestListSerializer(serializers.ModelSerializer):
    """Simplified serializer for guest listings"""
    full_name = serializers.ReadOnlyField()
    display_name = serializers.ReadOnlyField()
    title_display = serializers.CharField(source='get_title_display', read_only=True)
    stays_count = serializers.IntegerField(read_only=True, required=False)
    total_spent = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True, required=False)
    is_active = serializers.BooleanField(read_only=True, required=False)
    
    class Meta:
        model = Guest
        fields = (
            'id', 'title', 'title_display', 'first_name', 'last_name', 
            'full_name', 'display_name', 'email', 'phone', 'nationality', 
            'passport_id', 'is_vip', 'is_blacklisted', 'created_at',
            'stays_count', 'total_spent', 'is_active'
        )


class GuestCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating guest objects"""
    
    class Meta:
        model = Guest
        fields = (
            'title', 'first_name', 'last_name', 'email', 'phone', 
            'passport_id', 'country', 'emergency_contact_name', 
            'emergency_contact_phone', 'preferences', 'notes'
        )
    
    def validate_email(self, value):
        """Ensure email is unique if provided"""
        if value and Guest.objects.filter(email=value).exists():
            raise serializers.ValidationError("A guest with this email already exists")
        return value
    
    def validate_phone(self, value):
        """Ensure phone is unique"""
        if Guest.objects.filter(phone=value).exists():
            raise serializers.ValidationError("A guest with this phone number already exists")
        return value
    
    def validate_passport_id(self, value):
        """Ensure passport ID is unique"""
        if Guest.objects.filter(passport_id=value).exists():
            raise serializers.ValidationError("A guest with this passport ID already exists")
        return value 