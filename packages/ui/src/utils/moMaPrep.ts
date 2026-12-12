import { fieldInCharts, fieldInSearch, fieldIsText } from "./dico";
import { capitalize } from "./format";
import { prepPanel } from "./layout";
import type {
  Field,
  LayoutItem,
  LayoutPanel,
  Model,
  ModelInput,
} from "types/model";

export const prepModel = (m: ModelInput): Model => {
  const model = m as Model;
  if (!model._prepared) {
    // - Fields ---------------------------
    let fsMany = 0,
      fsSearch = 0,
      fsCharts = 0;
    if (!model.fieldsH) {
      const fsH: Record<string, Field> = {};
      const lovNoList: string[] = [];
      model.fields?.forEach((f) => {
        fsH[f.id] = f;
        // - personal information: anonymized by the API, so not in search,
        //   filters, charts and stats
        if (f.pii) {
          f.inSearch = false;
          f.noFilters = true;
          f.noCharts = true;
          f.noStats = true;
        }
        if (f.type === "lov" && !(f.object || f.list)) {
          lovNoList.push(f.id);
        }
        if (f.inMany) {
          fsMany++;
        }
        if (fieldInSearch(f)) {
          fsSearch++;
        }
        if (fieldInCharts(f)) {
          fsCharts++;
        }
      });
      model.fieldsH = fsH;
      if (lovNoList.length > 0) {
        model._lovNoList = lovNoList;
      }
    }
    if (!fsMany) {
      console.error('No field w/ "inMany" in model "' + model.id + '".');
      // - default to first 5 fields
      model.fields?.slice(0, 5)?.forEach((f) => (f.inMany = true));
    }
    if (!fsSearch) {
      // - default to first 3 text fields (none: nothing to search, ex: the
      //   models of many-to-many links)
      const texts = model.fields?.filter(fieldIsText).slice(0, 3) || [];
      if (texts.length) {
        console.warn('No field w/ "inSearch" in model "' + model.id + '".');
        texts.forEach((f) => (f.inSearch = true));
      }
    }
    // - Layout ---------------------------
    // - panels w/ the ids of their fields and their widths (default: one
    //   panel w/ all the fields)
    const layout = (model.layout || []) as (LayoutItem | LayoutPanel)[];
    model.layout = layout.length
      ? layout.map(prepPanel)
      : [
          {
            id: "g1",
            type: "panel",
            label: capitalize(model.name),
            width: 12,
            fields: Object.keys(model.fieldsH),
            widths: {},
          },
        ];
    // - Model ---------------------------
    if (!model.title) {
      model.title = capitalize(model.namePlural || model.name);
    }
    if (!model.titleField) {
      model.titleField = model.fields[0].id;
    }
    if (!fsCharts) {
      model.noCharts = true;
    }
    model._prepared = true;
  }
  return model;
};

const prepModelCollecs = (
  m: Model | null,
  models: Record<string, Model>,
): Model | null => {
  if (m) {
    if (!m._preparedCollecs) {
      if (m.collections) {
        m.collections.forEach((c) => {
          const cId = c.object || c.id;
          if (cId) {
            const collecModel = models[cId];
            if (collecModel) {
              // - if no icon, get it from collec object
              if (!c.icon && collecModel.icon) {
                c.icon = collecModel.icon;
              }
              // - if no fields, get it from collec object (fields in list but not the object)
              if (!c.fields) {
                c.fields = collecModel.fields.filter(
                  (f) => f.inMany && !(f.object === cId),
                );
              }
              const fsh = collecModel.fieldsH;
              c.fields.forEach((f, idx) => {
                if (typeof f === "string") {
                  c.fields[idx] = structuredClone(fsh[f] || {});
                }
              });
            } else {
              console.error(
                `Model "${c.object}" not found in model "${m.id}" collection.`,
              );
            }
          }
        });
      }
      m._preparedCollecs = true;
    }
    return m;
  }
  return null;
};

const prepModels = (
  models: Record<string, ModelInput>,
): Record<string, Model> => {
  const modelsRec = models as Record<string, Model>;
  const modelIds = Object.keys(modelsRec);
  // need 2 passes for field map to be populated first, then collecs
  modelIds.forEach((m) => {
    modelsRec[m] = prepModel(modelsRec[m]);
  });
  modelIds.forEach((m) => {
    modelsRec[m] = prepModelCollecs(modelsRec[m], modelsRec) as Model;
  });
  return modelsRec;
};

export default prepModels;
