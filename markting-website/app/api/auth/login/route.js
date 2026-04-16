import { NextResponse } from "next/server";

const DJANGO_URL = process.env.DJANGO_API_URL || "http://127.0.0.1:8000";

export async function POST(request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    // Obtain JWT tokens from Django
    const tokenRes = await fetch(`${DJANGO_URL}/api/auth/token/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!tokenRes.ok) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const tokens = await tokenRes.json();

    // Fetch user profile with the access token
    let user = null;
    const userRes = await fetch(`${DJANGO_URL}/api/auth/user/`, {
      headers: { Authorization: `Bearer ${tokens.access}` },
    });
    if (userRes.ok) {
      user = await userRes.json();
    }

    const response = NextResponse.json({ user }, { status: 200 });

    // Set httpOnly cookies (not readable by JS — XSS safe)
    response.cookies.set("pms_access", tokens.access, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60, // 1 hour
      path: "/",
    });
    response.cookies.set("pms_refresh", tokens.refresh, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
