/** Every profile photo is this square; anything else is refused outright. */
export const PHOTO_SIZE = 512;
export const PHOTO_MAX_BYTES = 200 * 1024;
export const PHOTO_TYPE = 'image/webp';

/** A photo is kept under the SHA-256 of its bytes, in hex. */
const KEY = /^[0-9a-f]{64}$/;
export const isPhotoKey = (value: string) => KEY.test(value);
