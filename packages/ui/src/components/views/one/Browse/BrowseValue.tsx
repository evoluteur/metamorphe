// Evolutility-UI-React :: /views/one/Browse/BrowseValue.tsx

// Value of a field in the Browse view: links show their domain, booleans
// "Yes" or "No", long text as paragraphs; the others as in the other views.

import FieldValue from "components/Field/browse/FieldValue";
import FieldElemBrowse from "components/Field/browse/FieldElemBrowse";
import FieldMarkdown from "components/Field/browse/FieldMarkdown";
import { fieldTypes as ft } from "utils/dico";
import { urlHref } from "utils/format";
import { urlDomain } from "utils/browse";
import { i18n_browse } from "i18n/i18n";
import type { Field } from "types/model";

export interface BrowseValueProps {
  fieldDef: Field;
  value?: unknown;
}

const BrowseValue = ({ fieldDef: f, value }: BrowseValueProps) => {
  if (f.isArray && f.type === ft.lov && f.object) {
    // - many records: links to them
    const items = Array.isArray(value) ? value : [];
    const itemDef = { ...f, isArray: false };
    return (
      <span className="evo-array-values">
        {items.map((item, idx) => (
          <span className="evo-array-value" key={idx}>
            <FieldElemBrowse fieldDef={itemDef} value={item} />
          </span>
        ))}
      </span>
    );
  }
  if (f.isArray) {
    return <FieldValue fieldDef={f} value={value} />;
  }
  switch (f.type) {
    case ft.bool:
      return <>{value ? i18n_browse.yes : i18n_browse.no}</>;
    case ft.url: {
      const href = urlHref(value);
      if (!href) return <>{(value as string) ?? ""}</>;
      return (
        <a href={href} target="_blank" rel="noopener noreferrer" title={href}>
          {urlDomain(href)} ↗
        </a>
      );
    }
    case ft.textml:
      return <p className="evo-browse-text">{(value as string) ?? ""}</p>;
    case ft.md:
      return <FieldMarkdown value={value} />;
    // - links to records, images, documents, JSON: as in the form
    case ft.lov:
    case ft.image:
    case ft.doc:
    case ft.json:
      return <FieldElemBrowse fieldDef={f} value={value} />;
    default:
      return <FieldValue fieldDef={f} value={value} />;
  }
};

export default BrowseValue;
