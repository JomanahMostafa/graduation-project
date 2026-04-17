"""Development settings — SQLite + local-memory cache (no Redis/PostgreSQL required)."""
from .base import *  # noqa: F403

DEBUG = True
ALLOWED_HOSTS = ['localhost', '127.0.0.1', '0.0.0.0', '*']

# SQLite for local development — switch to PostgreSQL via .env when ready
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',  # noqa: F405
    }
}

# Local-memory cache (no Redis required in dev)
CACHES = {
    'default': {
        'BACKEND': 'django.core.cache.backends.locmem.LocMemCache',
    }
}

# Print emails to console instead of sending
EMAIL_BACKEND = 'django.core.mail.backends.console.EmailBackend'

# Disable Celery's redis broker in development
CELERY_TASK_ALWAYS_EAGER = True  # tasks run synchronously inline
