import { afterEach, expect, test, vi } from "vitest";

import { fetchDiscordProfile } from "./auth.server";

afterEach(() => {
  vi.unstubAllGlobals();
});

test("loads the Discord profile with the access token", async () => {
  const fetchMock = vi.fn(async () =>
    Response.json({
      id: "123",
      username: "old-name",
      global_name: "New Name",
    })
  );
  vi.stubGlobal("fetch", fetchMock);

  const profile = await fetchDiscordProfile("access-token");

  expect(profile).toEqual({
    id: "123",
    username: "old-name",
    global_name: "New Name",
  });
  expect(fetchMock).toHaveBeenCalledWith("https://discord.com/api/users/@me", {
    headers: {
      Authorization: "Bearer access-token",
    },
  });
});

test("throws when Discord rejects the access token", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response(null, { status: 401 }))
  );

  await expect(fetchDiscordProfile("bad-token")).rejects.toThrow("401");
});
