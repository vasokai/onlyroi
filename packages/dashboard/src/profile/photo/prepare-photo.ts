import { PHOTO_MAX_BYTES, PHOTO_SIZE, PHOTO_TYPE } from '@onlyroi/core';

/** A phone photo is far bigger than this; anything larger is refused before it is decoded. */
export const PHOTO_INPUT_MAX_BYTES = 20 * 1024 * 1024;
// Tried in turn until the file fits the limit.
const QUALITIES = [0.86, 0.76, 0.64, 0.5] as const;

export type PreparedPhoto = { ok: true; photo: Blob } | { ok: false; error: 'too_big' | 'unreadable' };

/**
 * Crops the middle square, scales it to the size a photo is kept at and re-encodes it as WebP. Drawing it
 * again on a canvas is also what drops the location and camera details a photo carries.
 */
export async function preparePhoto(file: File): Promise<PreparedPhoto> {
  if (file.size > PHOTO_INPUT_MAX_BYTES) return { ok: false, error: 'too_big' };
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return { ok: false, error: 'unreadable' };
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = new OffscreenCanvas(PHOTO_SIZE, PHOTO_SIZE);
  // Opaque, so the encoder writes a plain image with no alpha chunk.
  const context = canvas.getContext('2d', { alpha: false });
  if (!context) return { ok: false, error: 'unreadable' };
  context.imageSmoothingQuality = 'high';
  context.drawImage(
    bitmap,
    (bitmap.width - side) / 2,
    (bitmap.height - side) / 2,
    side,
    side,
    0,
    0,
    PHOTO_SIZE,
    PHOTO_SIZE,
  );
  bitmap.close();
  for (const quality of QUALITIES) {
    const photo = await canvas.convertToBlob({ type: PHOTO_TYPE, quality });
    // A browser that cannot write WebP hands back PNG instead, which is refused.
    if (photo.type !== PHOTO_TYPE) return { ok: false, error: 'unreadable' };
    if (photo.size <= PHOTO_MAX_BYTES) return { ok: true, photo };
  }
  return { ok: false, error: 'too_big' };
}
