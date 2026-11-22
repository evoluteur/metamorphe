import { memo } from "react";
import { Link } from "react-router-dom";
import { i18n_nav } from "i18n/i18n";
import { capitalize, evoPath, pixPath } from "utils/format";
import { useModelsVersion } from "utils/moMa";
import { getDemosMenuByWorld } from "components/shell/SideBar/appMenus";

import "./ModelLinks.scss";

// - links to the objects, grouped by app (world)
const ModelLinks = memo(() => {
  useModelsVersion(); // - re-render when models change
  const groups = getDemosMenuByWorld();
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
            </div>
          ))}
        </section>
      ))}
    </div>
  );
});

export default ModelLinks;
