// @vitest-environment jsdom
import {
  cleanup,
  render,
  screen,
  fireEvent,
  act,
  waitFor,
} from "@testing-library/react";
import { afterEach, it, expect, vi } from "vitest";
import { NextCourse, Questions, ReadingSuggestion } from "./lesson-extras";
import Youtube from "./youtube";
import { Content } from "../evaluasi/editor";
import { youtubeId } from "@/lib/learning-video";
const api = vi.hoisted(() => ({ query: vi.fn(), action: vi.fn() }));
vi.mock("./ui", () => ({ ...api, rupiah: String }));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  localStorage.clear();
});
it("saves only a valid YouTube ID from a link and flags the default sample", () => {
  const save = vi.fn();
  render(<Content lesson={{ id: 2, module: "A", title: "B" }} save={save} />);
  const input = screen.getByLabelText(/Tautan atau ID/),
    submit = screen.getByText("Simpan materi");
  fireEvent.click(screen.getByLabelText(/Referensi sementara/));
  expect(submit).toBeDisabled();
  fireEvent.change(input, {
    target: { value: "https://youtube.com.example.test/watch?v=abcdefghijk" },
  });
  expect(submit).toBeDisabled();
  fireEvent.change(input, {
    target: { value: "https://youtu.be/abcdefghijk?t=30" },
  });
  fireEvent.click(submit);
  expect(save).toHaveBeenCalledWith(
    "media",
    2,
    expect.objectContaining({ video: "abcdefghijk", temporary: false }),
  );
  expect(youtubeId("https://www.youtube.com/shorts/abcdefghijk")).toBe(
    "abcdefghijk",
  );
});
it("resumes this video only, saves pause, clears on end and retries in place", async () => {
  let events: {
    onReady: () => void;
    onStateChange: (e: { data: number }) => void;
    onError: () => void;
  };
  const seek = vi.fn(),
    destroy = vi.fn();
  vi.stubGlobal("YT", {
    Player: class {
      constructor(_: unknown, opts: { events: typeof events }) {
        events = opts.events;
        queueMicrotask(() => events.onReady());
      }
      seekTo = seek;
      playVideo = vi.fn();
      destroy = destroy;
      getCurrentTime = () => 83;
      getDuration = () => 500;
    },
  });
  const key = "grant:lesson:abcdefghijk";
  localStorage.setItem(key, "62");
  render(<Youtube id="abcdefghijk" title="Kelas" bookmark="grant:lesson" />);
  fireEvent.click(await screen.findByText("Lanjut dari 1:02"));
  expect(seek).toHaveBeenCalledWith(62, true);
  expect(screen.queryByRole("link")).toBeNull();
  act(() => {
    events.onStateChange({ data: 1 });
    events.onStateChange({ data: 2 });
  });
  expect(localStorage.getItem(key)).toBe("83");
  act(() => {
    events.onStateChange({ data: 0 });
    events.onError();
  });
  expect(localStorage.getItem(key)).toBeNull();
  expect(screen.queryByRole("link")).toBeNull();
  expect(screen.getByRole("alert")).toHaveTextContent("Video belum bisa diputar");
  fireEvent.click(screen.getByText("Coba lagi"));
  await waitFor(() => expect(destroy).toHaveBeenCalled());
});
it("filters private answers and sends the lesson reference", async () => {
  api.query.mockResolvedValue({
    tickets: [
      {
        id: 1,
        subject: "[Kelas 5 / Materi 2] B",
        message: "Pertanyaan",
        reply: "Jawaban A",
      },
      { id: 2, subject: "[Kelas 5 / Materi 21] C", reply: "Jawaban B" },
    ],
  });
  api.action.mockResolvedValue({ id: 3 });
  render(<Questions lesson={2} title="B" product={5} />);
  fireEvent.click(screen.getByText("Diskusi materi dengan admin"));
  await screen.findByText("Jawaban A");
  expect(screen.queryByText("Jawaban B")).toBeNull();
  fireEvent.change(screen.getByLabelText("Pertanyaan Anda"), {
    target: { value: "Bagaimana caranya?" },
  });
  fireEvent.click(screen.getByText("Kirim pertanyaan"));
  await screen.findByText(/Pertanyaan terkirim/);
  expect(api.action).toHaveBeenCalledWith({
    action: "ticket",
    subject: "[Kelas 5 / Materi 2] B",
    message: "Bagaimana caranya?",
  });
});
it("suggests owned unfinished classes before catalog products", async () => {
  api.query.mockResolvedValueOnce({
    grants: [5, 6].map((product_id) => ({
      product_id,
      kind: "course",
      title: "Bisnis",
      status: "active",
      required_lessons: [3],
    })),
    progress: [],
  });
  render(<NextCourse title="Bisnis" product={5} />);
  expect(await screen.findByRole("link")).toHaveAttribute(
    "href",
    "/belajar/kelas/6",
  );
  expect(api.query).not.toHaveBeenCalledWith("view=catalog");
});
it("loads recommendations on demand and skips missing prices", async () => {
  api.query
    .mockReset()
    .mockResolvedValueOnce({ grants: [], progress: [] })
    .mockResolvedValueOnce({
      products: [
        {
          id: 7,
          title: "Bisnis lama",
          slug: "lama",
          kind: "course",
          price: null,
        },
        {
          id: 8,
          title: "Bisnis baru",
          slug: "baru",
          kind: "course",
          price: 50000,
        },
      ],
    });
  render(<ReadingSuggestion title="Bisnis" product={5} />);
  expect(api.query).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText(/Kelas yang sesuai/));
  expect(await screen.findByText("Bisnis baru")).toBeInTheDocument();
  expect(screen.queryByText("Bisnis lama")).not.toBeInTheDocument();
});
