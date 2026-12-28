// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import Board from "../cabang/pembinaan/board";
import Week, { summarizeWeek } from "../mitra/agenda/week";
import Requests, { nextStep } from "../aktivitas/requests";
import Leads from "./lead-list";
import { schedulePreset } from "./contact-tools";
import { calendarFile } from "@/lib/reminder24";
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
});
const member = {
  days: 2,
  previous: 4,
  days30: 6,
  latest: "2026-12-24",
  clients: 1,
  recruits: 0,
  members: 0,
  customers: 1,
};
const team = [
  { ...member, name: "Ayu", code: "A1", branch: "A", branchName: "Pekalongan" },
  {
    ...member,
    name: "Dina",
    code: "B1",
    branch: "B",
    branchName: "Bandung",
    days: 0,
    previous: 0,
    days30: 0,
  },
];
it("scopes weekly counts, search and drafts to branch and promoter", () => {
  render(<Board rows={team} />);
  fireEvent.change(screen.getByLabelText("Pesan untuk Ayu"), {
    target: { value: "Halo Ayu" },
  });
  fireEvent.change(screen.getByLabelText("Cabang"), { target: { value: "B" } });
  expect(screen.queryByLabelText("Pesan untuk Ayu")).toBeNull();
  expect(screen.getByText("Tanpa catatan 30 hari · 1")).toBeTruthy();
  fireEvent.change(screen.getByLabelText("Cabang"), { target: { value: "A" } });
  expect(screen.getByLabelText("Pesan untuk Ayu")).toHaveValue("Halo Ayu");
  expect(screen.queryByLabelText("Pesan untuk Dina")).toBeNull();
  fireEvent.click(screen.getByText("Hari tercatat berkurang · 1"));
  expect(screen.getByText("1 promotor sesuai pilihan")).toBeTruthy();
});
it("builds the meeting summary without names or private drafts", () => {
  render(<Board rows={team} />);
  const text = screen.getByText(/Evaluasi 7 hari · Semua/).textContent;
  expect(text).toContain("1 dari 2 promotor");
  expect(text).not.toMatch(/Ayu|B1|Dina/);
});
it("deduplicates tasks, excludes future days and compares weeks over a year boundary", () => {
  const record = { day: "2027-01-01", task: "customer" };
  const data = summarizeWeek(
    [
      record,
      record,
      { ...record, day: "2027-01-02" },
      { ...record, day: "2026-12-25" },
    ],
    record.day,
  );
  expect(data.previous).toBe(1);
  expect(data.active).toBe(1);
  expect(data.totals[6]).toBe(1);
  expect(data.tracks[3].total).toBe(1);
});
it("links all four actions to their own campaign and skips completed suggestions", () => {
  render(
    <Week
      today="2027-01-01"
      rows={[{ day: "2027-01-01", task: "tes-personal" }]}
    />,
  );
  expect(screen.getByText("Siapkan pesan")).toHaveAttribute(
    "href",
    "/akun/mitra?tab=growth&kit=calon-promotor#kit18",
  );
  expect(screen.getAllByText("Buka materi promosi")).toHaveLength(4);
});
const service = {
  created: "kemarin",
  scheduled: "2027-01-04T04:00:00Z",
  service: "Tes keluarga",
  id: "22",
  status: "dijadwalkan",
};
const now = Date.parse("2027-01-01T00:00:00Z");
it("puts the closest valid appointment first and supports KSF lookup and reset", () => {
  vi.useFakeTimers();
  vi.setSystemTime(now);
  render(
    <Requests
      now={now}
      rows={[
        service,
        { ...service, id: "21", scheduled: "2027-01-02T04:00:00Z" },
        { ...service, id: "23", status: "ditutup" },
      ]}
    />,
  );
  expect(screen.getAllByText(/Tes keluarga · KSF-/)[0]).toHaveTextContent(
    "KSF-21",
  );
  expect(screen.getAllByText("Unduh pengingat kalender")).toHaveLength(2);
  fireEvent.change(screen.getByRole("searchbox"), {
    target: { value: "ksf-23" },
  });
  expect(screen.queryByText("Unduh pengingat kalender")).toBeNull();
  fireEvent.click(screen.getByText("Jadwal mendatang · 0"));
  fireEvent.click(screen.getByText("Tampilkan semua permintaan"));
  expect(screen.getAllByText(/Tes keluarga · KSF-/)).toHaveLength(3);
});
it("expires reminders when returning to the tab", () => {
  vi.useFakeTimers();
  vi.setSystemTime(now);
  render(<Requests now={now} rows={[service]} />);
  vi.setSystemTime(now + 7 * 86400000);
  fireEvent.focus(window);
  expect(screen.queryByText("Unduh pengingat kalender")).toBeNull();
  expect(nextStep({ ...service, status: "ditutup" }, now)).toContain("ditutup");
});
it("keeps participant and service details out of the calendar", () => {
  const cal = calendarFile(
    service.scheduled,
    "random-id",
    new Date(now),
    "service",
  );
  expect(cal).toContain("DTSTART:20270104T040000Z");
  expect(cal).toContain("/akun/aktivitas#permintaan");
  expect(cal).not.toMatch(/KSF|keluarga|DURATION/);
});
it("schedules at 9 WIB across the end of a year", () => {
  expect(schedulePreset(1, new Date("2026-12-31T16:59:00Z"))).toBe(
    "2027-01-01T02:00:00.000Z",
  );
  expect(schedulePreset(3, new Date("2026-12-31T17:00:00Z"))).toBe(
    "2027-01-04T02:00:00.000Z",
  );
});
it("keeps declined and inactive contacts out of all outreach shortcuts", () => {
  const base = {
    phone: "081234567890",
    status: "baru",
    follow_up_at: new Date(Date.now() + 3600000).toISOString(),
  };
  render(
    <Leads
      leads={[
        { ...base, name: "A", id: 1, sales_result: "Tidak berminat" },
        { ...base, name: "B", id: 2, contact_result: "Nomor tidak aktif" },
        { ...base, name: "C", id: 3 },
      ]}
    />,
  );
  expect(screen.getAllByText("WhatsApp ↗")).toHaveLength(1);
  fireEvent.click(screen.getByText("7 hari ke depan · 1"));
  expect(screen.queryByText("A")).toBeNull();
  expect(screen.getByLabelText("Draf untuk C")).toBeTruthy();
});
it("separates open leads lacking a plan from new and closed contacts", () => {
  const base = { status: "baru", first_contact_at: "2026-12-01T02:00:00Z" };
  render(
    <Leads
      initial="unscheduled"
      leads={[
        { ...base, id: 1, name: "Ayu" },
        { ...base, id: 2, name: "Dian", sales_result: "Closing" },
        { id: 3, name: "Budi", status: "baru" },
      ]}
    />,
  );
  expect(screen.getByText("Ayu")).toBeTruthy();
  expect(screen.queryByText("Dian")).toBeNull();
  expect(screen.queryByText("Budi")).toBeNull();
});
