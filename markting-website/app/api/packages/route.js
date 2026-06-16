import { NextResponse } from "next/server";

const DJANGO_URL = process.env.DJANGO_API_URL || "http://127.0.0.1:8000";

export async function GET() {
  try {
    const res = await fetch(`${DJANGO_URL}/api/marketing/packages/`, {
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error(`Backend returned status ${res.status}`);
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch (e) {
    return NextResponse.json(
      { error: "Failed to load packages data" },
      { status: 500 }
    );
  }
}
