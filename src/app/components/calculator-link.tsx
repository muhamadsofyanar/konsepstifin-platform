'use client';
import {useEffect,useState,type ReactNode} from 'react';
import Link from 'next/link';
import {calculatorLink} from '@/lib/conversion-plan';
export default function CalculatorLink({children,className}:{children:ReactNode;className?:string}){
 const [href,setHref]=useState('/cek-biaya-tes');
 useEffect(()=>{let live=true;queueMicrotask(()=>{if(!live)return;setHref(calculatorLink(window.location.search))});return()=>{live=false}},[]);
 return <Link href={href} className={className}>{children}</Link>
}
