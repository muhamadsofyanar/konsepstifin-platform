/** Presentation of account milestones; never used for granting access or verifying a STIFIn test. */
export type Journey = {
  access: boolean; free: boolean; ordered: boolean; paid: boolean; started: boolean;
  unpaid: boolean; testRequested: boolean; testOpen: boolean; testFinished: boolean;
  candidateRequested: boolean; candidateOpen: boolean; promoter: boolean; work: boolean;
  opted: boolean; referred: boolean;
};
export const journeyKeys = ['access','free','ordered','paid','started','unpaid','testRequested','testOpen','testFinished','candidateRequested','candidateOpen','promoter','work','opted','referred'] as const;
export type JourneyKey = typeof journeyKeys[number];
export const cohortKeys = ['members',...journeyKeys] as const;
export type Cohort = Record<typeof cohortKeys[number],number>;
const tracked = '?utm_source=member_dashboard&utm_medium=internal&utm_campaign=member-growth-v35';
export const journeyLinks = {
 catalogue:'/belajar?tab=catalog',
 access:'/belajar?tab=classes',
 orders:'/belajar?tab=orders',
 requests:'/akun/aktivitas#permintaan',
 test:'/tes-stifin'+tracked,
 promoter:'/jadi-promotor'+tracked,
 business:'/akun/mitra?tab=growth',
 profile:'/akun/profil',
} as const;
type Action = {title:string; description:string; label:string; href:string};
export function nextJourneyAction(j:Journey):Action {
 if(j.unpaid) return {title:'Periksa pesanan Anda',description:'Ada pesanan yang masih menunggu pembayaran. Periksa status dan petunjuknya; jangan membayar dua kali.',label:'Periksa pembelian',href:journeyLinks.orders};
 if(j.promoter) return {title:'Bangun aktivitas promotor',description:'Pilih kegiatan harian untuk membantu calon klien dan membangun jaringan Anda.',label:'Buka pusat bisnis',href:journeyLinks.business};
 if(j.candidateOpen) return {title:'Lanjutkan proses calon promotor',description:'Pantau pengajuan dan tanggapan tim. Aktivasi tetap melalui verifikasi resmi.',label:'Lihat pengajuan',href:journeyLinks.requests};
 if(j.testOpen) return {title:'Pantau permintaan tes',description:'Lihat status pengajuan dan konfirmasi jadwal bersama tim.',label:'Lihat permintaan',href:journeyLinks.requests};
 if(!j.access) return {title:'Pilih materi pertama',description:'Mulai dengan materi yang sesuai kebutuhan. Tersedia pilihan gratis dan berbayar.',label:'Jelajahi katalog',href:journeyLinks.catalogue};
 if(!j.started) return {title:'Mulai belajar',description:'Buka materi yang sudah Anda miliki. Pilih satu latihan kecil untuk dipraktikkan.',label:'Buka akses saya',href:journeyLinks.access};
 if(!j.testFinished) return {title:'Kenali pilihan layanan tes',description:'Jika ingin memahami proses dan manfaatnya, pelajari pilihan tes STIFIn terlebih dahulu.',label:'Pelajari layanan tes',href:journeyLinks.test};
 return {title:'Kenali jalur promotor',description:'Jika tertarik mengembangkan layanan STIFIn, pelajari tahapan dan persyaratannya. Tidak wajib untuk melanjutkan belajar.',label:'Pelajari jalur promotor',href:journeyLinks.promoter};
}
export function toJourney(row:Record<string,unknown>):Journey {
 return Object.fromEntries(journeyKeys.map(k=>[k,row[k]===true])) as Journey;
}
export function toCohort(row:Record<string,unknown>):Cohort {
 return Object.fromEntries(cohortKeys.map(k=>[k,Math.max(0,Number(row[k] ?? 0)||0)])) as Cohort;
}
export function shareOfCohort(n:number,total:number) {
 return total>0 ? Math.min(100,Math.round(100*n/total)) : null;
}
