import {
  learningGuard,
  learningJson as reply,
  learningFailure,
} from "@/lib/learning-http";
import { getDatabaseClient } from "@/lib/article-store";
import { workbook } from "@/lib/workbook";
import { positive, LearningError } from "@/lib/learning-service";
import { countReadyCourseLessons } from "@/lib/product-readiness";
export async function POST(request: Request) {
  try {
    const auth = await learningGuard(request, true, true);
    if (auth.response) return auth.response;
    if (!auth.principal.roles.includes("super_admin"))
      return reply({ message: "Khusus superadmin." }, 403);
    const actor = auth.principal.userId;
    const input = await request.json(),
      id = positive(input.id);
    const n = await getDatabaseClient().begin(async (tx) => {
      const [p] =
        await tx`SELECT title FROM learning_products WHERE id=${id} AND kind='course' AND source_product_key IS NULL AND state='published' FOR UPDATE`;
      const items = p && workbook(String(p.title));
      if (!items || p.title !== input.title)
        throw new LearningError("Kelas telah berubah. Muat ulang halaman.");
      const existing =
        await tx`SELECT title,state,kind,body,file_path,url,position FROM learning_lessons WHERE product_id=${id} FOR UPDATE`;
      let missing = Math.max(0, 7 - countReadyCourseLessons(existing)),
        added = 0;
      let position = Math.max(0, ...existing.map((x) => Number(x.position)));
      for (const [title, body] of items) {
        if (!missing) break;
        if (
          existing.some(
            (x) => String(x.title).toLowerCase().trim() === title.toLowerCase(),
          )
        )
          continue;
        await tx`INSERT INTO learning_lessons(product_id,module,title,kind,body,required,preview,state,position) VALUES(${id},'Praktik terpandu',${title},'text',${body},false,false,'published',${++position})`;
        missing--;
        added++;
      }
      if (added)
        await tx`INSERT INTO learning_audit(actor,action,entity,payload) VALUES(${actor},'workbook.publish',${String(id)},${tx.json({ added })})`;
      return added;
    });
    return reply({
      message: n
        ? n + " latihan pilihan diterbitkan. Draf lama tetap tersimpan."
        : "Tidak ada materi baru. Periksa jumlah materi dan kesamaan judul.",
    });
  } catch (e) {
    return learningFailure(e);
  }
}
