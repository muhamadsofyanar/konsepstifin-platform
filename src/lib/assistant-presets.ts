export const assistantPresets = [
 {id:'family',mode:'marketing',label:'Promosi tes keluarga',prompt:'Buat draf promosi tes STIFIn keluarga untuk WhatsApp. Jangan mengarang harga, diskon, manfaat medis atau jaminan hasil. Sisakan placeholder untuk penawaran resmi.'},
 {id:'recruit',mode:'marketing',label:'Rekrut calon promotor',prompt:'Buat draf undangan mengenal peluang promotor STIFIn. Jangan menjanjikan pendapatan atau mengarang persyaratan resmi.'},
 {id:'follow',mode:'sales',label:'Follow-up calon klien',prompt:'Buat tiga pilihan pesan follow-up yang sopan untuk calon klien yang belum memutuskan. Hormati pilihan untuk tidak menerima pesan.'},
 {id:'calendar',mode:'marketing',label:'Kalender konten 7 hari',prompt:'Susun kalender konten edukasi tujuh hari dengan topik, format, tujuan dan ajakan bertindak. Hindari klaim ilmiah yang tidak didukung sumber.'},
 {id:'review',mode:'analyst',label:'Evaluasi bisnis',prompt:'Evaluasi agregat bisnis yang tersedia. Bedakan fakta, keterbatasan data dan rekomendasi. Susun tiga prioritas minggu depan.'},
] as const;
export function findAssistantPreset(id: unknown) { return assistantPresets.find(p=>p.id===id); }
