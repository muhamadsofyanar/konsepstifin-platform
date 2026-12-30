// @vitest-environment jsdom
import {cleanup,render,screen,fireEvent} from '@testing-library/react';
import {afterEach,it,expect,vi} from 'vitest';
import SeriesEditor from './series-editor';
afterEach(()=>{cleanup();vi.unstubAllGlobals()});
it('selects segment and day, keeps edits isolated and does not send requests',()=>{
 const fetcher=vi.fn();vi.stubGlobal('fetch',fetcher);render(<SeriesEditor/>);
 expect((screen.getByLabelText('Subjek') as HTMLTextAreaElement).value).toBe('Kenali kebiasaan belajar Anda');
 fireEvent.change(screen.getByLabelText('Subjek'),{target:{value:'Draf uji'}});
 fireEvent.click(screen.getByRole('button',{name:'Pembeli lunas · 95073'}));
 expect((screen.getByLabelText('Subjek') as HTMLTextAreaElement).value).not.toBe('Draf uji');
 fireEvent.click(screen.getByRole('button',{name:'Hari 30'}));expect((screen.getByLabelText('Subjek') as HTMLTextAreaElement).value).toBe('Susun agenda belajar bulan depan');
 fireEvent.click(screen.getByRole('button',{name:'Member baru · 96087'}));expect((screen.getByLabelText('Subjek') as HTMLTextAreaElement).value).toBe('Draf uji');
 fireEvent.click(screen.getByRole('button',{name:'Pulihkan draf'}));expect((screen.getByLabelText('Subjek') as HTMLTextAreaElement).value).toBe('Kenali kebiasaan belajar Anda');
 expect(fetcher).not.toHaveBeenCalled();expect(screen.getByTitle('Pratinjau email seri edukasi').getAttribute('sandbox')).toBe('');
});
it("shows the shared final month and keeps the draft editor offline",()=>{
 const fetcher=vi.fn();vi.stubGlobal("fetch",fetcher);render(<SeriesEditor/>);
 fireEvent.click(screen.getByRole("button",{name:"Hari 90"}));
 expect(screen.getByLabelText("Subjek")).toHaveValue("Terima kasih sudah belajar bersama kami");
 expect(screen.getByText(/Email 20 dari 20/)).toBeVisible();
 expect(fetcher).not.toHaveBeenCalled();
});
