import {
  learningGuard,
  learningFailure,
  learningJson as json,
} from "@/lib/learning-http";
import { getLearningService } from "@/lib/learning-store";
import { positive, LearningError } from "@/lib/learning-service";
import { getDatabaseClient } from "@/lib/article-store";
import { schema, mark, mix, paper, type Exam } from "@/lib/v15/model";
import books from "@/lib/v15/books.json";
import { readFile } from "node:fs/promises";
import { z } from "zod";
import { certificate } from "@/lib/v15/pdf";
function fail(message: string): never {
  throw new LearningError(message);
}
const book = z.string().refine((k) => Object.hasOwn(books, k));
const media = z.object({
  video: z.string().regex(/^[\w-]{11}$/),
  temporary: z.boolean(),
  objective: z.string().max(2000),
  books: z.array(book).max(17),
});
const course = z.object({
  category: z.string().trim().min(1).max(80),
  topic: z.string().trim().min(1).max(80),
  issuer: z.string().trim().min(1).max(120),
  signer: z.string().trim().max(120),
  automatic: z.boolean(),
});
function error(e: unknown) {
  return e instanceof z.ZodError
    ? json(
        {
          message:
            "Periksa isian " +
            e.issues[0].path.join(".") +
            " dan kunci jawaban.",
        },
        400,
      )
    : learningFailure(e);
}
export async function GET(req: Request) {
  try {
    const q = new URL(req.url).searchParams,
      admin = q.has("admin"),
      g = await learningGuard(req, false, admin);
    if (g.response) return g.response;
    const u = g.principal!.userId,
      s = getDatabaseClient();
    if (q.has("cert")) {
      const [c] =
        await s`select * from learning_certificates where code=${q.get("cert")!} and user_id=${u} and revoked_at is null and ks_template is not null`;
      if (!c) fail("Sertifikat tidak tersedia.");
      return await certificate(c);
    }
    // Match classroom precedence without exposing file paths.
    const primaryVideo = s`(lower(right(l.file_path,4))='.mp4' or (l.kind='video' and l.url<>''))`;
    if (admin && !q.has("p"))
      return json(
        await s`select p.id,p.title,count(l.id) filter(where l.state<>'archived' and not ${primaryVideo} and (coalesce(m.temporary,true) or m.video='M7lc1UVf-VE'))::int as samples
          from learning_products p left join learning_lessons l on l.product_id=p.id left join ks_media m on m.lesson=l.id where p.kind='course' group by p.id,p.title order by p.title`,
      );
    const p = positive(q.get("p"));
    if (!admin && !(await getLearningService().hasProductAccess(u, p)))
      return json({ message: "Akses kelas tidak aktif." }, 403);
    if (q.has("l")) {
      const l = positive(q.get("l"));
      if (!admin) await getLearningService().material(u, l);
      const [m] =
        await s`select m.* from ks_media m join learning_lessons l on l.id=m.lesson where lesson=${l} and product_id=${p}`;
      if (q.has("book")) {
        const id = book.parse(q.get("book"));
        if (!m?.books.includes(id)) fail("Bacaan tidak tersedia.");
        return new Response(
          new Uint8Array(
            await readFile(process.cwd() + "/private/v15/" + id + ".pdf"),
          ),
          {
            headers: {
              "Content-Type": "application/pdf",
              "Cache-Control": "private,no-store",
              "Content-Disposition": "inline",
            },
          },
        );
      }
      return json(m ?? { video: "M7lc1UVf-VE", temporary: true, books: [] });
    }
    const [product] =
      await s`select id,title,category,topic,issuer,signer,automatic from learning_products left join ks_courses on product=id where id=${p} and kind='course'`;
    if (!product) fail("Kelas tidak ditemukan");
    const exams = admin
      ? await s`select * from ks_exams where product=${p} order by id`
      : await s`select id,config-'questions' as config from ks_exams where product=${p} and config @> '{"active":true}' order by id`;
    const history =
      await s`select a.id,exam,student,started,deadline,submitted,score,feedback,snapshot->>'title' title,snapshot->>'minimum' minimum,
 case when ${admin} then email end email,case when submitted is not null then answers end answers,
 case when submitted is not null then snapshot->'questions' end review
 from ks_attempts a join ks_exams e on e.id=a.exam join platform_users on platform_users.id=student where product=${p} and (${admin} or student=${u}) order by a.id desc`;
    const certs =
      await s`select code,participant_name,issued_at,revoked_at,ks_template from learning_certificates where product_id=${p} and (${admin} or user_id=${u})`;
    const lessons = admin
      ? await s`with active_members as (
        select distinct on (user_id) user_id,last_lesson_id from learning_grants where product_id=${p}
        and status='active' and (expires_at is null or expires_at>now()) order by user_id,id desc
      ), finished as (
        select lesson_id,count(*)::int as total from learning_progress join active_members using(user_id)
        join learning_lessons on id=lesson_id where product_id=${p} group by lesson_id
      ), pending as (
        select last_lesson_id,count(*)::int as total from active_members a where last_lesson_id is not null and not exists
        (select 1 from learning_progress r where r.user_id=a.user_id and r.lesson_id=a.last_lesson_id) group by last_lesson_id
      )
      select l.id,l.title,l.module,l.state,${primaryVideo} as main_video,m.*,coalesce(f.total,0) as completed_members,coalesce(b.total,0) as pending_members
      from learning_lessons l left join ks_media m on m.lesson=l.id left join finished f on f.lesson_id=l.id
      left join pending b on b.last_lesson_id=l.id where l.product_id=${p} order by position,l.id`
      : [];
    const progress = admin
      ? await s`select email,count(distinct r.lesson_id)::int done,ks_ready(g.user_id,${p}) ready from learning_grants g join platform_users a on a.id=g.user_id left join learning_lessons l on l.product_id=g.product_id left join learning_progress r on r.lesson_id=l.id and r.user_id=g.user_id where g.product_id=${p} group by email,g.user_id`
      : [];
    return json({ product, exams, history, lessons, certs, progress });
  } catch (e) {
    return error(e);
  }
}
export async function POST(req: Request) {
  try {
    if (Number(req.headers.get("content-length")) > 2000000)
      fail("Data terlalu besar");
    const raw = await req.text();
    if (raw.length > 2000000) fail("Data terlalu besar");
    const b = JSON.parse(raw),
      admin = !["start", "submit", "sync"].includes(b.action),
      g = await learningGuard(req, true, admin);
    if (g.response) return g.response;
    const u = g.principal!.userId,
      p = positive(b.p),
      s = getDatabaseClient();
    return json(
      await s.begin(async (t) => {
        if (!admin) {
          const [grant] =
            await t`select id from learning_grants where product_id=${p} and user_id=${u} and status='active' and (expires_at is null or expires_at>now()) order by id limit 1 for update`;
          if (!grant) fail("Akses tidak aktif");
        }
        const [prod] =
          await t`select id from learning_products where id=${p} and kind='course' for share`;
        if (!prod) fail("Kelas tidak tersedia");
        await t`insert into learning_audit(actor,action,entity,payload) values(${u},${"v15." + z.string().max(20).parse(b.action)},${String(p)},${t.json({ id: String(b.id ?? "").slice(0, 60) })})`;
        if (b.action === "sync") {
          await t`select ks_issue(${u},${p})`;
          return {};
        }
        if (b.action === "course") {
          const c = course.parse(b.data);
          await t`insert into ks_courses(product,category,topic,issuer,signer,automatic) values(${p},${c.category},${c.topic},${c.issuer},${c.signer},${c.automatic}) on conflict(product) do update set category=excluded.category,topic=excluded.topic,issuer=excluded.issuer,signer=excluded.signer,automatic=excluded.automatic`;
          return {};
        }
        if (b.action === "media") {
          const m = media.parse(b.data);
          const r =
            await t`insert into ks_media(lesson,video,temporary,books,objective) select id,${m.video},${m.temporary},${t.json(m.books)},${m.objective} from learning_lessons where id=${positive(b.id)} and product_id=${p} on conflict(lesson) do update set video=excluded.video,temporary=excluded.temporary,books=excluded.books,objective=excluded.objective returning lesson`;
          if (!r.length) fail("Materi tidak ditemukan");
          return {};
        }
        if (b.action === "reissue") {
          const r =
            await t`update learning_certificates set code='KS-'||gen_random_uuid(),issued_at=now(),revoked_at=null,reason='' where product_id=${p} and code=${String(b.id)} and revoked_at is not null and ks_passed(user_id,product_id) returning code`;
          if (!r.length) fail("Cabut sertifikat dahulu dan periksa kelulusan.");
          return {};
        }
        if (b.action === "save") {
          const c = schema.parse(b.data);
          if (b.id) {
            const rows =
              await t`update ks_exams set config=${t.json(c)} where id=${positive(b.id)} and product=${p} returning id`;
            if (!rows.length) fail("Ujian tidak ditemukan");
          } else
            await t`insert into ks_exams(product,config) values(${p},${t.json(c)})`;
          return {};
        }
        const id = positive(b.id);
        if (b.action === "delete") {
          const r =
            await t`delete from ks_exams where id=${id} and product=${p} and not exists(select from ks_attempts where exam=${id}) returning id`;
          if (!r.length) fail("Riwayat dilindungi. Nonaktifkan ujian.");
          return {};
        }
        if (b.action === "start") {
          const [e] =
            await t`select config from ks_exams where product=${p} and id=${id} for update`;
          if (!e?.config.active) fail("Ujian belum aktif");
          const c: Exam = e.config;
          await t`update ks_attempts set submitted=now(),score=0,feedback='Waktu habis' where student=${u} and exam=${id} and submitted is null and deadline<=now()`;
          const rows =
            await t`select * from ks_attempts where exam=${id} and student=${u}`;
          let a = rows.find((r) => !r.submitted);
          if (!a) {
            if (rows.length >= c.tries) fail("Batas percobaan tercapai.");
            if (
              Date.parse(c.opens) > Date.now() ||
              Date.parse(c.closes) <= Date.now()
            )
              fail("Di luar jadwal ujian.");
            if (c.required && !(await t`select ks_ready(${u},${p}) ok`)[0].ok)
              fail("Selesaikan semua materi wajib terlebih dahulu.");
            if (c.shuffle) {
              mix(c.questions);
              c.questions.forEach((q) => mix(q.options));
            }
            const end = new Date(
              Math.min(
                Date.now() + c.minutes * 60000,
                Date.parse(c.closes) || Infinity,
              ),
            );
            [a] =
              await t`insert into ks_attempts(exam,student,snapshot,deadline) values(${id},${u},${t.json(c)},${end}) returning *`;
          }
          if (!a) fail("Ujian tidak dapat dimulai");
          return {
            id: a.id,
            deadline: a.deadline,
            questions: paper(a.snapshot),
            title: a.snapshot.title,
          };
        }
        const [a] =
          await t`select a.*,deadline<=clock_timestamp() expired from ks_attempts a join ks_exams e on e.id=exam where product=${p} and a.id=${id} and (${admin} or student=${u}) for update of a`;
        if (!a) fail("Percobaan tidak ditemukan");
        if (b.action === "submit" && !a.submitted) {
          const ans = z
            .array(z.string().max(4000))
            .length(a.snapshot.questions.length)
            .parse(b.answers);
          const score = a.expired ? 0 : mark(a.snapshot, ans);
          await t`update ks_attempts set answers=${t.json(ans)},submitted=now(),score=${score},feedback=${a.expired ? "Waktu habis" : ""} where id=${id}`;
          return { score };
        }
        if (b.action === "grade" && a.submitted && a.score === null) {
          const grades = z
            .array(z.int().min(0).max(100))
            .length(
              a.snapshot.questions.filter(
                (q: { type: string }) => q.type === "esai",
              ).length,
            )
            .parse(b.grades);
          await t`update ks_attempts set score=${mark(a.snapshot, a.answers, grades)},feedback=${z.string().max(2000).parse(b.feedback)},reviewer=${u} where id=${id}`;
          return {};
        }
        fail("Tindakan tidak berlaku.");
      }),
    );
  } catch (e) {
    return error(e);
  }
}
