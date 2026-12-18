import type { FirmMeta } from '@onlyroi/importers';
import { FIRM_METAS } from '@onlyroi/importers/firms';
import { MatchPattern } from 'wxt/utils/match-patterns';

export function firmForUrl(url: string | undefined): FirmMeta | undefined {
  if (!url) return undefined;
  return FIRM_METAS.find((meta) => meta.matches.some((pattern) => new MatchPattern(pattern).includes(url)));
}
