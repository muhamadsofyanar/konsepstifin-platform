import { courseCover } from '@/lib/course-cover';
export default function CourseCover({title,kind,service=false}:{title:unknown;kind:unknown;service?:boolean}) {
 const cover=courseCover(title,kind,service);
 return <div className="lr-course-cover" data-theme={cover.theme}><span>{cover.label}</span><b aria-hidden="true">{cover.symbol}</b></div>;
}
