import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { connectDB } from "@/lib/db";
import { getHostels, CACHE_TAGS } from "@/lib/hostels";
import { getAuthenticatedWarden } from "@/lib/auth";
import Hostel from "@/models/Hostel";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const result = await getHostels({
      q: searchParams.get("q") || "",
      city: searchParams.get("city") || "all",
      area: searchParams.get("area") || searchParams.get("location") || "all",
      gender: searchParams.get("gender") || "all",
      amenity: searchParams.get("amenity") || "all",
      maxPrice: searchParams.get("maxPrice") || "",
      warden: searchParams.get("warden") || "",
      sort: searchParams.get("sort") || "newest",
      page: searchParams.get("page") || 1,
      limit: searchParams.get("limit") || 24,
    });

    const isWardenQuery = Boolean(searchParams.get("warden"));

    return NextResponse.json(
      {
        success: true,
        count: result.hostels.length,
        total: result.total,
        page: result.page,
        totalPages: result.totalPages,
        source: result.source,
        data: result.hostels,
      },
      {
        headers: {
          "Cache-Control": isWardenQuery
            ? "private, no-store"
            : "public, s-maxage=30, stale-while-revalidate=60",
        },
      }
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to fetch hostels",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const warden = await getAuthenticatedWarden(request);
    if (!warden) {
      return NextResponse.json(
        { success: false, error: "Not authorized to access this route" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const {
      name,
      location,
      city,
      area,
      address,
      description,
      furnished,
      coordinates,
      gender,
      capacity,
      wardenName,
      contactNumber,
      amenities,
      price,
      image,
      images,
      tag,
    } = body;

    await connectDB();

    const hostel = await Hostel.create({
      name,
      location: location || area || city || "Peshawar",
      city: city || "Peshawar",
      area,
      address,
      description,
      furnished,
      coordinates,
      gender,
      capacity,
      wardenName: wardenName || warden.name,
      contactNumber,
      amenities: Array.isArray(amenities) ? amenities : [],
      price,
      image,
      images: Array.isArray(images) ? images : [],
      tag: tag || "",
      warden: warden._id,
    });

    revalidateTag(CACHE_TAGS.HOSTELS, { expire: 0 });
    revalidatePath("/");
    revalidatePath("/areas");
    revalidatePath("/areas/[slug]", "page");
    revalidatePath("/map");
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ success: true, data: hostel }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to create hostel",
      },
      { status: 400 }
    );
  }
}
