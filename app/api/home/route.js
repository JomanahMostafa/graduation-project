import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

/**
 * Mock API: serves consolidated landing page data from data/data.json
 */
export async function GET() {
  try {
    const filePath = path.join(process.cwd(), "data", "data.json");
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
