'use client';
import {useEffect,useState,type ReactNode} from 'react';
import Link from 'next/link';
import {calculatorLink} from '@/lib/conversion-plan';
export default function CalculatorLink({children,className}:{children:ReactNode;className?:string}){
 const [href,setHref]=useState('/cek-biaya-tes');
<<<<<<< HEAD
 useEffect(()=>{let live=true;queueMicrotask(()=>{if(!live)return;setHref(calculatorLink(window.location.search))});return()=>{live=false}},[]);
=======
 useEffect(()=>{setHref(calculatorLink(window.location.search))},[]);
>>>>>>> 148fa8c22877880666e1c9203d6b390a77f50a6b
 return <Link href={href} className={className}>{children}</Link>
}
