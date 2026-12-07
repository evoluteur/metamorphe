/*!
 * @metamorphe/core :: template-fetch.ts
 * Data fetched when an app is created from a template (instead of its
 * sample data), w/ the values asked in the Setup page ("params").
 * - "github-repos": the public repos of a GitHub user (GitHub API). Set
 *   GITHUB_TOKEN in the environment for a higher rate limit.
 * - "npm-packages": the packages of an npm user, w/ their downloads (npm
 *   registry and downloads API).
 * - "url": a Google Sheet, or a CSV or JSON file on the web (url-source.ts).
 */

import { CoreError } from "./errors.ts";
import type { Template } from "./templates.ts";
import type { Field, Model } from "./types.ts";
import { fetchUrl, parseUrlData, urlMaxRows, urlRows } from "./url-source.ts";

type Row = Record<string, unknown>;
type Params = Record<string, string>;
type Fetcher = (bp: Template, params: Params) => Promise<Template>;

export interface GithubRepo {
  name: string;
  description?: string | null;
  language?: string | null;
  topics?: string[];
  html_url?: string;
  homepage?: string | null;
  stargazers_count?: number;
  forks_count?: number;
  open_issues_count?: number;
  created_at?: string;
  pushed_at?: string | null;
  fork?: boolean;
  archived?: boolean;
}

const githubUserRegex = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;
const maxPages = 5; // - 100 repos per page

const day = (d?: string | null) => (d ? d.slice(0, 10) : null);

// - repos of the API -> rows of the model "github_repo", and the list of
//   values of "language" (the languages of the repos, most used first)
export function githubRows(
  repos: GithubRepo[],
  // - languages already in the list (they keep their ids)
  known: { id: number; text: string }[] = [],
): {
  rows: Row[];
  languages: { id: number; text: string }[];
} {
  const counts = new Map<string, number>();
  repos.forEach((r) => {
    if (r.language) counts.set(r.language, (counts.get(r.language) || 0) + 1);
  });
  const knownNames = new Set(known.map((l) => l.text));
  let nextId = Math.max(0, ...known.map((l) => Number(l.id) || 0));
  const languages = [
    ...known,
    ...[...counts.entries()]
      .filter(([text]) => !knownNames.has(text))
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([text]) => ({ id: ++nextId, text })),
  ];
  const langId = new Map(languages.map((l) => [l.text, l.id]));
  const rows = repos.map((r) => ({
    name: r.name,
    description: r.description || null,
    language: r.language ? langId.get(r.language) : null,
    topics: r.topics?.length ? r.topics : null,
    url: r.html_url || null,
    homepage: r.homepage || null,
    stars: r.stargazers_count ?? 0,
    forks: r.forks_count ?? 0,
    open_issues: r.open_issues_count ?? 0,
    created: day(r.created_at),
    pushed: day(r.pushed_at),
    fork: !!r.fork,
    archived: !!r.archived,
  }));
  return { rows, languages };
}

async function fetchGithubRepos(user: string): Promise<GithubRepo[]> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "metamorphe",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = "Bearer " + process.env.GITHUB_TOKEN;
  }
  const repos: GithubRepo[] = [];
  for (let page = 1; page <= maxPages; page++) {
    const url = `https://api.github.com/users/${encodeURIComponent(user)}/repos?per_page=100&sort=pushed&page=${page}`;
    let res: Response;
    try {
      res = await fetch(url, { headers });
    } catch (err) {
      throw new CoreError(
        `Could not reach GitHub (${(err as Error).message}).`,
        502,
      );
    }
    if (res.status === 404) {
      throw new CoreError(`GitHub user not found: "${user}".`, 404);
    }
    if (!res.ok) {
      const limited = res.headers.get("x-ratelimit-remaining") === "0";
      throw new CoreError(
        limited
          ? "GitHub rate limit reached: try again later (or set GITHUB_TOKEN)."
          : `GitHub error (${res.status}).`,
        502,
      );
    }
    const list = (await res.json()) as GithubRepo[];
    repos.push(...list);
    if (list.length < 100) break;
  }
  return repos;
}

