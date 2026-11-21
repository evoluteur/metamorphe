import { setModels } from "utils/moMa";
import todo from "../../../fixtures/todo";
import type { ModelInput } from "types/model";
import { getDemosMenuByWorld } from "./appMenus";

const model = (id: string, world: string | undefined, position: number) =>
  ({ ...todo, id, title: id, world, position, active: true }) as ModelInput;

describe("Demos menu grouped by app", () => {
  afterAll(() => setModels([todo]));

  it("groups the models by world, in the order of their first model", () => {
    setModels([
      model("artist", "music", 20),
      model("todo", "organizer", 1),
      model("album", "music", 21),
      model("misc", undefined, 5),
      model("contact", "organizer", 10),
    ]);
    const groups = getDemosMenuByWorld();
    expect(groups.map((g) => g.world)).toEqual(["organizer", "music", ""]);
    expect(groups[0].items.map((i) => i.id)).toEqual(["todo", "contact"]);
    expect(groups[1].items.map((i) => i.id)).toEqual(["artist", "album"]);
  });

  it("leaves out the Designer models", () => {
    setModels([
      model("todo", "organizer", 1),
      {
        ...model("object", "designer", 900),
        dataSource: "models",
      } as ModelInput,
    ]);
    expect(getDemosMenuByWorld().map((g) => g.world)).toEqual(["organizer"]);
  });
});
