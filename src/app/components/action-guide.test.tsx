// @vitest-environment jsdom
import {afterEach,it,expect} from 'vitest';
import {cleanup,render,screen,fireEvent} from '@testing-library/react';
import {ActionGuide} from './action-guide';
afterEach(cleanup);
for(const family of [true,false])it('Tujuan keluarga sesuai promo '+family,()=>{
 render(<ActionGuide mode="test" family={family}/>);
 fireEvent.click(screen.getByText('Keluarga'));
 expect(screen.getByRole('link').getAttribute('href')).toBe(family?'#promo-family':'#layanan');
});
it('Tahapan calon promotor',()=>{
 render(<ActionGuide mode="partner"/>);
 fireEvent.click(screen.getByText('Sudah tes'));
 expect(screen.getByRole('link').getAttribute('href')).toBe('#tahapan');
});
it('Pesan alumni',()=>{
 render(<ActionGuide mode="kit"/>);
 fireEvent.click(screen.getByText('Alumni'));
 expect(screen.getByText(/kebiasaan apa/)).toBeTruthy();
});
