/**
 * Makes a photo lighter in the visitor's own browser before it is sent with a brief.
 * A phone photo of 6 MB becomes a few hundred kilobytes at a size that is still plenty
 * for a website. Files the browser cannot read as a picture are left as they are.
 */

const MAX_SIDE = 2000;
const QUALITY = 0.86;
/** Photos under this size travel untouched. */
const KEEP_BELOW = 700 * 1024;

export type Prepared = { blob: Blob; name: string };

function toBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

/** Returns the file to send: the original, or a smaller copy when one could be made. */
export async function prepareImage(file: File, { keepPng = false }: { keepPng?: boolean } = {}): Promise<Prepared> {
  const original: Prepared = { blob: file, name: file.name };
  if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size < KEEP_BELOW) return original;
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) return original;
    // A logo keeps its transparent background; a photo gets a white one, because JPEG has none.
    const png = keepPng && file.type === "image/png";
    if (!png) {
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
    }
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close?.();
    const blob = await toBlob(canvas, png ? "image/png" : "image/jpeg", png ? undefined : QUALITY);
    if (!blob || blob.size >= file.size) return original;
    const base = file.name.replace(/\.[a-z0-9]+$/i, "");
    return { blob, name: `${base}.${png ? "png" : "jpg"}` };
  } catch {
    return original;
  }
}
