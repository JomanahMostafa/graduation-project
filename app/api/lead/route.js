import { NextResponse } from "next/server";

export async function POST(request) {
  const payload = await request.json();

  await new Promise((resolve) => setTimeout(resolve, 1100));

  const missingField = ["fullName", "email", "hotelName", "country"].find(
    (field) => !payload[field] || !payload[field].toString().trim(),
  );

  if (missingField) {
    return NextResponse.json(
      { error: "Please complete all required fields before submitting." },
      { status: 400 },
    );
  }

  if (Math.random() < 0.1) {
    return NextResponse.json(
      { error: "Submission interrupted. Please try again." },
      { status: 500 },
    );
  }

  return NextResponse.json(
    { message: "Demo request received." },
    { status: 201 },
  );
}
