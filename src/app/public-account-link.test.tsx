// @vitest-environment jsdom
import {it,afterEach,expect,vi} from 'vitest';
import {cleanup,render,screen} from '@testing-library/react';
import PublicAccountLink from './public-account-link';
afterEach(()=>{cleanup();vi.unstubAllGlobals()});
it('uses one session check to replace both guest menus after login',async()=>{
 const fetcher=vi.fn(async()=>Response.json({accountType:'member'}));
 vi.stubGlobal('fetch',fetcher);
 render(<PublicAccountLink navigation={{links:[]}} compact/>);
 expect(screen.getAllByText('Daftar akun')).toHaveLength(2);
 expect(await screen.findAllByText('Ruang belajar')).toHaveLength(2);
 expect(screen.queryByText('Daftar akun')).toBeNull();
 expect(fetcher).toHaveBeenCalledTimes(1);
});
