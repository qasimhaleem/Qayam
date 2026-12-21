import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedWarden } from "@/lib/auth";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/avif",
]);

const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // 8MB max raw file
const MAX_FALLBACK_BYTES = 1.5 * 1024 * 1024; // 1.5MB max if storing inline

function isCloudinaryConfigured() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const hasSigned = Boolean(
    cloudName && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET
  );
  const hasUnsigned = Boolean(cloudName && process.env.CLOUDINARY_UPLOAD_PRESET);
  return { cloudName, hasSigned, hasUnsigned };
}

async function uploadToCloudinary(dataUri: string, folder = "qayam/hostels") {
  const { cloudName, hasSigned, hasUnsigned } = isCloudinaryConfigured();
  const endpoint = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;
  const form = new FormData();
  form.append("file", dataUri);
  form.append("folder", folder);

  if (hasSigned) {
    const timestamp = Math.floor(Date.now() / 1000);
    const paramsToSign = `folder=${folder}&timestamp=${timestamp}${process.env.CLOUDINARY_API_SECRET}`;
    const signature = crypto.createHash("sha1").update(paramsToSign).digest("hex");

    form.append("timestamp", String(timestamp));
    form.append("api_key", process.env.CLOUDINARY_API_KEY!);
    form.append("signature", signature);
  } else if (hasUnsigned) {
    form.append("upload_preset", process.env.CLOUDINARY_UPLOAD_PRESET!);
  } else {
    return null;
  }

  const res = await fetch(endpoint, { method: "POST", body: form });
  const json = await res.json();

  if (!res.ok || !json.secure_url) {
    throw new Error(json?.error?.message || "Cloud image upload failed");
  }

  return {
    url: json.secure_url as string,
    publicId: json.public_id as string,
    width: json.width as number,
    height: json.height as number,
    storage: "cloudinary",
  };
}

export async function GET(request: NextRequest) {
  const warden = await getAuthenticatedWarden(request);
  if (!warden) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }
  const { hasSigned, hasUnsigned } = isCloudinaryConfigured();
  return NextResponse.json({
    success: true,
    cloudEnabled: hasSigned || hasUnsigned,
    provider: hasSigned || hasUnsigned ? "cloudinary" : "compressed-inline",
  });
}

export async function POST(request: NextRequest) {
  try {
    const warden = await getAuthenticatedWarden(request);
    if (!warden) {
      return NextResponse.json(
        { success: false, error: "Please sign in to upload photos." },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");
    const folderInput = formData.get("folder");
    const folder = folderInput === "areas" ? "qayam/areas" : "qayam/hostels";

    if (!file || typeof file === "string") {
      return NextResponse.json(
        { success: false, error: "No image file provided." },
        { status: 400 }
      );
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { success: false, error: "Please upload a JPG, PNG, or WebP photo." },
        { status: 400 }
      );
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { success: false, error: "Photo is too large (max 8 MB)." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const dataUri = `data:${file.type};base64,${buffer.toString("base64")}`;

    const { hasSigned, hasUnsigned } = isCloudinaryConfigured();

    if (hasSigned || hasUnsigned) {
      const uploaded = await uploadToCloudinary(dataUri, folder);
      return NextResponse.json({ success: true, ...uploaded });
    }

    // Fast fallback when Cloudinary isn't configured yet (client already compressed to WebP)
    if (buffer.byteLength > MAX_FALLBACK_BYTES) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Image exceeds 1.5 MB inline limit. Configure Cloudinary in .env.local for larger cloud uploads.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      url: dataUri,
      storage: "compressed-inline",
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Upload failed",
      },
      { status: 500 }
    );
  }
}
