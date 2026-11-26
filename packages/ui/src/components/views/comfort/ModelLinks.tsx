import { memo, type ReactNode } from "react";
import Icon from "components/ui/Icon/Icon";
import { Link } from "react-router-dom";
import { i18n_comments, i18n_nav } from "i18n/i18n";
import { useCounts } from "dao/queries";
import config from "config";
import { getModel } from "utils/moMa";
import { xItemsCount } from "utils/format";
import { capitalize, evoPath, pixPath } from "utils/format";
import { useModelsVersion } from "utils/moMa";
import { getDemosMenuByWorld } from "components/shell/SideBar/appMenus";

import "./ModelLinks.scss";

// - links to the objects, grouped by app (world)
const ModelLinks = memo(() => {
  useModelsVersion(); // - re-render when models change
  const groups = getDemosMenuByWorld();
  // - number of records and comments of each object (hidden if not available)
  const { data: counts } = useCounts();
  const countsOf = (id: string) => counts?.find((c) => c.id === id);
  // - number of records, then the comments icon w/ their number
  const countsLine = (id: string): ReactNode => {
    const c = countsOf(id);
    const m = getModel(id);
    if (!c || c.records === null || !m) return null;
    const nbComments = config.withComments ? c.comments || 0 : 0;
    return (
      <div className="evo-model-counts">
        {xItemsCount(c.records, m.name, m.namePlural)}
        {nbComments > 0 && (
          <span
            className="evo-model-comments"
            title={`${nbComments} ${nbComments === 1 ? i18n_comments.comment : i18n_comments.comments}`}
          >
            <Icon
              name={nbComments === 1 ? "comment" : "comments"}
              size="small"
              theme="none"
            />
            {nbComments}
          </span>
        )}
      </div>
    );
  };
  return (
    <div className="evo-models-list">
      {groups.map((group) => (
        <section key={group.world} className="evo-models-world">
          {groups.length > 1 && (
            <h2>
              {group.world ? capitalize(group.world) : i18n_nav.otherApps}
            </h2>
          )}
          {group.items.map((m) => (
            <div key={m.id}>
              <Link to={`/${evoPath}/${m.id}/${m.defaultViewMany}`}>
                <img className="e-icon" src={pixPath + m.icon} alt="" />
                {m.text}
              </Link>
              {countsLine(m.id)}
            </div>
          ))}
        </section>
      ))}
    </div>
  );
});

export default ModelLinks;
