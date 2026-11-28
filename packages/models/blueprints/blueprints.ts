/*
  Blueprints: app templates to pick from in the Setup page of the UI.
  Each blueprint is a set of models (and their sample data).
  "npm run codegen:blueprints" writes one JSON file per blueprint in
  ./library/ (the blueprint library read by the API).
  (c) 2026 Olivier Giulieri
*/

export interface BlueprintDef {
  id: string;
  name: string;
  description: string;
  // - icon (file in the UI's icons), default: icon of the first model
  icon?: string;
  // - category in the Setup page
  category: string;
  // - ids of the models (parents first)
  models: string[];
}

export const blueprints: BlueprintDef[] = [
  // - Organizer
  {
    id: "tasks",
    name: "Tasks",
    description: "Tasks w/ due dates, priorities, categories and completion.",
    category: "Organizer",
    models: ["todo"],
  },
  {
    id: "contacts",
    name: "Contacts",
    description: "Contacts w/ emails, phones, addresses and categories.",
    category: "Organizer",
    models: ["contact"],
  },
  {
    id: "restaurants",
    name: "Restaurants",
    description: "Favorite restaurants w/ cuisine, price and location.",
    category: "Organizer",
    models: ["restaurant"],
  },
  // - Collections
  {
    id: "comics",
    name: "Comics",
    description: "Comic series, authors, languages and what you own.",
    category: "Collections",
    models: ["comics"],
  },
  {
    id: "wine",
    name: "Wine cellar",
    description: "Bottles in the cellar and tasting notes for each wine.",
    category: "Collections",
    models: ["winecellar", "winetasting"],
  },
  {
    id: "movies",
    name: "Movies",
    description: "Movies w/ their directors and actors.",
    category: "Collections",
    models: ["actor", "director", "movie"],
  },
  // - Cooking
  {
    id: "recipes",
    name: "Recipes",
    description: "Recipes and their ingredients, w/ quantities.",
    category: "Cooking",
    models: ["ingredient", "recipe", "recipe_ingredient"],
  },
  // - Music
  {
    id: "music",
    name: "Music",
    description: "Artists, albums, tracks and playlists.",
    category: "Music",
    models: ["artist", "album", "track", "playlist", "playlist_track"],
  },
  // - Spirituality
  {
    id: "dreams",
    name: "Dream journal",
    description:
      "Dreams w/ mood, vividness, symbols, and their interpretations.",
    category: "Spirituality",
    models: ["dream", "dream_interpretation"],
  },
  {
    id: "tarot",
    name: "Tarot",
    description: "The 78 tarot cards w/ their keywords and meanings.",
    category: "Spirituality",
    models: ["tarot"],
  },
  // - Fitness
  {
    id: "gym",
    name: "Gym tracker",
    description: "Exercises, workouts and the sets done in each workout.",
    category: "Fitness",
    models: ["exercise", "workout", "workout_set"],
  },
];

export default blueprints;
