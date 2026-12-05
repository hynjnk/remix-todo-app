import { redirect, type ActionFunctionArgs } from "react-router";

import { getAppEnv } from "~/context";
import { destroySession, getSession } from "~/services/session.server";

export const loader = async () => redirect("/");

export const action = async ({ request, context }: ActionFunctionArgs) => {
  const env = getAppEnv(context);
  const session = await getSession(request, env);

  return redirect("/", {
    headers: {
      "Set-Cookie": await destroySession(session, env),
    },
  });
};
