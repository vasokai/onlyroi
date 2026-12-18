import type { Challenge } from '../model/challenge';
import type { Dataset } from '../model/dataset';
import type { Gap, GapField, GapKind } from './gap';

type Detector = (challenge: Challenge) => GapKind | null;

const DETECTORS: Record<GapField, Detector> = {
  'challenge.fee': ({ fee, feeSource }) => {
    if (fee === null || feeSource === 'unknown') return 'missing';
    return feeSource === 'estimate' ? 'estimate' : null;
  },
  'challenge.program': ({ program }) => (program.trim() === '' ? 'missing' : null),
};

const FIELDS = Object.keys(DETECTORS) as GapField[];

/** Everything in the dataset that is still waiting on the user, in the dataset's own order. */
export function findGaps(dataset: Dataset): Gap[] {
  return dataset.challenges.flatMap((challenge) =>
    FIELDS.flatMap((field): Gap[] => {
      // The user's own value settles a field, whatever it is.
      if (challenge.corrected?.includes(field)) return [];
      const kind = DETECTORS[field](challenge);
      return kind ? [{ entityId: challenge.id, firm: challenge.firm, field, kind }] : [];
    }),
  );
}
