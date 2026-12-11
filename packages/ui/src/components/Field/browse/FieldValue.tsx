import { memo, type ReactNode } from "react";
import Icon from "components/ui/Icon/Icon";
import {
  pixPath,
  fileUrl,
  dateString,
  timeString,
  jsonString,
  image,
  numFieldValue,
  urlHref,
  cutText,
} from "utils/format";
import { fieldTypes as ft, fieldIsArray } from "utils/dico";
import { markdownToText } from "utils/markdown";
import type { Field, LovValue } from "types/model";

import "../Field.scss";
import "../edit/FieldArrayEdit.scss";
import "../edit/FieldSlider.scss";

export interface FieldValueProps {
  fieldDef: Field;
  value?: unknown;
  compact?: boolean;
  /** Most characters of a text (List and Cards), cut at a word w/ "…", the
   *  whole text as tooltip (0 or none: not cut) */
  maxLength?: number;
}

const FieldValue = memo(
  ({ fieldDef, value, compact, maxLength }: FieldValueProps) => {
    const f = fieldDef;
    const fType = f.type;
    // - long text: cut (List and Cards)
    const short = (text: string): ReactNode => {
      const cut = maxLength ? cutText(text, maxLength) : text;
      return cut === text ? text : <span title={text}>{cut}</span>;
    };

    if (fieldIsArray(f)) {
      // - many values: each value formatted like a single value
      const items = Array.isArray(value) ? value : [];
      if (!items.length) {
        return "";
      }
      const itemDef = { ...f, isArray: false };
      return (
        <span className="evo-array-values">
          {items.map((item, idx) => (
            <span className="evo-array-value" key={idx}>
              <FieldValue
                fieldDef={itemDef}
                value={item}
                compact={compact}
                maxLength={maxLength}
              />
            </span>
          ))}
        </span>
      );
    }
    if (fType === ft.bool) {
      return value ? (
        <Icon className="checkbox" name="check" theme="none" />
      ) : (
        ""
      );
    }
    if (
      f.widget === "slider" &&
      (fType === ft.int || fType === ft.dec) &&
      value !== null &&
      value !== undefined &&
      value !== ""
    ) {
      // - the value, and where it is between min and max
      const min = f.min ?? 0;
      const max = f.max ?? 100;
      const pct = Math.max(
        0,
        Math.min(100, ((Number(value) - min) / (max - min || 1)) * 100),
      );
      return (
        <span className="evo-slider-value">
          <span className="evo-slider-bar" aria-hidden="true">
            <span style={{ width: pct + "%" }} />
          </span>
          {numFieldValue(f, value)}
        </span>
      );
    }
    if (fType === ft.int || fType === ft.dec || fType === ft.money) {
      return numFieldValue(f, value);
    }
    if (fType === ft.email && value) {
      return <a href={`mailto:${value}`}>{value as string}</a>;
    }
    if (fType === ft.json && value) {
      return jsonString(value);
    }
    if (fType === ft.md) {
      return short(markdownToText(value));
    }
    if (fType === ft.lov) {
      const lovValue = value as LovValue | undefined;
      return (
        <span className="lov-wicon">
          {f.lovIcon && lovValue?.icon && (
            <img id={lovValue.icon} src={pixPath + lovValue.icon} alt=""></img>
          )}
          {lovValue?.name}
        </span>
      );
    }
    if (fType === ft.date) {
      return dateString(value);
    }
    if (fType === ft.time) {
      return timeString(value as string);
    }
    if (fType === ft.color) {
      const colorValue = value as string;
      return (
        <div>
          <div
            className="evo-color-box"
            id={f.id}
            style={{ backgroundColor: colorValue }}
            title={colorValue}
          >
            {!compact && colorValue && <span>{colorValue}</span>}
          </div>
        </div>
      );
    }
    if (fType === ft.image && value) {
      return image(fileUrl(value as string));
    }
    if (fType === ft.url && value) {
      const href = urlHref(value);
      if (!href) {
        return value as string;
      }
      return (
        <a href={href} target="_blank" rel="noopener noreferrer">
          {value as string}
        </a>
      );
    }
    if (
      (fType === ft.text || fType === ft.textml) &&
      typeof value === "string"
    ) {
      return short(value);
    }
    return value as ReactNode;
  },
);

export default FieldValue;
