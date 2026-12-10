'use client';
import { isUploadedCoverUrl } from '@/lib/product-cover-url';
import {useState} from 'react';
import { courseCover } from '@/lib/course-cover';
export default function CourseCover({title,kind,service=false,coverUrl,showTitle=true}:{title:unknown;kind:unknown;service?:boolean;coverUrl?:unknown;showTitle?:boolean}) {
 const [failedUrl,setFailedUrl]=useState<string | null>(null);
 const url=typeof coverUrl==='string'&&(coverUrl.startsWith('https://') || isUploadedCoverUrl(coverUrl))?coverUrl:'';
 if(url&&failedUrl!==url) return <div className="lr-course-cover lr-image-cover"><img src={url} alt={String(title??'Produk STIFIn')} loading="lazy" referrerPolicy="no-referrer" onError={()=>setFailedUrl(url)}/></div>;
 const cover=courseCover(title,kind,service);
 return <div className="lr-course-cover" data-theme={cover.theme}><div className="lr-cover-copy"><span>{cover.label}</span>{showTitle&&<strong>{String(title ?? 'Produk STIFIn')}</strong>}</div><b aria-hidden="true">{cover.symbol}</b></div>;
}
