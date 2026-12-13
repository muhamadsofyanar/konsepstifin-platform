import {getAdminPrincipal} from '@/lib/admin-auth';
import {getIdentityStore} from '@/lib/identity/server';
import {redirect} from 'next/navigation';

async function change(form:FormData){
  'use server';
  const actor=await getAdminPrincipal();
  if(!actor?.roles.includes('super_admin'))redirect('/admin/login');
  const code=form.get('branch'),manager=form.get('manager'),operation=form.get('operation');
  let ok=false;
  if(typeof code==='string'&&typeof manager==='string'&&form.get('confirm')==='yes'&&(operation==='enable'||operation==='disable')){
    try {
      ok=(await getIdentityStore().officialManagers(actor.userId,{code,manager,enable:operation==='enable'})).length===1;
    } catch { ok=false; }
  }
  redirect('/admin/pengaturan?bm='+(ok?'ok':'error')+'#akses-cabang');
}

export default async function ManagerAccess({actor,status}:{actor:string,status?:string}){
 const rows=await getIdentityStore().officialManagers(actor).catch(()=>null);
 return <section className="portal-card" id="akses-cabang">
   <h2>Akses Branch Manager</h2>
   <p>Hanya akun dengan kode pengelola yang cocok dengan data resmi cabang. Menonaktifkan akses di sini hanya mencabut penugasan pada cabang tersebut.</p>
   {status==='ok'&&<p role="status">Penugasan diperbarui.</p>}
   {status==='error'&&<p role="alert">Perubahan gagal. Periksa identitas pengelola dan status akun.</p>}
   {rows===null?<p>Penugasan tidak dapat dimuat.</p>:!rows.length?<p>Belum ada pengelola yang cocok. Periksa data jaringan cabang.</p>:rows.map(row=>{
     const enabled=Boolean(row.assigned&&row.has_role);
     return <form className="portal-form" action={change} key={String(row.code)+String(enabled)}>
       <strong>{String(row.name)} · {String(row.code)} · {String(row.manager_code)}</strong>
       <p>{!row.active?'Akun nonaktif':enabled?'Akses aktif':'Akses belum aktif'}</p>
       <input type="hidden" name="branch" value={String(row.code)}/>
       <input type="hidden" name="manager" value={String(row.manager_code)}/>
       <input type="hidden" name="operation" value={enabled?'disable':'enable'}/>
       <label><input type="checkbox" name="confirm" value="yes" required/> Saya sudah memeriksa kode pengelola dan cabang.</label>
       <button disabled={!row.active&&!enabled}>{enabled?'Nonaktifkan':'Aktifkan'} akses cabang</button>
     </form>
   })}
 </section>
}
