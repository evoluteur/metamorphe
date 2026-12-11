// Fields of the List and Cards views ("Designer > List and Cards fields"):
// their label and whether they are shown (inMany), saved in the model.
import type { ModelDef } from "types/api";
import type { Model } from "types/model";

export interface ManyFieldRow {
  id: string;
  label: string;
  inMany: boolean;
}

// - rows of the panel: the fields of the model, as the views show them
export const manyFieldRows = (model: Model): ManyFieldRow[] =>
  model.fields.map((f) => ({
    id: f.id,
    label: f.label || "",
    inMany: !!f.inMany,
  }));

// - stored model w/ the new labels and inMany (an empty label is not
//   changed, inMany false is not stored)
export const applyManyFields = (
  def: ModelDef,
  rows: ManyFieldRow[],
): ModelDef => {
  const byId = new Map(rows.map((r) => [r.id, r]));
  const fields = (def.fields || []).map((f) => {
    const r = byId.get(f.id);
    if (!r) return f;
    const nf: Record<string, unknown> = { ...f };
    const label = r.label.trim();
    if (label) nf.label = label;
    if (r.inMany) nf.inMany = true;
    else delete nf.inMany;
    return nf as unknown as typeof f;
  });
  return { ...def, fields };
};
