/*
	Evolutility Model for Forum
	https://github.com/evoluteur/evolutility-models
	(c) 2026 Olivier Giulieri
*/

export const forum = {
  id: "forum",
  world: "social",
  title: "Forum",
  icon: "/social/comments.png",
  name: "forum",
  namePlural: "forums",
  titleField: "title",
  table: "forum",
  position: 40,
  fields: [
    {
      id: "title",
      column: "title",
      label: "Title",
      type: "text",
      maxLength: 200,
      inMany: true,
      width: 62,
      required: true,
      inSearch: true,
    },
    {
      id: "description",
      label: "Description",
      type: "textmultiline",
      column: "description",
      maxLength: 2000,
      required: true,
      width: 100,
      height: 5,
      inSearch: true,
    },
    {
      id: "user",
      column: "user_id",
      label: "From",
      type: "lov",
      object: "user",
      lovColumn: "login",
      inMany: true,
      width: 20,
      inSearch: true,
    },
    {
      id: "created_at",
      column: "created_at",
      label: "created_at",
      type: "lov",
      object: "user",
      lovColumn: "login",
      inMany: true,
      width: 20,
      inSearch: true,
      readOnly: true,
    },
  ],
  collections: [
    {
      id: "forum-posts",
      title: "Posts",
      table: "forum_post",
      column: "forum_id",
      object: "forum",
      orderBy: "name",
      order: "desc",
      fields: ["title", "user", "created_at"],
    },
  ],
};
