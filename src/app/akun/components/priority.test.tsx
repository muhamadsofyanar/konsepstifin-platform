// @vitest-environment jsdom
import { afterEach, it, expect, vi } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { Priority, PrioritySettings, PromoterFocus } from './priority';
import { permitted, promoterPriority } from '@/lib/priority';
afterEach(()=>{cleanup();vi.unstubAllGlobals()});
it('routes overlapping contacts to due first, then new, agenda or fallback',()=>{
  expect(promoterPriority({due:2,fresh:4})).toBe('promoter_due');
  expect(promoterPriority({due:0,fresh:4})).toBe('promoter_new');
  expect(promoterPriority({due:0,fresh:0})).toBe('promoter_agenda');
  expect(promoterPriority(null)).toBe('promoter_contacts');
  render(<PromoterFocus pipeline={{due:2,fresh:4}}/>);
  expect(screen.getByRole('link',{name:'Tindak lanjuti'})).toHaveAttribute('href','/akun?ruang=pribadi&kontak=due#my-leads');
  expect(screen.queryByRole('checkbox')).toBeNull();
});
it('limits action names to the current role',()=>{
  expect(permitted('branch_review',['member'])).toBe(false);
  expect(permitted('branch_coach',['branch_manager'])).toBe(true);
  expect(permitted('promoter_due',['affiliate'])).toBe(false);
  expect(permitted('constructor',['member'])).toBe(false);
});
it('sends one event after explicit opt-in without sending the title, href or counts',()=>{
  const send=vi.fn().mockResolvedValue({});vi.stubGlobal('fetch',send);
  render(<PrioritySettings enabled><Priority label="Fokus cabang" action="branch_review" title="17 pengajuan" detail="Cabang contoh" href="#private" cta="Periksa" /></PrioritySettings>);
  const link=screen.getByRole('link');
  link.addEventListener('click',e=>e.preventDefault());
  fireEvent.click(link); expect(send).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('checkbox'));
  fireEvent.click(link); fireEvent.click(link);
  expect(send).toHaveBeenCalledTimes(1);
  expect(JSON.parse(send.mock.calls[0][1].body)).toEqual({action:'branch_review',consent:true});
});
