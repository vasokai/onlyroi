import { cn } from '@onlyroi/ui';
import { useRef } from 'react';
import { COPY } from '../../copy';
import { AvatarFace } from '../avatar';

const text = COPY.profile.avatar;

interface PhotoOptionProps {
  /** The photo to show, or `null` while there is none yet. */
  src: string | null;
  selected: boolean;
  onSelect(): void;
  onFile(file: File): void;
}

/** The user's own photo among the pictures: picks a file when there is none, selects it when there is. */
export function PhotoOption({ src, selected, onSelect, onFile }: PhotoOptionProps) {
  const input = useRef<HTMLInputElement>(null);
  const ring = selected ? 'shadow-[0_0_0_2px_var(--color-accent)]' : 'opacity-70 hover:opacity-100';
  return (
    <>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file) onFile(file);
        }}
      />
      {src ? (
        <button
          type="button"
          role="radio"
          aria-checked={selected}
          aria-label={text.photo}
          title={text.photo}
          onClick={onSelect}
          className={cn(
            'cursor-pointer rounded-full p-0.5 transition-[box-shadow,opacity] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-hover',
            ring,
          )}
        >
          <AvatarFace avatar={null} src={src} username={null} size="sm" className="ring-0" />
        </button>
      ) : null}
      <button
        type="button"
        onClick={() => input.current?.click()}
        className="grid size-13 cursor-pointer place-items-center rounded-full border border-dashed border-white/25 text-[11px] font-medium text-ink-medium transition-colors duration-200 hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-hover"
      >
        {src ? text.replace : text.upload}
      </button>
    </>
  );
}
