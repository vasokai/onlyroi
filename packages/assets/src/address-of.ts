/** What a bundler hands back for an imported image: Vite gives the address, Next an object that holds it. */
export type ImageFile = string | { src: string };

export function addressOf(file: ImageFile): string {
  return typeof file === 'string' ? file : file.src;
}
