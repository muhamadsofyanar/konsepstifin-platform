'use client';
import {useEffect,useState,type ReactNode} from 'react';
import Link from 'next/link';
import {calculatorLink} from '@/lib/conversion-plan';
export default function CalculatorLink({children,className}:{children:ReactNode;className?:string}){
 const [href,setHref]=useState('/cek-biaya-tes');
 useEffect(()=>{setHref(calculatorLink(window.location.search))},[]);
 return <Link href={href} className={className}>{children}</Link>
}
