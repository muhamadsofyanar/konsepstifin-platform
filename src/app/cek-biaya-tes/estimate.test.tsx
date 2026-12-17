// @vitest-environment jsdom
import {render,screen,fireEvent,cleanup} from '@testing-library/react';import {it,expect,vi,afterEach} from 'vitest';import Estimate from './estimate';
<<<<<<< HEAD
vi.mock('../public-interest-action',()=>({default:({label,initialNotes}:{label:string;initialNotes:string})=><button>{label}: {initialNotes}</button>}));
=======
vi.mock('../public-interest-action',()=>({default:({label,initialNotes}:any)=><button>{label}: {initialNotes}</button>}));
>>>>>>> 148fa8c22877880666e1c9203d6b390a77f50a6b
afterEach(cleanup);
it('recommends only exact capacity with editable lead note, groups request quote',()=>{
 render(<Estimate offers={[{key:'tesPersonal',title:'Personal',count:1,price:650000},{key:'paketKeluarga',title:'Family',count:4,price:1650000,scheme:'family-3-1'}]}/>);
 expect(screen.getByText('Personal')).toBeTruthy();fireEvent.change(screen.getByLabelText('Jumlah calon peserta'),{target:{value:'4'}});
 expect(screen.getByText('Family')).toBeTruthy();expect(screen.getByRole('button',{name:/Ajukan jadwal: Jumlah peserta yang direncanakan: 4/})).toBeTruthy();
 fireEvent.change(screen.getByLabelText('Jumlah calon peserta'),{target:{value:'3'}});expect(screen.getByText('Belum ada paket dengan jumlah tepat')).toBeTruthy();
 fireEvent.click(screen.getByRole('button',{name:'Sekolah / komunitas'}));expect(screen.getByText('Minta penawaran kelompok')).toBeTruthy();
});
