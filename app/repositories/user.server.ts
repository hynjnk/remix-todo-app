import { sql } from "drizzle-orm";

import { getDb } from "~/db/client.server";
import { users } from "~/db/schema";
import type { AppEnv } from "~/env.server";

export function getUserRepository(env: AppEnv) {
  return new UserRepository(env);
}

class UserRepository {
  private readonly db: ReturnType<typeof getDb>;

  constructor(env: AppEnv) {
    this.db = getDb(env);
  }

  async upsert(value: { authProvider: string; profileId: string }) {
    return this.db
      .insert(users)
      .values({
        ...value,
        lastLoginAt: sql`CURRENT_TIMESTAMP`,
      })
      .onConflictDoUpdate({
        target: [users.authProvider, users.profileId],
        set: {
          lastLoginAt: sql`CURRENT_TIMESTAMP`,
        },
      })
      .returning({
        id: users.id,
      })
      .then(<T>(rows: T[]) => {
        // Upserted with a unique constraint, so there's only one row
        return rows[0] as T;
      });
  }
}
