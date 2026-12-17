// @vitest-environment jsdom
import {render,screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {expect,it} from 'vitest';
import CampaignLinks from './campaign-links';
it('builds only fixed public destination links and rejects invalid campaign tags',async()=>{
 const user=userEvent.setup();render(<CampaignLinks/>);
 const field=screen.getByRole('textbox',{name:'Tautan kampanye'});
 expect(field).toHaveValue('https://konsepstifin.com/tes-stifin?utm_source=whatsapp&utm_medium=social&utm_campaign=edukasi-stifin');
 await user.selectOptions(screen.getByLabelText('Tujuan'),'promotor');
 await user.selectOptions(screen.getByLabelText('Saluran'),'email');
 expect(field).toHaveValue('https://konsepstifin.com/jadi-promotor?utm_source=email&utm_medium=email&utm_campaign=edukasi-stifin');
 const input=screen.getByLabelText('Nama kampanye');
 await user.clear(input);await user.type(input,'private@example.com');
 expect(screen.getByRole('alert')).toBeInTheDocument();expect(screen.queryByRole('textbox',{name:'Tautan kampanye'})).toBeNull();
});
