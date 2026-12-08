/*
  Metamorphe: all the app models, for the library of app templates
  ("npm run codegen:templates"). The models of the demo database are in
  all_models.ts (it may have only some of them).
*/

// - Personal Organizer
export { todo } from "./organizer/todo.ts";
export { contact } from "./organizer/contact.ts";
export { restaurant } from "./organizer/restaurant.ts";
export { dive } from "./organizer/dive.ts";

// - Personal Collections
export { comics } from "./collections/comics.ts";
export { winecellar } from "./collections/winecellar.ts";
export { winetasting } from "./collections/winetasting.ts";
export { movie } from "./collections/movie.ts";
export { actor } from "./collections/movie-actor.ts";
export { director } from "./collections/movie-director.ts";
export { genre } from "./collections/movie-genre.ts";

// // - Cooking
// export { recipe } from "./cooking/recipe.ts";
// export { ingredient } from "./cooking/ingredient.ts";
// export { recipe_ingredient } from "./cooking/recipe-ingredient.ts";

// - Music
export { album } from "./music/album.ts";
export { artist } from "./music/artist.ts";
export { track } from "./music/track.ts";
export { playlist } from "./music/playlist.ts";
export { playlist_track } from "./music/playlist-track.ts";

// - Spirituality
export { dream } from "./spirituality/dream.ts";
export { dream_interpretation } from "./spirituality/dream-interpretation.ts";
export { tarot } from "./spirituality/tarot.ts";
export { chakra } from "./spirituality/chakra.ts";

// - Fitness (gym tracker): exercises, workouts and their sets
export { exercise } from "./organizer/fitness/exercise.ts";
export { workout } from "./organizer/fitness/workout.ts";
export { workout_set } from "./organizer/fitness/workout-set.ts";
