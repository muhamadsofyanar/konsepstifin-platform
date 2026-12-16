import { getIdentityStore } from '@/lib/identity/server';
import { safeReturnPath } from '@/lib/product-links';
import {methods} from '@/lib/identity/alternative';
import RegisterForm from './register-form';
export default async function Page({searchParams}:{searchParams:Promise<{next?:string}>}){const region=await Promise.resolve().then(()=>getIdentityStore().supportsRegion()).catch(()=>false);const preferences=region&&await Promise.resolve().then(()=>getIdentityStore().supportsPreferences()).catch(()=>false);const mailReady=await Promise.resolve().then(()=>getIdentityStore().mailOptReady()).catch(()=>false);return <RegisterForm mailReady={mailReady} preferences={preferences} region={region} options={{...methods(),alerts:process.env.LEARNING_WA_ALERTS==="true"}} next={safeReturnPath((await searchParams).next)}/>;}
