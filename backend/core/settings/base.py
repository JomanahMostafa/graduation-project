"""
SSAS PMS — Base Settings
Shared across all environments. All secrets via python-decouple.
"""
from pathlib import Path
from decouple import config
from datetime import timedelta
from django.urls import reverse_lazy

# BASE_DIR points to the backend/ folder
BASE_DIR = Path(__file__).resolve().parent.parent.parent

# ── Security ──────────────────────────────────────────────────────────────────
SECRET_KEY = config('SECRET_KEY', default='django-insecure-change-me-in-production-now')
DEBUG = config('DEBUG', default=False, cast=bool)
ALLOWED_HOSTS = config('ALLOWED_HOSTS', default='localhost,127.0.0.1,0.0.0.0').split(',')

# ── Installed Apps ────────────────────────────────────────────────────────────
INSTALLED_APPS = [
    'unfold',  # kept from existing Unfold admin theme
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',

    # Third-party
    'rest_framework',
    'rest_framework_simplejwt',
    'rest_framework_simplejwt.token_blacklist',
    'corsheaders',
    'django_filters',
    'django_celery_beat',
    'django_celery_results',
    'drf_spectacular',

    # Local apps
    'core.apps.CoreConfig',
    'tenants',
    'users',
    'rooms',
    'guests',
    'bookings',
    'services',
    'invoices',
    'housekeeping',
    'dashboardapi',
    'calendarapp',
    'analytics',
    'chatbot',
]

# ── Middleware ────────────────────────────────────────────────────────────────
MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'corsheaders.middleware.CorsMiddleware',        # before CommonMiddleware
    'whitenoise.middleware.WhiteNoiseMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'core.middleware.TenantMiddleware',             # multi-tenant isolation
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'core.urls'
WSGI_APPLICATION = 'core.wsgi.application'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

# ── Auth ──────────────────────────────────────────────────────────────────────
AUTH_USER_MODEL = 'users.CustomUser'

AUTH_PASSWORD_VALIDATORS = [
    {'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator'},
    {'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator'},
    {'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator'},
    {'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator'},
]

# ── Django REST Framework ─────────────────────────────────────────────────────
REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': (
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    ),
    'DEFAULT_PERMISSION_CLASSES': (
        'rest_framework.permissions.IsAuthenticated',
    ),
    'DEFAULT_FILTER_BACKENDS': (
        'django_filters.rest_framework.DjangoFilterBackend',
        'rest_framework.filters.SearchFilter',
        'rest_framework.filters.OrderingFilter',
    ),
    'DEFAULT_PAGINATION_CLASS': 'core.pagination.StandardPagination',
    'PAGE_SIZE': 20,
    'DEFAULT_RENDERER_CLASSES': (
        'rest_framework.renderers.JSONRenderer',
    ),
    'EXCEPTION_HANDLER': 'core.exceptions.custom_exception_handler',
    'DEFAULT_SCHEMA_CLASS': 'drf_spectacular.openapi.AutoSchema',
}

# ── drf-spectacular (OpenAPI / Swagger) ───────────────────────────────────────
SPECTACULAR_SETTINGS = {
    'TITLE': 'SSAS PMS API',
    'DESCRIPTION': (
        'REST API for the SSAS Property Management System. '
        'All endpoints (except auth) require a Bearer JWT token.'
    ),
    'VERSION': '1.0.0',
    'SERVE_INCLUDE_SCHEMA': False,
    'COMPONENT_SPLIT_REQUEST': True,
    'SCHEMA_PATH_PREFIX': r'/api/',
    'SWAGGER_UI_SETTINGS': {
        'deepLinking': True,
        'persistAuthorization': True,
        'displayOperationId': False,
    },
}

# ── JWT ───────────────────────────────────────────────────────────────────────
SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(
        minutes=config('JWT_ACCESS_TOKEN_LIFETIME_MINUTES', default=60, cast=int)
    ),
    'REFRESH_TOKEN_LIFETIME': timedelta(
        days=config('JWT_REFRESH_TOKEN_LIFETIME_DAYS', default=7, cast=int)
    ),
    'ROTATE_REFRESH_TOKENS': True,
    'BLACKLIST_AFTER_ROTATION': True,
    'UPDATE_LAST_LOGIN': True,
    'AUTH_HEADER_TYPES': ('Bearer',),
    'TOKEN_OBTAIN_SERIALIZER': 'users.tokens.CustomTokenObtainPairSerializer',
}

