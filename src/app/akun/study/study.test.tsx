// @vitest-environment jsdom
import { afterEach, it, vi, expect } from "vitest";
import {
  render,
  cleanup,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react";
import Reader from "./reader";
import StudyPath from "./path";
import { recommend } from "./recommend";
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
it("opens a saved page, preserves notes and requests only the selected lesson", async () => {
  const fetcher = vi.fn(async (url: string, init: RequestInit) =>
    Response.json(
      init.method === "PUT"
        ? { saved: true }
        : {
            marks: [
              { kind: "page", target: "7", value: "9" },
              { kind: "note", target: "7", value: "Ide saya" },
            ],
          },
    ),
  );
  vi.stubGlobal("fetch", fetcher);
  render(<Reader product={2} lesson={7} title="Buku" ebook pdf />);
  fireEvent.click(await screen.findByText("Opsi membaca"));
  fireEvent.click(screen.getByText("PDF asli"));
  await waitFor(() =>
    expect(screen.getByTitle("Buku")).toHaveAttribute(
      "src",
      "/api/learning/files/7?view=inline#page=9",
    ),
  );
  expect(fetcher.mock.calls[0][0]).toBe("/api/account/study?lesson=7");
  expect(screen.getByLabelText(/Gagasan/)).toHaveValue("Ide saya");
  await waitFor(() => expect(screen.getByText("Simpan halaman")).toBeEnabled());
  fireEvent.change(screen.getByLabelText("Halaman terakhir"), {
    target: { value: "11" },
  });
  fireEvent.click(screen.getByText("Simpan halaman"));
  expect(await screen.findByText("Penanda tersimpan.")).toBeInTheDocument();
  expect(screen.getByTitle("Buku")).toHaveAttribute(
    "src",
    "/api/learning/files/7?view=inline#page=11",
  );
});
it("rolls back an unsaved learning step", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit) =>
      init.method === "PUT"
        ? new Response(null, { status: 503 })
        : Response.json({ marks: [] }),
    ),
  );
  render(<StudyPath />);
  const step = screen.getAllByRole("checkbox")[0];
  await waitFor(() => expect(step).toBeEnabled());
  fireEvent.click(step);
  expect(await screen.findByRole("alert")).toHaveTextContent("Belum tersimpan");
  expect(step).not.toBeChecked();
});
it("prioritizes owned courses, skips completed courses and never creates orders", () => {
  const course = {
    id: 5,
    title: "Belajar bersama anak",
    slug: "anak",
    owned: true,
    price: 100000,
  };
  const input = {
    book: "Parenting",
    goal: "Keluarga",
    code: "Ti",
    tested: true,
    courses: [
      {
        ...course,
        id: 6,
        title: "Thinking (Ti)",
        slug: "thinking",
        owned: false,
      },
      course,
    ],
    finished: [],
  };
  expect(recommend(input)?.[3]).toBe("/belajar/kelas/5");
  expect(recommend({ ...input, finished: [5] })?.[3]).toBe("/produk/thinking");
  expect(recommend({ ...input, courses: [], tested: false })?.[3]).toContain(
    "tes-stifin",
  );
});
it("menawarkan tes keluarga dan menghindari workshop yang sudah diikuti", () => {
  const input = {
    goal: "Keluarga",
    book: "",
    code: "Ti",
    tested: true,
    courses: [],
    finished: [4],
  };
  expect(recommend(input)?.[3]).toContain("/tes-stifin");
  expect(recommend({ ...input, goal: "Bisnis" })?.[3]).toContain("wsl1");
  expect(
    recommend({ ...input, goal: "Bisnis", attended: true }),
  ).toBeUndefined();
});
it("mengubah favorit buku tanpa mengubah halaman atau catatan", async () => {
  const fetcher = vi.fn(async (_url: string, init: RequestInit) =>
    Response.json(
      init.method === "PUT"
        ? { saved: true }
        : { marks: [{ kind: "favorite", target: "2", value: "1" }] },
    ),
  );
  vi.stubGlobal("fetch", fetcher);
  render(<Reader product={2} lesson={7} title="Buku" ebook pdf />);
  const button = await screen.findByRole("button", { name: "Favorit" });
  await waitFor(() => expect(button).toBeEnabled());
  fireEvent.click(button);
  await waitFor(() => expect(button).toHaveAttribute("aria-pressed", "false"));
  expect(JSON.parse(String(fetcher.mock.calls.at(-1)?.[1].body))).toEqual({
    kind: "favorite",
    target: "2",
    value: "",
  });
});
