export const outcomes = {
  contactResult: ['Menunggu balasan','Sudah membalas','Konsultasi','Hubungi kembali','Nomor tidak aktif','Jangan hubungi'],
  salesResult: ['Tertarik','Pertimbangan','Negosiasi','Closing','Minta pindah cabang','Ditunda','Tidak berminat'],
  meetingResult: ['Terkonfirmasi','Gagal bertemu','Perlu jadwal ulang','Tidak hadir','Terlaksana']
};
export function validateFollowup(data: Record<string,unknown>) {
  function choice(key:keyof typeof outcomes) {
    const value = data[key] ?? '';
    if (typeof value !== 'string' || (value && !outcomes[key].includes(value))) throw new Error('Pilihan tindak lanjut tidak valid.');
    return value;
  }
  function date(key:string) {
    const value=data[key];
    if (value==null || value==='') return null;
    if(typeof value!=='string'||!/^\d{4}-\d\d-\d\dT/.test(value)||!Number.isFinite(Date.parse(value))) throw new Error('Waktu tindak lanjut tidak valid.');
    return new Date(value).toISOString();
  }
  const contactResult=choice('contactResult'), followUpAt=date('followUpAt'), firstContactAt=date('firstContactAt');
  if(firstContactAt && Date.parse(firstContactAt)>Date.now()+60000) throw new Error('Kontak pertama harus sudah terjadi.');
  if(followUpAt && (contactResult==='Jangan hubungi'||['selesai','ditutup'].includes(String(data.status)))) throw new Error('Kosongkan jadwal tindak lanjut sebelum menutup atau menghentikan kontak.');
  return {contactResult,salesResult:choice('salesResult'),meetingResult:choice('meetingResult'),firstContactAt,followUpAt};
}
