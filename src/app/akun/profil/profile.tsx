'use client';
import Preferences from '../components/preferences';
import {useEffect,useState} from 'react';
import {useRouter} from 'next/navigation';
export default function Profile({initial:r,email,enabled,partner}:{initial:Record<string,unknown>;email:string;enabled:boolean;partner:boolean}){
 const router=useRouter(),[busy,setBusy]=useState(false),[message,setMessage]=useState('');
 const fields=[['Nama',r.display_name],['WhatsApp',r.whatsapp_phone],...(r.region_ready?[['Provinsi',r.province],['Kota',r.city]]:[])];
 const suggestion=r.suggestion as {name:string,phone:string}|null;
 const [name,setName]=useState(String(r.display_name??'')),[phone,setPhone]=useState(String(r.whatsapp_phone||r.phone||r.servicePhone||''));
 const [picture,preview]=useState("");
 useEffect(()=>()=>{if(picture)URL.revokeObjectURL(picture)},[picture]);
 const nickname=name.trim().split(/\s+/)[0].slice(0,40);
 const missing=fields.filter(a=>!String(a[1]??'').trim());
 return <form className="ks-profile-form" onSubmit={async e=>{
  e.preventDefault();if(busy)return;
  const form=e.currentTarget,body=new FormData(form);
  setBusy(true);setMessage('');
  try{const res=await fetch('/api/account/profile',{method:'POST',body});const data=await res.json();
   setMessage(data.message);if(res.ok){const photo=form.elements.namedItem('photo');if(photo instanceof HTMLInputElement)photo.value='';preview('');router.refresh()}
  }catch{setMessage('Koneksi terputus. Periksa kembali profil Anda.')}finally{setBusy(false)}
 }}>
 <div className="ks-identity">{picture||r.avatar?<RcImage unoptimized src={picture||String(r.avatar)} alt="Foto profil" width={76} height={76}/>:<b>{(String(name||email)||'A')[0].toUpperCase()}</b>}<div><strong>{nickname?"Halo, "+nickname+"!":"Profil Anda"}</strong><br/><span>{email}</span></div></div>
 <div><strong>Kelengkapan profil tersimpan · {fields.length-missing.length}/{fields.length}</strong><progress style={{display:'block',width:'100%'}} max={fields.length} value={fields.length-missing.length}/>{missing.length?'Lengkapi '+missing.map(a=>a[0]).join(', '):'Data dasar lengkap'}</div>
 {suggestion&&(!name.trim()||!phone.trim())&&<div><button type="button" onClick={()=>{if(!name.trim())setName(suggestion.name);if(!phone.trim())setPhone(suggestion.phone);setMessage('Periksa nama dan nomor sebelum menyimpan.')}}>Isi kolom kosong dari pesanan terakhir</button><small>Gunakan hanya bila data pembeli adalah milik Anda.</small></div>}
  <label>Nama tampilan<input name="name" autoComplete="name" value={name} onChange={e=>setName(e.target.value)} maxLength={120}/></label><small>Nama pertama dipakai untuk menyapa Anda di beranda.</small>
 <label>WhatsApp untuk kontak<input type="tel" name="phone" autoComplete="tel" value={phone} onChange={e=>setPhone(e.target.value)}/></label>
 {r.region_ready===true&&<><label>Provinsi<input name="province" maxLength={100} autoComplete="address-level1" defaultValue={String(r.province??'')}/></label><label>Kabupaten atau kota<input name="city" autoComplete="address-level2" maxLength={100} defaultValue={String(r.city??'')}/></label></>}
 {r.preferences_ready===true&&<Preferences district={String(r.district??'')} choice={String(r.reading_type??'')}/>}
 {r.extra_ready===true&&<><input type="hidden" name="extraFields" value="1"/><label>Foto profil · Maksimal 2 MB<input name="photo" type="file" onChange={e=>{
 const file=e.target.files?.[0];
 if(!file){preview("");return}
 if(file.size>2*1024*1024||!["image/jpeg","image/webp","image/png"].includes(file.type)){e.target.value="";preview("");setMessage("Pilih gambar JPG, PNG atau WebP hingga 2 MB.");return}
 preview(URL.createObjectURL(file));setMessage("Pratinjau foto. Simpan profil untuk memakainya.");
 }} accept="image/jpeg,image/png,image/webp"/></label>
 {!!r.avatar&&!picture&&<label><input type="checkbox" name="remove"/> Hapus foto</label>}</>}
 {r.extra_ready===true&&<label>Biodata singkat<textarea name="bio" rows={3} maxLength={300} defaultValue={String(r.bio??'')}/></label>}
 <small>Perubahan kontak tidak mengganti nomor masuk atau pemulihan.</small>
 {r.extra_ready===true&&partner&&<label>Target pendaftaran referral kumulatif<input name="target" type="number" min={1} max={1000000} defaultValue={String(r.referral_target??'')}/></label>}
 {!!r.serviceReady&&(enabled||!!r.servicePhone)&&<label><input type="hidden" name="serviceOption" value="1"/><input type="checkbox" name="serviceAlerts" defaultChecked={!!r.servicePhone}/> Kirim konfirmasi akun baru, pengingat tagihan dan jadwal, serta pemberitahuan prospek promotor melalui WhatsApp tertaut. Dapat dinonaktifkan kapan saja.</label>}
 {!!r.learningReady&&(enabled||!!r.phone)&&<label><input type="hidden" name="learningOption" value="1"/><input type="checkbox" name="alerts" defaultChecked={!!r.phone}/> Kirim pemberitahuan aktivasi dan pengingat masa akses ke nomor WhatsApp tertaut{r.phone?' ('+String(r.phone)+')':''}.</label>}
 <button disabled={busy}>{busy?'Menyimpan…':'Simpan profil'}</button><p role="status">{message}</p>{message==='Profil tersimpan.'&&<a href="/akun/ebook">Buka rak buku →</a>}</form>;
}

import RcImage from 'next/image';
