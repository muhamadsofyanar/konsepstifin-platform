/** Container entrypoint: web, fulfillment, learning, notification, email, and WhatsApp automation workers share the container lifecycle. */
import {spawn} from 'node:child_process';
const children=[];
let stopping=false;
function stop(signal='SIGTERM',code=0){
 if(stopping)return;stopping=true;process.exitCode=code;
 for(const child of children)if(child.exitCode===null && child.signalCode===null)child.kill(signal);
 const timer=setTimeout(()=>{for(const child of children)if(child.exitCode===null && child.signalCode===null)child.kill('SIGKILL');},8000);timer.unref();
}
for(const signal of ['SIGTERM','SIGINT'])process.on(signal,()=>stop(signal));
const web=spawn(process.execPath,['server.js'],{stdio:'inherit',env:process.env});children.push(web);
web.on('error',()=>{console.error('Web process could not start.');stop('SIGTERM',1);});
web.on('exit',code=>{if(!stopping)stop('SIGTERM',code||1);});
const worker=spawn(process.execPath,['scripts/voucher-worker.mjs'],{stdio:'inherit',env:process.env});children.push(worker);
worker.on('error',()=>{console.error('Voucher worker could not start.');stop('SIGTERM',1);});
worker.on('exit',code=>{if(!stopping){console.error('Voucher worker exited; restarting the container is required.');stop('SIGTERM',code||1);}});

const learningWorker=spawn(process.execPath,['scripts/learning-worker.mjs'],{stdio:'inherit',env:process.env});children.push(learningWorker);
learningWorker.on('error',()=>{console.error('Learning worker could not start.');stop('SIGTERM',1);});
learningWorker.on('exit',code=>{if(!stopping){console.error('Learning worker exited.');stop('SIGTERM',code||1);}});

const notificationWorker=spawn(process.execPath,['scripts/notification-worker.mjs'],{stdio:'inherit',env:process.env});children.push(notificationWorker);
notificationWorker.on('error',()=>{console.error('Notification worker could not start.');stop('SIGTERM',1);});
notificationWorker.on('exit',code=>{if(!stopping){console.error('Notification worker exited.');stop('SIGTERM',code||1);}});

const emailWorker=spawn(process.execPath,['scripts/email-notification-worker.mjs'],{stdio:'inherit',env:process.env});children.push(emailWorker);
emailWorker.on('error',()=>{console.error('Email notification worker could not start.');stop('SIGTERM',1);});
emailWorker.on('exit',code=>{if(!stopping){console.error('Email notification worker exited.');stop('SIGTERM',code||1);}});

const whatsappWorker=spawn(process.execPath,['scripts/whatsapp-worker.mjs'],{stdio:'inherit',env:process.env});children.push(whatsappWorker);
whatsappWorker.on('error',()=>{console.error('WhatsApp automation worker could not start.');stop('SIGTERM',1);});
whatsappWorker.on('exit',code=>{if(!stopping){console.error('WhatsApp automation worker exited.');stop('SIGTERM',code||1);}});

if (process.env.DATABASE_URL && process.env.PLATFORM_ORIGIN) {
  function refreshBranch() {
    if (stopping) return;
    const child = spawn(process.execPath, ['scripts/promoter-admin.mjs', 'sync'], {stdio:'inherit'});
    children.push(child);
    child.on('error', () => console.error('Branch sync could not start.'));
    child.once('close', () => {
      children.splice(children.indexOf(child), 1);
      if (!stopping) setTimeout(refreshBranch, 15 * 60_000).unref();
    });
  }
  refreshBranch();
}
