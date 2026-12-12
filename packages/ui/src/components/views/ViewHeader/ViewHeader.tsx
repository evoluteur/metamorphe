import { memo } from "react";
import { Link, useLocation } from "react-router-dom";
import Badge from "components/ui/Badge/Badge";
import Icon from "components/ui/Icon/Icon";
import { i18n_comments } from "i18n/i18n";
import { getModel } from "utils/moMa";
import { views, modelViewsAnalytics } from "utils/dicoViews";
import ViewsNavIcons from "./ViewsNavIcons";
import FavoriteStar from "./FavoriteStar";

import "./ViewHeader.scss";

export interface ViewHeaderProps {
  /** Model id */
  entity: string;
  /** Page title */
  title?: string;
  /** Record id */
  id?: string;
  /** Active view */
  view?: string | null;
  /** Number of records (for views "many") */
  count?: string | number | null;
  /** Number of comments (for views "one") */
  comments?: number | null;
  /** Extra text beside the title */
  text?: string | null;
  /** extra parameters (filters in location search) */
  params?: string;
  /** Star to add the record to the favorites of the user (views "one") */
  favorite?: boolean;
}

// - small icons above the title: List and Graph (they keep the filters and
// - search of views of many records)
const ViewSwitch = ({
  entity,
  view,
}: {
  entity: string;
  view: string | null;
}) => {
  const { search } = useLocation();
  const many = view !== "edit" && view !== "browse" && view !== "custom";
  const withGraph = modelViewsAnalytics(getModel(entity)).some(
    (v) => v.id === views.graph.id,
  );
  const links = withGraph ? [views.list, views.graph] : [views.list];
  return (
    <div className="view-switch">
      {links.map((v) => (
        <Link
          key={v.id}
          to={`../${entity}/${v.id}${many ? search : ""}`}
          className={view === v.id ? "active" : undefined}
          aria-current={view === v.id ? "page" : undefined}
          aria-label={v.label}
          title={v.label}
        >
          <Icon name={v.icon || v.id} size="small" theme="none" />
        </Link>
      ))}
    </div>
  );
};

// TODO: make charts work w/ search & filters (and switch comment below)
const ViewHeader = memo(
  ({
    entity,
    title,
    id,
    view = null,
    count = null,
    comments = null,
    text = null,
    params = "",
    favorite = false,
  }: ViewHeaderProps) => {
    return (
      <div className="evo-page-header" data-testid="viewheader">
        <ViewSwitch entity={entity} view={view} />
        <h1 className="page-title">
          <span className="title-txt">{title}</span>
          {favorite && id && <FavoriteStar entity={entity} id={id} />}
          {!!count && <Badge text={count} />}
          {!!comments && (
            <a
              href="#comments"
              className="title-comments"
              title={`${comments} ${comments === 1 ? i18n_comments.comment : i18n_comments.comments}`}
              onClick={(evt) => {
                // - scroll to the comments panel below the form
                const panel = document.querySelector(".evo-comments");
                if (panel) {
                  evt.preventDefault();
                  panel.scrollIntoView({ behavior: "smooth", block: "start" });
                }
              }}
            >
              <Icon
                name={comments === 1 ? "comment" : "comments"}
                size="small"
                theme="none"
              />
              {comments}
            </a>
          )}
          {text && <span className="h-txt">{text}</span>}
        </h1>
        <div className="title-icons-row">
          <ViewsNavIcons id={id} view={view} entity={entity} params={params} />
        </div>
      </div>
    );
  },
);

export default ViewHeader;
