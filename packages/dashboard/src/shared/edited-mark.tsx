import type { CorrectionField } from '@onlyroi/core';
import { COPY } from '../copy';

interface EditedMarkProps {
  record: { corrected?: readonly CorrectionField[] };
  field: CorrectionField;
}

export function EditedMark({ record, field }: EditedMarkProps) {
  if (!record.corrected?.includes(field)) return null;
  return (
    <span
      role="img"
      aria-label={COPY.edited}
      title={COPY.edited}
      className="size-1.5 flex-none rounded-full bg-accent"
    />
  );
}
