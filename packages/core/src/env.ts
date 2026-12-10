/*!
 * @metamorphe/core :: env.ts
 * Checks the environment variables (Zod) when the API and the MCP server
 * start, so a missing or wrong setting stops w/ a clear message instead of
 * an error deep in a library. Not checked when the modules are only imported
 * (ex: by the tests).
 *
 * Only DATABASE_URL is required. Empty values count as not set.
 *
 * (c) 2026 Olivier Giulieri
 */

import { z } from "zod";

// - "" (ex: "GOOGLE_CLIENT_ID=" in .env) counts as not set
const optional = <T extends z.ZodType>(t: T) =>
  z.preprocess((v) => (v === "" ? undefined : v), t.optional());

export const envSchema = z.object({
  // - database (shared w/ "models": packages/shared/db-config.ts)
  DATABASE_URL: z
    .string({
      error: "is required (ex: postgres://user:password@localhost:5432/db).",
    })
    .regex(/^postgres(ql)?:\/\/\S+$/, {
      error: "must start w/ postgres:// or postgresql://.",
    }),
  DB_SCHEMA: optional(
    z.string().regex(/^[A-Za-z_][A-Za-z0-9_]{0,62}$/, {
      error: "letters, digits and _ only (a Postgres schema name).",
    }),
  ),
  // - API
  PORT: optional(z.coerce.number().int().min(1).max(65535)),
  // - chat (Claude API)
  ANTHROPIC_API_KEY: optional(
    z.string().startsWith("sk-ant-", {
      error: 'must start w/ "sk-ant-" (a key of the Claude API).',
    }),
  ),
  CLAUDE_MODEL: optional(z.string().min(1)),
  // - "Sign in with Google": the client ID, not the client secret
  GOOGLE_CLIENT_ID: optional(
    z
      .string()
      .refine((v) => !v.startsWith("GOCSPX-"), {
        error: "this is the client secret, use the client ID.",
      })
      .refine((v) => v.endsWith(".apps.googleusercontent.com"), {
        error: 'must end w/ ".apps.googleusercontent.com".',
      }),
  ),
  // - templates and outside sources
  GITHUB_TOKEN: optional(z.string().min(1)),
  ALLOW_PRIVATE_URLS: optional(z.enum(["true", "false"])),
  // - MCP server
  METAMORPHE_USER: optional(z.email({ error: "must be an email." })),
  METAMORPHE_LOG: optional(z.enum(["0", "1"])),
});

export type Env = z.infer<typeof envSchema>;

// - one line per problem: "  - NAME: message"
export const envProblems = (env: Record<string, unknown>): string[] => {
  const r = envSchema.safeParse(env);
  return r.success
    ? []
    : r.error.issues.map(
        (i) => `  - ${i.path.join(".") || "env"}: ${i.message}`,
      );
};

// - the checked variables; throws w/ all the problems at once
export function checkEnv(env: Record<string, unknown> = process.env): Env {
  const problems = envProblems(env);
  if (problems.length) {
    throw new Error(
      "Invalid environment variables (in .env or the environment):\n" +
        problems.join("\n"),
    );
  }
  return envSchema.parse(env);
}

export default checkEnv;
