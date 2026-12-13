export type Course={id:string;title:string;group:string;lessons:string[][];bank:(string|number)[][]}
export const sample='n8PLMLUIfi0'
export function videoId(s:string){
 try{
 const u=new URL(s)
 const id=u.hostname==='youtu.be'?u.pathname.slice(1):['youtube.com','www.youtube.com','m.youtube.com'].includes(u.hostname)?u.searchParams.get('v'):null
 return id&&/^[\w-]{11}$/.test(id)?id:null
 }catch{return null}
}
export function shuffle(n:number,previous:number[]=[]){
 const a=Array.from({length:n},(_,i)=>i)
 for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 if(n>1&&a[0]===previous[0])a.push(a.shift()!)
 return a
}
export function questions(c:Course){
 if(c.bank.length)return c.bank.map(([q,...rest])=>[String(q).replace(/^\s*\d+[.)]\s+/,''),...rest])
 const examples:Record<string,(string|number)[][]>={
 health:[
 ['Apa fokus refleksi awal tentang sehat dan sakit?','Mencatat kebiasaan sehari-hari','Menentukan diagnosis dari tipe','Membandingkan nilai peserta','Menghafal harga tes',1],
 ['Peserta bertanya apakah tipenya membuktikan penyakit tertentu. Apa tanggapan fasilitator?','Membenarkan dugaan','Menentukan terapi','Menjelaskan batas workshop dan menyarankan konsultasi tenaga kesehatan','Menyampaikan dugaan ke kelas',3],
 ['Bagaimana peserta menjaga privasi saat studi kasus?','Mengunggah rekam medis','Memakai contoh anonim','Membacakan identitas klien','Meminta data keluarga peserta',2],
 ['Apa contoh hasil latihan yang dapat ditinjau?','Label tetap','Janji hasil pasti','Dugaan tanpa catatan','Jurnal kebiasaan dan refleksi mingguan',4]],
 learning:[
 ['Apa yang ditentukan sebelum memilih metode belajar?','Warna sampul','Tujuan belajar','Jumlah teman','Nama aplikasi',2],
 ['Bagaimana menguji strategi belajar baru?','Mencoba dengan tugas sebanding dan mencatat hasil','Mengganti semua faktor sekaligus','Melewatkan latihan','Menilai dari kesan saja',1],
 ['Peserta kesulitan menerapkan metode. Apa langkah berikutnya?','Memberi label','Mengakhiri kelas','Mengidentifikasi kendala dan mencoba penyesuaian','Mengabaikan umpan balik',3],
 ['Apa bukti peserta memahami konsep?','Durasi hadir','Banyaknya berkas','Jumlah klik','Mampu menjelaskan ulang dan memberi contoh',4]],
 tahfizh:[
 ['Apa peran pendamping ketika peserta melakukan kesalahan?','Membandingkan peserta','Memberi koreksi spesifik dan kesempatan mengulang','Menghentikan latihan','Menambah target tanpa evaluasi',2],
 ['Bagaimana memulai rencana hafalan?','Memilih target kecil sesuai kemampuan awal','Menyalin target orang lain','Menghapus jadwal pengulangan','Menunggu ujian',1],
 ['Bagaimana mengecek bagian yang perlu diperkuat?','Menghitung waktu saja','Membaca judul','Menyetorkan hafalan dan mencatat bagian yang keliru','Mengabaikan koreksi',3],
 ['Apa kegiatan penutup yang mendukung pemeliharaan hafalan?','Menghapus catatan','Melewati evaluasi','Mengganti seluruh metode','Menjadwalkan murajaah dan evaluasi berikutnya',4]]
 }
 if(examples[c.id])return examples[c.id]
 const topics=c.lessons.map(l=>l[0])
 return topics.map((title,i)=>{
 const choices=Array.from({length:4},(_,j)=>topics[(i+j)%topics.length])
 const key=(i*3+2)%4
 ;[choices[key],choices[0]]=[choices[0],choices[key]]
 return ['Dalam kurikulum '+c.title+', topik apa yang dibahas pada sesi '+(i+1)+'?',...choices,key+1]
 })
}
