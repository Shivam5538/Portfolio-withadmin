const COMPRESSIBLE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_UPLOAD_BYTES = 3.2 * 1024 * 1024; // Stay safely under Vercel's 4.5 MB function payload limit
const MAX_DIMENSION = 1920;

/**
 * Compresses/resizes large raster images in the browser so uploads stay under
 * Vercel's 4.5 MB serverless request limit. Non-image files and small images
 * are returned unchanged.
 */
export async function compressImageIfNeeded(file: File): Promise<File> {
  if (!COMPRESSIBLE_TYPES.has(file.type) || file.size <= MAX_UPLOAD_BYTES) {
    return file;
  }

  try {
    const bitmap = await createImageBitmap(file);
    let { width, height } = bitmap;

    if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
      const scale = Math.min(MAX_DIMENSION / width, MAX_DIMENSION / height);
      width = Math.round(width * scale);
      height = Math.round(height * scale);
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      bitmap.close();
      return file;
    }

    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    // Try WebP/JPEG at 0.85, then 0.7 if still above limit
    const outputType = file.type === "image/png" ? "image/webp" : file.type;
    const ext = outputType === "image/webp" ? ".webp" : ".jpg";
    const baseName = file.name.replace(/\.[^.]+$/, "");

    for (const quality of [0.85, 0.7, 0.55]) {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, outputType, quality)
      );
      if (blob && (blob.size <= MAX_UPLOAD_BYTES || quality === 0.55)) {
        if (blob.size < file.size) {
          return new File([blob], `${baseName}${ext}`, {
            type: outputType,
            lastModified: Date.now(),
          });
        }
        return file;
      }
    }

    return file;
  } catch {
    return file;
  }
}