# ── CORS (exactly 3 frontend origins) ────────────────────────────────────────
CORS_ALLOWED_ORIGINS = [
    config('FRONTEND_PUBLIC_URL', default='http://localhost:3000'),
    config('FRONTEND_OWNER_URL', default='http://localhost:3001'),
    config('FRONTEND_PMS_URL', default='http://localhost:3002'),
    'http://localhost:5173',
    'http://127.0.0.1:5173',
]
CORS_ALLOW_CREDENTIALS = True
CORS_ALLOW_ALL_ORIGINS = True

# ── Database (PostgreSQL) ─────────────────────────────────────────────────────
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': config('DB_NAME', default='ssas_pms'),
        'USER': config('DB_USER', default='postgres'),
        'PASSWORD': config('DB_PASSWORD', default=''),
        'HOST': config('DB_HOST', default='localhost'),
        'PORT': config('DB_PORT', default='5432'),
        'CONN_MAX_AGE': 60,
    }
}

# ── Redis & Caching ───────────────────────────────────────────────────────────
REDIS_URL = config('REDIS_URL', default='redis://localhost:6379/0')

CACHES = {
    'default': {
        'BACKEND': 'django.core.cache.backends.redis.RedisCache',
        'LOCATION': REDIS_URL,
        'TIMEOUT': 300,  # 5-minute default TTL
    }
}

# ── Celery ────────────────────────────────────────────────────────────────────
CELERY_BROKER_URL = REDIS_URL
CELERY_RESULT_BACKEND = 'django-db'
CELERY_ACCEPT_CONTENT = ['json']
CELERY_TASK_SERIALIZER = 'json'
CELERY_RESULT_SERIALIZER = 'json'
CELERY_TIMEZONE = 'UTC'
CELERY_BEAT_SCHEDULER = 'django_celery_beat.schedulers:DatabaseScheduler'

# ── Email ─────────────────────────────────────────────────────────────────────
EMAIL_BACKEND = 'django.core.mail.backends.smtp.EmailBackend'
EMAIL_HOST = config('EMAIL_HOST', default='smtp.gmail.com')
EMAIL_PORT = config('EMAIL_PORT', default=587, cast=int)
EMAIL_USE_TLS = config('EMAIL_USE_TLS', default=True, cast=bool)
EMAIL_HOST_USER = config('EMAIL_HOST_USER', default='')
EMAIL_HOST_PASSWORD = config('EMAIL_HOST_PASSWORD', default='')
DEFAULT_FROM_EMAIL = config('EMAIL_HOST_USER', default='noreply@ssaspms.com')

# ── Static & Media ────────────────────────────────────────────────────────────
STATIC_URL = '/static/'
STATIC_ROOT = BASE_DIR / 'staticfiles'
MEDIA_URL = '/media/'
MEDIA_ROOT = BASE_DIR / 'media'
WHITENOISE_USE_FINDERS = True

# ── Stripe ────────────────────────────────────────────────────────────────────
STRIPE_PUBLISHABLE_KEY = config('STRIPE_PUBLISHABLE_KEY', default='')
STRIPE_SECRET_KEY = config('STRIPE_SECRET_KEY', default='')
STRIPE_WEBHOOK_SECRET = config('STRIPE_WEBHOOK_SECRET', default='')

# ── Groq (AI assistant) ─────────────────────────────────────────────────────────
GROQ_API_KEY = config('GROQ_API_KEY', default='')
GROQ_MODEL = config('GROQ_MODEL', default='llama-3.3-70b-versatile')

# ── Misc ──────────────────────────────────────────────────────────────────────
DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'
LANGUAGE_CODE = 'en-us'
TIME_ZONE = 'UTC'
USE_I18N = True
USE_TZ = True

