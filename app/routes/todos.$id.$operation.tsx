import { redirect, type ActionFunctionArgs } from "react-router";
import { z } from "zod";

import { getAppEnv } from "~/context";
import { getTodoRepository } from "~/repositories/todo.server";
import { getUser } from "~/services/auth.server";

const paramsSchema = z.object({
  id: z.coerce.number().int().positive(),
  operation: z.enum(["delete", "uncomplete", "complete"]),
});

export const action = async ({
  request,
  context,
  params,
}: ActionFunctionArgs) => {
  const user = await getUser({ request, context });
  const env = getAppEnv(context);

  const { id, operation } = await paramsSchema
    .parseAsync(params)
    .catch((error) => {
      console.error("Failed to parse params", error);
      throw new Response("Invalid todo operation", {
        status: 400,
      });
    });

  const result = await getTodoRepository(env)[operation](user.id, id);
  if (result.error) {
    console.error(`Failed to ${operation} todo`, result.error);
    return new Response(null, {
      status: 500,
    });
  }

  return redirect("/dashboard");
};
