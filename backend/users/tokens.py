"""
Custom JWT token serializer.
Embeds tenant_id, role, is_owner, permissions, hotel_name, and full_name
into every access token so frontends can read them without extra API calls.
"""
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework_simplejwt.tokens import RefreshToken


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    """
    Override get_token to embed hotel/user context into JWT claims.

    Token payload will include:
        tenant_id   : UUID of the hotel (null for superusers)
        role        : user's role string
        is_owner    : boolean
        permissions : JSONField from CustomUser
        hotel_name  : tenant.name (empty string if no tenant)
        full_name   : first_name + last_name
    """

    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)

        # Tenant context
        if user.tenant_id:
            token['tenant_id'] = str(user.tenant_id)
            token['hotel_name'] = user.tenant.name if user.tenant else ''
        else:
            token['tenant_id'] = None
            token['hotel_name'] = ''

        # User context
        token['role'] = user.role
        token['is_owner'] = user.is_owner
        token['permissions'] = user.permissions or {}
        token['full_name'] = user.full_name
        token['email'] = user.email

        return token
