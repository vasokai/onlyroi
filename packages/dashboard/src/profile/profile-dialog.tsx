import { profileEditSchema, usernameSchema, type CountryCode, type Profile, type TradingMethod } from '@onlyroi/core';
import { Dialog, SaveBar } from '@onlyroi/ui';
import { useEffect, useState, type FormEvent } from 'react';
import { COPY } from '../copy';
import { useSource } from '../data/source-context';
import { AvatarField } from './avatar-field';
import { CountryField } from './country-field';
import { MethodsField } from './methods-field';
import { draftsOf, SocialsField, socialsFrom } from './socials/socials-field';
import type { PhotoDraft } from './photo/photo-draft';
import { changeCount } from './profile-changes';
import { preparePhoto } from './photo/prepare-photo';
import { StyleField } from './style-field';
import { UsernameField } from './username-field';

const text = COPY.profile;

interface ProfileDialogProps {
  profile: Profile;
  onClose(): void;
}

export function ProfileDialog({ profile, onClose }: ProfileDialogProps) {
  const source = useSource();
  const [username, setUsername] = useState(profile.username ?? '');
  const [country, setCountry] = useState<CountryCode | null>(profile.country);
  const [avatar, setAvatar] = useState(profile.avatar);
  const [style, setStyle] = useState(profile.style);
  const [methods, setMethods] = useState<TradingMethod[]>(profile.methods);
  const [socials, setSocials] = useState(() => draftsOf(profile.socials));
  const [problem, setProblem] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [photo, setPhoto] = useState<PhotoDraft>(
    profile.photo ? { kind: 'saved', key: profile.photo } : { kind: 'none' },
  );
  const [usePhoto, setUsePhoto] = useState(profile.photo !== null);
  const [photoProblem, setPhotoProblem] = useState<string | null>(null);
  const photoSrc = photo.kind === 'saved' ? source.photoUrl(photo.key) : photo.kind === 'new' ? photo.preview : null;

  useEffect(() => () => void (photo.kind === 'new' && URL.revokeObjectURL(photo.preview)), [photo]);

  const pickPhoto = async (file: File) => {
    const prepared = await preparePhoto(file);
    if (!prepared.ok) {
      return setPhotoProblem(prepared.error === 'too_big' ? text.avatar.photoTooBig : text.avatar.photoUnreadable);
    }
    setPhoto({ kind: 'new', photo: prepared.photo, preview: URL.createObjectURL(prepared.photo) });
    setUsePhoto(true);
    setPhotoProblem(null);
  };
  // Undefined leaves the stored photo as it is; null takes it away.
  const photoChange = (): Blob | null | undefined => {
    if (usePhoto) return photo.kind === 'new' ? photo.photo : undefined;
    return profile.photo ? null : undefined;
  };

  const reset = () => {
    setUsername(profile.username ?? '');
    setCountry(profile.country);
    setAvatar(profile.avatar);
    setStyle(profile.style);
    setMethods(profile.methods);
    setSocials(draftsOf(profile.socials));
    setPhoto(profile.photo ? { kind: 'saved', key: profile.photo } : { kind: 'none' });
    setUsePhoto(profile.photo !== null);
    setProblem(null);
    setPhotoProblem(null);
  };

  const pictureChanged = avatar !== profile.avatar || photoChange() !== undefined;
  const changes = changeCount(profile, { username, country, style, methods, socials, pictureChanged });
  const nameOk = usernameSchema.safeParse(username).success;
  const blocked = !nameOk || socialsFrom(socials) === null;
  // A name is only marked once something has changed, so a first visit does not open on a warning.
  const nameProblem = problem ?? (changes > 0 && !nameOk ? text.username.invalid : null);

  const save = async (event?: FormEvent) => {
    event?.preventDefault();
    if (blocked) return;
    const handles = socialsFrom(socials);
    if (!handles) return;
    const edit = profileEditSchema.safeParse({
      username,
      country,
      avatar,
      style,
      methods,
      socials: handles,
    });
    if (!edit.success) return setProblem(text.username.invalid);
    setSaving(true);
    const saved = await source.saveProfile(edit.data).catch(() => null);
    if (!saved?.ok) {
      setSaving(false);
      return setProblem(saved ? text.username[saved.error] : text.failed);
    }
    // The photo needs the saved profile to hang on, so it goes second.
    const change = photoChange();
    const stored = change === undefined ? null : await source.savePhoto(change).catch(() => ({ ok: false }) as const);
    setSaving(false);
    if (stored && !stored.ok) return setPhotoProblem(text.avatar.photoFailed);
    onClose();
  };

  return (
    <Dialog
      open
      onOpenChange={(open) => (open ? undefined : onClose())}
      title={text.dialogTitle}
      closeLabel={text.close}
      size="wide"
    >
      <form onSubmit={(event) => void save(event)} className="grid gap-x-8 gap-y-4 pt-1 sm:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-4">
          <AvatarField
            value={avatar}
            username={username.trim() || null}
            onChange={(value) => {
              setAvatar(value);
              setUsePhoto(false);
            }}
            photoSrc={photoSrc}
            photoSelected={usePhoto}
            onSelectPhoto={() => setUsePhoto(true)}
            onPhotoFile={(file) => void pickPhoto(file)}
          />
          {photoProblem ? (
            <p role="alert" className="-mt-2 text-xs text-warn">
              {photoProblem}
            </p>
          ) : null}
          <UsernameField
            value={username}
            problem={nameProblem}
            onChange={(value) => {
              setUsername(value);
              setProblem(null);
            }}
          />
          <CountryField value={country} onChange={setCountry} />
          <StyleField value={style} onChange={setStyle} />
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          <MethodsField value={methods} onChange={setMethods} />
          <SocialsField value={socials} onChange={setSocials} />
        </div>
      </form>
      {changes > 0 ? (
        <SaveBar
          label={COPY.unsaved.label}
          message={blocked ? COPY.unsaved.fixFirst : COPY.unsaved.count(changes)}
          blocked={blocked}
          busy={saving}
          cancelLabel={COPY.unsaved.cancel}
          saveLabel={saving ? COPY.unsaved.saving : text.save}
          onCancel={reset}
          onSave={() => void save()}
        />
      ) : null}
    </Dialog>
  );
}
