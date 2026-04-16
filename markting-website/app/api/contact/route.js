import { NextResponse } from "next/server";

/**
 * Mock contact form API — same pattern as /api/lead
 */
export async function POST(request) {
  try {
    const body = await request.json();
    const { name, email, subject, message } = body;

    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { error: "All fields are required." },
        { status: 400 }
      );
    }

    // Simulate processing delay
    await new Promise((r) => setTimeout(r, 900));

    // 10% random failure rate for testing
    if (Math.random() < 0.1) {
      return NextResponse.json(
        { error: "Service temporarily unavailable." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { message: "Message received. We'll get back to you within 24 hours." },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 }
    );
  }
}
