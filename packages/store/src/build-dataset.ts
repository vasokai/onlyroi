import { applyCorrections, datasetSchema, EMPTY_DATASET, mergeDatasets, type Dataset } from '@onlyroi/core';
import type { FirmTranslator } from '@onlyroi/importers';
import { groupByFirm } from './group-by-firm';
import type { RecordStore } from './types';

export interface DatasetResult {
  dataset: Dataset;
  /** Firms whose stored records could not be translated; their rows are left out, never guessed. */
  brokenFirms: string[];
}

export interface BuildOptions {
  /** Lay the user's own values over the firms'. Off where only what the firms reported may count. */
  corrections?: boolean;
}

/** Nothing derived is stored: the dataset is rebuilt from the raw records, so a corrected translator fixes history. */
export async function buildDataset(
  store: Pick<RecordStore, 'listRecords' | 'listCorrections'>,
  translators: readonly FirmTranslator[],
  { corrections = true }: BuildOptions = {},
): Promise<DatasetResult> {
  const [records, own] = await Promise.all([store.listRecords(), corrections ? store.listCorrections() : []]);
  const parts: Dataset[] = [];
  const brokenFirms: string[] = [];
  for (const [firm, firmRecords] of groupByFirm(records)) {
    const translator = translators.find((candidate) => candidate.meta.slug === firm);
    if (!translator) continue;
    try {
      parts.push(datasetSchema.parse(translator.translate(firmRecords)));
    } catch {
      brokenFirms.push(firm);
    }
  }
  const dataset = parts.length ? mergeDatasets(parts) : EMPTY_DATASET;
  return { dataset: applyCorrections(dataset, own), brokenFirms };
}
