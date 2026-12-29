import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const mediaFile = await prisma.mediaFile.findUnique({
      where: { id },
    });

    if (!mediaFile || !mediaFile.url) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }

    const url = mediaFile.url.trim();

    if (url.startsWith("data:")) {
      const commaIdx = url.indexOf(",");
      if (commaIdx === -1) {
        return NextResponse.json({ error: "Invalid media data" }, { status: 400 });
      }

      const header = url.slice(5, commaIdx);
      const base64Payload = url.slice(commaIdx + 1);
      const isBase64 = header.endsWith(";base64");
      const mimeType =
        (isBase64 ? header.slice(0, -7) : header) ||
        mediaFile.mimeType ||
        "application/octet-stream";

      const buffer = isBase64
        ? Buffer.from(base64Payload, "base64")
        : Buffer.from(decodeURIComponent(base64Payload), "utf-8");

      return new NextResponse(buffer, {
        status: 200,
        headers: {
          "Content-Type": mimeType,
          "Content-Length": String(buffer.length),
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    }

    if (url.startsWith("http://") || url.startsWith("https://")) {
      return NextResponse.redirect(url, { status: 302 });
    }

    const targetUrl = new URL(url.startsWith("/") ? url : `/${url}`, request.url);
    return NextResponse.redirect(targetUrl, { status: 302 });
  } catch (err) {
    console.error("GET /api/files/[id] error:", err);
    return NextResponse.json({ error: "Failed to serve file" }, { status: 500 });
  }
}
