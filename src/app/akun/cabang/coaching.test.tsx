// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import Coaching from "./coaching";
afterEach(cleanup);
it("searches within the branch and keeps edited drafts through filters", () => {
  render(
    <Coaching
      month="2026-12"
      rows={[
        {
          name: "Ayu",
          code: "PR-02",
          tasks: 0,
          clients: 0,
          recruits: 0,
          last: "",
        },
        {
          name: "Dina",
          code: "PR-03",
          tasks: 2,
          clients: 1,
          recruits: 1,
          last: "2026-12-12",
        },
      ]}
    />,
  );
  fireEvent.change(screen.getByLabelText("Pesan untuk Ayu"), {
    target: { value: "Apa kabar?" },
  });
  fireEvent.change(screen.getByLabelText("Cari promotor"), {
    target: { value: "pr-03" },
  });
  expect(screen.queryByLabelText("Pesan untuk Ayu")).toBeNull();
  fireEvent.change(screen.getByRole("combobox"), {
    target: { value: "empty" },
  });
  expect(screen.getByText("Tidak ada promotor yang cocok.")).toBeTruthy();
  fireEvent.click(screen.getByText("Tampilkan semua promotor"));
  expect(screen.getByLabelText("Pesan untuk Ayu")).toHaveValue("Apa kabar?");
});
it("keeps missing referral data out of zero counts and matches paid orders separately", () => {
  const row = {
    tasks: 2,
    clients: 1,
    recruits: 0,
    days: 1,
    last: "2026-12-02",
  };
  render(
    <Coaching
      month="2026-12"
      rows={[
        { ...row, code: "CA", name: "Ayu", registrations: 0, orders: 0 },
        { ...row, code: "CB", name: "Siti", registrations: null, orders: null },
        { ...row, code: "CC", name: "Umar", registrations: 1, orders: 2 },
      ]}
    />,
  );
  const choose = (value: string) =>
    fireEvent.change(screen.getByRole("combobox"), { target: { value } });
  choose("review");
  expect(screen.getByLabelText("Pesan untuk Ayu")).toBeTruthy();
  expect(screen.queryByLabelText("Pesan untuk Siti")).toBeNull();
  expect(screen.queryByLabelText("Pesan untuk Umar")).toBeNull();
  choose("orders");
  expect(screen.getByLabelText("Pesan untuk Umar")).toBeTruthy();
  expect(screen.queryByLabelText("Pesan untuk Ayu")).toBeNull();
  expect(screen.getByText(/2 pesanan dengan penerimaan/)).toBeTruthy();
});
