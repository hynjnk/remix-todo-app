import { createContext, type RouterContextProvider } from "react-router";

import type { AppEnv } from "~/env.server";

type AppContext = {
  env: AppEnv;
  ctx: ExecutionContext;
};

export const appContext = createContext<AppContext>();

export function getAppEnv(context: RouterContextProvider): AppEnv {
  return context.get(appContext).env;
}

declare module "react-router" {
  interface LoaderFunctionArgs {
    context: RouterContextProvider;
  }
  interface ActionFunctionArgs {
    context: RouterContextProvider;
  }
}
