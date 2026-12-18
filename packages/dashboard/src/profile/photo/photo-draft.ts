/** What the dialog will do with the photo on save. */
export type PhotoDraft =
  { kind: 'saved'; key: string } | { kind: 'new'; photo: Blob; preview: string } | { kind: 'none' };
