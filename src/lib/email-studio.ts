export const keys=['member','free','order','paid'] as const;
export type Key=typeof keys[number];
export type Letter={subject:string;title:string;body:string;cta:string};
export const titles:Record<Key,string>={member:'Member baru',free:'Produk gratis',order:'Semua pemesan',paid:'Pembeli lunas'};
export const target:Record<Key,string>={member:'/belajar',free:'/belajar?tab=classes',order:'/belajar?tab=orders',paid:'/belajar?tab=classes'};
export const service:Record<Key,Letter>={
 member:{subject:'Selamat datang di STIFIn Mulia! Akun Anda sudah siap',title:'Mari mulai belajar',body:'Terima kasih sudah membuat akun di KonsepSTIFIn.com. Anda bisa masuk dengan metode yang dipakai saat mendaftar.\n\nUntuk memulai, buka katalog dan pilih materi berlabel Gratis. Setelah Anda mengaktifkan akses, materi akan tersimpan di menu Akses saya.\n\nJika Anda tidak membuat akun ini, hubungi kami agar kami dapat memeriksanya.',cta:'Buka ruang belajar'},
 free:{subject:'Akses gratis Anda sudah aktif',title:'Materi sudah bisa dibuka',body:'Anda berhasil mengaktifkan akses tanpa biaya. Masuk dengan akun yang sama, buka Akses saya, lalu pilih judul yang baru Anda aktifkan.\n\nBelum sempat belajar sekarang? Simpan email ini agar Anda mudah kembali ke kelas. Perhatikan masa akses yang tertera pada produk.',cta:'Buka materi saya'},
 order:{subject:'Pesanan Anda tercatat di KonsepSTIFIn',title:'Periksa rincian pesanan',body:'Pesanan Anda sudah kami catat. Buka menu Pembelian untuk melihat produk, jumlah tagihan dan status pembayaran terbaru.\n\nJika status masih menunggu pembayaran, ikuti petunjuk pada pesanan tersebut. Jika sudah membayar, jangan membuat pesanan baru atau membayar dua kali.\n\nPerlu bantuan? Sertakan nomor pesanan saat menghubungi kami. Jangan kirim kata sandi atau kode OTP.',cta:'Periksa pembelian'},
 paid:{subject:'Pembayaran diterima, akses belajar Anda aktif',title:'Selamat belajar!',body:'Terima kasih. Pembayaran Anda sudah tercatat dan akses belajar telah aktif.\n\nBuka Akses saya dengan akun yang digunakan saat membeli. Pilih produk untuk melihat materi dan masa aksesnya. Bukti pembayaran dapat dikirim secara terpisah.\n\nJika produk belum terlihat, periksa alamat email akun Anda dan hubungi kami dengan nomor pesanan.',cta:'Buka produk saya'}
};
export const education:Record<Key,Letter>={
 member:{subject:'Apa yang ingin Anda pahami tentang diri sendiri?',title:'Mulai dari satu pertanyaan',body:'Kapan terakhir kali Anda merasa mudah mempelajari sesuatu? Mungkin saat melihat contoh, mencoba langsung, atau membahasnya bersama teman.\n\nTuliskan apa yang membantu Anda saat itu. Lalu ingat satu pengalaman ketika cara yang sama kurang berhasil. Apa yang berbeda?\n\nBawa kedua pengalaman itu saat mengenal konsep STIFIn. Anda bisa membandingkan isi materi dengan pengalaman sendiri tanpa terburu-buru memberi label.',cta:'Pilih materi pertama'},
 free:{subject:'Coba satu latihan kecil setelah membaca materi gratis',title:'Dari bacaan ke kebiasaan',body:'Pilih satu gagasan dari materi yang baru Anda buka. Cobalah dalam satu kegiatan di rumah.\n\nMisalnya, saat mendampingi anak merapikan tas, tunjukkan urutannya satu kali. Besok, ajak ia menyebutkan urutannya sendiri. Bagian mana yang masih perlu dibantu?\n\nCatat apa yang berubah dan tanyakan cara mana yang lebih nyaman baginya. Anda bisa membawa catatan ini saat membuka materi berikutnya.',cta:'Lanjutkan belajar'},
 order:{subject:'Sebelum mulai belajar, tentukan satu tujuan kecil',title:'Apa yang ingin Anda coba?',body:'Saat memilih materi, kita sering punya tujuan besar seperti ingin lebih memahami keluarga. Agar mudah dipraktikkan, ubah tujuan itu menjadi satu tindakan yang bisa diamati.\n\nMisalnya, “Pekan ini saya akan mendengarkan cerita anak sampai selesai sebelum memberi saran.” Setelah tiga hari, tanyakan apakah ia merasa lebih didengar.\n\nEmail ini adalah latihan mandiri. Status pesanan Anda dapat diperiksa di menu Pembelian, termasuk jika Anda sudah membayar.',cta:'Buka menu Pembelian'},
 paid:{subject:'Sudah sempat mencoba satu hal dari kelas Anda?',title:'Luangkan sepuluh menit',body:'Pilih satu bagian kelas yang berhubungan dengan tantangan Anda minggu ini. Setelah membacanya, tutup materi dan jelaskan kembali idenya dengan kata-kata sendiri.\n\nSekarang isi tiga kalimat ini.\nSaya baru memahami …\nSaya ingin mencoba …\nSaya akan mengecek hasilnya pada …\n\nSimpan catatan itu. Saat kembali ke kelas, lihat apakah ada bagian yang perlu Anda pelajari lagi.',cta:'Kembali ke kelas'}
};
export const delays={member:24,free:24,order:12,paid:72};
export function validLetter(x:unknown):x is Letter{
 if(!x||typeof x!=='object')return false;
 const a=x as Record<string,unknown>;
 return (['subject','title','body','cta'] as const).every(k=>{
 const s=a[k];return typeof s==='string'&&s.trim().length>0&&s.length<={subject:150,title:110,body:3500,cta:60}[k]&&!/[\u0000-\u0009\u000b-\u001f]/.test(s)&&(k==='body'||!s.includes('\n'));
 });
}
const esc=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
export function renderLetter(key:Key,x:Letter,marketing=false,detail=''){
 const url='https://konsepstifin.com'+target[key];
 const paragraphs=x.body.split(/\n\n+/).map(p=>'<p style="margin:0 0 17px">'+esc(p).replaceAll('\n','<br>')+'</p>').join('');
 return `<div lang="id" style="background:#edf3f0;padding:16px 0">
<table role="presentation" width="100%" align="center" cellpadding="0" cellspacing="0" style="width:100%;max-width:650px;background:#fff;font:16px/26px Arial,sans-serif;color:#243e35;word-break:break-word">
<tr><td colspan="3"><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td width="60%" bgcolor="#043F2B" height="5"></td><td width="25%" bgcolor="#527FA3"></td><td bgcolor="#B94A48"></td></tr></table></td></tr>
<tr><td colspan="3" style="padding:20px 6%;font:bold 24px Arial;color:#043F2B">STIFIn Mulia</td></tr>
<tr><td colspan="3" align="center" bgcolor="#043F2B" style="padding:30px 6%;color:#fff"><div style="font:bold 12px Arial;letter-spacing:2px;color:#d3eae0">${marketing?'CATATAN BELAJAR':'KONSEPSTIFIN.COM'}</div><h1 style="font:bold 30px/37px Georgia,serif;margin:12px 0 0">${esc(x.title)}</h1></td></tr>
<tr><td colspan="3" style="padding:24px 6%"><p style="margin:0 0 16px">Assalamu’alaikum warahmatullahi wabarakatuh.</p>
${detail?'<p style="background:#eff6f2;padding:12px;border-left:4px solid #527FA3">'+esc(detail)+'</p>':''}
${paragraphs}
<table role="presentation" cellspacing="0" cellpadding="0"><tr><td bgcolor="#043F2B" style="border-radius:7px;padding:14px 20px"><a style="font:bold 16px Arial;color:white;text-decoration:none" href="${url}">${esc(x.cta)} →</a></td></tr></table>
<p style="margin:24px 0 0">Salam Sukses Mulia,<br><b style="color:#043F2B">Abu Thayyibah</b><br>Branch Manager &amp; Trainer STIFIn Mulia</p></td></tr>
<tr><td colspan="3" bgcolor="#f4f7f6" align="center" style="padding:17px 6%;font:13px/21px Arial;color:#425d53">${marketing?'Anda menerima materi ini karena menyetujui email edukasi STIFIn Mulia.':'Informasi layanan terkait aktivitas akun Anda di KonsepSTIFIn.com.'}<br><a style="color:#043F2B" href="mailto:cs@stifinmulia.com">cs@stifinmulia.com</a>${marketing?' · <a style="color:#043F2B" href="mailto:cs@stifinmulia.com?subject=Berhenti%20berlangganan">Ajukan berhenti berlangganan</a>':''}</td></tr></table></div>`;
}
