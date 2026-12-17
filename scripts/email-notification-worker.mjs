import { deliver, deadlines } from "./rc1-mail.mjs";
/** Transactional email outbox worker. Marketing consent and campaigns use separate rules. */
<<<<<<< HEAD
import { prepareMail, stillValid } from "./email-studio.mjs";
let nextStudio = 0;
import postgres from "postgres";
import {
  sendMailketingEmail,
  mailketingStatus,
} from "../src/lib/mailketing-client.ts";
=======
import {prepareMail,stillValid} from './email-studio.mjs';
let nextStudio=0;
import postgres from 'postgres';
import { sendMailketingEmail, mailketingStatus } from '../src/lib/mailketing-client.ts';
>>>>>>> 148fa8c22877880666e1c9203d6b390a77f50a6b

let stopping = false;
let timer;
const sql = process.env.DATABASE_URL
  ? postgres(process.env.DATABASE_URL, {
      max: 2,
      connect_timeout: 10,
      idle_timeout: 20,
    })
  : null;

async function tick() {
  if (stopping) return;
  try {
<<<<<<< HEAD
    const rc =
      sql &&
      Boolean(
        (await sql`select to_regclass('ks_mail_control') present`)[0].present,
      );
    const configured = sql && (await mailketingStatus()).configured;
    if (rc)
      await sql`update ks_mail_control set heartbeat=now(),problem=${configured ? ((process.env.ACCOUNT_LINK_SECRET?.length ?? 0) >= 32 ? null : "Kunci tautan belum tersedia") : "Pengirim belum dikonfigurasi"}`;
    if (configured) {
      const [schema] =
        await sql`SELECT to_regclass('public.email_notification_outbox') AS email_table`;
      if (!schema?.email_table)
        throw new Error("Migration 014 belum diterapkan.");
      if (Date.now() >= nextStudio) {
        nextStudio = Date.now() + 15000;
=======
    if (sql && (await mailketingStatus()).configured) {
      const [schema] = await sql`SELECT to_regclass('public.email_notification_outbox') AS email_table`;
      if (!schema?.email_table) throw new Error('Migration 014 belum diterapkan.');
      if(Date.now()>=nextStudio){
        nextStudio=Date.now()+15000;
        try{await prepareMail(sql)}catch{console.error('Periksa skema 058 dan antrean email V32.')}
      }
      await sql`UPDATE email_notification_outbox SET status='expired',last_error='Link pembayaran kedaluwarsa sebelum email dikirim.',updated_at=now() WHERE status='pending' AND expires_at IS NOT NULL AND expires_at<=now()`;
      await sql`UPDATE email_notification_outbox SET status='unknown',last_error='Worker berhenti saat email sedang diproses; status pengiriman perlu diperiksa.',updated_at=now() WHERE status='sending' AND updated_at<now()-interval '5 minutes'`;
      const [job] = await sql.begin(async tx => {
        const [claimed] = await tx`UPDATE email_notification_outbox SET status='sending',attempts=attempts+1,updated_at=now() WHERE id=(SELECT id FROM email_notification_outbox WHERE status='pending' AND available_at<=now() AND (expires_at IS NULL OR expires_at>now()) ORDER BY id FOR UPDATE SKIP LOCKED LIMIT 1) RETURNING *`;
        return claimed ? [claimed] : [];
      });
      if (job && await stillValid(sql,job)) {
>>>>>>> 148fa8c22877880666e1c9203d6b390a77f50a6b
        try {
          await prepareMail(sql);
          if (rc) await deadlines(sql);
        } catch {
          if (rc)
            await sql`update ks_mail_control set problem='Periksa skema dan antrean'`;
          console.error("Periksa skema 058 dan antrean email V32.");
        }
      }
      await sql`UPDATE email_notification_outbox SET status='expired',last_error='Masa berlaku pesan berakhir sebelum pengiriman.',updated_at=now() WHERE status='pending' AND expires_at IS NOT NULL AND expires_at<=now()`;
      await sql`UPDATE email_notification_outbox SET status='unknown',last_error='Worker berhenti saat email sedang diproses; status pengiriman perlu diperiksa.',updated_at=now() WHERE status='sending' AND updated_at<now()-interval '5 minutes'`;
      const [job] = await sql.begin(async (tx) => {
        const [claimed] =
          await tx`UPDATE email_notification_outbox SET status='sending',attempts=attempts+1,updated_at=now() WHERE id=(SELECT id FROM email_notification_outbox WHERE status='pending' AND (event_type NOT IN ('reset','verify') OR ${(process.env.ACCOUNT_LINK_SECRET?.length ?? 0) >= 32}) AND available_at<=now() AND (expires_at IS NULL OR expires_at>now()) ORDER BY id FOR UPDATE SKIP LOCKED LIMIT 1) RETURNING *`;
        return claimed ? [claimed] : [];
      });
      if (job && (await stillValid(sql, job))) {
        await deliver(sql, job, sendMailketingEmail, rc);
      }
    }
  } catch {
    console.error(
      "Email notification worker paused. Check Mailketing settings and migration 014.",
    );
  }
  if (!stopping) timer = setTimeout(tick, 4000);
}
for (const signal of ["SIGINT", "SIGTERM"])
  process.on(signal, async () => {
    stopping = true;
    clearTimeout(timer);
    try {
      if (sql) await sql.end({ timeout: 5 });
    } finally {
      process.exit(0);
    }
  });
if (!sql)
  console.info(
    "Email notification worker waiting for DATABASE_URL configuration.",
  );
await tick();

// Independent polling keeps subscriber API failures out of transactional email.
async function subscriberLoop() {
  if (stopping || !sql) return;
  try {
    if (
      process.env.MAILKETING_SYNC_ENABLED === "true" &&
      (await sql`select 1 from ks_mail_control where not paused`).length
    )
      await sync(sql);
  } catch {
    console.error(
      "Sinkronisasi list tertunda. Periksa migrasi 057 dan token Mailketing.",
    );
  }
  if (!stopping) setTimeout(subscriberLoop, 10000).unref();
}
import { sync } from "./mail-sync.mjs";
void subscriberLoop();
