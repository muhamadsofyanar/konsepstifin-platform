import {spawnSync} from 'node:child_process';
import {temporaryPostgres} from './test-postgres.mjs';
if(!process.env.SMOKE_PG_BIN)throw new Error('Set SMOKE_PG_BIN to the PostgreSQL bin directory.');
const {url,db}=await temporaryPostgres(process.env.SMOKE_PG_BIN);
try{
 const result=spawnSync(process.execPath,['node_modules/vitest/vitest.mjs','run','--config','vitest.config.mts','--maxWorkers=1',...['interest','promoter','service-coverage'].map(k=>'src/lib/'+k+'-store.integration.test.ts')],{env:{...process.env,TEST_DATABASE_URL:url},stdio:'inherit'});
 process.exitCode=result.status??1;
}finally{await db.close()}
