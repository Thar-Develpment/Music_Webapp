import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { cookies } from "next/headers";
import { verifySessionToken } from "@/lib/auth";
import { isSupabaseConfigured, getSupabaseAdmin } from "@/lib/supabase/client";

const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".mp3", ".wav"]);
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/x-wav",
]);
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB per security guidelines

export async function POST(request: Request) {
  try {
    // 1. Server-side Route Authorization check
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("admin_session");
    const session = verifySessionToken(sessionCookie?.value);
    if (!session) {
      return NextResponse.json(
        { success: false, error: "Unauthorized — Admin session required" },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ success: false, error: "No file provided" }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { success: false, error: "File exceeds 10MB limit" },
        { status: 400 }
      );
    }

    // Strict file extension and MIME type validation
    const ext = path.extname(file.name).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        { success: false, error: `Disallowed file extension "${ext}". Allowed: jpg, png, webp, mp3.` },
        { status: 400 }
      );
    }

    if (file.type && !ALLOWED_MIME_TYPES.has(file.type.toLowerCase())) {
      return NextResponse.json(
        { success: false, error: `Disallowed MIME type "${file.type}".` },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Sanitize filename
    const timestamp = Date.now();
    const cleanName = path.basename(file.name, ext).replace(/[^a-zA-Z0-9_-]/g, "_");
    const filename = `${timestamp}_${cleanName}${ext}`;

    // 2. Production Scalable Storage: Supabase Storage Bucket
    if (isSupabaseConfigured) {
      try {
        const supabase = getSupabaseAdmin();
        const storagePath = `uploads/${filename}`;

        let uploadResult = await supabase.storage
          .from("media")
          .upload(storagePath, buffer, {
            contentType: file.type || "application/octet-stream",
            upsert: true,
          });

        if (
          uploadResult.error &&
          (uploadResult.error.message.includes("Bucket not found") ||
            uploadResult.error.message.includes("does not exist"))
        ) {
          try {
            await supabase.storage.createBucket("media", { public: true });
            uploadResult = await supabase.storage.from("media").upload(storagePath, buffer, {
              contentType: file.type || "application/octet-stream",
              upsert: true,
            });
          } catch (createErr) {
            console.warn("Could not auto-create 'media' bucket:", createErr);
          }
        }

        if (!uploadResult.error) {
          const { data: urlData } = supabase.storage.from("media").getPublicUrl(storagePath);
          const cdnUrl = urlData.publicUrl;

          return NextResponse.json({
            success: true,
            url: cdnUrl,
            storage: "supabase",
            name: file.name,
            size: file.size,
            type: file.type,
          });
        }
      } catch (sbErr) {
        console.warn("Supabase storage upload exception, falling back to local:", sbErr);
      }
    }

    // 3. Local Development Fallback: Write to public/uploads
    try {
      const uploadDir = path.join(process.cwd(), "public", "uploads");
      await mkdir(uploadDir, { recursive: true });

      const filePath = path.join(uploadDir, filename);
      await writeFile(filePath, buffer);

      const publicUrl = `/uploads/${filename}`;

      return NextResponse.json({
        success: true,
        url: publicUrl,
        storage: "local",
        name: file.name,
        size: file.size,
        type: file.type,
      });
    } catch (fsErr: unknown) {
      const msg = fsErr instanceof Error ? fsErr.message : "Disk write failed";
      return NextResponse.json(
        { success: false, error: `Local filesystem storage failed: ${msg}` },
        { status: 500 }
      );
    }
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Upload failed";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
