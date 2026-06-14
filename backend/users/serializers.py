from rest_framework import serializers
from django.contrib.auth import authenticate
from .models import CustomUser
# CustomTokenObtainPairSerializer lives in users.tokens (per plan spec)
from .tokens import CustomTokenObtainPairSerializer  # re-export for convenience


class UserSerializer(serializers.ModelSerializer):
    """Serializer for user objects"""
    has_plan = serializers.SerializerMethodField()
    # housekeeping_profile = serializers.SerializerMethodField()  # Temporarily commented out
    
    class Meta:
        model = CustomUser
        fields = (
            'id', 'username', 'email', 'first_name', 'last_name', 
            'role', 'phone', 'is_active', 'date_joined', 
            'created_at', 'updated_at', 'full_name', 'has_plan'  # , 'housekeeping_profile'
        )
        read_only_fields = ('id', 'date_joined', 'created_at', 'updated_at', 'full_name', 'has_plan')  # , 'housekeeping_profile'
    
    def get_has_plan(self, obj):
        """Check if user has an active hotel subscription"""
        if obj.tenant and hasattr(obj.tenant, 'subscription'):
            return obj.tenant.subscription is not None and obj.tenant.subscription.is_active
        return False
    
    def get_housekeeping_profile(self, obj):
        """Get housekeeping profile if user has one"""
        if hasattr(obj, 'housekeeping_profile'):
            # Import here to avoid circular imports
            from housekeeping.serializers import HousekeepingUserSerializer
            return HousekeepingUserSerializer(obj.housekeeping_profile).data
        return None


class UserCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating user objects"""
    password = serializers.CharField(write_only=True, min_length=8)
    password_confirm = serializers.CharField(write_only=True)
    
    class Meta:
        model = CustomUser
        fields = (
            'username', 'email', 'first_name', 'last_name', 
            'role', 'phone', 'password', 'password_confirm'
        )
        
    def validate(self, attrs):
        password = attrs.get('password')
        password_confirm = attrs.pop('password_confirm', None)
        
        if password != password_confirm:
            raise serializers.ValidationError("Passwords do not match")
        
        return attrs
    
    def create(self, validated_data):
        password = validated_data.pop('password')
        user = CustomUser.objects.create_user(**validated_data)
        user.set_password(password)
        user.save()
        return user


class UserUpdateSerializer(serializers.ModelSerializer):
    """Serializer for updating user objects"""
    
    class Meta:
        model = CustomUser
        fields = (
            'first_name', 'last_name', 'email', 'phone', 
            'role', 'is_active'
        )


class ChangePasswordSerializer(serializers.Serializer):
    """Serializer for changing user password"""
    old_password = serializers.CharField(required=True)
    new_password = serializers.CharField(required=True, min_length=8)
    confirm_password = serializers.CharField(required=True)
    
    def validate(self, attrs):
        new_password = attrs.get('new_password')
        confirm_password = attrs.get('confirm_password')
        
        if new_password != confirm_password:
            raise serializers.ValidationError("New passwords do not match")
        
        return attrs
    
    def validate_old_password(self, value):
        user = self.context['request'].user
        if not user.check_password(value):
            raise serializers.ValidationError("Old password is incorrect")
        return value


class LoginSerializer(serializers.Serializer):
    """Serializer for user login"""
    email = serializers.EmailField()
    password = serializers.CharField()
    
    def validate(self, attrs):
        email = attrs.get('email')
        password = attrs.get('password')
        
        if email and password:
            user = authenticate(
                request=self.context.get('request'),
                username=email,
                password=password
            )
            
            if not user:
                raise serializers.ValidationError("Invalid email or password")
            
            if not user.is_active:
                raise serializers.ValidationError("User account is disabled")
            
            attrs['user'] = user
            return attrs

        raise serializers.ValidationError("Must include email and password")
