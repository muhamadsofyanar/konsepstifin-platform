import {it,expect,vi,afterEach} from 'vitest';
import {createHmac,randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {PGlite} from '@electric-sql/pglite';
import {PGLiteSocketServer} from '@electric-sql/pglite-socket';
import postgres from 'postgres';
import {getLearningService} from './learning-store';
import {listOrders} from './commerce-store';
import {createDoitPayment} from './doit-store';
import {doitMode,requestDoit} from './doit';
import {POST} from '@/app/api/webhooks/doit/route';
let sql:ReturnType<typeof postgres>;
vi.mock('@/lib/article-store',()=>({getDatabaseClient:()=>sql}));
afterEach(()=>{vi.unstubAllGlobals();vi.unstubAllEnvs()});
function sandbox(){
  vi.stubEnv('DOIT_MODE','sandbox');vi.stubEnv('DOIT_API_KEY','pb_test_fake');vi.stubEnv('DOIT_SIGNING_SECRET','fixture');
}
it('requires matching mode and rejects a foreign checkout URL',async()=>{
  sandbox();
  vi.stubEnv('DOIT_MODE','live');expect(doitMode()).toBeNull();
  sandbox();
  vi.stubGlobal('fetch',async()=>Response.json({id:'pay_demo',amount:50,reference:'abc',hosted_url:'https://pay.doit.id.example/p/pay_demo',status:'pending',expires_at:'2099-01-01'}));
  await expect(requestDoit('abc',50)).rejects.toThrow();
});
it('uses one invoice and one grant, verifies signature, owner, amount, expiration and refund replay',async()=>{
  sandbox();
  const db=new PGlite(),user=randomUUID();
  const server=new PGLiteSocketServer({db,port:0,host:'127.0.0.1'});
  try{
    await db.exec(`CREATE TABLE platform_users(id UUID PRIMARY KEY,active boolean DEFAULT true,email text);
      INSERT INTO platform_users(id,email) VALUES('${user}','demo@example.test')`);
    for(const file of ['002-commerce','007-learning','047-doit','047-doit'])
      await db.exec(readFileSync('scripts/migrations/'+file+'.sql','utf8'));
    await db.exec("INSERT INTO learning_products(slug,title,kind,state,price) VALUES('demo','Demo','ebook','published',75000)");
    await server.start();
    sql=postgres('postgresql://postgres:postgres@'+server.getServerConn()+'/postgres',{max:1,prepare:false});
    const service=getLearningService(),input={key:randomUUID(),name:'Demo',phone:'081234567890',productId:1};
    await expect(service.checkout(user,input,null,'sandbox')).rejects.toThrow('File ebook belum tersedia');
    await db.exec("INSERT INTO learning_lessons(product_id,module,title,kind,file_path,state,preview) VALUES(1,'Buku','Demo','file','demo.pdf','published',false)");
    const order=await service.checkout(user,input,null,'sandbox');
    const id=Number(order.id);
    expect((await listOrders({filter:'new'})).total).toBe(1);
    expect((await listOrders({filter:'doit',leadId:99})).total).toBe(0);
    expect((await listOrders({filter:'pending'})).total).toBe(0);
    await expect(service.checkout(user,input,null)).rejects.toThrow();
    const reference=(await sql`SELECT number FROM commerce_orders`)[0].number;
    const payment={reference,amount:75000,id:'pay_demo',status:'pending',hosted_url:'https://pay.doit.id/p/pay_demo',expires_at:'2099-01-01'};
    const api=vi.fn(async(_url:string,opts:RequestInit)=>{
      expect(new Headers(opts.headers).get('Idempotency-Key')).toBe(reference);
      expect(JSON.parse(String(opts.body))).toMatchObject({amount:75000,reference,rail:'any'});
      return Response.json(payment);
    });
    vi.stubGlobal('fetch',api);
    await expect(createDoitPayment(id,randomUUID())).rejects.toThrow();
    await createDoitPayment(id,user);await createDoitPayment(id,user);
    expect(api).toHaveBeenCalledTimes(1);
    expect((await listOrders({q:reference.toLowerCase()})).total).toBe(1);
    expect((await listOrders({q:'PAY_DE',filter:'pending'})).orders[0]?.id).toBe(id);
    expect((await listOrders({q:'pay_demo',filter:'expired'})).total).toBe(0);
    expect((await listOrders({q:'pay_demo',filter:'pending',leadId:99})).total).toBe(0);
    expect((await listOrders({q:'pay_demo',page:2})).orders).toHaveLength(0);
    expect((await listOrders({q:'%'})).total).toBe(0);
    async function send(status:string,amount=75000,secret='fixture',pid='pay_demo'){
      const body=JSON.stringify({id:randomUUID(),type:'payment.'+status,data:{reference,status,amount,id:pid}});
      const signature=createHmac('sha256',secret).update('123.'+body).digest('hex');
      return (await POST(new Request('https://example.test',{method:'POST',body,headers:{'PayBridge-Signature':'t=123,v1='+signature}}))).status;
    }
    expect(await send('paid',75000,'wrong')).toBe(403);
    expect(await send('paid',1)).toBe(422);
    expect(await send('paid',75000,'fixture','pay_wrong')).toBe(422);
    expect(await send('expired')).toBe(200);
    expect(await sql`SELECT * FROM commerce_ledger`).toHaveLength(0);
    expect(await send('paid')).toBe(200);
    expect(await send('expired')).toBe(200);
    expect(await send('paid')).toBe(200);
    expect(await sql`SELECT * FROM learning_grants WHERE status='active'`).toHaveLength(1);
    expect((await listOrders({filter:'review'})).total).toBe(0);
    expect((await listOrders({filter:'paid'})).total).toBe(1);
    await sql`INSERT INTO commerce_ledger(order_id,kind,amount,reason,actor) VALUES(${id},'refund',-75000,'test','admin')`;
    expect((await listOrders({filter:'review'})).orders[0]?.balance).toBe(0);
    await service.reconcile(id);
    expect(await send('paid')).toBe(200);
    expect(await sql`SELECT * FROM learning_grants WHERE status='active'`).toHaveLength(0);
    expect(await sql`SELECT * FROM commerce_ledger WHERE kind='receipt'`).toHaveLength(1);
  }finally{if(sql)await sql.end();await server.stop();await db.close()}
});