# ── Unfold admin theme ────────────────────────────────────────────────────────
UNFOLD = {
    "SITE_TITLE": "SSAS PMS",
    "SITE_HEADER": "SSAS PMS Admin",
    "SITE_URL": "/",
    "SHOW_HISTORY": True,
    "SHOW_VIEW_ON_SITE": True,
    "SIDEBAR": {
        "show_search": True,
        "show_all_applications": False,
        "navigation": [
            # ── Property Management ──────────────────────────────────────
            {
                "title": "Property",
                "separator": False,
                "collapsible": True,
                "items": [
                    {
                        "title": "Rooms",
                        "icon": "hotel",
                        "link": reverse_lazy("admin:rooms_room_changelist"),
                    },
                    {
                        "title": "Guests",
                        "icon": "people",
                        "link": reverse_lazy("admin:guests_guest_changelist"),
                    },
                ],
            },
            # ── Bookings ─────────────────────────────────────────────────
            {
                "title": "Bookings",
                "separator": False,
                "collapsible": True,
                "items": [
                    {
                        "title": "Bookings",
                        "icon": "calendar_month",
                        "link": reverse_lazy("admin:bookings_booking_changelist"),
                    },
                ],
            },
            # ── Services ─────────────────────────────────────────────────
            {
                "title": "Services",
                "separator": False,
                "collapsible": True,
                "items": [
                    {
                        "title": "Services",
                        "icon": "room_service",
                        "link": reverse_lazy("admin:services_service_changelist"),
                    },
                    {
                        "title": "Service Items",
                        "icon": "list",
                        "link": reverse_lazy("admin:services_serviceitem_changelist"),
                    },
                    {
                        "title": "Booking Services",
                        "icon": "add_shopping_cart",
                        "link": reverse_lazy("admin:services_bookingservice_changelist"),
                    },
                ],
            },
            # ── Finance ──────────────────────────────────────────────────
            {
                "title": "Finance",
                "separator": True,
                "collapsible": True,
                "items": [
                    {
                        "title": "Invoices",
                        "icon": "receipt_long",
                        "link": reverse_lazy("admin:invoices_invoice_changelist"),
                    },
                    {
                        "title": "Invoice Items",
                        "icon": "receipt",
                        "link": reverse_lazy("admin:invoices_invoiceitem_changelist"),
                    },
                    {
                        "title": "Booking Invoice Items",
                        "icon": "request_quote",
                        "link": reverse_lazy("admin:invoices_bookinginvoiceitem_changelist"),
                    },
                ],
            },
            # ── Housekeeping ─────────────────────────────────────────────
            {
                "title": "Housekeeping",
                "separator": False,
                "collapsible": True,
                "items": [
                    {
                        "title": "Tasks",
                        "icon": "cleaning_services",
                        "link": reverse_lazy("admin:housekeeping_task_changelist"),
                    },
                    {
                        "title": "Staff",
                        "icon": "badge",
                        "link": reverse_lazy("admin:housekeeping_housekeepinguser_changelist"),
                    },
                ],
            },
            # ── Tenants & Plans ──────────────────────────────────────────
            {
                "title": "Tenants & Plans",
                "separator": True,
                "collapsible": True,
                "items": [
                    {
                        "title": "Tenants",
                        "icon": "domain",
                        "link": reverse_lazy("admin:tenants_tenant_changelist"),
                    },
                    {
                        "title": "Plans",
                        "icon": "layers",
                        "link": reverse_lazy("admin:tenants_plan_changelist"),
                    },
                    {
                        "title": "Packages",
                        "icon": "inventory",
                        "link": reverse_lazy("admin:tenants_package_changelist"),
                    },
                    {
                        "title": "Subscriptions",
                        "icon": "subscriptions",
                        "link": reverse_lazy("admin:tenants_subscription_changelist"),
                    },

                ],
            },
            # ── Users & Auth ─────────────────────────────────────────────
            {
                "title": "Users & Auth",
                "separator": False,
                "collapsible": True,
                "items": [
                    {
                        "title": "Users",
                        "icon": "manage_accounts",
                        "link": reverse_lazy("admin:users_customuser_changelist"),
                    },
                    {
                        "title": "Groups",
                        "icon": "group",
                        "link": reverse_lazy("admin:auth_group_changelist"),
                    },
                    {
                        "title": "Blacklisted Tokens",
                        "icon": "block",
                        "link": reverse_lazy("admin:token_blacklist_blacklistedtoken_changelist"),
                    },
                ],
            },
            # ── Celery Beat ──────────────────────────────────────────────
            {
                "title": "Scheduled Tasks",
                "separator": True,
                "collapsible": True,
                "items": [
                    {
                        "title": "Periodic Tasks",
                        "icon": "schedule",
                        "link": reverse_lazy("admin:django_celery_beat_periodictask_changelist"),
                    },
                    {
                        "title": "Task Results",
                        "icon": "task_alt",
                        "link": reverse_lazy("admin:django_celery_results_taskresult_changelist"),
                    },
                    {
                        "title": "Cron Schedules",
                        "icon": "alarm",
                        "link": reverse_lazy("admin:django_celery_beat_crontabschedule_changelist"),
                    },
                    {
                        "title": "Interval Schedules",
                        "icon": "timer",
                        "link": reverse_lazy("admin:django_celery_beat_intervalschedule_changelist"),
                    },
                ],
            },
        ],
    },
}
