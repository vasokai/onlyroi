import type { Dataset } from '@onlyroi/core';
import type { CollectContext } from './collect-context';
import type { FirmMeta } from './firm-meta';
import type { RawRecord } from './raw-record';

export interface FirmCollector {
  meta: FirmMeta;
  collect(context: CollectContext): Promise<void>;
}

export interface FirmTranslator {
  meta: FirmMeta;
  translate(records: readonly RawRecord[]): Dataset;
}
