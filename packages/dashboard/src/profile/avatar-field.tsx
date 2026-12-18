import { COPY } from '../copy';
import { AVATAR_CHOICES } from './avatar-choices';
import { AvatarOption } from './avatar-option';
import { PhotoOption } from './photo/photo-option';

interface AvatarFieldProps {
  value: string | null;
  /** For the option that is the user's own initial. */
  username: string | null;
  onChange(value: string | null): void;
  /** The user's own photo, shown first; `null` when they have none. */
  photoSrc: string | null;
  /** True while the photo, not a picture, is the one chosen. */
  photoSelected: boolean;
  onSelectPhoto(): void;
  onPhotoFile(file: File): void;
}

/** The user's own photo, one picture from the ready-made sets, or the user's initial. */
export function AvatarField({
  value,
  username,
  onChange,
  photoSrc,
  photoSelected,
  onSelectPhoto,
  onPhotoFile,
}: AvatarFieldProps) {
  const chosen = (id: string | null) => !photoSelected && value === id;
  const text = COPY.profile.avatar;
  return (
    <div role="radiogroup" aria-label={text.label} className="flex flex-col gap-3">
      <span className="text-xs text-ink-muted">{text.label}</span>
      <div className="flex flex-wrap gap-2">
        <PhotoOption src={photoSrc} selected={photoSelected} onSelect={onSelectPhoto} onFile={onPhotoFile} />
        <AvatarOption
          name={text.initial}
          avatar={null}
          username={username}
          selected={chosen(null)}
          onSelect={() => onChange(null)}
        />
        {AVATAR_CHOICES.length === 1
          ? AVATAR_CHOICES[0]?.avatars.map((avatar) => (
              <AvatarOption
                key={avatar.id}
                name={avatar.name}
                avatar={avatar.id}
                username={username}
                selected={chosen(avatar.id)}
                onSelect={() => onChange(avatar.id)}
              />
            ))
          : null}
      </div>
      {AVATAR_CHOICES.length > 1
        ? AVATAR_CHOICES.map(({ style, avatars }) => (
            <div key={style} className="flex flex-col gap-2">
              <span className="text-[11px] font-medium tracking-[.08em] text-ink-dim uppercase">
                {text.styles[style]}
              </span>
              <div className="flex flex-wrap gap-2">
                {avatars.map((avatar) => (
                  <AvatarOption
                    key={avatar.id}
                    name={avatar.name}
                    avatar={avatar.id}
                    username={username}
                    selected={chosen(avatar.id)}
                    onSelect={() => onChange(avatar.id)}
                  />
                ))}
              </div>
            </div>
          ))
        : null}
    </div>
  );
}
