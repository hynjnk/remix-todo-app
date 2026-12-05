import { z } from "zod";

export const AppEnvSchema = z.object({
  SESSION_SECRET: z.string().min(1),
  DISCORD_AUTH_CLIENT_ID: z.string(),
  DISCORD_AUTH_CLIENT_SECRET: z.string(),
  DISCORD_AUTH_CALLBACK_URL: z.url(),
  DB: z.custom<D1Database>((value) => Boolean(value), "DB binding is missing"),
});

export type AppEnv = z.output<typeof AppEnvSchema>;

export function parseEnv(env: unknown): AppEnv {
  return AppEnvSchema.parse(env);
}
