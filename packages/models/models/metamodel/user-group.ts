/*
  Metamorphe model for the groups of users (table "evol_user_group").
  Users and groups: many-to-many, w/ the members of the groups (model
  "user_group_member", table "evol_user_group_member").
  Admin section (world "admin"): admins only.
*/

import { FieldType, type Model } from "../../scripts/types.ts";

export const user_group = {
  id: "user_group",
  oid: 21,
  world: "admin",
  active: true,
  position: 950,
  title: "User groups",
  name: "user group",
  namePlural: "user groups",
  icon: "user-group.svg",
  table: "evol_user_group",
  titleField: "name",
  noCharts: true,
  noStats: true,
  fields: [
    {
      id: "name",
      type: FieldType.text,
      label: "Name",
      column: "name",
      required: true,
      maxLength: 100,
      inMany: true,
      inSearch: true,
      width: 100,
    },
    {
      id: "description",
      type: FieldType.textmultiline,
      label: "Description",
      column: "description",
      maxLength: 1000,
      inMany: true,
      inSearch: true,
      width: 100,
      height: 3,
    },
  ],
  collections: [
    {
      id: "members",
      label: "Members",
      icon: "user.svg",
      column: "group_id",
      orderBy: "user_id",
      object: "user_group_member",
      fields: ["user"],
    },
  ],
} satisfies Model;
