/*!
 * @metamorphe/core :: utils/pii.ts
 * Fields w/ personally identifiable information (pii: true): their values
 * are anonymized before they are sent (records, lists, CSV, collections,
 * lists of values). The database keeps the real values.
 *
 *   text, email, url...   "John Doe" -> "J*** D***", "john@gmail.com" -> "j***@g***.com"
 *   other types           null (numbers, dates, images...)
 *
 * Anonymizing is idempotent ("J***" stays "J***"): a value sent back as it
 * was received (still anonymized) is not saved over the real one.
 * pii fields are left out of search, filters, charts and stats.
 */

import { getModel } from "./model-manager.ts";
import { fieldIsArray, fieldTypes as ft } from "./dico.ts";
import type { Field } from "./types.ts";

export const mask = "***";

const textTypes: string[] = [
  ft.text,
  ft.textml,
  ft.html,
  ft.md,
  ft.email,
  ft.url,
];

// - first character of each word, then "***"
const maskWord = (w: string) => (w.length > 1 ? w[0] + mask : w);
export const anonymizeText = (s: string) => s.replace(/\S+/g, maskWord);

// - "john.doe@gmail.com" -> "j***@g***.com"
export const anonymizeEmail = (s: string) => {
  const at = s.lastIndexOf("@");
  if (at < 0) return anonymizeText(s);
  const parts = s.slice(at + 1).split(".");
  const domain =
    parts.length > 1
      ? [maskWord(parts.slice(0, -1).join(".")), parts[parts.length - 1]].join(
          ".",
        )
      : maskWord(parts[0]);
  return maskWord(s.slice(0, at)) + "@" + domain;
};

const anonymizeOne = (f: Field, v: unknown): unknown => {
  if (v === null || v === undefined || v === "") return v;
  if (typeof v === "string" && textTypes.includes(f.type as string)) {
    return f.type === ft.email ? anonymizeEmail(v) : anonymizeText(v);
  }
  return null;
};

// - value of a field, anonymized
export const anonymize = (f: Field, v: unknown): unknown =>
  fieldIsArray(f) && Array.isArray(v)
    ? v.map((item) => anonymizeOne(f, item))
    : anonymizeOne(f, v);

// - value still anonymized (sent back as received): not to be saved
export const isAnonymized = (f: Field, v: unknown): boolean => {
  const masked = (x: unknown) =>
    typeof x === "string" && x.includes(mask) && anonymizeOne(f, x) === x;
  return Array.isArray(v) ? v.length > 0 && v.every(masked) : masked(v);
};

// - the label of a lov field is pii: the field itself, or the field of the
// - linked object shown as label
export const lovTextIsPii = (f: Field): boolean => {
  if (f.type !== ft.lov) return false;
  if (f.pii) return true;
  const lm = f.object ? getModel(f.object) : undefined;
  const col = f.lovColumn || "name";
  return !!lm?.fields.some((x) => x.pii && (x.column || x.id) === col);
};

const piiOf = (fields: Field[]) =>
  fields.filter((f) => f && (f.pii || lovTextIsPii(f)));

export const hasPii = (fields: (Field | string)[] | undefined) =>
  !!fields &&
  piiOf(fields.filter((f) => typeof f !== "string") as Field[]).length > 0;

// - a record (or rows) w/ its pii values anonymized (in place)
export function anonymizeRecords<T>(fields: Field[], data: T): T {
  const pii = piiOf(fields);
  if (!pii.length || !data) return data;
  const one = (r: Record<string, unknown>) => {
    pii.forEach((f) => {
      if (f.pii && f.id in r) {
        r[f.id] = f.type === ft.lov ? r[f.id] : anonymize(f, r[f.id]);
      }
      // - lov: the label (and not the id, to keep the link)
      const txt = f.id + "_txt";
      if (f.type === ft.lov && typeof r[txt] === "string") {
        r[txt] = anonymizeText(r[txt] as string);
      }
    });
  };
  if (Array.isArray(data)) {
    data.forEach(one);
  } else {
    one(data as Record<string, unknown>);
  }
  return data;
}

export default {
  anonymize,
  anonymizeText,
  anonymizeEmail,
  anonymizeRecords,
  isAnonymized,
  lovTextIsPii,
  hasPii,
};
