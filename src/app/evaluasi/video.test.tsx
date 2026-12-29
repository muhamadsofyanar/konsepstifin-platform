// @vitest-environment jsdom
import {cleanup,render,screen} from '@testing-library/react';
import {it,afterEach,vi,expect} from 'vitest';
import Resource,{Video} from './video';
afterEach(()=>{cleanup();vi.unstubAllGlobals()});
it('keeps the origin policy on a real lesson embed',()=>{
 render(<Video video="abcdefghijk" temporary={false}/>);
 expect(screen.getByTitle('Video pembelajaran')).toHaveAttribute('referrerpolicy','strict-origin-when-cross-origin');
});
it('keeps the lesson objective without showing a temporary player to members',async()=>{
 vi.stubGlobal('fetch',vi.fn(async()=>Response.json({video:'abcdefghijk',temporary:true,objective:'Latihan singkat',books:[]})));
 render(<Resource p={1} l={2} show/>);
 await screen.findByText('Latihan singkat');
 expect(document.querySelector('iframe')).toBeNull();
});
