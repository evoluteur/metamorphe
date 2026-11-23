/*!
 * metamorphe core :: errors.ts
 * Errors of core operations: a message for the user, an HTTP-like status
 * (400 bad request, 401, 403, 404 not found, 500), and the invalid fields
 * when a record can't be saved. The API answers them as { error, invalids }.
 *
 * (c) 2026 Olivier Giulieri
 */

export interface Invalid {
  id: string;
  value: unknown;
  condition: string;
}

export class CoreError extends Error {
  status: number;
  invalids?: Invalid[];

  constructor(message: string, status = 400, invalids?: Invalid[]) {
    super(message);
    this.name = "CoreError";
    this.status = status;
    if (invalids) this.invalids = invalids;
  }
}

export const isCoreError = (err: unknown): err is CoreError =>
  err instanceof CoreError;

// - shortcuts
export const notFound = (message = "Not found.") => new CoreError(message, 404);
export const badInput = (message: string) => new CoreError(message, 400);

export default { CoreError, isCoreError, notFound, badInput };
