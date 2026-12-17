import Link from 'next/link';
import {redirect} from 'next/navigation';
import {getAdminPrincipal} from '@/lib/admin-auth';
import styles from '../../../components/growth/growth.module.css';
import SeriesEditor from './series-editor';
export const dynamic='force-dynamic';
export const metadata={title:'Seri edukasi | KonsepSTIFIn',robots:{index:false,follow:false}};
export default async function EducationSeriesPage(){
 const actor=await getAdminPrincipal();
 if(!actor)redirect('/admin/login');
 if(!actor.roles.includes('super_admin'))redirect('/admin');
 return <main className="portal-page"><div className={styles.workspace}>
 <header className={styles.hero}><div><h1>Seri edukasi 30 hari</h1><p>Rangkaian lanjutan dari Catatan Belajar V32. Siapkan, tinjau, lalu salin naskah per list ke Mailketing.</p></div><Link href="/admin/pertumbuhan">Pusat pertumbuhan</Link></header>
 <SeriesEditor/>
 </div></main>
}
