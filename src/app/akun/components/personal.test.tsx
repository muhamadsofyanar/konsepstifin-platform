// @vitest-environment jsdom
import { ordinaryMember } from "@/lib/ordinary-member";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import LearningSetup from "./learning-setup";
import { practiceCalendar } from "../study/weekly";
import { AlertList } from "./member-tabs";
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
it("memilih minat dan target setelah tes", async () => {
  const saved = vi.fn(),
    send = vi.fn().mockResolvedValue(Response.json({ saved: true }));
  vi.stubGlobal("fetch", send);
  render(
    <LearningSetup
      initialOpen
      goal="Pengembangan diri"
      code=""
      weekly=""
      onSaved={saved}
    />,
  );
  fireEvent.click(screen.getByText("Mengenal profesi promotor"));
  for (const [label, value] of [
    [/Sudah pernah tes/, "tested"],
    [/Personal Genetic/, "Ti"],
    [/Target latihan/, "3"],
  ] as const)
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  fireEvent.click(screen.getByText("Simpan pilihan"));
  await waitFor(() => expect(saved).toHaveBeenCalledWith("Ti"));
  expect(JSON.parse(send.mock.calls[0][1].body)).toEqual({
    goal: "Promotor",
    reading: "Ti",
    weekly: "3",
  });
});
it("mempertahankan tanda baru jika koneksi putus", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockRejectedValueOnce(Error())
      .mockResolvedValue(Response.json({ saved: true })),
  );
  render(
    <AlertList
      items={[{ id: "2", fresh: true, message: "Akses", date: "Hari ini" }]}
    />,
  );
  fireEvent.click(screen.getByRole("button"));
  await screen.findByRole("alert");
  expect(screen.getByText("Baru")).toBeTruthy();
  fireEvent.click(screen.getByRole("button"));
  await screen.findByRole("status");
  expect(screen.queryByText("Baru")).toBeNull();
});
it("membuat tujuh pengingat WIB dan membatasi tab member", () => {
  expect(ordinaryMember(["member"])).toBe(true);
  expect(ordinaryMember(["member", "promoter"])).toBe(false);
  const data = practiceCalendar(7, new Date("2026-12-28T23:30:00Z"));
  expect(data).toContain("DTSTART:20261229T000000Z");
  expect(data).toContain("COUNT=7");
});
