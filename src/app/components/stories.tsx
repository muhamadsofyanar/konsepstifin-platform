import { publishedStories, type Copy } from "@/lib/site-copy";
import ui from "./stories.module.css";
export default function Stories({ copy }: { copy: Copy }) {
  const stories = publishedStories(copy);
  if (!stories.length) return null;
  return (
    <section className={ui.stories} aria-label="Testimoni peserta">
      <small>CERITA PESERTA</small>
      <h2>Pengalaman mengikuti STIFIn</h2>
      <div>
        {stories.map((s) => (
          <figure key={s.id}>
            <blockquote>“{s.quote}”</blockquote>
            <figcaption>{s.by}</figcaption>
          </figure>
        ))}
      </div>
      <p>Setiap peserta memiliki pengalaman yang berbeda.</p>
    </section>
  );
}
