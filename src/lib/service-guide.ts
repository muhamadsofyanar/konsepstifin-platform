export const serviceOptions = {
 personal:{label:'Diri sendiri',title:'Mulai dengan layanan personal',description:'Diskusikan kebutuhan belajar, pekerjaan atau pengembangan diri dengan promotor.',href:'/tes-stifin#layanan',action:'Lihat layanan tes'},
 family:{label:'Pasangan / keluarga',title:'Diskusikan kebutuhan keluarga',description:'Bandingkan pilihan layanan dan konfirmasikan jumlah peserta serta jadwal.',href:'/tes-stifin#layanan',action:'Bandingkan paket'},
 group:{label:'Sekolah / komunitas',title:'Rencanakan layanan kelompok',description:'Tanyakan kesiapan lokasi, jumlah peserta dan jadwal kepada tim.',href:'/kontak',action:'Hubungi tim'},
 partner:{label:'Menjadi promotor',title:'Pelajari jalur kemitraan',description:'Pahami tahapan pelatihan, biaya dan tanggung jawab sebelum mendaftar.',href:'/jadi-promotor#tahapan',action:'Lihat tahapan'},
} as const;
export type ServiceNeed=keyof typeof serviceOptions;
