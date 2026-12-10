import {redirect} from 'next/navigation';
import {getAdminPrincipal} from '@/lib/admin-auth';
import { assistantModes } from '@/lib/business-assistant';
import {findAssistantPreset} from '@/lib/assistant-presets';
import Assistant from './assistant';
export const dynamic='force-dynamic';
export default async function Page({searchParams}:{searchParams:Promise<{mode?:string;preset?:string}>}){if(!await getAdminPrincipal())redirect('/admin/login');const params=await searchParams;const preset=findAssistantPreset(params.preset);const mode=preset?.mode ?? params.mode;return <main className="portal-page"><h1>Asisten AI bisnis</h1><Assistant initialPrompt={preset?.prompt ?? ''} initialMode={assistantModes.find(m=>m===mode) ?? 'marketing'}/></main>}
