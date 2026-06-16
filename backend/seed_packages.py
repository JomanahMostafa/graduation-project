import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings.development')
django.setup()

from tenants.models import Package

packages_data = [
    {
        'name': 'Starter Package',
        'name_ar': 'الباقة المبتدئة',
        'description': 'Perfect for small hotels and guesthouses.',
        'description_ar': 'مثالية للفنادق الصغيرة وبيوت الضيافة.',
        'min_rooms': 0,
        'max_rooms': 30,
        'price': 100.00,
        'price_annual': 80.00,
        'features_en': [
            'Up to 30 rooms',
            '2 user accounts',
            'Core PMS & reservations',
            'Mobile check-in',
            'Email support'
        ],
        'features_ar': [
            'حتى 30 غرفة',
            'حسابين للمستخدمين',
            'نظام الإدارة الأساسي والحجوزات',
            'تسجيل دخول عبر الجوال',
            'دعم بالبريد الإلكتروني'
        ],
        'is_active': True,
        'is_highlight': False,
    },
    {
        'name': 'Professional Package',
        'name_ar': 'الباقة الاحترافية',
        'description': 'Best for mid-sized hotels looking to grow.',
        'description_ar': 'الأفضل للفنادق متوسطة الحجم التي تتطلع للنمو.',
        'min_rooms': 31,
        'max_rooms': 100,
        'price': 250.00,
        'price_annual': 200.00,
        'features_en': [
            'Up to 100 rooms',
            '10 user accounts',
            'Everything in Starter',
            'Revenue analytics dashboard',
            'Channel manager (50+ OTAs)',
            'Priority 24/7 support'
        ],
        'features_ar': [
            'حتى 100 غرفة',
            '10 حسابات للمستخدمين',
            'كل ما في الباقة المبتدئة',
            'لوحة تحليلات الإيرادات',
            'مدير القنوات (أكثر من 50 منصة OTA)',
            'دعم أولوي 24/7'
        ],
        'is_active': True,
        'is_highlight': True,
    },
    {
        'name': 'Enterprise Package',
        'name_ar': 'باقة المؤسسات',
        'description': 'For large hotels and multi-property groups.',
        'description_ar': 'للفنادق الكبيرة والمجموعات متعددة العقارات.',
        'min_rooms': 101,
        'max_rooms': 500,
        'price': 500.00,
        'price_annual': 400.00,
        'features_en': [
            'Up to 500 rooms',
            'Unlimited users',
            'Everything in Professional',
            'Dedicated account manager',
            'Custom SLA & uptime guarantee',
            'On-site onboarding'
        ],
        'features_ar': [
            'حتى 500 غرفة',
            'مستخدمون غير محدودون',
            'كل ما في الباقة الاحترافية',
            'مدير حساب مخصص',
            'اتفاقية مستوى خدمة مخصصة وضمان وقت التشغيل',
            'تأهيل في الموقع'
        ],
        'is_active': True,
        'is_highlight': False,
    }
]

for p_data in packages_data:
    package, created = Package.objects.update_or_create(
        name=p_data['name'],
        defaults=p_data
    )
    if created:
        print(f"Created package: {package.name}")
    else:
        print(f"Updated package: {package.name}")

print("Seeding completed successfully!")
