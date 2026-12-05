import { redirect, type ActionFunctionArgs } from "react-router";

import { login } from "~/services/auth.server";

export const loader = async () => redirect("/");

export const action = async ({ request, context }: ActionFunctionArgs) => {
  try {
    return await login(request, context);
  } catch (error) {
    if (error instanceof Response) {
      return error;
    }

    throw error;
  }
};
