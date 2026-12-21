import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { connectDB } from "@/lib/db";
import { getAuthenticatedWarden } from "@/lib/auth";
import { getAreaBySlug } from "@/lib/areas";
import { CACHE_TAGS } from "@/lib/hostels";
import AreaSetting from "@/models/AreaSetting";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

export async function PUT(request: NextRequest, { params }: RouteContext) {
  try {
    const warden = await getAuthenticatedWarden(request);
    if (!warden) {
      return NextResponse.json(
        { success: false, error: "Please sign in to update area photos." },
        { status: 401 }
      );
    }

    const { slug } = await params;
    const area = getAreaBySlug(slug);
    if (!area) {
      return NextResponse.json(
        { success: false, error: "Unknown Peshawar area." },
        { status: 404 }
      );
    }

    const body = await request.json();
    const image = typeof body?.image === "string" ? body.image.trim() : "";
    const tagline = typeof body?.tagline === "string" ? body.tagline.trim() : "";

    if (!image) {
      return NextResponse.json(
        { success: false, error: "Please upload or provide a photo URL." },
        { status: 400 }
      );
    }

    await connectDB();

    const saved = await AreaSetting.findOneAndUpdate(
      { slug },
      {
        slug,
        image,
        ...(tagline ? { tagline } : {}),
        updatedBy: warden._id,
      },
      { new: true, upsert: true, runValidators: true }
    ).lean();

    revalidateTag(CACHE_TAGS.AREAS, { expire: 0 });
    revalidatePath("/");
    revalidatePath("/areas");
    revalidatePath(`/areas/${slug}`);

    return NextResponse.json({
      success: true,
      data: {
        ...area,
        image: saved.image,
        tagline: saved.tagline || area.tagline,
        hasCustomPhoto: true,
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to update area photo",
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
        { success: false, error: "Please sign in first." },
        { status: 401 }
      );
    }

    const { slug } = await params;
    const area = getAreaBySlug(slug);
    if (!area) {
      return NextResponse.json(
        { success: false, error: "Unknown Peshawar area." },
        { status: 404 }
      );
    }

    await connectDB();
    await AreaSetting.deleteOne({ slug });

    revalidateTag(CACHE_TAGS.AREAS, { expire: 0 });
    revalidatePath("/");
    revalidatePath("/areas");
    revalidatePath(`/areas/${slug}`);

    return NextResponse.json({
      success: true,
      data: { ...area, hasCustomPhoto: false },
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to reset area photo",
      },
      { status: 400 }
    );
  }
}
