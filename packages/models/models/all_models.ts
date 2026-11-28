/*
  ___         _      _   _ _ _ _
 | __|_ _____| |_  _| |_(_) (_) |_ _  _
 | _|\ V / _ \ | || |  _| | | |  _| || |
 |___|\_/\___/_|\_,_|\__|_|_|_|\__|\_, |
                                   |__/
https://github.com/evoluteur/evolutility-models
*/

// - Personal Organizer
export { todo } from "./organizer/todo.ts";
export { contact } from "./organizer/contact.ts";
export { restaurant } from "./organizer/restaurant.ts";

// - Personal Collections
export { comics } from "./collections/comics.ts";
export { winecellar } from "./collections/winecellar.ts";
export { winetasting } from "./collections/winetasting.ts";
export { movie } from "./collections/movie.ts";
export { actor } from "./collections/actor.ts";
export { director } from "./collections/director.ts";

// - Cooking
export { recipe } from "./cooking/recipe.ts";
export { ingredient } from "./cooking/ingredient.ts";
export { recipe_ingredient } from "./cooking/recipe-ingredient.ts";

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

// - Fitness (gym tracker): exercises, workouts and their sets
export { exercise } from "./fitness/exercise.ts";
export { workout } from "./fitness/workout.ts";
export { workout_set } from "./fitness/workout-set.ts";

// - Comments on records of any object
export { comment } from "./social/comment.ts";
// - Favorites (per user) on records of any object
export { favorite } from "./social/favorite.ts";
// - Tags on records of any object
export { tag } from "./social/tag.ts";
// - Handpicks: records of any object picked by hand (name, description)
export { handpick } from "./social/handpick.ts";
export { handpick_item } from "./social/handpick-item.ts";
// - Selections: saved filters (per user) of the lists of any object
export { selection } from "./social/selection.ts";

// - Tests
export { test } from "./tests/test.ts";

// - Designer: objects and fields (records = the stored models)
export { object } from "./metamodel/object.ts";
export { field } from "./metamodel/field.ts";
export { evol_model } from "./metamodel/evol-model.ts";

// - Dashboards: collections of graphs (tables "evol_dashboard" and
// - "evol_dashboard_graph")
export { dashboard } from "./metamodel/dashboard.ts";
export { dashboard_graph } from "./metamodel/dashboard-graph.ts";

// - Admin: groups of users (users <-> groups, many-to-many)
export { user_group } from "./metamodel/user-group.ts";
export { user_group_member } from "./metamodel/user-group-member.ts";

// // - Collaboration features
// export { user } from "./social/user.ts";
// export { comment } from "./social/comment.ts";
// export { badge } from "./social/badge.ts";
// export { forum } from "./social/forum.ts";
// export { forumPost } from "./social/forum-post.ts";
