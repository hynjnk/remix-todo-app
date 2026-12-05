import { render, screen } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { expect, test } from "vitest";

import Index from "./_index";

const renderIndex = (error: { message: string } | null) => {
  const Stub = createRoutesStub([
    {
      path: "/",
      Component: Index,
      loader: () => ({ error }),
    },
  ]);

  render(<Stub initialEntries={["/"]} />);
};

test("render landing page", async () => {
  renderIndex(null);

  await screen.findByRole("heading", { level: 1, name: "Remix Todo App" });
  await screen.findByText(/Simple todo app .*/);

  const form = await screen.findByRole("form");
  expect(form.getAttribute("action")).toMatch(/\/auth\/discord/);
  expect(form).toHaveProperty("method", "post");
  expect(form.getElementsByTagName("button")).toHaveLength(1);

  await screen.findByRole("button", { name: "Login with Discord" });
  await screen.findByRole("link", { name: "Source code" });
});

test("render login error message if present", async () => {
  renderIndex({ message: "Login failed" });

  await screen.findByText("Login failed");
});
