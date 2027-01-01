import Link from "next/link";
import MenuIcon from "../admin/menu-icon";
import styles from "./workspace-actions.module.css";

type Action = readonly [href: string, title: string, icon?: string];

export default function WorkspaceActions({
  label, items,
}: { label: string; items: readonly Action[] }) {
  return (
    <nav className={styles.actions} aria-label={label}>
      {items.map(([href, title, icon]) => (
        <Link key={href} href={href}>
          <span><MenuIcon href={icon ?? href.split("#")[0]} /></span>
          {title}
        </Link>
      ))}
    </nav>
  );
}
