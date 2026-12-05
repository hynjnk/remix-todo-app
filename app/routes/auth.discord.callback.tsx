import { redirect, type LoaderFunctionArgs } from "react-router";

import { getAppEnv } from "~/context";
import { login } from "~/services/auth.server";
import { commitSession, getSession } from "~/services/session.server";

export const loader = async ({ request, context }: LoaderFunctionArgs) => {
  try {
    return await login(request, context);
  } catch (error) {
    if (error instanceof Response) {
      return error;
    }

    console.error("Discord login failed", error);
    const env = getAppEnv(context);
    const session = await getSession(request, env);
    session.flash("error", "Login failed");

    return redirect("/", {
      headers: {
        "Set-Cookie": await commitSession(session, env),
      },
    });
  }
};
