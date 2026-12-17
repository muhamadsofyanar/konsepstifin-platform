'use client';
import {useState} from 'react';
import {followupDraft} from '@/lib/conversion-plan';
import styles from '../../../components/growth/growth.module.css';
export default function Followup(){
 const [type,setType]=useState<'test_service'|'promoter_candidate'>('test_service'),[stage,setStage]=useState<'opening'|'scheduling'|'closing'>('opening'),[notice,setNotice]=useState('');
 const message=followupDraft(type,stage);
 return <section className={styles.card}><h2>Draf percakapan CRM</h2>
 <p className={styles.caption}>Salin sebagai bahan percakapan pribadi. Periksa izin dan kondisi terkini di CRM. Tidak mengirim WhatsApp atau email dari halaman ini.</p>
 <div className={styles.grid}><label className={styles.editor}>Jenis kebutuhan<select value={type} onChange={e=>{setType(e.target.value as typeof type);setNotice('')}}><option value="test_service">Calon klien tes</option><option value="promoter_candidate">Calon promotor</option></select></label><label className={styles.editor}>Tahap<select value={stage} onChange={e=>{setStage(e.target.value as typeof stage);setNotice('')}}><option value="opening">Respons awal</option><option value="scheduling">Konfirmasi kebutuhan</option><option value="closing">Tinjau kesediaan lanjut</option></select></label></div>
 <div className={styles.editor}><label>Pesan siap disalin<textarea readOnly rows={5} value={message}/></label></div>
 <button type="button" className={styles.primary} onClick={async()=>{try{await navigator.clipboard.writeText(message);setNotice('Disalin. Tinjau keadaan kontak sebelum mengirim.')}catch{setNotice('Salin secara manual dari kolom pesan.')}}}>Salin draf</button> <span role="status">{notice}</span>
 </section>
}
