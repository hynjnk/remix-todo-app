import { drizzle } from "drizzle-orm/d1";

import type { AppEnv } from "~/env.server";

export function getDb(env: AppEnv) {
  return drizzle(env.DB, {
    logger: import.meta.env.DEV,
  });
}
