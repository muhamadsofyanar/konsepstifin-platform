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
