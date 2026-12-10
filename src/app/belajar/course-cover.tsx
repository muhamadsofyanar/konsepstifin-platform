import { courseCover } from '@/lib/course-cover';
export default function CourseCover({title,kind,service=false}:{title:unknown;kind:unknown;service?:boolean}) {
 const cover=courseCover(title,kind,service);
 return <div className="lr-course-cover" data-theme={cover.theme}><div className="lr-cover-copy"><span>{cover.label}</span><strong>{String(title ?? 'Produk STIFIn')}</strong></div><b aria-hidden="true">{cover.symbol}</b></div>;
}
