import { parseWithZod } from "@conform-to/zod/v4";
import type { ActionFunctionArgs } from "react-router";
import { z } from "zod";

import { getAppEnv } from "~/context";
import { getTodoRepository } from "~/repositories/todo.server";
import { getUser } from "~/services/auth.server";

export const TODO_TEXT_MAX_LENGTH = 63;
export const todoCreationSchema = z.object({
  text: z
    .string({ error: "Required" })
    .min(1, "Required")
    .max(
      TODO_TEXT_MAX_LENGTH,
      `Must be ${TODO_TEXT_MAX_LENGTH} characters or fewer`
    ),
});

export const action = async ({ request, context }: ActionFunctionArgs) => {
  const user = await getUser({ request, context });
  const env = getAppEnv(context);

  const formData = await request.formData();
  const submission = parseWithZod(formData, {
    schema: todoCreationSchema,
  });
  if (submission.status !== "success") {
    return submission.reply();
  }

  const todoRepo = getTodoRepository(env);
  const createResult = await todoRepo.create(user.id, submission.value.text);
  if (createResult.error) {
    console.error("Failed to create todo", createResult.error);
    throw new Error(createResult.error);
  }

  return submission.reply({
    resetForm: true,
  });
};
