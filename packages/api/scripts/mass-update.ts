/*!
 * @metamorphe/api :: mass-update.ts
 * POST /:entity/massupdate?<filters> — change fields of many records at
 * once (see core/mass-update.ts).
 *
 * (c) 2026 Olivier Giulieri
 */

import massUpdates from "@metamorphe/core/mass-update";
import { coreHandler } from "./utils/handler.ts";

export const massUpdate = coreHandler("MASS UPDATE", massUpdates.massUpdate);

export default { massUpdate };
