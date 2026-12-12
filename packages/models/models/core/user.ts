/*
  Metamorphe model for the users (table "evol_user"), only to generate the
  table ("onlyDB": not stored w/ the other models, no API, no app). Users
  are managed in the Users page of the UI (API "auth/users") and w/
  "npm run user:add". The table of their logins ("evol_session"), the check
  of the roles and the unique emails and names (case-insensitive) are in
  scripts/build-db-evol.ts.
*/

import { FieldType, type Model } from "../../scripts/types.ts";

export const user = {
  id: "user",
  world: "core",
  onlyDB: true,
  title: "Users",
  name: "user",
  namePlural: "users",
  icon: "user.svg",
  table: "evol_user",
  titleField: "name",
  fields: [
    {
      id: "email",
      type: FieldType.email,
      label: "Email",
      column: "email",
      required: true,
      inMany: true,
    },
    {
      id: "name",
      type: FieldType.text,
      label: "Name",
      column: "name",
      required: true,
      inMany: true,
    },
    {
      // - viewer, editor, designer or admin (see core/src/roles.ts): stored
      // - as text (the logins check it), not a list of values w/ ids
      id: "role",
      type: FieldType.text,
      label: "Role",
      column: "role",
      required: true,
      defaultValue: "viewer",
      inMany: true,
      list: ["viewer", "editor", "designer", "admin"],
    },
    {
      id: "active",
      type: FieldType.boolean,
      label: "Active",
      column: "active",
      required: true,
      defaultValue: true,
    },
    {
      id: "last_login_at",
      type: FieldType.datetime,
      label: "Last login",
      column: "last_login_at",
    },
    {
      id: "profile",
      type: FieldType.markdown,
      label: "Profile",
      column: "profile",
      height: 6,
    },
    {
      type: FieldType.url,
      id: "homepage",
      label: "homePage",
      maxLength: 300,
      column: "homepage",
    },
    {
      type: FieldType.url,
      id: "linkedin",
      label: "LinkedIn",
      maxLength: 300,
      column: "linkedin",
    },
    {
      type: FieldType.url,
      id: "github",
      label: "GitHub",
      maxLength: 300,
      column: "github",
    },
    {
      // - color of the avatar (circle top right), picked in Preferences
      id: "avatar_color",
      type: FieldType.color,
      label: "Avatar color",
      column: "avatar_color",
      maxLength: 7,
    },
    {
      id: "password_hash",
      type: FieldType.text,
      // - none for users created by a Google login (they can't log in w/
      // - a password until an admin sets one)
      label: "scrypt hash, never the password",
      column: "password_hash",
    },
  ],
  layout: [
    {
      id: "g1",
      type: "panel",
      label: "User",
      fields: [
        { id: "email", width: 6 },
        { id: "name", width: 6 },
        { id: "role", width: 6 },
        { id: "active", width: 6 },
        "last_login_at",
        "profile",
        "homepage",
        "linkedin",
        "github",
        { id: "avatar_color", width: 6 },
        { id: "password_hash", width: 6 },
      ],
    },
  ],
} satisfies Model;
