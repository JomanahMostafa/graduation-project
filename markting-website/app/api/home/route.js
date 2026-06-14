import { NextResponse } from "next/server";

const DJANGO_URL = process.env.DJANGO_API_URL || "http://127.0.0.1:8000";

/**
 * Serves consolidated landing page data, locale-aware (en/ar).
 * Usage: GET /api/home?locale=en  or  GET /api/home?locale=ar
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const locale = searchParams.get("locale") === "ar" ? "ar" : "en";
    
    const res = await fetch(`${DJANGO_URL}/api/marketing/home/?locale=${locale}`, {
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error(`Backend returned status ${res.status}`);
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch (e) {
    return NextResponse.json(
      { error: "Failed to load home data" },
      { status: 500 }
    );
  }
}

