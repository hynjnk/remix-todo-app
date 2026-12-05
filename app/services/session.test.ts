import { expect, test } from "vitest";

import { createSessionStorage } from "./session.server";

test("round-trips the user through a signed cookie", async () => {
  const storage = createSessionStorage("test-secret", false);
  const session = await storage.getSession();
  session.set("user", { id: 7, displayName: "Ada" });

  const setCookie = await storage.commitSession(session);
  const cookie = setCookie.split(";")[0];
  if (!cookie) {
    throw new Error("Expected a session cookie");
  }

  const loaded = await storage.getSession(cookie);

  expect(loaded.get("user")).toEqual({ id: 7, displayName: "Ada" });
});
