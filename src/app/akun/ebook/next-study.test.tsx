// @vitest-environment jsdom
import {expect,it} from 'vitest';
import {fireEvent,render,screen} from '@testing-library/react';
import NextStudy from './next-study';
it('opens an owned course directly and matches the chosen topic',()=>{
 render(<NextStudy offers={[{id:2,slug:'couple',title:'Akses Couple',owned:true,price:125000},{id:3,slug:'bisnis',title:'Business & Career',owned:false,price:0}]}/>);
 fireEvent.click(screen.getByText('Komunikasi keluarga'));
 expect(screen.getByText(/Akses Couple/).getAttribute('href')).toBe('/belajar/kelas/2');
 fireEvent.click(screen.getByText('Bisnis dan karier'));
 expect(screen.queryByText(/Akses Couple/)).toBeNull();
 expect(screen.getByText(/Business & Career/).getAttribute('href')).toBe('/produk/bisnis')
});
