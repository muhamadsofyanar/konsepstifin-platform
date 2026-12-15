// @vitest-environment jsdom
import {expect,it,vi} from 'vitest';
import {render,fireEvent,cleanup} from '@testing-library/react';
import ProductEditor from './product-editor';
it('recovers text for the same admin only and keeps copies in draft',()=>{
 sessionStorage.clear();
 const show=(owner:string)=>render(<ProductEditor owner={owner} product={{copyOf:22,state:'draft',title:'Salinan Kelas',kind:'course'}} products={[]} lessons={[]} bundleItems={[]} onDone={vi.fn()} onRefresh={vi.fn()} onCancel={vi.fn()}/>);
 const title=()=>document.querySelector<HTMLInputElement>('input[name=title]')!;
 show('one');fireEvent.change(title(),{target:{value:'Judul baru'}});cleanup();
 expect(show('two').queryByText('Pulihkan teks dan harga')).toBeNull();cleanup();
 fireEvent.click(show('one').getByText('Pulihkan teks dan harga'));
 expect(title().value).toEqual('Judul baru');
 expect(document.querySelector<HTMLSelectElement>('select[name=state]')!.disabled).toBe(true);
 cleanup();
});
