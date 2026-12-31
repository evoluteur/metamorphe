# @metamorphe/models

Part of [Metamorphe](../../README.md). For the setup, see the main README.

The models of the apps (to-dos, contacts, music...) and the scripts to
generate the SQL of the database: the tables, the demo data, and the models
themselves. The API and the UI get the models from the database.

The language of the models (objects, fields, layout, collections...) is
described in [METAMODEL.md](../../METAMODEL.md). The types are in
[scripts/types.ts](scripts/types.ts).

- [Sample models](#sample-models)
- [Scripts](#scripts)
- [License](#license)

## Sample models

Models are in `models/{world}/{id}.ts`. The ones of the database created by
`npm run codegen` are listed in [models/all_models.ts](models/all_models.ts)
(music, the system objects and the test model; the others are commented out).
The ones of the library of app templates ("Install apps" in the UI) are in
[models/all_apps.ts](models/all_apps.ts): run
`npm run codegen:templates -w @metamorphe/models` after changing them.

### Organizer

- [To-do list](models/organizer/todo.ts)
- [Address book](models/organizer/contact.ts)
- [Restaurants list](models/organizer/restaurant.ts)
- [Dives](models/organizer/dive.ts)
- Fitness: [workouts](models/organizer/fitness/workout.ts), their [sets](models/organizer/fitness/workout-set.ts), and [exercises](models/organizer/fitness/exercise.ts)

### Collections

- [Graphic novels](models/collections/comics.ts)
- [Wine cellar](models/collections/winecellar.ts)
- [Movies](models/collections/movie.ts), w/ their [actors](models/collections/movie-actor.ts), [directors](models/collections/movie-director.ts) and [genres](models/collections/movie-genre.ts)

### Music

- [Artists](models/music/artist.ts)
- [Albums](models/music/album.ts)
- [Tracks](models/music/track.ts)
- [Playlists](models/music/playlist.ts)

### Cooking

- [Recipes](models/cooking/recipe.ts) and [ingredients](models/cooking/ingredient.ts)

### Spirituality

- [Dreams](models/spirituality/dream.ts) and their [interpretations](models/spirituality/dream-interpretation.ts)
- [Tarot](models/spirituality/tarot.ts)
- [Chakras](models/spirituality/chakra.ts)

### Records of any object

Shared tables, w/ the object ("entity") and the id of the record:

- [Comments](models/social/comment.ts) (table "evol_comment")
- [Favorites](models/social/favorite.ts) (table "evol_favorite"), per user
- [Tags](models/core/tag.ts) (table "evol_tag")

### Dashboards

- [Dashboards](models/core/dashboard.ts) (table "evol_dashboard") w/ a collection of graphs
- [Dashboard graphs](models/core/dashboard-graph.ts) (table "evol_dashboard_graph"): the chart of a field of an object (Bars, Pie or Table), its width and position in the dashboard

### Test

- [Test model](models/tests/test.ts) with fields of all possible types.

## Scripts

### Database

From the root of the repo (see the main README):

```bash
npm run codegen      # SQL in packages/models/dist/sql/
npm run db:create    # runs it on the database of DATABASE_URL
```

The SQL scripts are generated in "dist/sql/":

- `001_create_db_{datetime}.sql` to create the demo tables
- `002_seed_data_{datetime}.sql` to populate them with demo data
- `003_create_models_{datetime}.sql` to create the tables "evol_model" (one JSON document per model) and "evol_model_history" (every saved version of the models)
- `004_seed_models_{datetime}.sql` to store the models in the database (full models with UI and DB properties)
- `005_create_evol_{datetime}.sql` to create the tables "evol_user" (users with a role) and "evol_session" (login sessions), and the indexes of the tables "evol_comment", "evol_favorite" and "evol_tag". No user is created: create the first one with `npm run user:add -- you@example.com admin` (from the root).

The models script can run again after changing models: models that changed get a new version (the previous one is kept in the history), and the others are left alone. A model edited in the app is replaced by the version from the files.

To only generate the SQL for the models:

```bash
npm run codegen:db:models -w @metamorphe/models
```

### Pull models from the database

Models edited in the app (with the Designer, or by Claude) are saved in the database. To bring these changes back into the model files:

```bash
# Models that changed (or "--dry-run" to only list them)
npm run models:pull -w @metamorphe/models

# Only some models
npm run models:pull -w @metamorphe/models -- todo contact
```

Changed models are written in their file, and new models in "models/{world}/{id}.ts" (added to "models/all_models.ts"). Models only in the files are left alone. The files are written in the form stored in the database, so the SQL generated next is the same as the database (running it again changes nothing).

### Configuration

[config.ts](config.ts) has the settings of the SQL generation: `logToConsole`, `logToFile`, and `customFields` (custom fields in a JSON column). The database and the system columns are in "packages/shared/db-config.ts" (see [Configuration](../../README.md#configuration) in the main README).

Note: Models are stored in full (UI and DB properties). The UI and the API ignore what they do not need.

## License

Released under the [MIT license](LICENSE.md).

Copyright (c) 2026 [Olivier Giulieri](https://evoluteur.github.io/).
