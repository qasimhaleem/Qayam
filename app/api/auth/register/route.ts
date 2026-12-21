import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { AUTH_COOKIE_NAME, getCookieOptions } from "@/lib/auth";
import Warden from "@/models/Warden";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const email =
      typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if (!name || !email || password.length < 6) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Please enter your name, a valid email, and a password of at least 6 characters.",
        },
        { status: 400 }
      );
    }

    await connectDB();

    const existing = await Warden.findOne({ email }).lean();
    if (existing) {
      return NextResponse.json(
        { success: false, error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const warden = await Warden.create({ name, email, password });
    const token = warden.getSignedJwtToken();

    const response = NextResponse.json(
      {
        success: true,
        token,
        warden: {
          _id: warden._id.toString(),
          name: warden.name,
          email: warden.email,
        },
      },
      { status: 201 }
    );

    response.cookies.set(AUTH_COOKIE_NAME, token, getCookieOptions());
    return response;
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Registration failed",
      },
      { status: 400 }
    );
  }
}
