/*
	Evolutility Model for Model : Object > Nested Collection
	https://github.com/evoluteur/evolutility-models
	(c) 2023 Olivier Giulieri
*/

export const jodoverse = {
  // TODO: Date & author fields
  id: "character",
  world: "jodoverse",
  title: "Character",
  // icon: "/designer/notes.png",
  schema: "evolutility",
  name: "character",
  namePlural: "character",
  titleField: "name",
  table: "jodo_character",
  position: 40,
  fields: [
    {
      id: "name",
      column: "name",
      label: "Title",
      type: "text",
      maxLength: 200,
      inMany: true,
      width: 62,
      //"required": true,
      inSearch: true,
    },
    {
      id: "image",
      column: "avatar_img",
      label: "Image",
      type: "image",
      inMany: true,
      width: 62,
      //"required": true,
      // inSearch: true,
    },
    {
      id: "shortDesc",
      label: "Short description",
      type: "textmultiline",
      column: "description_short",
      maxLength: 280,
      width: 100,
      height: 2,
      inSearch: true,
      inMany: true,
    },
    {
      id: "description",
      label: "Description",
      type: "textmultiline",
      column: "description",
      maxLength: 2000,
      width: 100,
      height: 4,
      inSearch: true,
    },
  ],
};
