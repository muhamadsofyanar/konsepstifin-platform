// @vitest-environment jsdom
import {afterEach,it,expect,vi} from 'vitest';
import {cleanup,render,screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Batch from './batch';
const action=vi.hoisted(()=>vi.fn());
vi.mock('../../belajar/ui',()=>({action}));
afterEach(()=>{cleanup();action.mockReset()});
async function submit(){
 render(<Batch items={[1,2,3].map(id=>({id,title:'Kelas '+id,price:1000}))} user="test" contact={{name:'Andi',phone:'628123456789'}} methods={['doit','moota']}/>);
 await userEvent.click(screen.getByRole('button'));
}
it('sends separate order keys and confirmed prices',async()=>{
 action.mockResolvedValue({paymentSetupStatus:'ready'});
 await submit();
 expect(action).toHaveBeenCalledTimes(3);
 expect(action.mock.calls[0][0]).toMatchObject({productId:1,expectedPrice:1000,gateway:'doit',cartOwner:'test'});
 expect(new Set(action.mock.calls.map(c=>c[0].key)).size).toEqual(3);
});
it('stops on a payment setup problem and points to history',async()=>{
 action.mockResolvedValueOnce({paymentSetupStatus:'ready'}).mockResolvedValueOnce({paymentSetupStatus:'needs_attention'});
 await submit();expect(action).toHaveBeenCalledTimes(2);
 expect(screen.getByRole('status').textContent).toContain('2 pesanan tercatat');
});
it('automatically uses the only configured gateway with saved participant details',async()=>{
 action.mockResolvedValue({paymentSetupStatus:'ready'});
 render(<Batch items={[{id:3,title:'Demo',price:15000}]} contact={{name:'Andi',phone:'081234567891'}} methods={['moota']} user="qa"/>);
 expect(screen.queryByRole('combobox')).toBeNull();
 await userEvent.click(screen.getByRole('button'));
 expect(action.mock.calls[0][0]).toMatchObject({gateway:'moota',name:'Andi',phone:'081234567891',preventDuplicate:true})
});
