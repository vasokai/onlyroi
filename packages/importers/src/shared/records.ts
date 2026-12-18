import type { RawRecord, RecordKind } from '../contract/raw-record';

export function ofKind(records: readonly RawRecord[], kind: RecordKind): RawRecord[] {
  return records.filter((record) => record.kind === kind);
}
