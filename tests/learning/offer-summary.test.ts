import { expect, it } from 'vitest';
import { digitalOffer, promoDate } from '@/lib/offer-summary';
it('shows actual course counts and durations',()=>{
 expect(digitalOffer('course',30,7)).toEqual(['E-course','7 materi pembelajaran','Akses 30 hari']);
 expect(digitalOffer('course',null,0).join(' ')).not.toMatch(/0 materi|tanpa batas/);
});
it('distinguishes delivery methods',()=>{
 expect(digitalOffer('ebook',0,0)[1]).toContain('Unduh');
 for(const kind of ['consultation','webinar']) expect(digitalOffer(kind,0,0)[1]).toContain('jadwal');
 expect(digitalOffer('bundle',0,0)[0]).toBe('Paket kelas');
});
it('keeps dates in WIB',()=>expect(promoDate('2026-12-31')).toBe('31 Desember 2026'));
