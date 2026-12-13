// @vitest-environment jsdom
import {it,expect,vi,afterEach} from 'vitest';
import {render,screen,cleanup} from '@testing-library/react';
import StudyHub from '@/app/akun/components/study-hub';
afterEach(()=>{cleanup();vi.unstubAllGlobals()});
function setup(promoter=false){
 const grants=[
  {title:'Dasar komunikasi',kind:'course',product_id:8,last_lesson_id:21,status:'active',required_lessons:[20,21]},
  {title:'Belajar bersama',kind:'ebook',product_id:9,status:'active'},
  {title:'Kelas lama',product_id:10,status:'active',expires_at:'2001-01-01'},
  {title:'Kelas nonaktif',product_id:11,status:'revoked'}
 ];
 vi.stubGlobal('fetch',vi.fn(async()=>({ok:true,status:200,json:async()=>({grants,progress:[{product_id:8,lesson_id:20}]})})));
 render(<StudyHub promoter={promoter}/>);
}
it('resumes an active course and excludes expired and revoked products',async()=>{
 setup();
 expect(await screen.findByRole('link',{name:/Dasar komunikasi/})).toHaveAttribute('href','/belajar/kelas/8?materi=21');
 expect(screen.getByRole('progressbar')).toHaveAttribute('value','1');
 expect(screen.queryByText('Kelas lama')).toBeNull();
 expect(screen.queryByText('Kelas nonaktif')).toBeNull();
 expect(screen.queryByText('Komisi')).toBeNull();
});
it('keeps promoter tools separate from the library',async()=>{
 setup(true);
 expect(await screen.findByText('Baca buku →')).toBeVisible();
 expect(screen.getByText('Kontak saya')).toHaveAttribute('href','#my-leads');
 expect(screen.getByText('Komisi')).toHaveAttribute('href','/akun/mitra?tab=commissions');
});
