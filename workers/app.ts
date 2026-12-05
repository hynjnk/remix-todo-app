import { RouterContextProvider, createRequestHandler } from "react-router";

import { appContext } from "../app/context";
import { parseEnv } from "../app/env.server";

const requestHandler = createRequestHandler(
  () => import("virtual:react-router/server-build"),
  import.meta.env.MODE
);

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext) {
    const routerContext = new RouterContextProvider();
    routerContext.set(appContext, { env: parseEnv(env), ctx });

    return requestHandler(request, routerContext);
  },
} satisfies ExportedHandler<Env>;
