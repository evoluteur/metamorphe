/*
	Evolutility Model for Music Album
	https://github.com/evoluteur/evolutility-models
	(c) 2023 Olivier Giulieri
*/

export const nnUserGroup = {
  id: "nnusergroup",
  oid: 3,
  active: true,
  position: 20,
  world: "social",
  // icon: "cd.png",
  title: "n-n relationship",
  table: "nn_user_group",
  name: "relationship",
  namePlural: "relationships",
  defaultViewMany: "list",
  noStats: true,
  fields: [
    {
      id: "userid",
      type: "lov",
      label: "User",
      column: "user_id",
      required: true,
      width: 50,
      inMany: true,
      object: "user",
      lovTable: "user",
      lovColumn: "login",
    },
    {
      id: "groupid",
      type: "lov",
      label: "Group",
      column: "group_id",
      required: true,
      width: 50,
      inMany: true,
      object: "usergroup",
      lovTable: "usergroup",
      lovColumn: "name",
    },
  ],
};

// export default nnUserExperiment;
