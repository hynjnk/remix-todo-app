import { RouterContextProvider } from "react-router";
import { beforeEach, describe, expect, test, vi } from "vitest";

import { appContext } from "~/context";
import type { AppEnv } from "~/env.server";
import { action } from "./todos.$id.$operation";

const mocks = vi.hoisted(() => ({
  complete: vi.fn(),
  uncomplete: vi.fn(),
  delete: vi.fn(),
}));

vi.mock("~/services/auth.server", () => ({
  getUser: vi.fn(async () => ({ id: 1, displayName: "Test User" })),
}));

vi.mock("~/repositories/todo.server", () => ({
  getTodoRepository: vi.fn(() => mocks),
}));

beforeEach(() => {
  vi.clearAllMocks();
});

const createContext = () => {
  const context = new RouterContextProvider();
  context.set(appContext, {
    env: {} as AppEnv,
    ctx: {} as ExecutionContext,
  });
  return context;
};

const operationRequest = () =>
  new Request("http://localhost/todos/42/complete", {
    method: "POST",
  });

const actionArgs = (request: Request, params: Record<string, string>) => ({
  request,
  context: createContext(),
  params,
  url: new URL(request.url),
  pattern: "/todos/:id/:operation",
});

describe("todos.$id.$operation action", () => {
  test("runs the requested operation for the authenticated user", async () => {
    mocks.complete.mockResolvedValue({ error: undefined });

    const response = await action(
      actionArgs(operationRequest(), { id: "42", operation: "complete" })
    );

    expect(mocks.complete).toHaveBeenCalledWith(1, 42);
    expect(response.status).toBe(302);
    expect(response.headers.get("Location")).toBe("/dashboard");
  });

  test("rejects a non-numeric todo id", async () => {
    const error = await action(
      actionArgs(operationRequest(), {
        id: "not-a-number",
        operation: "complete",
      })
    ).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(Response);
    expect((error as Response).status).toBe(400);
    expect(mocks.complete).not.toHaveBeenCalled();
  });

  test("rejects an unknown operation", async () => {
    const error = await action(
      actionArgs(operationRequest(), { id: "42", operation: "archive" })
    ).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(Response);
    expect((error as Response).status).toBe(400);
    expect(mocks.complete).not.toHaveBeenCalled();
  });

  test("returns 500 when the repository fails", async () => {
    mocks.complete.mockResolvedValue({ error: "database unavailable" });

    const response = await action(
      actionArgs(operationRequest(), { id: "42", operation: "complete" })
    );

    expect(response.status).toBe(500);
  });
});