const githubRepos: Fetcher = async (bp, params) => {
  const user = (params.user || "").trim();
  if (!githubUserRegex.test(user)) {
    throw new CoreError(`Invalid GitHub user name: "${params.user || ""}".`);
  }
  const repos = await fetchGithubRepos(user);
  // - the model of the repos: the first one (any id: a copy of the app too)
  const rm = bp.models[0];
  const lang = rm.fields.find((f: Field) => f.id === "language");
  const known = (lang?.list as { id: number; text: string }[]) || [];
  const { rows, languages } = githubRows(repos, known);
  const models = bp.models.map((m: Model) =>
    m === rm
      ? {
          ...m,
          ...(m.source ? {} : { title: `GitHub: ${user}` }),
          // - to refresh the repos later ("Fetch from GitHub")
          source: { fetch: "github-repos", params: { user }, label: "GitHub" },
          fields: m.fields.map((f: Field) =>
            f.id === "language" ? { ...f, list: languages } : f,
          ),
        }
      : m,
  );
  return { ...bp, models, data: { [rm.id]: rows } };
};

// #region ----- npm packages -----------------------------------------------

export interface NpmSearchObject {
  package: {
    name: string;
    version?: string;
    description?: string | null;
    keywords?: string[];
    date?: string;
    license?: string;
    links?: { npm?: string; homepage?: string; repository?: string };
    maintainers?: { username?: string }[];
  };
  // - downloads given by the search (fallback if the downloads API fails)
  downloads?: { weekly?: number; monthly?: number };
}

// - downloads of a package, one value per day (oldest first)
export type NpmDailyDownloads = { day: string; downloads: number }[];

const npmUserRegex = /^[a-z0-9][a-z0-9._-]{0,213}$/i;
const npmMaxPackages = 250;

