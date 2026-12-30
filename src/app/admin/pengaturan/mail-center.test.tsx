// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { it, expect, vi, afterEach } from "vitest";
import MailCenter from "./mail-center";
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
it("previews the selected WIB schedule, discards stale reviews and never sends on cancel", async () => {
  const api = vi
    .fn()
    .mockResolvedValueOnce(
      Response.json({
        summary: { accepted: 0, pending: 0, review: 0 },
        contacts: 0,
        history: [],
        links: true,
        configured: true,
        sync: true,
      }),
    )
    .mockResolvedValueOnce(
      Response.json({ proof: "test", count: 2, at: "2030-01-01T02:00:00Z" }),
    );
  vi.stubGlobal("fetch", api);
  vi.stubGlobal("confirm", () => false);
  render(<MailCenter />);
  fireEvent.click(await screen.findByText("Buat broadcast"));
  for (const label of ["Subjek", "Judul", "Isi pesan"])
    fireEvent.change(screen.getByLabelText(label), {
      target: { value: "Tes" },
    });
  fireEvent.change(screen.getByLabelText(/Jadwal WIB/), {
    target: { value: "2030-01-01T09:00" },
  });
  fireEvent.click(screen.getByText("Tinjau penerima"));
  expect(await screen.findByText("2 penerima")).toBeVisible();
  expect(JSON.parse(api.mock.calls[1][1].body)).toMatchObject({
    action: "preview",
    at: "2030-01-01T09:00:00+07:00",
  });
  fireEvent.click(screen.getByText("Jadwalkan"));
  expect(api).toHaveBeenCalledTimes(2);
  fireEvent.change(screen.getByLabelText("Judul"), {
    target: { value: "Revisi" },
  });
  expect(screen.queryByText("Jadwalkan")).toBeNull();
});
