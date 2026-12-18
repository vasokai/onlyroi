/** The closed state shared by every picker: same height, surface and focus ring as a text field. */
export const TRIGGER_CLASS =
  'inline-flex h-10 min-w-0 cursor-pointer items-center gap-2 rounded-md bg-white/[0.06] px-3 text-sm text-ink transition-colors duration-200 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-accent-hover data-[state=open]:bg-white/10';

/** A text field: the same surface as a picker, so the two read as one kind of control. */
export const FIELD_CLASS =
  'h-10 min-w-0 rounded-md bg-white/[0.06] px-3 text-sm text-ink transition-colors duration-200 [color-scheme:dark] placeholder:text-ink-dim hover:bg-white/10 focus-visible:bg-white/10 focus-visible:outline-2 focus-visible:outline-accent-hover';

/** Everything that floats over the page, menus and tooltips alike: graphite, no edge, held up by its shadow. */
export const FLOAT_CLASS = 'z-50 rounded-lg bg-shell shadow-[0_12px_32px_rgb(0_0_0/0.55)]';

/** The floating surface a picker opens. */
export const POPUP_CLASS = `${FLOAT_CLASS} p-1`;
