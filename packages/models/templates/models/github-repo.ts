/*
	Metamorphe Model for GitHub repos (app template "GitHub repos")
	The public repos of a GitHub user, fetched from the GitHub API when the
	app is created (Setup page). Not in the demo database: only a template.
	The values of "language" are the languages of the repos (set when the
	repos are fetched). Table "github_repo".
	(c) 2026 Olivier Giulieri
*/

import { FieldType, type Model } from "../../scripts/types.ts";

export const github_repo = {
  id: "github_repo",
  active: true,
  position: 10,
  world: "github",
  icon: "repo.svg",
  title: "GitHub repos",
  table: "github_repo",
  name: "repo",
  namePlural: "repos",
  titleField: "name",
  defaultViewMany: "list",
  layout: [
    {
      type: "panel",
      label: "Repo",
      width: 7,
      fields: [
        "name",
        "description",
        { id: "language", width: 6 },
        { id: "topics", width: 6 },
        { id: "url", width: 6 },
        { id: "homepage", width: 6 },
      ],
    },
    {
      type: "panel",
      label: "Activity",
      width: 5,
      fields: [
        { id: "stars", width: 4 },
        { id: "forks", width: 4 },
        { id: "open_issues", width: 4 },
        { id: "created", width: 6 },
        { id: "pushed", width: 6 },
        { id: "fork", width: 6 },
        { id: "archived", width: 6 },
      ],
    },
  ],
  fields: [
    {
      id: "name",
      type: FieldType.text,
      label: "Name",
      column: "name",
      required: true,
      maxLength: 200,
      inMany: true,
      inSearch: true,
    },
    {
      id: "description",
      type: FieldType.textmultiline,
      label: "Description",
      column: "description",
      height: 3,
      inMany: true,
      inSearch: true,
    },
    {
      id: "language",
      type: FieldType.lov,
      label: "Language",
      column: "language_id",
      inMany: true,
      list: [],
    },
    {
      id: "topics",
      type: FieldType.text,
      label: "Topics",
      column: "topics",
      isArray: true,
      inSearch: true,
    },
    {
      id: "url",
      type: FieldType.url,
      label: "GitHub",
      column: "url",
    },
    {
      id: "homepage",
      type: FieldType.url,
      label: "Home page",
      column: "homepage",
    },
    {
      id: "stars",
      type: FieldType.integer,
      label: "Stars",
      column: "stars",
      inMany: true,
    },
    {
      id: "forks",
      type: FieldType.integer,
      label: "Forks",
      column: "forks",
      inMany: true,
    },
    {
      id: "open_issues",
      type: FieldType.integer,
      label: "Open issues",
      column: "open_issues",
    },
    {
      id: "created",
      type: FieldType.date,
      label: "Created",
      column: "created",
    },
    {
      id: "pushed",
      type: FieldType.date,
      label: "Last push",
      column: "pushed",
      inMany: true,
    },
    {
      id: "fork",
      type: FieldType.boolean,
      label: "Fork",
      column: "fork",
      inMany: true,
    },
    {
      id: "archived",
      type: FieldType.boolean,
      label: "Archived",
      column: "archived",
    },
  ],
} satisfies Model;
