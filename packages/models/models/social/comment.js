/*
	Evolutility Model for Model : Object > Nested Collection
	https://github.com/evoluteur/evolutility-models
	(c) 2026 Olivier Giulieri
*/

export const comment = {
  id: "comment",
  world: "social",
  title: "Comment",
  icon: "/social/comment.png",
  schema: "evolutility",
  name: "comment",
  namePlural: "comments",
  titleField: "subject",
  table: "evo_comments",
  position: 40,
  fields: [
    {
      id: "subject",
      column: "subject",
      label: "Subject",
      type: "text",
      maxLength: 200,
      inMany: true,
      width: 62,
      //"required": true,
      inSearch: true,
    },
    {
      id: "parent_id",
      column: "parent_id",
      label: "parent_id",
      type: "lov",
      object: "comment",
      inMany: true,
      width: 20,
      inSearch: true,
    },
    {
      id: "user_id",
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
      id: "object",
      column: "object_id",
      label: "Object type",
      type: "lov",
      inMany: true,
      width: 20,
      inSearch: true,
    },
    {
      id: "data_id",
      column: "data_id",
      label: "Object id",
      type: "integer",
      inMany: true,
      width: 18,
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
  ],
};

// export default commentModel;
