import { expect, test, type Page } from "@playwright/test";

import { createSessionStorage } from "../../app/services/session.server";
import { getVisualSessionSecret } from "./session-secret";

const storage = createSessionStorage(getVisualSessionSecret(), false);

const trackErrors = (page: Page) => {
  const errors: string[] = [];

  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") {
      errors.push(message.text());
    }
  });

  return errors;
};

async function getSessionCookie() {
  const session = await storage.getSession();
  session.set("user", { id: 1, displayName: "Visual Test" });

  const setCookie = await storage.commitSession(session);
  const pair = setCookie.split(";")[0];

  if (!pair) {
    throw new Error("Expected a session cookie");
  }

  const separator = pair.indexOf("=");

  return {
    name: pair.slice(0, separator),
    value: pair.slice(separator + 1),
  };
}

test("landing page", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("/");

  await expect(
    page.getByRole("heading", { level: 1, name: "Remix Todo App" })
  ).toBeVisible();
  await expect(page).toHaveScreenshot("landing.png", { fullPage: true });
  expect(errors).toEqual([]);
});

test.describe("dashboard", () => {
  test.beforeEach(async ({ context }) => {
    const cookie = await getSessionCookie();
    await context.addCookies([
      {
        name: cookie.name,
        value: cookie.value,
        domain: "localhost",
        path: "/",
        httpOnly: true,
        secure: false,
        sameSite: "Lax",
      },
    ]);
  });

  test("shows open and completed todos", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/dashboard");

    await expect(page.getByText("Write visual tests")).toBeVisible();
    await expect(page.getByText("Ship the migration")).toBeVisible();
    await expect(page).toHaveScreenshot("dashboard.png", { fullPage: true });
    expect(errors).toEqual([]);
  });
});
