/** Read-only description of fulfillment for the specific purchase, not an authorization check. */
type Row = Record<string, unknown>;
export type AccessState = 'service'|'unknown'|'waiting'|'incomplete'|'inactive'|'active';
export type PurchaseAccess = {state:AccessState;expected:number;issued:number;active:number;productId?:number};
const id=(v:unknown)=>{const n=typeof v==='number'||typeof v==='string'&&/^\d+$/.test(v)?Number(v):NaN;return Number.isSafeInteger(n)&&n>0?n:null;};
export function purchaseAccess(p:Row, now=Date.now()):PurchaseAccess{
 const snap=p.snapshot as Row|null;
 const empty={expected:0,issued:0,active:0};
 if(snap?.kind==='service')return {state:'service',...empty};
 if(!snap||!Array.isArray(p.order_grants))return {state:'unknown',...empty};
 const targets=snap.kind==='bundle'?(Array.isArray(snap.bundleCourses)?snap.bundleCourses.map(t=>id(t?.productId)):[]):[id(p.product_id)];
 if(!targets.length||targets.some(t=>t===null))return {state:'unknown',...empty};
 const ids=[...new Set(targets)] as number[];
 const rows=p.order_grants as Row[];
 const issued=ids.filter(i=>rows.some(g=>id(g.product_id)===i)).length;
 const activeIds=ids.filter(i=>rows.some(g=>id(g.product_id)===i&&g.status==='active'&&(g.expires_at==null||Date.parse(String(g.expires_at))>now)));
 const state=issued===0?'waiting':issued<ids.length?'incomplete':activeIds.length<ids.length?'inactive':'active';
 return {state,expected:ids.length,issued,active:activeIds.length,...(ids.length===1&&activeIds.length===1?{productId:ids[0]}:{})};
}
export const accessStateLabel:Record<AccessState,string>={service:'Layanan, bukan akses kelas',unknown:'Akses belum dapat diperiksa',waiting:'Akses belum terbit',incomplete:'Akses paket belum lengkap',inactive:'Akses tidak aktif atau kedaluwarsa',active:'Akses aktif'};
