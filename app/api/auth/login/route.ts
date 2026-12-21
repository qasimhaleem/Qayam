import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { AUTH_COOKIE_NAME, getCookieOptions } from "@/lib/auth";
import Warden from "@/models/Warden";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email =
      typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: "Please provide an email and password." },
        { status: 400 }
      );
    }

    await connectDB();

    const warden = await Warden.findOne({ email }).select("+password");
    if (!warden) {
      return NextResponse.json(
        { success: false, error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const isMatch = await warden.matchPassword(password);
    if (!isMatch) {
      return NextResponse.json(
        { success: false, error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const token = warden.getSignedJwtToken();

    const response = NextResponse.json({
      success: true,
      token,
      warden: {
        _id: warden._id.toString(),
        name: warden.name,
        email: warden.email,
      },
    });

    response.cookies.set(AUTH_COOKIE_NAME, token, getCookieOptions());
    return response;
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Login failed",
      },
      { status: 400 }
    );
  }
}
