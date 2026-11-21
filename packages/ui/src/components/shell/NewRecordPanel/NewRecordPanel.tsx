// Form to create a record, in a floating panel on the right of the page.
import { i18n_actions } from "i18n/i18n";
import { getModel } from "utils/moMa";
import { capitalize } from "utils/format";
import { closeNewRecord, useNewRecordEntity } from "utils/newRecord";
import Drawer from "components/ui/Drawer/Drawer";
import One from "components/views/one/One";

const NewRecordPanel = () => {
  const entity = useNewRecordEntity();
  const model = getModel(entity ?? undefined);
  return (
    <Drawer
      isOpen={!!entity && !!model}
      onClose={closeNewRecord}
      title={
        model
          ? capitalize(i18n_actions.newEntity.replace("{0}", model.name))
          : ""
      }
    >
      {entity && model && (
        <One
          key={entity}
          entity={entity}
          id="0"
          onSaved={closeNewRecord}
          onCancel={closeNewRecord}
        />
      )}
    </Drawer>
  );
};

export default NewRecordPanel;
