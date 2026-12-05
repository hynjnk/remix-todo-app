import { render, screen } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { expect, test } from "vitest";

import DashboardIndex from "./dashboard._index";

const loaderData = {
  incompleteTodos: [
    {
      id: 1,
      text: "Buy milk",
      createdAt: new Date(0),
      updatedAt: new Date(0),
      completedAt: null,
    },
  ],
  completedTodos: [
    {
      id: 2,
      text: "Ship it",
      createdAt: new Date(0),
      updatedAt: new Date(0),
      completedAt: new Date(0),
    },
  ],
};

test("renders open and completed todos with their actions", async () => {
  const Stub = createRoutesStub([
    {
      path: "/dashboard",
      Component: DashboardIndex,
      loader: () => loaderData,
    },
  ]);

  render(<Stub initialEntries={["/dashboard"]} />);

  const openTodo = await screen.findByText("Buy milk");
  const completedTodo = await screen.findByText("Ship it");

  expect(openTodo.className).not.toContain("line-through");
  expect(completedTodo.className).toContain("line-through");
  expect(screen.getByPlaceholderText("To Do...")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Complete" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Uncomplete" })).toBeTruthy();
  expect(screen.getAllByRole("button", { name: "Delete" })).toHaveLength(2);
  expect(screen.getByRole("button", { name: "Add" })).toBeTruthy();
});
