import Link from 'next/link';
import AlternativeLogin from '../alternative-login';
import {methods} from '@/lib/identity/alternative';
export default function Recovery(){
 return <main className="ks-connect"><Link href="/akun/login">← Kembali ke login</Link>
 <h1>Pulihkan akun</h1>
 {methods().wa&&<><p>Gunakan nomor login WhatsApp yang sudah terhubung. Setelah kata sandi diganti, semua sesi lama akan berakhir.</p>
 <AlternativeLogin options={{wa:true,google:false}} intent="reset" next="/akun/login"/></>}
 <p>Nomor tidak tersedia atau Anda memakai akun admin? <Link href="/kontak#pemulihan-akun">Minta bantuan verifikasi</Link>.</p></main>;
}
