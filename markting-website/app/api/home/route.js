import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

/**
 * Serves consolidated landing page data, locale-aware (en/ar).
 * Usage: GET /api/home?locale=en  or  GET /api/home?locale=ar
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const locale = searchParams.get("locale") === "ar" ? "ar" : "en";
    const fileName = locale === "ar" ? "data.ar.json" : "data.json";
    const filePath = path.join(process.cwd(), "data", fileName);
    const raw = fs.readFileSync(filePath, "utf8");
    const data = JSON.parse(raw);
    return NextResponse.json(data);
  } catch (e) {
    return NextResponse.json(
      { error: "Failed to load home data" },
      { status: 500 }
    );
  }
}