// - git+https://github.com/a/b.git -> https://github.com/a/b
const repoUrl = (u?: string) =>
  u
    ? u
        .replace(/^git\+/, "")
        .replace(/^git:\/\//, "https://")
        .replace(/\.git$/, "")
    : null;

const sumLast = (days: NpmDailyDownloads, n: number) =>
  days.slice(-n).reduce((t, d) => t + (d.downloads || 0), 0);

// - packages of the search and their downloads -> rows of "npm_package"
export function npmRows(
  objects: NpmSearchObject[],
  downloads: Record<string, NpmDailyDownloads | null> = {},
): Row[] {
  return objects.map(({ package: p, downloads: dl }) => {
    const days = downloads[p.name];
    return {
      name: p.name,
      description: p.description || null,
      version: p.version || null,
      keywords: p.keywords?.length ? p.keywords : null,
      license: p.license || null,
      published: day(p.date),
      npm: p.links?.npm || `https://www.npmjs.com/package/${p.name}`,
      homepage: p.links?.homepage || null,
      repository: repoUrl(p.links?.repository),
      downloads_day: days?.length ? days[days.length - 1].downloads : null,
      downloads_week: days?.length ? sumLast(days, 7) : (dl?.weekly ?? null),
      downloads_month: days?.length ? sumLast(days, 30) : (dl?.monthly ?? null),
      downloads_year: days?.length ? sumLast(days, 365) : null,
    };
  });
}

async function getJson(url: string, what: string): Promise<unknown> {
  let res: Response;
  try {
    res = await fetch(url, { headers: { "User-Agent": "metamorphe" } });
  } catch (err) {
    throw new CoreError(
      `Could not reach ${what} (${(err as Error).message}).`,
      502,
    );
  }
  if (!res.ok) throw new CoreError(`${what} error (${res.status}).`, 502);
  return res.json();
}

async function fetchNpmPackages(user: string): Promise<NpmSearchObject[]> {
  const objects: NpmSearchObject[] = [];
  // - 250 per page (the max of the search)
  for (let from = 0; from < npmMaxPackages * 4; from += npmMaxPackages) {
    const url = `https://registry.npmjs.org/-/v1/search?text=maintainer:${encodeURIComponent(user)}&size=${npmMaxPackages}&from=${from}`;
    const r = (await getJson(url, "the npm registry")) as {
      objects?: NpmSearchObject[];
      total?: number;
    };
    const list = r.objects || [];
    objects.push(...list);
    if (list.length < npmMaxPackages || objects.length >= (r.total || 0)) {
      break;
    }
  }
  // - only the packages the user maintains (the search is a text search)
  const u = user.toLowerCase();
  return objects.filter(
    (o) =>
      !o.package.maintainers ||
      o.package.maintainers.some((x) => x.username?.toLowerCase() === u),
  );
}

// - daily downloads of the last year (null if not available)
async function fetchNpmDownloads(
  name: string,
): Promise<NpmDailyDownloads | null> {
  try {
    const r = (await getJson(
      `https://api.npmjs.org/downloads/range/last-year/${name}`,
      "the npm downloads API",
    )) as { downloads?: NpmDailyDownloads };
    return Array.isArray(r.downloads) ? r.downloads : null;
  } catch {
    return null;
  }
}

const npmPackages: Fetcher = async (bp, params) => {
  const user = (params.user || "").trim();
  if (!npmUserRegex.test(user)) {
    throw new CoreError(`Invalid npm user name: "${params.user || ""}".`);
  }
  const objects = await fetchNpmPackages(user);
  if (!objects.length) {
    throw new CoreError(`No npm packages found for "${user}".`, 404);
  }
  // - downloads: 5 packages at a time
  const downloads: Record<string, NpmDailyDownloads | null> = {};
  for (let i = 0; i < objects.length; i += 5) {
    const batch = objects.slice(i, i + 5).map((o) => o.package.name);
    const res = await Promise.all(batch.map(fetchNpmDownloads));
    batch.forEach((n, j) => (downloads[n] = res[j]));
  }
  const rm = bp.models[0];
  const models = bp.models.map((m: Model) =>
    m === rm
      ? {
          ...m,
          ...(m.source ? {} : { title: `npm: ${user}` }),
          // - to refresh the packages later ("Fetch from npm")
          source: { fetch: "npm-packages", params: { user }, label: "npm" },
        }
      : m,
  );
  return { ...bp, models, data: { [rm.id]: npmRows(objects, downloads) } };
};
// #endregion

// #region ----- Link (Google Sheet, CSV or JSON) ---------------------------
// - lov fields: the text of the value (its id is found when saved)
const urlData: Fetcher = async (bp, params) => {
  const url = (params.url || "").trim();
  if (!url) throw new CoreError('"url" is required.');
  const m = bp.models[0];
  const table = parseUrlData(await fetchUrl(url));
  if (table.rows.length > urlMaxRows) {
    throw new CoreError(
      `The source has ${table.rows.length} rows, the limit is ${urlMaxRows}.`,
    );
  }
  return { ...bp, data: { [m.id]: urlRows(m, table, m.source?.columns) } };
};
// #endregion

export const fetchers: Record<string, Fetcher> = {
  "github-repos": githubRepos,
  "npm-packages": npmPackages,
  url: urlData,
};

// - the template w/ its data fetched (if it has a fetcher)
export async function withFetchedData(
  bp: Template,
  params: Params = {},
): Promise<Template> {
  if (!bp.fetch) return bp;
  const fetcher = fetchers[bp.fetch];
  if (!fetcher) throw new CoreError(`Unknown data source: "${bp.fetch}".`);
  for (const p of bp.params || []) {
    if (!params[p.id]?.trim()) {
      throw new CoreError(`"${p.label}" is required for "${bp.name}".`);
    }
  }
  return fetcher(bp, params);
}
