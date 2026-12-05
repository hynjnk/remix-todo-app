import { index, route, type RouteConfig } from "@react-router/dev/routes";

export default [
  index("routes/_index.tsx"),
  route("dashboard", "routes/dashboard.tsx", [
    index("routes/dashboard._index.tsx"),
  ]),
  route("todos", "routes/todos.tsx"),
  route("todos/:id/:operation", "routes/todos.$id.$operation.tsx"),
  route("logout", "routes/logout.tsx"),
  route("auth/discord", "routes/auth.discord.tsx"),
  route("auth/discord/callback", "routes/auth.discord.callback.tsx"),
] satisfies RouteConfig;
