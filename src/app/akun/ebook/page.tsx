import {readingMatch} from './reading-match';
import { getAccountPrincipal } from "@/lib/identity/server";
import { getDatabaseClient } from "@/lib/article-store";
import { redirect } from "next/navigation";
import MemberMenu from "../components/member-menu";
import NextStudy from './next-study';
import Shelf from "./shelf";
import "./shelf.css";
export default async function Books({searchParams}: {searchParams:Promise<{filter?:string}>}) {
  const filter=(await searchParams).filter;
  const freeOnly = filter === "gratis";
  const p = await getAccountPrincipal();
  if (!p?.active || !p.sessionValid)
    redirect("/akun/login?next="+encodeURIComponent(freeOnly?"/akun/ebook?filter=gratis":filter==="favorit"?"/akun/ebook?filter=favorit":"/akun/ebook"));
  const [books,offers]=await Promise.all([getDatabaseClient()`
 SELECT p.id,p.slug,p.title,p.price,p.cover_url,
 to_jsonb(c)->>'reading_type' AS preference,c.display_name,c.whatsapp_phone,
 EXISTS(SELECT 1 FROM learning_grants g WHERE g.user_id=${p.userId} AND g.product_id=p.id AND g.status='active' AND (g.expires_at IS NULL OR g.expires_at>now())) AS owned
 FROM learning_products p LEFT JOIN platform_contact_profiles c ON c.user_id=${p.userId} WHERE p.kind='ebook' AND p.state='published' AND p.source_product_key IS NULL
 AND EXISTS(SELECT 1 FROM learning_lessons l WHERE l.product_id=p.id AND l.state='published' AND l.kind='file' AND trim(l.file_path)<>'')
 ORDER BY owned DESC,p.title`,
  filter==="favorit"?[]:getDatabaseClient()`SELECT p.id,p.slug,p.title,p.price, EXISTS(SELECT 1 FROM learning_grants g WHERE g.user_id=${p.userId} AND g.product_id=p.id AND g.status='active' AND (g.expires_at IS NULL OR g.expires_at>now())) AS owned
 FROM learning_products p WHERE p.state='published' AND p.kind='course' AND p.source_product_key IS NULL AND p.price>=0 AND EXISTS(SELECT 1 FROM learning_lessons l WHERE l.product_id=p.id AND l.state='published') ORDER BY p.title`.catch(()=>[])]);
  const suggestion=readingMatch(String(books[0]?.preference??''),offers.map(o=>({id:Number(o.id),slug:String(o.slug),title:String(o.title),owned:!!o.owned,price:Number(o.price)})));
  const contact = {
    name: String(books[0]?.display_name ?? ""),
    phone: String(books[0]?.whatsapp_phone ?? ""),
  };
  return (
    <main className="portal-shell">
      <MemberMenu roles={p.roles} active="/akun/ebook" />
      <Shelf
        key={p.userId+filter} owner={p.userId} favorites={filter==="favorit"}
        freeOnly={freeOnly}
        preference={String(books[0]?.preference ?? "")}
        contact={contact}
        books={books.map((b) => ({
          id: Number(b.id),
          slug: String(b.slug),
          title: String(b.title),
          price: Number(b.price),
          cover: String(b.cover_url || ""),
          owned: !!b.owned,
        }))}
      />
      {filter!=="favorit"&&suggestion&&<section className="portal-card">
        <h2>Kelas sesuai pilihan bacaan Anda</h2>
        <p>{suggestion.title}</p>
        <a className="portal-primary" href={suggestion.owned?'/belajar/kelas/'+suggestion.id:'/produk/'+encodeURIComponent(suggestion.slug)}>{suggestion.owned?'Buka kelas saya':suggestion.price===0?'Lihat kelas gratis':'Lihat kelas · '+new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(suggestion.price)}</a>
        <p><a href="/akun/profil">Ubah pilihan bacaan</a></p>
      </section>}
      {filter!=="favorit"&&<NextStudy offers={offers.map(o=>({id:Number(o.id),slug:String(o.slug),title:String(o.title),price:Number(o.price),owned:!!o.owned}))}/> }
    </main>
  );
}
