import worker from "../build/server/index.js";

export const onRequest = async (context) => {
  const isRead =
    context.request.method === "GET" || context.request.method === "HEAD";

  if (isRead) {
    context.request.headers.delete("if-none-match");
    const asset = await context.env.ASSETS.fetch(
      context.request.url,
      context.request.clone()
    );

    if (asset.status >= 200 && asset.status < 400) {
      return asset;
    }
  }

  return worker.fetch(context.request, context.env, context);
};
