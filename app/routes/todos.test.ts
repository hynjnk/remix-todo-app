import { RouterContextProvider } from "react-router";
import { beforeEach, describe, expect, test, vi } from "vitest";

import { appContext } from "~/context";
import type { AppEnv } from "~/env.server";
import { action } from "./todos";

const mocks = vi.hoisted(() => ({
  create: vi.fn(),
}));

beforeEach(() => {
  mocks.create.mockReset();
});

vi.mock("~/services/auth.server", () => ({
  getUser: vi.fn(async () => ({ id: 1, displayName: "Test User" })),
}));

vi.mock("~/repositories/todo.server", () => ({
  getTodoRepository: vi.fn(() => ({
    create: mocks.create,
  })),
}));

const createContext = () => {
  const context = new RouterContextProvider();
  context.set(appContext, {
    env: {} as AppEnv,
    ctx: {} as ExecutionContext,
  });
  return context;
};

const formRequest = (text: string) => {
  const body = new FormData();
  body.set("text", text);

  return new Request("http://localhost/todos", {
    method: "POST",
    body,
  });
};

const actionArgs = (request: Request) => ({
  request,
  context: createContext(),
  params: {},
  url: new URL(request.url),
  pattern: "/todos",
});

describe("todos action", () => {
  test("rejects an empty todo", async () => {
    const result = await action(actionArgs(formRequest("")));

    expect(result).toMatchObject({
      status: "error",
      error: { text: ["Required"] },
    });
    expect(mocks.create).not.toHaveBeenCalled();
  });

  test("rejects a todo longer than the limit", async () => {
    const result = await action(actionArgs(formRequest("a".repeat(64))));

    expect(result).toMatchObject({
      status: "error",
      error: {
        text: ["Must be 63 characters or fewer"],
      },
    });
    expect(mocks.create).not.toHaveBeenCalled();
  });

  test("creates a todo for the authenticated user", async () => {
    mocks.create.mockResolvedValue({ error: undefined });

    const result = await action(actionArgs(formRequest("Buy milk")));

    expect(mocks.create).toHaveBeenCalledWith(1, "Buy milk");
    expect(result).not.toHaveProperty("error");
  });

  test("surfaces a repository failure", async () => {
    mocks.create.mockResolvedValue({ error: "database unavailable" });

    await expect(action(actionArgs(formRequest("Buy milk")))).rejects.toThrow(
      "database unavailable"
    );
  });
});
