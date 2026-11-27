import { memo } from "react";
import Badge from "components/ui/Badge/Badge";
import Icon from "components/ui/Icon/Icon";
import { i18n_comments } from "i18n/i18n";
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
