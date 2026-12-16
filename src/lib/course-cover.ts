export function courseCover(title: unknown, kind: unknown, service = false) {
 const t = String(title ?? '').toLowerCase();
 if (service) return {theme:'service',label:'LAYANAN STIFIN',symbol:'KS'};
 if (/promotor|follow.up|klien pertama/.test(t)) return {theme:'partner',label:'PROMOTOR',symbol:'PR'};
 if (/anak|parenting|orang tua|menghafal/.test(t)) return {theme:'parenting',label:'PARENTING',symbol:'PA'};
 if (/couple|pasangan|suami|istri|rumah tangga|keluarga/.test(t)) return {theme:'couple',label:'KELUARGA',symbol:'KL'};
 if (/business|career|bisnis|karier|leadership|\btim\b|penjualan|branding|produktivitas/.test(t)) return {theme:'business',label:'BISNIS & KARIER',symbol:'BK'};
 return {theme:'personal',label:kind === 'ebook' ? 'EBOOK' : 'PENGEMBANGAN DIRI',symbol:'PD'};
}
