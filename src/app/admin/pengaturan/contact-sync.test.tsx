// @vitest-environment jsdom
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import { it, expect, vi, afterEach } from "vitest";
import Tabs from "./settings-tabs";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  location.hash = "";
});

it("keeps the Mailketing tab private even with a direct hash", () => {
  location.hash = "mailketing";
  const api = vi.fn();
  vi.stubGlobal("fetch", api);
  render(
    <Tabs owner={false} slots={{ status: "Beranda", mailketing: null }} />,
  );
  expect(screen.getByText("Beranda")).toBeVisible();
  expect(screen.queryByText("Mailketing")).toBeNull();
  expect(api).not.toHaveBeenCalled();
});

it("requires confirmation and shows the saved state or a rejected change", async () => {
  location.hash = "mailketing";
  const api = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ active: false }))
    .mockResolvedValueOnce(
      Response.json({ message: "Periksa list" }, { status: 409 }),
    )
    .mockResolvedValueOnce(Response.json({ message: "OK" }))
    .mockResolvedValueOnce(Response.json({ message: "OK" }));
  vi.stubGlobal("fetch", api);
  vi.stubGlobal(
    "confirm",
    vi.fn().mockReturnValueOnce(false).mockReturnValue(true),
  );
  render(<Tabs owner slots={{ mailketing: null }} />);
  const button = await screen.findByText("Aktifkan sinkronisasi");
  fireEvent.click(button);
  expect(api).toHaveBeenCalledTimes(1);
  fireEvent.click(button);
  expect(await screen.findByText(/Periksa list/)).toBeVisible();
  fireEvent.click(button);
  fireEvent.click(await screen.findByText("Jeda sinkronisasi"));
  expect(await screen.findByText("Aktifkan sinkronisasi")).toBeEnabled();
  expect(
    api.mock.calls.slice(1).map((c) => JSON.parse(c[1].body).action),
  ).toEqual(["resume", "resume", "pause"]);
});
