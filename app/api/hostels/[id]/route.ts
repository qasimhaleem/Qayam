import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { getHostelById, CACHE_TAGS } from "@/lib/hostels";
import { getAuthenticatedWarden } from "@/lib/auth";
import Hostel from "@/models/Hostel";

const UPDATABLE_FIELDS = [
  "name",
  "location",
  "city",
  "area",
  "address",
  "description",
  "furnished",
  "coordinates",
  "capacity",
  "wardenName",
  "contactNumber",
  "price",
  "gender",
  "image",
  "images",
  "tag",
  "amenities",
] as const;

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params;
    const hostel = await getHostelById(id);

    if (!hostel) {
      return NextResponse.json(
        { success: false, error: "Hostel not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { success: true, data: hostel },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
        },
      }
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to load hostel",
      },
      { status: 400 }
    );
  }
}

export async function PUT(request: NextRequest, { params }: RouteContext) {
  try {
    const warden = await getAuthenticatedWarden(request);
    if (!warden) {
      return NextResponse.json(
        { success: false, error: "Not authorized" },
        { status: 401 }
      );
    }

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: "Invalid hostel ID" },
        { status: 400 }
      );
    }

    await connectDB();
    const existing = await Hostel.findById(id);

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Hostel not found" },
        { status: 404 }
      );
    }

    // Strict ownership enforcement (blocks modifying unowned legacy records too)
    if (!existing.warden || existing.warden.toString() !== warden._id) {
      return NextResponse.json(
        { success: false, error: "Not authorized to update this hostel" },
        { status: 403 }
      );
    }

    const body = (await request.json()) as Record<string, unknown>;
    const updates: Record<string, unknown> = {};
    for (const key of UPDATABLE_FIELDS) {
      if (Object.prototype.hasOwnProperty.call(body, key)) {
        updates[key] = body[key];
      }
    }

    const updated = await Hostel.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    revalidateTag(CACHE_TAGS.HOSTELS, { expire: 0 });
    revalidateTag(CACHE_TAGS.hostel(id), { expire: 0 });
    revalidatePath("/");
    revalidatePath("/areas");
    revalidatePath("/areas/[slug]", "page");
    revalidatePath("/map");
    revalidatePath(`/hostel/${id}`);

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to update hostel",
      },
      { status: 400 }
    );
  }
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  try {
    const warden = await getAuthenticatedWarden(request);
    if (!warden) {
      return NextResponse.json(
        { success: false, error: "Not authorized" },
        { status: 401 }
      );
    }

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: "Invalid hostel ID" },
        { status: 400 }
      );
    }

    await connectDB();
    const existing = await Hostel.findById(id);

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Hostel not found" },
        { status: 404 }
      );
    }

    if (!existing.warden || existing.warden.toString() !== warden._id) {
      return NextResponse.json(
        { success: false, error: "Not authorized to delete this hostel" },
        { status: 403 }
      );
    }

    await existing.deleteOne();

    revalidateTag(CACHE_TAGS.HOSTELS, { expire: 0 });
    revalidateTag(CACHE_TAGS.hostel(id), { expire: 0 });
    revalidatePath("/");
    revalidatePath("/areas");
    revalidatePath("/areas/[slug]", "page");
    revalidatePath("/map");
    revalidatePath(`/hostel/${id}`);

    return NextResponse.json({ success: true, data: {} });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to delete hostel",
      },
      { status: 400 }
    );
  }
}
