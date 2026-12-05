import { redirect, type ActionFunctionArgs } from "react-router";
import { Authenticator } from "remix-auth";
import { OAuth2Strategy } from "remix-auth/oauth2";
import { z } from "zod";

import { getAppEnv } from "~/context";
import type { AppEnv } from "~/env.server";
import { getUserRepository } from "~/repositories/user.server";
import { commitSession, getSession } from "./session.server";

export type AuthenticatedUser = {
  id: number;
  displayName: string;
};

const discordProfileSchema = z.object({
  id: z.string(),
  username: z.string(),
  global_name: z.string().nullish(),
});

type DiscordProfile = z.output<typeof discordProfileSchema>;

export function getAuthenticator(env: AppEnv) {
  if (!env.DISCORD_AUTH_CLIENT_ID || !env.DISCORD_AUTH_CLIENT_SECRET) {
    throw new Error("Discord OAuth is not configured");
  }

  return new Authenticator({
    strategies: {
      discord: new OAuth2Strategy<AuthenticatedUser>(
        {
          clientId: env.DISCORD_AUTH_CLIENT_ID,
          clientSecret: env.DISCORD_AUTH_CLIENT_SECRET,
          authorizationEndpoint: "https://discord.com/oauth2/authorize",
          tokenEndpoint: "https://discord.com/api/oauth2/token",
          redirectURI: env.DISCORD_AUTH_CALLBACK_URL,
          scopes: ["identify"],
          cookie: {
            name: "discord_oauth",
            httpOnly: true,
            sameSite: "lax",
            path: "/",
            secure: import.meta.env.PROD,
          },
        },
        async ({ tokens }) => {
          const profile = await fetchDiscordProfile(tokens.accessToken());
          const { id } = await getUserRepository(env).upsert({
            authProvider: "discord",
            profileId: profile.id,
          });

          return {
            id,
            displayName: profile.global_name ?? profile.username,
          };
        }
      ),
    },
  });
}

export async function fetchDiscordProfile(
  accessToken: string
): Promise<DiscordProfile> {
  const response = await fetch("https://discord.com/api/users/@me", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Discord profile request failed with ${response.status}`);
  }

  return discordProfileSchema.parse(await response.json());
}

type AuthArgs = Pick<ActionFunctionArgs, "request" | "context">;

export async function getOptionalUser({ request, context }: AuthArgs) {
  const env = getAppEnv(context);
  const session = await getSession(request, env);

  return session.get("user") ?? null;
}

export async function getUser({ request, context }: AuthArgs) {
  const user = await getOptionalUser({ request, context });

  if (!user) {
    throw redirect("/");
  }

  return user;
}

export async function login(request: Request, context: AuthArgs["context"]) {
  const env = getAppEnv(context);
  const user = await getAuthenticator(env).authenticate("discord", request);
  const session = await getSession(request, env);
  session.set("user", user);

  return redirect("/dashboard", {
    headers: {
      "Set-Cookie": await commitSession(session, env),
    },
  });
}
