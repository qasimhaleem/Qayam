import { NextResponse } from "next/server";
import { getAreaSummaries } from "@/lib/hostels";

export async function GET() {
  try {
    const areas = await getAreaSummaries();
    return NextResponse.json({ success: true, data: areas });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to load Peshawar areas",
      },
      { status: 500 }
    );
  }
}
