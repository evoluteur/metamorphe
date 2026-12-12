/*
  Metamorphe
  https://github.com/evoluteur/metamorphe
*/

// // - Personal Organizer
// export { todo } from "./organizer/todo.ts";
// export { contact } from "./organizer/contact.ts";
// export { restaurant } from "./organizer/restaurant.ts";
// export { dive } from "./organizer/dive.ts";

// // - Personal Collections
// export { comics } from "./collections/comics.ts";
// export { winecellar } from "./collections/winecellar.ts";
// export { winetasting } from "./collections/winetasting.ts";
// export { movie } from "./collections/movie.ts";
// export { actor } from "./collections/movie-actor.ts";
// export { director } from "./collections/movie-director.ts";
// export { genre } from "./collections/movie-genre.ts";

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

// // - Spirituality
// export { dream } from "./spirituality/dream.ts";
// export { dream_interpretation } from "./spirituality/dream-interpretation.ts";
// export { tarot } from "./spirituality/tarot.ts";

// // - Fitness (gym tracker): exercises, workouts and their sets
// export { exercise } from "./organizer/fitness/exercise.ts";
// export { workout } from "./organizer/fitness/workout.ts";
// export { workout_set } from "./organizer/fitness/workout-set.ts";

// // // - Collaboration features
// // export { forum } from "./social/forum.ts";
// // export { forumPost } from "./social/forum-post.ts";

// - Admin: users (only to generate the table "evol_user"), groups of users
// - (users <-> groups, many-to-many)
export { evol_model } from "./core/evol-model.ts";
export { user } from "./core/user.ts";
export { user_group } from "./core/user-group.ts";
export { user_group_member } from "./core/user-group-member.ts";
// - Selections: saved filters (per user) of the lists of any object
export { selection } from "./core/selection.ts";
// - Handpicks: records of any object picked by hand (name, description)
export { handpick } from "./core/handpick.ts";
export { handpick_item } from "./core/handpick-item.ts";
// - Tags on records of any object
export { tag } from "./core/tag.ts";

// - Comments on records of any object
export { comment } from "./social/comment.ts";
// - Favorites (per user) on records of any object
export { favorite } from "./social/favorite.ts";

// - Tests
export { test } from "./tests/test.ts";

// - Designer: objects and fields (records = the stored models)
export { object } from "./designer/object.ts";
export { field } from "./designer/field.ts";

// - Dashboards: collections of graphs (tables "evol_dashboard" and
// - "evol_dashboard_graph")
export { dashboard } from "./core/dashboard.ts";
export { dashboard_graph } from "./core/dashboard-graph.ts";
// - Custom views: generated html, css and js for the records of an object
// - (table "evol_view")
export { view } from "./core/view.ts";

// // - Tessera: knowledge base (kb) and data harmonization (dh)
// export { kbtopic } from "./tessera/kb-topic.ts";
// export { kbpackage } from "./tessera/kb-package.ts";
// export { kbdocument } from "./tessera/kb-document.ts";
// export { dhdashboard } from "./tessera/dh-dashboard.ts";
