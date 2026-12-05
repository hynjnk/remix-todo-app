import { createCookieSessionStorage, type Session } from "react-router";

import type { AppEnv } from "~/env.server";

type SessionUser = {
  id: number;
  displayName: string;
};

export type SessionData = {
  user: SessionUser;
};

export type SessionFlashData = {
  error: string;
};

export function createSessionStorage(secret: string, secure: boolean) {
  return createCookieSessionStorage<SessionData, SessionFlashData>({
    cookie: {
      name: "_session",
      sameSite: "lax",
      path: "/",
      httpOnly: true,
      secrets: [secret],
      secure,
    },
  });
}

export function getSessionStorage(env: AppEnv) {
  return createSessionStorage(env.SESSION_SECRET, import.meta.env.PROD);
}

export function getSession(request: Request, env: AppEnv) {
  return getSessionStorage(env).getSession(request.headers.get("Cookie"));
}

export function commitSession(
  session: Session<SessionData, SessionFlashData>,
  env: AppEnv
) {
  return getSessionStorage(env).commitSession(session);
}

export function destroySession(
  session: Session<SessionData, SessionFlashData>,
  env: AppEnv
) {
  return getSessionStorage(env).destroySession(session);
}
