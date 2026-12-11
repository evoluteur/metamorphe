// Metamorphe :: pages/Designer/exportData.ts
// "Export data (JSON)": the records of all the objects, in one JSON file
// ({ [model id]: records }). The models of the Designer are left out.
// (c) 2026 Olivier Giulieri

import type { RecordData } from "types/model";

export interface DataExport {
  data: Record<string, RecordData[]>;
  nbRecords: number;
  /** Objects that could not be exported, w/ the error */
  errors: { id: string; message: string }[];
}

// - objects w/ records of their own (not the models of the Designer)
export const exportableModels = <M extends { id: string; dataSource?: string }>(
  models: M[],
): M[] =>
  models.filter((m) => !m.dataSource).sort((a, b) => a.id.localeCompare(b.id));

export const exportData = async (
  ids: string[],
  getRows: (id: string) => Promise<RecordData[]>,
): Promise<DataExport> => {
  const result: DataExport = { data: {}, nbRecords: 0, errors: [] };
  for (const id of ids) {
    try {
      const rows = await getRows(id);
      result.data[id] = rows;
      result.nbRecords += rows.length;
    } catch (err) {
      result.errors.push({ id, message: (err as Error).message });
    }
  }
  return result;
};
