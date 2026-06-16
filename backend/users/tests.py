from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from tenants.models import Tenant
from users.models import CustomUser
from rooms.models import Room
from guests.models import Guest
from bookings.models import Booking
from invoices.models import Invoice
from decimal import Decimal
import datetime

class PMSTestSuite(APITestCase):
    def setUp(self):
        # Create Tenant A
        self.tenant_a = Tenant.objects.create(
            name="Hotel A",
            slug="hotel-a",
            email="owner@hotel-a.com"
        )
        self.user_a = CustomUser.objects.create_user(
            username="owner_a",
            email="owner@hotel-a.com",
            password="password123",
            role="owner",
            tenant=self.tenant_a
        )

        # Create Tenant B
        self.tenant_b = Tenant.objects.create(
            name="Hotel B",
            slug="hotel-b",
            email="owner@hotel-b.com"
        )
        self.user_b = CustomUser.objects.create_user(
            username="owner_b",
            email="owner@hotel-b.com",
            password="password123",
            role="owner",
            tenant=self.tenant_b
        )

        # Create Room for Tenant A
        self.room_a = Room.objects.create(
            tenant=self.tenant_a,
            number="A101",
            type="single",
            floor=1,
            price=Decimal("100.00"),
            capacity=2
        )

        # Create Room for Tenant B
        self.room_b = Room.objects.create(
            tenant=self.tenant_b,
            number="B101",
            type="double",
            floor=1,
            price=Decimal("150.00"),
            capacity=4
        )

        # Create Guest for Tenant A
        self.guest_a = Guest.objects.create(
            tenant=self.tenant_a,
            first_name="John",
            last_name="Doe",
            email="john@example.com",
            phone="1234567890",
            passport_id="PASS123",
            country="US"
        )

        # Create Guest for Tenant B
        self.guest_b = Guest.objects.create(
            tenant=self.tenant_b,
            first_name="Jane",
            last_name="Smith",
            email="jane@example.com",
            phone="0987654321",
            passport_id="PASS456",
            country="UK"
        )

        # Create Booking for Tenant A
        self.booking_a = Booking.objects.create(
            tenant=self.tenant_a,
            guest=self.guest_a,
            room=self.room_a,
            check_in=datetime.date.today(),
            check_out=datetime.date.today() + datetime.timedelta(days=2),
            room_rate=Decimal("100.00"),
            total_price=Decimal("200.00"),
            status="confirmed",
            payment_status="unpaid"
        )

        # Create Booking for Tenant B
        self.booking_b = Booking.objects.create(
            tenant=self.tenant_b,
            guest=self.guest_b,
            room=self.room_b,
            check_in=datetime.date.today(),
            check_out=datetime.date.today() + datetime.timedelta(days=3),
            room_rate=Decimal("150.00"),
            total_price=Decimal("450.00"),
            status="confirmed",
            payment_status="unpaid"
        )

        # Create Invoice for Tenant A
        self.invoice_a = Invoice.objects.create(
            tenant=self.tenant_a,
            booking=self.booking_a,
            guest=self.guest_a,
            invoice_number="INV-A-1",
            total_amount=Decimal("200.00"),
            due_date=datetime.date.today(),
            status="pending"
        )

        # Create Invoice for Tenant B
        self.invoice_b = Invoice.objects.create(
            tenant=self.tenant_b,
            booking=self.booking_b,
            guest=self.guest_b,
            invoice_number="INV-B-1",
            total_amount=Decimal("450.00"),
            due_date=datetime.date.today(),
            status="pending"
        )

    def test_unauthenticated_request_fails(self):
        """Ensure unauthenticated API access returns 401 Unauthorized"""
        response = self.client.get("/api/dashboard/")
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_login_success(self):
        """Ensure JWT token authentication works"""
        response = self.client.post("/api/auth/login/", {
            "email": "owner@hotel-a.com",
            "password": "password123"
        })
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("access", response.data)

    def test_tenant_a_cannot_see_tenant_b_rooms(self):
        """Ensure Tenant A user can only see Tenant A rooms"""
        self.client.force_authenticate(user=self.user_a)
        response = self.client.get("/api/rooms/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # Verify only Room A101 is returned
        room_numbers = [item['number'] for item in response.data.get('results', response.data)]
        self.assertIn("A101", room_numbers)
        self.assertNotIn("B101", room_numbers)

    def test_tenant_b_cannot_see_tenant_a_rooms(self):
        """Ensure Tenant B user can only see Tenant B rooms"""
        self.client.force_authenticate(user=self.user_b)
        response = self.client.get("/api/rooms/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        room_numbers = [item['number'] for item in response.data.get('results', response.data)]
        self.assertIn("B101", room_numbers)
        self.assertNotIn("A101", room_numbers)

    def test_tenant_a_cannot_access_tenant_b_room_detail(self):
        """Ensure Tenant A user cannot retrieve or modify Tenant B room"""
        self.client.force_authenticate(user=self.user_a)
        response = self.client.get(f"/api/rooms/B101/")
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_tenant_a_cannot_see_tenant_b_guests(self):
        """Ensure Tenant A user can only see Tenant A guests"""
        self.client.force_authenticate(user=self.user_a)
        response = self.client.get("/api/guests/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        guest_ids = [item['id'] for item in response.data.get('results', response.data)]
        self.assertIn(self.guest_a.id, guest_ids)
        self.assertNotIn(self.guest_b.id, guest_ids)

    def test_tenant_a_cannot_access_tenant_b_guest_detail(self):
        """Ensure Tenant A user cannot retrieve or modify Tenant B guest"""
        self.client.force_authenticate(user=self.user_a)
        response = self.client.get(f"/api/guests/{self.guest_b.id}/")
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_tenant_a_cannot_see_tenant_b_bookings(self):
        """Ensure Tenant A user can only see Tenant A bookings"""
        self.client.force_authenticate(user=self.user_a)
        response = self.client.get("/api/bookings/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        booking_ids = [item['id'] for item in response.data.get('results', response.data)]
        self.assertIn(self.booking_a.id, booking_ids)
        self.assertNotIn(self.booking_b.id, booking_ids)

    def test_tenant_a_cannot_see_tenant_b_invoices(self):
        """Ensure Tenant A user can only see Tenant A invoices"""
        self.client.force_authenticate(user=self.user_a)
        response = self.client.get("/api/invoices/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        invoice_ids = [item['id'] for item in response.data.get('results', response.data)]
        self.assertIn(self.invoice_a.id, invoice_ids)
        self.assertNotIn(self.invoice_b.id, invoice_ids)

    def test_dashboard_kpis_tenant_isolation(self):
        """Ensure dashboard statistics only aggregate the current tenant's data"""
        self.client.force_authenticate(user=self.user_a)
        response = self.client.get("/api/dashboard/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # Verify Room counts for Tenant A
        self.assertEqual(response.data['rooms']['total'], 1)
        self.assertEqual(response.data['rooms']['available'], 1)

        # Force authentication for Tenant B
        self.client.force_authenticate(user=self.user_b)
        response = self.client.get("/api/dashboard/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # Verify Room counts for Tenant B
        self.assertEqual(response.data['rooms']['total'], 1)

    def test_revenue_overview_tenant_isolation(self):
        """Ensure revenue analytics only aggregate the current tenant's data"""
        self.client.force_authenticate(user=self.user_a)
        response = self.client.get("/api/revenue/overview/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # Total revenue for Tenant A booking is 200.00
        self.assertEqual(response.data['total_revenue'], 200.0)

        self.client.force_authenticate(user=self.user_b)
        response = self.client.get("/api/revenue/overview/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # Total revenue for Tenant B booking is 450.00
        self.assertEqual(response.data['total_revenue'], 450.0)
