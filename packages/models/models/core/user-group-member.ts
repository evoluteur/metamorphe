/*
  Metamorphe model for the members of the groups of users (table
  "evol_user_group_member"): link between users (table "evol_user") and
  groups (model "user_group"), many-to-many.
  Once per user and group; removed w/ the user or the group (see
  build-db-evol.ts for the user).
*/

import { FieldType, type Model } from "../../scripts/types.ts";

export const user_group_member = {
  id: "user_group_member",
  world: "core",
  active: true,
  position: 960,
  title: "Group members",
  name: "group member",
  namePlural: "group members",
  icon: "user.svg",
  table: "evol_user_group_member",
  titleField: "user",
  // - second-class object: belongs to its "group"
  parent: "group",
  noCharts: true,
  noStats: true,
  fields: [
    {
      id: "group",
      type: FieldType.lov,
      label: "Group",
      column: "group_id",
      object: "user_group",
      lovTable: "evol_user_group",
      lovColumn: "name",
      required: true,
      deleteTrigger: true,
      inMany: true,
    },
    {
      // - users: model "user" only for the table (see the Users page), their email
      id: "user",
      type: FieldType.lov,
      label: "User",
      column: "user_id",
      lovTable: "evol_user",
      lovColumn: "email",
      required: true,
      inMany: true,
    },
  ],
  layout: [
    {
      id: "g1",
      type: "panel",
      label: "Group member",
      fields: [
        { id: "group", width: 6 },
        { id: "user", width: 6 },
      ],
    },
  ],
} satisfies Model;
