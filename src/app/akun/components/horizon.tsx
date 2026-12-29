import Link from "next/link";
import ui from "./horizon.module.css";

type Metric = [label: string, count: number | null, href: string];

export default function Horizon({
  label,
  title,
  detail,
  metrics,
  children,
}: {
  label: string;
  title: string;
  detail?: string;
  metrics?: Metric[];
  children?: React.ReactNode;
}) {
  return (
    <header className={ui.sky} data-dashboard-title="">
      <svg
        aria-hidden="true"
        viewBox="0 0 240 150"
        preserveAspectRatio="xMaxYMax meet"
        className={ui.art}
      >
        <circle cx="161" cy="71" r="64" fill="#ffe19a" opacity=".08" />
        <circle cx="161" cy="71" r="49" fill="#ffe19a" opacity=".13" />
        <circle cx="161" cy="71" r="34" fill="#ffd480" />
        <path fill="#57b69f" d="M0 124Q60 45 128 85T240 49V150H0" />
        <path fill="#279584" d="M0 123Q90 115 145 85T240 67V150H0" />
        <path fill="#0a705f" d="M0 84Q42 62 126 103T240 95V150H0" />
        <path fill="#084c48" d="M0 150Q70 116 140 113T240 78V150" />
        <path
          fill="#edc378"
          d="M85 150Q99 130 157 124T166 115Q218 120 170 126T122 150"
        />
        <path
          stroke="#fff5cf"
          strokeWidth="1.8"
          fill="none"
          strokeLinecap="round"
          d="M92 35q6 0 9 5 2-6 8-7m-1 15q4 0 6 3 1-4 5-5m69-24q5 0 8 4 2-5 7-6"
        />
      </svg>
      <div className={ui.copy}>
        <span>{label}</span>
        <h1>{title}</h1>
        {detail && <p>{detail}</p>}
        {children}
      </div>
      {metrics && (
        <nav aria-label="Ringkasan" className={ui.metrics}>
          {metrics.map(([name, n, url]) => (
            <Link key={name} href={url}>
              <b>{n == null ? "—" : n.toLocaleString("id-ID")}</b>
              {name}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
