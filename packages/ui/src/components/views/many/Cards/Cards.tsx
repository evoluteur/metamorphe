// Evolutility-UI-React :: /views/many/Cards.tsx

// Cards view to display a collection as a set of Cards.
// Each card has the menu (⋮) of the rows of the List view: edit (side
// panel), handpick, delete; and a checkbox, as the rows of the List view
// (actions on the cards checked in a bar at the bottom).

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { i18n_errors, i18n_msg } from "i18n/i18n";
import Card from "components/views/one/Card";
import Alert from "components/ui/Alert/Alert";
import { useRowActions } from "../shared/RowActions/useRowActions";
import SelectionBar from "../shared/SelectionBar/SelectionBar";
import { useHandfulViews } from "components/views/custom/useHandfulViews";
import { useSelection } from "../shared/SelectionBar/useSelection";
import { useFavoriteSelection } from "../shared/SelectionBar/useFavoriteSelection";
import { compareMax, compareUrl } from "utils/compare";
import type { Model, RecordData } from "types/model";

import "./Cards.scss";

export interface CardsProps {
  entity: string;
  model: Model | null;
  data?: RecordData[] | null;
}

const Cards = ({ entity, model, data }: CardsProps) => {
  const fields = useMemo(
    () => model?.fields.filter((f) => f.inMany),
    // - a new model object when the model changes (Designer)
    [model],
  );
  const rowMenu = useRowActions(entity);
  const cardsData = Array.isArray(data) ? data : undefined;
  const { picked, isChecked, toggle, clear } = useSelection(
    cardsData,
    rowMenu.show,
  );
  const favoriteSel = useFavoriteSelection(entity, picked);
  // - custom views of a few records for the rows checked
  const handfulViews = useHandfulViews(entity);
  const navigate = useNavigate();

  if (!model) {
    return (
      <Alert
        title="Error"
        message={i18n_errors.badEntity.replace("{0}", entity)}
      />
    );
  }

  return (
    <div data-entity={entity} className="evol-many-cards">
      <div className="evol-cards">
        {data?.map((d) => (
          <Card
            key={d.id}
            data={d}
            fields={fields || []}
            entity={entity}
            actions={rowMenu.show ? rowMenu.menu(d) : undefined}
            checked={isChecked(d)}
            select={
              rowMenu.show ? (
                <input
                  type="checkbox"
                  aria-label={i18n_msg.selectRow}
                  checked={isChecked(d)}
                  onChange={() => toggle(String(d.id))}
                />
              ) : undefined
            }
          />
        ))}
      </div>
      {picked.length > 0 && (
        <SelectionBar
          count={picked.length}
          handpick={rowMenu.handpickItem(picked)}
          addTo={rowMenu.addToItems(picked)}
          onDelete={() => rowMenu.deleteMany(picked, clear)}
          onClear={clear}
          onCompare={() =>
            navigate(
              compareUrl(
                entity,
                picked.map((d) => d.id!),
              ),
            )
          }
          compareMax={compareMax}
          favorite={favoriteSel}
          views={handfulViews(picked.map((d) => d.id!))}
        />
      )}
      {rowMenu.dialogs}
    </div>
  );
};

export default Cards;
