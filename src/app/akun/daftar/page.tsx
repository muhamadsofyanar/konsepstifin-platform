import { safeReturnPath } from '@/lib/product-links';
import {methods} from '@/lib/identity/alternative';
import RegisterForm from './register-form';
export default async function Page({searchParams}:{searchParams:Promise<{next?:string}>}){return <RegisterForm options={{...methods(),alerts:process.env.LEARNING_WA_ALERTS==="true"}} next={safeReturnPath((await searchParams).next)}/>;}
