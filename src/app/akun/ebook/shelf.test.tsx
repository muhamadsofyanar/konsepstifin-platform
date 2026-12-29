// @vitest-environment jsdom
import { afterEach, it, expect, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Shelf from "./shelf";
import { validChoice, typeMatches } from "@/lib/reading-choice";
import { practiceFor } from "@/lib/practice20";
import lessons from "@/lib/practice20.json";
const action = vi.hoisted(() => vi.fn());
vi.mock("../../belajar/ui", () => ({ action }));
const book = {
  id: 8,
  title: "Thinking (Ti)",
  owned: false,
  price: 0,
  cover: "",
  slug: "thinking",
};
const contact = { name: "Peserta", phone: "08123456789" };
afterEach(() => {
  cleanup();
  action.mockReset();
});
it("matches actual type codes only and validates preferences", () => {
  expect(typeMatches("Insting (In)", "Ti")).toBe(false);
  expect(typeMatches("Thinking (Ti)", " ti ")).toBe(true);
  expect(validChoice("", "")).toBe(true);
  expect(validChoice("Bandung", "XX")).toBe(false);
});
it("opens owned books without placing a second order", () => {
  render(<Shelf books={[{ ...book, owned: true }]} preference="Ti" />);
  expect(screen.getByText(/Baca ebook/).getAttribute("href")).toBe(
    "/belajar/kelas/8",
  );
  expect(screen.queryByText(/Aktifkan gratis/)).toBeNull();
});
it("uses free activation with price guard and provides fallback on error", async () => {
  action.mockRejectedValueOnce(new Error("Harga berubah"));
  render(<Shelf books={[book]} preference="Ti" contact={contact} />);
  await userEvent.click(screen.getByText(/Aktifkan gratis/));
  expect(action).toHaveBeenCalledWith(
    expect.objectContaining({
      expectedPrice: 0,
      quickFree: true,
      productId: 8,
    }),
  );
  expect((await screen.findByRole("alert")).textContent).toBe("Harga berubah");
});
it("covers all audited courses with distinct exercises", () => {
  expect(new Set(Object.values(lessons).map((l) => l.work)).size).toBe(43);
  expect(practiceFor("Dasar STIFIn")).toBeTruthy();
  expect(practiceFor("constructor")).toBeNull();
});

it("opens the free selection from member home without hiding the full catalogue permanently", async () => {
  render(<Shelf freeOnly books={[book, { ...book, id: 9, price: 10000, title: "Buku tambahan" }]} preference="" />);
  const filter = screen.getByLabelText("Filter ebook");
  expect(filter).toHaveValue("free");
  expect(screen.queryByText("Buku tambahan")).toBeNull();
  await userEvent.selectOptions(filter, "all");
  expect(screen.getByText("Buku tambahan")).toBeInTheDocument();
});
it('limits a long shelf, loads more, then narrows it to owned books',async()=>{
 const books=Array.from({length:15},(_,i)=>({...book,id:i+1,title:'Bacaan '+i,slug:'book-'+i,owned:i===1}));
 render(<Shelf books={books} preference="" />);
 expect(screen.queryByText('Bacaan 14')).toBeNull();
 await userEvent.click(screen.getByText('Lihat buku lainnya'));
 expect(screen.getByText('Bacaan 14')).toBeVisible();
 await userEvent.click(screen.getByRole('button',{name:/Buku saya · 1/}));
 expect(screen.queryByText('Bacaan 14')).toBeNull();
 expect(screen.getByText('Bacaan 1')).toBeVisible();
});
