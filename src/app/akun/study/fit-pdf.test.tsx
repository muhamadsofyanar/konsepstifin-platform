// @vitest-environment jsdom
import { it, expect, vi, afterEach } from "vitest";
import {
  render,
  screen,
  cleanup,
  fireEvent,
  waitFor,
} from "@testing-library/react";
import { FitPdf } from "./fit-pdf";
import { getDocument } from "unpdf/pdfjs";
vi.mock("unpdf/pdfjs", () => ({ getDocument: vi.fn() }));
afterEach(cleanup);
it("fits one page locally, clamps stale bookmarks and reports page changes", async () => {
  const destroy = vi.fn(async () => {});
  const paint = vi.fn(() => ({ promise: Promise.resolve(), cancel: vi.fn() }));
  const getPage = vi.fn(async () => ({
    getViewport: ({ scale }: { scale: number }) => ({
      width: 600 * scale,
      height: 800 * scale,
    }),
    render: paint,
  }));
  vi.mocked(getDocument).mockReturnValueOnce({
    promise: Promise.resolve({ numPages: 2, getPage }),
    destroy,
  } as unknown as ReturnType<typeof getDocument>);
  const change = vi.fn();
  const { unmount } = render(
    <FitPdf
      file="/api/learning/files/7?view=inline"
      title="Demo"
      start={8}
      onPage={change}
    />,
  );
  await waitFor(() =>
    expect(screen.getByLabelText("Halaman sebelumnya")).toBeEnabled(),
  );
  expect(getDocument).toHaveBeenCalledWith(
    expect.objectContaining({
      url: "/api/learning/files/7?view=inline",
      isEvalSupported: false,
    }),
  );
  expect(getPage).toHaveBeenCalledWith(2);
  expect(screen.getByLabelText("Halaman berikutnya")).toBeDisabled();
  fireEvent.click(screen.getByLabelText("Halaman sebelumnya"));
  await waitFor(() =>
    expect(screen.getByLabelText("Halaman berikutnya")).toBeEnabled(),
  );
  expect(change).toHaveBeenCalledWith("1");
  expect(paint).toHaveBeenCalledTimes(2);
  unmount();
  expect(destroy).toHaveBeenCalled();
});
it("offers the original reader if rendering fails", async () => {
  vi.mocked(getDocument).mockImplementationOnce(() => {
    throw Error("bad file");
  });
  render(
    <FitPdf
      file="/api/learning/files/7?view=inline"
      title="Demo"
      start={1}
      onPage={vi.fn()}
    />,
  );
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Buka PDF di tab baru",
  );
});
