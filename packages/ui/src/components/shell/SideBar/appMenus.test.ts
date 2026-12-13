import { setModels } from "utils/moMa";
import todo from "../../../fixtures/todo";
import type { ModelInput } from "types/model";
import {
  getDashboardsMenu,
  getDemosMenuByWorld,
  getDesignerMenu,
} from "./appMenus";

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

  it("has who can see each app (when the server sends it)", () => {
    setModels([
      { ...model("todo", "organizer", 1), _visibility: "private" },
      model("contact", "organizer", 2),
    ]);
    const [group] = getDemosMenuByWorld();
    expect(group.items.map((i) => i.visibility)).toEqual([
      "private",
      undefined,
    ]);
  });

  it("leaves out the system objects (worlds core and social)", () => {
    setModels([
      model("todo", "organizer", 1),
      model("selection", "core", 2),
      model("favorite", "social", 3),
    ]);
    const groups = getDemosMenuByWorld();
    expect(groups.map((g) => g.world)).toEqual(["organizer"]);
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

  it("moves the models of the world designer to the Designer menu", () => {
    setModels([
      model("todo", "organizer", 1),
      model("kpi", "designer", 800),
      {
        ...model("object", "designer", 900),
        dataSource: "models",
      } as ModelInput,
      {
        ...model("model", "designer", 901),
        dataSource: "models",
      } as ModelInput,
    ]);
    // - not in My Apps
    expect(getDemosMenuByWorld().map((g) => g.world)).toEqual(["organizer"]);
    // - in the Designer (w/ its models; Objects is hidden)
    expect(getDesignerMenu().map((i) => i.id)).toEqual(["kpi", "model"]);
  });

  it("puts the dashboards and their graphs in Dashboards (whatever their world)", () => {
    setModels([
      model("todo", "organizer", 1),
      model("dashboard_graph", "designer", 911),
      model("dashboard", "designer", 910),
      model("kpi", "designer", 800),
    ]);
    expect(getDashboardsMenu().map((i) => [i.id, i.text])).toEqual([
      ["dashboard", "Dashboards"],
      ["dashboard_graph", "Dashboard graphs"],
    ]);
    expect(getDesignerMenu().map((i) => i.id)).toEqual(["kpi"]);
    expect(getDemosMenuByWorld().map((g) => g.world)).toEqual(["organizer"]);
  });
});

describe("Second-class objects (parent)", () => {
  afterAll(() => setModels([todo]));
  const movies = () => {
    const movie = {
      ...model("movie", "collections", 150),
      fields: [
        ...todo.fields,
        {
          id: "actors",
          type: "lov",
          label: "Actors",
          object: "actor",
          isArray: true,
        },
      ],
    } as ModelInput;
    const actor = {
      ...model("actor", "collections", 151),
      parent: "movie",
    } as ModelInput;
    const lost = {
      ...model("lost", "collections", 152),
      parent: "nowhere",
    } as ModelInput;
    setModels([movie, actor, lost]);
  };

  it("shows an object w/ a parent that links to it below its parent", async () => {
    const { getDemosMenu, parentObject } = await import("./appMenus");
    movies();
    const { models } = await import("utils/moMa");
    expect(parentObject(models.actor)).toBe("movie");
    // - only w/ the parent (or a sibling) as the current object
    expect(getDemosMenu().map((i) => i.id)).not.toContain("actor");
    expect(getDemosMenu({ current: "movie" }).map((i) => i.id)).toEqual([
      "movie",
      "actor",
      "lost",
    ]);
  });

  it("shows an object linked to its parent through a third object below it", async () => {
    const { parentObject } = await import("./appMenus");
    const workout = model("workout", "organizer", 160) as ModelInput;
    const exercise = {
      ...model("exercise", "organizer", 161),
      parent: "workout",
    } as ModelInput;
    const set = {
      ...model("workout_set", "organizer", 162),
      fields: [
        ...todo.fields,
        { id: "workout", type: "lov", label: "Workout", object: "workout" },
        { id: "exercise", type: "lov", label: "Exercise", object: "exercise" },
      ],
    } as ModelInput;
    setModels([workout, exercise, set]);
    const { models } = await import("utils/moMa");
    expect(parentObject(models.exercise)).toBe("workout");
    // - w/o the third object: no parent
    setModels([workout, exercise]);
    expect(parentObject(models.exercise)).toBeNull();
  });

  it("shows an object whose parent can't be found as first-class", async () => {
    const { getDemosMenu, parentObject } = await import("./appMenus");
    movies();
    const { models } = await import("utils/moMa");
    expect(parentObject(models.lost)).toBeNull();
    expect(getDemosMenu().map((i) => i.id)).toContain("lost");
  });
});
