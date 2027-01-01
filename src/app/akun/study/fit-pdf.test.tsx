// @vitest-environment jsdom
import { it, expect, vi, afterEach } from "vitest";
import {
  render,
  screen,
  cleanup,
  fireEvent,
  waitFor,
} from "@testing-library/react";
import Reader from "./reader";
import { FitPdf } from "./fit-pdf";
import { getDocument } from "unpdf/pdfjs";
vi.mock("unpdf/pdfjs", () => ({ getDocument: vi.fn() }));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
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
  expect(change).not.toHaveBeenCalled();
  const jump = screen.getByRole("spinbutton", {name:/Halaman/});
  expect(jump).toHaveValue(2);
  fireEvent.click(screen.getByRole("button",{name:"Buka"}));
  expect(screen.getByLabelText("Halaman sebelumnya")).toBeEnabled();
  fireEvent.change(jump,{target:{value:3}});
  fireEvent.submit(jump.closest("form")!);
  expect(change).not.toHaveBeenCalled();
  fireEvent.change(jump,{target:{value:2}});
  fireEvent.click(screen.getByLabelText("Perbesar halaman"));
  expect(screen.getByLabelText("Demo · halaman 2")).toHaveStyle({
    width: "125%",
  });
  fireEvent.click(screen.getByLabelText("Kembali ke lebar layar"));
  expect(screen.getByLabelText("Demo · halaman 2")).toHaveStyle({
    width: "100%",
  });
  expect(getPage).toHaveBeenCalledWith(2);
  expect(screen.getByLabelText("Halaman berikutnya")).toBeDisabled();
  const viewport = screen.getByLabelText("Demo · halaman 2").parentElement!;
  const swipe = () => {
    fireEvent.touchStart(viewport, {
      touches: [{ clientX: 40, clientY: 120 }],
    });
    fireEvent.touchEnd(viewport, {
      touches: [],
      changedTouches: [{ clientX: 155, clientY: 130 }],
    });
  };
  fireEvent.click(screen.getByLabelText("Perbesar halaman"));
  swipe();
  expect(change).not.toHaveBeenCalled();
  fireEvent.click(screen.getByLabelText("Kembali ke lebar layar"));
  swipe();
  await waitFor(() =>
    expect(screen.getByLabelText("Halaman berikutnya")).toBeEnabled(),
  );
  expect(change).toHaveBeenCalledWith("1");
  expect(paint).toHaveBeenCalledTimes(2);
  fireEvent.change(screen.getByRole("spinbutton"),{target:{value:2}});
  fireEvent.click(screen.getByRole("button",{name:"Buka"}));
  await waitFor(()=>expect(change).toHaveBeenLastCalledWith("2"));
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
    "Halaman belum bisa ditampilkan",
  );
});
it("saves a rendered page and resumes there on the next visit", async () => {
  const pages: string[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (_url: string, init: RequestInit) => {
      if (init.method === "PUT") {
        const mark = JSON.parse(String(init.body));
        if (mark.kind === "page") pages.push(mark.value);
        return Response.json({ saved: true });
      }
      return Response.json({
        marks: pages.length
          ? [{ kind: "page", target: "7", value: pages.at(-1) }]
          : [],
      });
    }),
  );
  vi.mocked(getDocument).mockImplementation(
    () =>
      ({
        promise: Promise.resolve({
          numPages: 3,
          getPage: async () => ({
            getViewport: () => ({ width: 600, height: 800 }),
            render: () => ({ promise: Promise.resolve(), cancel: vi.fn() }),
          }),
        }),
        destroy: async () => {},
      }) as unknown as ReturnType<typeof getDocument>,
  );
  const open = async () => {
    const view = render(
      <Reader product={5} lesson={7} ebook pdf title="Buku uji" />,
    );

    return view;
  };
  const view = await open();
  await waitFor(() =>
    expect(screen.getByLabelText("Halaman berikutnya")).toBeEnabled(),
  );
  fireEvent.click(screen.getByLabelText("Halaman berikutnya"));
  await screen.findByText("Halaman 2 tersimpan.");
  view.unmount();
  await open();
  expect(
    await screen.findByLabelText("Buku uji · halaman 2"),
  ).toBeInTheDocument();
  expect(pages).toEqual(["2"]);
});

it("retries the actual rendered page without claiming a failed save", async () => {
  let attempts = 0;
  vi.stubGlobal("fetch",vi.fn(async (_url:string, init:RequestInit)=>{
    if(init.method !== "PUT")return Response.json({marks:[]});
    const mark=JSON.parse(String(init.body));
    return Response.json({saved:mark.kind!=="page" || ++attempts>1});
  }));
  vi.mocked(getDocument).mockReturnValueOnce({
    promise:Promise.resolve({numPages:3,getPage:async()=>({
      getViewport:()=>({width:600,height:800}),
      render:()=>({promise:Promise.resolve(),cancel:vi.fn()}),
    })}),destroy:async()=>{},
  } as unknown as ReturnType<typeof getDocument>);
  render(<Reader product={5} lesson={7} ebook pdf title="Buku uji"/>);
  await waitFor(()=>expect(screen.getByLabelText("Halaman berikutnya")).toBeEnabled());
  fireEvent.click(screen.getByLabelText("Halaman berikutnya"));
  fireEvent.click(await screen.findByText("Coba simpan lagi"));
  expect(await screen.findByText("Halaman 2 tersimpan.")).toBeVisible();
  expect(attempts).toBe(2);
});

it("finishes only the newest queued page after leaving the reader", async () => {
  const { renderHook, act } = await import("@testing-library/react");
  const { useMarks } = await import("./use-marks");
  let release!: () => void;
  const held = new Promise<void>(resolve => {release = resolve});
  const pages: string[] = [];
  vi.stubGlobal("fetch",vi.fn(async (_url:string,init:RequestInit) => {
    if(init.method!=="PUT") return Response.json({marks:[]});
    const mark=JSON.parse(String(init.body));
    if(mark.kind==="read") await held;
    else if(init.keepalive) pages.push(mark.value);
    return Response.json({saved:true});
  }));
  const {result,unmount}=renderHook(()=>useMarks(7));
  await waitFor(()=>expect(result.current.state).toBe("ready"));
  const save=result.current.save;
  let writes!: Promise<boolean[]>;
  act(()=>{writes=Promise.all([save("read",5,"1"),save("page",7,"2"),save("page",7,"3")]);});
  unmount();
  release();
  expect(await writes).toEqual([true,false,true]);
  expect(pages).toEqual(["3"]);
});
