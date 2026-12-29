// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { it, afterEach, vi, expect } from "vitest";
import Resource, { Video } from "./video";
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
it("keeps the origin policy on a real lesson embed", () => {
  render(<Video video="abcdefghijk" temporary={false} />);
  expect(screen.getByTitle("Video pembelajaran")).toHaveAttribute(
    "referrerpolicy",
    "strict-origin-when-cross-origin",
  );
});
it("shows the sample YouTube player with a label, direct link and lesson objective", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      Response.json({
        video: "abcdefghijk",
        temporary: true,
        objective: "Latihan singkat",
        books: [],
      }),
    ),
  );
  render(<Resource p={1} l={2} show />);
  await screen.findByText("Latihan singkat");
  expect(screen.getByTitle("Video contoh")).toHaveAttribute(
    "src",
    "https://www.youtube-nocookie.com/embed/abcdefghijk",
  );
  expect(screen.getByText(/Video contoh ·/)).toBeVisible();
  expect(screen.getByRole("link", { name: /Buka YouTube/ })).toHaveAttribute(
    "href",
    "https://www.youtube.com/watch?v=abcdefghijk",
  );
});
it("leaves the primary player alone while retaining the lesson objective", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      Response.json({
        video: "M7lc1UVf-VE",
        temporary: true,
        objective: "Latihan singkat",
        books: [],
      }),
    ),
  );
  render(<Resource p={1} l={2} show={false} />);
  await screen.findByText("Latihan singkat");
  expect(document.querySelector("iframe")).toBeNull();
});
it("shows the default sample even when no media was configured", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      Response.json({ video: "M7lc1UVf-VE", temporary: true, books: [] }),
    ),
  );
  render(<Resource p={1} l={2} show />);
  expect(await screen.findByTitle("Video contoh")).toHaveAttribute(
    "src",
    "https://www.youtube-nocookie.com/embed/M7lc1UVf-VE",
  );
});
