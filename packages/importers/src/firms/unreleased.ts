import type { FirmMeta } from '../contract/firm-meta';
import type { FirmCollector, FirmTranslator } from '../contract/importer';

export interface UnreleasedFirm {
  meta: FirmMeta;
  collector: FirmCollector;
  translator: FirmTranslator;
}

/** Built and tested, but not offered to users. Moving a firm from here into the three lists releases it. */
export const UNRELEASED: readonly UnreleasedFirm[] = [];
