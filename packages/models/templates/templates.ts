/*
  App templates to pick from in the Setup page of the UI.
  Each template is a set of models (and their sample data).
  "npm run codegen:templates" writes one JSON file per template in
  ./library/ (the template library read by the API).
  (c) 2026 Olivier Giulieri
*/

export interface TemplateDef {
  id: string;
  name: string;
  description: string;
  // - icon (file in the UI's icons), default: icon of the first model
  icon?: string;
  // - category in the Setup page
  category: string;
  // - ids of the models (parents first)
  models: string[];
  // - values asked when the app is created (ex: a GitHub user name)
  params?: { id: string; label: string; placeholder?: string }[];
  // - data fetched when the app is created (instead of sample data), ex:
  //   "github-repos", "npm-packages" (see packages/core/src/template-fetch.ts)
  fetch?: string;
  // - where the data comes from (shown in the Setup page)
  dataNote?: string;
}

export const templates: TemplateDef[] = [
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
  {
    id: "dives",
    name: "Dive log",
    description: "Scuba dives w/ their site, depth, duration and conditions.",
    category: "Organizer",
    icon: "dive.svg",
    models: ["dive"],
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
    description: "Movies w/ their directors, actors and genres.",
    category: "Collections",
    models: ["actor", "director", "genre", "movie"],
  },
  // - Cooking (its models are commented out in all_apps.ts)
  // {
  //   id: "recipes",
  //   name: "Recipes",
  //   description: "Recipes and their ingredients, w/ quantities.",
  //   category: "Cooking",
  //   models: ["ingredient", "recipe", "recipe_ingredient"],
  // },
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
  {
    id: "chakras",
    name: "Chakras",
    description: "The 7 main chakras w/ their colors, elements and meanings.",
    category: "Spirituality",
    models: ["chakra"],
  },
  // - Fitness
  {
    id: "gym",
    name: "Gym tracker",
    description: "Exercises, workouts and the sets done in each workout.",
    category: "Organizer",
    models: ["exercise", "workout", "workout_set"],
  },
  // - Developer
  {
    id: "github",
    name: "GitHub repos",
    description:
      "The public repos of a GitHub user: languages, stars, forks, topics.",
    icon: "github.svg",
    category: "Developer",
    models: ["github_repo"],
    params: [{ id: "user", label: "GitHub user name", placeholder: "octocat" }],
    fetch: "github-repos",
    dataNote: "Repos fetched from GitHub",
  },
  {
    id: "npm",
    name: "npm packages",
    description:
      "The packages of an npm user: versions and downloads (last day, week, month, year).",
    icon: "npm-package.svg",
    category: "Developer",
    models: ["npm_package"],
    params: [
      { id: "user", label: "npm user name", placeholder: "sindresorhus" },
    ],
    fetch: "npm-packages",
    dataNote: "Packages and downloads fetched from npm",
  },
];

export default templates;
