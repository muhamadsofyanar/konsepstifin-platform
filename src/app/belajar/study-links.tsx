import Link from "next/link";
import styles from "./study-links.module.css";

const sections = [
  ["classes", "Koleksi", "/belajar?tab=classes"],
  ["books", "Buku", "/akun/ebook"],
  ["orders", "Pesanan", "/belajar?tab=orders"],
  ["support", "Bantuan", "/belajar?tab=support"],
] as const;

export default function StudyLinks({ active }: { active: string }) {
  return (
    <nav className={styles.links} aria-label="Belajar dan pesanan">
      {sections.map(([id, label, href]) =>
        active === id ? (
          <span key={id} aria-current="page">{label}</span>
        ) : (
          <Link key={id} href={href}>{label}</Link>
        ),
      )}
    </nav>
  );
}
