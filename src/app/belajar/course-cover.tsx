'use client';
import { isUploadedCoverUrl } from '@/lib/product-cover-url';
import {useState} from 'react';
import { courseCover } from '@/lib/course-cover';
export default function CourseCover({title,kind,service=false,coverUrl,showTitle=true,onFailure}:{onFailure?:()=>void;title:unknown;kind:unknown;service?:boolean;coverUrl?:unknown;showTitle?:boolean}) {
 const [failedUrl,setFailedUrl]=useState<string | null>(null);
 const url=typeof coverUrl==='string'&&(coverUrl.startsWith('https://') || isUploadedCoverUrl(coverUrl))?coverUrl:'';
 if(url&&failedUrl!==url) return <div className="lr-course-cover lr-image-cover"><img src={url} alt={String(title??'Produk STIFIn')} loading="lazy" referrerPolicy="no-referrer" onError={()=>{setFailedUrl(url);onFailure?.()}}/></div>;
 const cover=courseCover(title,kind,service);
 return <div className="lr-course-cover" data-theme={cover.theme} data-format={String(kind)}><div className="lr-cover-copy"><span>{cover.label}</span>{showTitle&&<strong>{String(title ?? 'Produk STIFIn')}</strong>}</div><svg className="ks-illustration14" aria-hidden="true" viewBox="0 0 120 100" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
 <circle cx="65" cy="50" r="45" fill="currentColor" opacity=".14" stroke="none"/>
 {kind==='ebook'?<path d="M64 34Q42 20 20 28V78Q42 70 64 84Q86 70 108 78V28Q86 20 64 34V84M31 42l19 3M31 55l19 3M77 45l19-3M77 58l19-3"/>:service?<path d="M31 29h66v54H31zM31 44h66M46 20v16M82 20v16M50 62l10 10 20-20"/>:cover.theme==='business'||cover.theme==='partner'?<path d="M30 80h68M40 68V55M60 68V45M80 68V35M28 44l23-18 13 5 26-17M76 14h14v14"/>:cover.theme==='couple'||cover.theme==='parenting'?<path d="M64 81C-16 29 52 4 64 40C80 5 143 33 64 81Z"/>:<path d="M14 40l50-21 50 21-50 21zM34 50v22q30 19 60 0V50M110 43v29"/>}
 </svg></div>;
}
