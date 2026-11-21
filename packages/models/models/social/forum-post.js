/*
	Evolutility Model for Forum post
	https://github.com/evoluteur/evolutility-models
	(c) 2026 Olivier Giulieri
*/

export const forumPost = {
  id: "forumpost",
  world: "social",
  title: "Post",
  icon: "/social/comment.png",
  schema: "evolutility",
  name: "post",
  namePlural: "posts",
  titleField: "title",
  table: "forum_post",
  position: 40,
  fields: [
    {
      id: "title",
      column: "title",
      label: "Title",
      type: "text",
      minLength: 3,
      maxLength: 200,
      inMany: true,
      width: 62,
      required: true,
      inSearch: true,
    },
    {
      id: "forum",
      column: "forum_id",
      label: "From",
      type: "lov",
      object: "forum",
      lovColumn: "title",
      inMany: true,
      width: 20,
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
      id: "message",
      label: "Message",
      type: "textmultiline",
      column: "message",
      maxLength: 2000,
      width: 100,
      height: 5,
      inSearch: true,
    },
    {
      id: "created_at",
      label: "Created",
      type: "date",
      column: "created_at",
      width: 100,
      readOnly: true,
    },
  ],
};
