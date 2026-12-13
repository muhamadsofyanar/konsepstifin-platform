// @vitest-environment jsdom
import {afterEach,it,expect} from 'vitest';
import {render,screen,cleanup,fireEvent} from '@testing-library/react';
import {buildPromoterCampaignLink} from '../../src/app/akun/mitra/growth-center';
import Practice from '../../src/app/akun/components/practice';
afterEach(cleanup);
it('keeps the partner alias and tags the recruitment campaign',()=>{
 const href=new URL(buildPromoterCampaignLink('https://example.test/r/partner',{id:'calon-promotor',title:'Tes',destination:'/jadi-promotor',audience:'',message:'',tip:''},'whatsapp','affiliate','Kelas Desember'));
 expect(href.searchParams.get('utm_source')).toBe('affiliate');
 expect(href.pathname).toBe('/r/partner');
 expect(href.searchParams.get('to')).toBe('/jadi-promotor');
 expect(href.searchParams.get('utm_campaign')).toBe('calon-promotor-kelas-desember');
});
it('changes the practice and reading link together',()=>{
 render(<Practice/>);fireEvent.change(screen.getByLabelText('Pilih topik'),{target:{value:'2'}});
 expect(screen.getByText(/Sebelum rapat/)).toBeVisible();
 expect(screen.getByRole('link')).toHaveAttribute('href','/edukasi?kategori=Tim%20%26%20Organisasi');
});
