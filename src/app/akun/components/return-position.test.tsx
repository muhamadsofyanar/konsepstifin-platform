// @vitest-environment jsdom
import Link from "next/link";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { useReturnPosition } from "./return-position";

function List({owner}:{owner:string}) {
  const [q,set] = useState("");
  const remember = useReturnPosition(owner,true,{q},data=>set(data.q));
  return <div onClickCapture={remember}>
    <input value={q} onChange={e=>set(e.target.value)}/>
    <Link href="/belajar/kelas/9" onClick={e=>e.preventDefault()}>Buka</Link>
  </div>;
}
afterEach(()=>{cleanup();vi.unstubAllGlobals();history.replaceState(null,"","/")});
it("restores the same member's filter and offset only on the original list",async()=>{
  const scroll=vi.fn();
  vi.stubGlobal("scrollTo",scroll);
  vi.stubGlobal("scrollY",421);
  history.replaceState(null,"","/belajar");
  render(<List owner="one"/>);
  fireEvent.change(screen.getByRole("textbox"),{target:{value:"karier"}});
  fireEvent.click(screen.getByText("Buka"));
  cleanup();
  history.replaceState(null,"","/belajar?tab=classes");
  render(<List owner="two"/>);
  expect(screen.getByRole("textbox")).toHaveValue("");
  cleanup();
  render(<List owner="one"/>);
  await waitFor(()=>expect(scroll).toHaveBeenCalledWith(expect.objectContaining({top:421})));
  expect(screen.getByRole("textbox")).toHaveValue("karier");
});
