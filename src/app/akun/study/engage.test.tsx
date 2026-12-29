// @vitest-environment jsdom
import { afterEach, it, expect, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { journey } from "./journey";
import { useMarks } from "./use-marks";
import { ShareFree } from "./engage";
import { Daily } from "./coach";
import { recommend } from "./recommend";
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
it("counts unique days, retains missed days and ends the guided week", () => {
  const marks = [1, 3, 5, 6, 7, 8, 9].map((n) => ({
    kind: "daily",
    target: "2026-12-0" + n,
    value: "1",
  }));
  const state = journey([...marks, marks[0]], "2026-12-05", false);
  expect(state.index).toBe(2);
  expect(state.badges).toHaveLength(2);
  expect(journey(marks, "2026-12-09", true).mission[0]).toBe(
    "Susun rencana pribadi",
  );
  expect(journey(marks, "2026-12-10", true).mission).toBeUndefined();
  expect(journey(marks, "2026-12-10", true).badges).toHaveLength(3);
});
function Demo() {
  const store = useMarks();
  return (
    <>
      <Daily store={store} goal="Parenting" code="Ti" tested personal />
      <ShareFree store={store} path="/produk/gratis" title="Buku" />
    </>
  );
}
it("keeps analytics off, marks a day once, undoes it and shares only a public URL", async () => {
  const send = vi.fn(async () =>
    Response.json({
      marks: [],
      saved: true,
      features: { analytics: true, email: true },
    }),
  );
  vi.stubGlobal("fetch", send);
  const share = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "share", {
    value: share,
    configurable: true,
  });
  render(<Demo />);
  await screen.findByRole("heading", { name: "Baca kembali hasil Anda" });
  fireEvent.click(screen.getByText(/Buka latihan/));
  fireEvent.click(screen.getByText("Tandai sudah dicoba"));
  await screen.findByText("★ Langkah pertama");
  fireEvent.click(screen.getByText(/Urungkan/));
  await waitFor(() =>
    expect(screen.queryByText("★ Langkah pertama")).toBeNull(),
  );
  fireEvent.click(screen.getByText("Bagikan ↗"));
  await screen.findByText("Menu berbagi dibuka.");
  expect(share.mock.calls[0][0].url).toBe(location.origin + "/produk/gratis");
  expect(send).toHaveBeenCalledTimes(3);
  Reflect.deleteProperty(navigator, "share");
});
it("ranks a combined goal and type match before a general class", () => {
  const courses = ["Bisnis", "Bisnis (Ti)"].map((title, i) => ({
    title,
    price: 0,
    slug: "course-" + i,
    id: i + 1,
    owned: false,
  }));
  expect(
    recommend({
      courses,
      goal: "Bisnis",
      code: "Ti",
      tested: true,
      finished: [],
      book: "",
    })?.[3],
  ).toBe("/produk/course-1");
});
