import { Button } from './button';
import { cn } from './cn';

interface SaveBarProps {
  /** Names the region for screen readers, such as "Unsaved changes". */
  label: string;
  /** How much is unsaved, or what has to be put right first. */
  message: string;
  /** Something typed cannot be kept yet, so there is nothing to save until it is put right. */
  blocked: boolean;
  busy?: boolean;
  cancelLabel: string;
  saveLabel: string;
  onCancel(): void;
  onSave(): void;
}

/** Floats at the foot of the window while anything is unsaved: keep it all, or drop it all. */
export function SaveBar({
  label,
  message,
  blocked,
  busy = false,
  cancelLabel,
  saveLabel,
  onCancel,
  onSave,
}: SaveBarProps) {
  return (
    <div
      role="region"
      aria-label={label}
      className="fixed inset-x-0 bottom-5 z-10 mx-auto flex w-[min(35rem,calc(100%-2rem))] items-center justify-between gap-3 rounded-md bg-shell py-2.5 pr-2.5 pl-4 shadow-[0_16px_40px_rgb(0_0_0/0.7)] transition-[opacity,translate] duration-200 starting:translate-y-3 starting:opacity-0"
    >
      <p
        aria-live="polite"
        className={cn('flex min-w-0 items-center gap-2 text-sm', blocked ? 'text-warn' : 'text-ink')}
      >
        <span aria-hidden="true" className={cn('size-1.5 flex-none rounded-[2px]', blocked ? 'bg-warn' : 'bg-gain')} />
        {message}
      </p>
      <div className="flex flex-none items-center gap-2">
        <Button size="sm" variant="ghost" onClick={onCancel}>
          {cancelLabel}
        </Button>
        <Button size="sm" disabled={blocked || busy} onClick={onSave}>
          {saveLabel}
        </Button>
      </div>
    </div>
  );
}
