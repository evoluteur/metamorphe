// Evolutility-UI-React :: /views/custom/useHandfulViews.ts

// Custom views of a few records (Handful, model "view") for the rows checked
// in a list: items of the menu "Views" of the selection bar (2 to 10 rows).

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useCustomViews } from "dao/queries";
import { useSession } from "utils/session";
import { handfulMax, viewKinds } from "utils/customViews";
import type { ActionMenuItem } from "components/ui/ActionMenu/ActionMenu";

export const useHandfulViews = (entity: string) => {
  const { role } = useSession();
  const handful = useCustomViews(entity, viewKinds.handful, role);
  const navigate = useNavigate();
  // - items for the ids checked (none outside 2 to 10 rows)
  return useCallback(
    (ids: (string | number)[]): ActionMenuItem[] =>
      ids.length < 2 || ids.length > handfulMax
        ? []
        : handful.map((cv) => ({
            id: "hv-" + cv.id,
            label: cv.label || String(cv.id),
            onClick: () =>
              navigate(`../${entity}/v/${cv.id}?ids=` + ids.join(",")),
          })),
    [handful, entity, navigate],
  );
};
