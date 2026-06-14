import { NextResponse } from "next/server";

const DJANGO_URL = process.env.DJANGO_API_URL || "http://127.0.0.1:8000";

export async function POST(request) {
  try {
    const payload = await request.json();

    const missingField = ["fullName", "email", "hotelName", "country"].find(
      (field) => !payload[field] || !payload[field].toString().trim(),
    );

    if (missingField) {
      return NextResponse.json(
        { error: "Please complete all required fields before submitting." },
        { status: 400 },
      );
    }

    const res = await fetch(`${DJANGO_URL}/api/marketing/lead/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (!res.ok) {
      return NextResponse.json(
        { error: data.error || "Failed to submit lead request." },
        { status: res.status }
      );
    }

    return NextResponse.json(data, { status: 201 });
  } catch (e) {
    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 }
    );
  }
}

