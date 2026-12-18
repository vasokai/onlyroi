declare module '*.png' {
  const file: import('./address-of').ImageFile;
  export default file;
}

declare module '*.webp' {
  const file: import('./address-of').ImageFile;
  export default file;
}
