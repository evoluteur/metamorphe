// Evolutility-UI-React :: views/comfort/Overview/Picks.tsx

// Selections (saved filters) and handpicked lists of an object, on its
// Overview page. Nothing shown if it has none (or w/o those models).

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { Link } from "react-router-dom";
import { i18n_nav } from "i18n/i18n";
import { useSession } from "utils/session";
import {
  useNavHandpicks,
  useNavSelections,
  type NavPick,
} from "components/shell/SideBar/navPicks";
import { pixPath } from "utils/format";

// - most picks read (of all the objects), then kept for this object
const maxPicks = 200;

const PickList = ({ title, picks }: { title: string; picks: NavPick[] }) => (
  <div className="ovw-picks-list">
    <h4>{title}</h4>
    {picks.map((p) => (
      <Link key={p.id} to={p.url} title={p.title}>
        {p.icon && <img src={pixPath + p.icon} alt="" />}
        {p.title}
      </Link>
    ))}
  </div>
);

const Picks = ({ entity }: { entity: string }) => {
  const { authEnabled, user } = useSession();
  // - the picks are of the user (none w/o login)
  const enabled = !authEnabled || !!user;
  const { picks: allSelections } = useNavSelections(enabled, maxPicks);
  const { picks: allHandpicks } = useNavHandpicks(enabled, maxPicks);
  const ofObject = (picks: NavPick[]) =>
    picks.filter((p) => (p.object ?? p.entity) === entity);
  const selections = ofObject(allSelections);
  const handpicks = ofObject(allHandpicks);

  if (!selections.length && !handpicks.length) return null;
  return (
    <div className="ovw-picks panel" data-testid="ovw-picks">
      {selections.length > 0 && (
        <PickList title={i18n_nav.selections} picks={selections} />
      )}
      {handpicks.length > 0 && (
        <PickList title={i18n_nav.handpicked} picks={handpicks} />
      )}
    </div>
  );
};

export default Picks;
