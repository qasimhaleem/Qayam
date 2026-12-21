import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedWarden } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const warden = await getAuthenticatedWarden(request);
    if (!warden) {
      return NextResponse.json(
        { success: false, error: "Not authorized" },
        { status: 401 }
      );
    }

    return NextResponse.json({ success: true, data: warden });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Authorization check failed",
      },
      { status: 500 }
    );
  }
}
