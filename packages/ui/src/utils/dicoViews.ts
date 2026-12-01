import config from "config";
import { i18n_actions as i18n } from "i18n/i18n";
import { fieldTypes as ft } from "utils/dico";
import type { Field, Model } from "types/model";

const { withActivity, withCalendar } = config;

export interface ViewInfo {
  id: string;
  label: string;
  icon: string;
}

const view = (name: string): ViewInfo => ({
  id: name,
  label: i18n[name],
  icon: name,
});

export const views: Record<string, ViewInfo> = {
  browse: view("browse"),
  edit: view("edit"),
  list: view("list"),
  cards: view("cards"),
  // - records on a month grid by a date field (models w/ a date field)
  calendar: view("calendar"),
  // - graph of one field of the object (as the page Graph of the Dashboards)
  graph: {
    id: "graph",
    label: i18n.graph,
    icon: "bars",
  },
  charts: {
    id: "charts",
    label: i18n.charts,
    icon: "dashboard",
  },
  network: {
    id: "network",
    label: i18n.network,
    icon: "network",
  },
  // scatter: {id:'scatter', label: i18n.bScatter, icon:'certificate'},
  stats: view("stats"),
  massupdate: {
    id: "massupdate",
    label: i18n.massUpdate,
    icon: "wand",
  },
  activity: {
    id: "activity",
    label: i18n.activity,
    icon: "history",
  },
  overview: {
    id: "overview",
    label: i18n.overview,
    icon: "home-circle",
  },
};

export const modelViewsAnalytics = (
  model: Model | null | undefined,
): ViewInfo[] => {
  const vs: ViewInfo[] = [];
  if (!model?.noCharts) {
    vs.push(views.graph, views.charts);
  }
  if (!model?.noStats) {
    vs.push(views.stats);
  }
  return vs;
};

// - date fields of a model (one value): the Calendar view shows its records
// - by one of them
export const calendarFields = (model: Model | null | undefined): Field[] =>
  (model?.fields || []).filter(
    (f) => f.type === ft.date && !f.isArray && !f.pii,
  );

/** Calendar view (models w/ a date field), hidden unless config.withCalendar */
export const modelViewsCalendar = (
  model: Model | null | undefined,
): ViewInfo[] =>
  withCalendar && model && !model.dataSource && calendarFields(model).length
    ? [views.calendar]
    : [];

export const modelViewsMany = (
  model: Model | null | undefined,
  all?: boolean,
): ViewInfo[] => {
  const vs: ViewInfo[] = [
    views.list,
    views.cards,
    ...modelViewsCalendar(model),
  ];
  if (all) {
    const va = modelViewsAnalytics(model);
    if (va.length) {
      vs.push(...va);
    }
    if (withActivity && !model?.noActivity) {
      vs.push(views.activity);
    }
  }
  return vs;
};

export default views;
