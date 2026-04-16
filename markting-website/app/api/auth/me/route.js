import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const DJANGO_URL = process.env.DJANGO_API_URL || "http://127.0.0.1:8000";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("pms_access")?.value;

    if (!token) {
      return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
    }

    const res = await fetch(`${DJANGO_URL}/api/auth/user/`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) {
      return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
    }

    const user = await res.json();
    return NextResponse.json(user, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
