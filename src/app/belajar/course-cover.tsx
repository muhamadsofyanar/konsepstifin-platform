"use client";
import { isUploadedCoverUrl } from "@/lib/product-cover-url";
import { catalogArt } from "@/lib/catalog-art";
import { useState } from "react";
import { courseCover } from "@/lib/course-cover";
export default function CourseCover({
  artKey,
  title,
  kind,
  service = false,
  coverUrl,
  showTitle = true,
  onFailure,
}: {
  artKey?: unknown;
  onFailure?: () => void;
  title: unknown;
  kind: unknown;
  service?: boolean;
  coverUrl?: unknown;
  showTitle?: boolean;
}) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const picture = catalogArt(artKey, coverUrl);
  const [failedArt, setFailedArt] = useState("");
  if (
    picture &&
    picture.src !== failedArt &&
    (!coverUrl || picture.code || failedUrl === coverUrl)
  )
    return (
      <div
        className="lr-course-cover lr-image-cover"
        style={{ position: "relative" }}
      >
        <RcImage
          unoptimized
          width={432}
          height={288}
          src={picture.src}
          alt={String(title ?? "")}
          loading="lazy"
          style={{ objectFit: "cover" }}
          onError={() => setFailedArt(picture.src)}
        />
        {picture.code && (
          <strong
            style={{
              position: "absolute",
              bottom: 10,
              left: 10,
              color: "white",
              background: "#073d34",
              padding: "5px 12px",
              borderRadius: 8,
            }}
          >
            {picture.code}
          </strong>
        )}
      </div>
    );
  const url =
    typeof coverUrl === "string" &&
    (coverUrl.startsWith("https://") || isUploadedCoverUrl(coverUrl))
      ? coverUrl
      : "";
  if (url && failedUrl!==url)
    return (
      <div className="lr-course-cover lr-image-cover">
        <RcImage
          unoptimized
          width={640}
          height={400}
          src={url}
          alt={String(title ?? "Produk STIFIn")}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => {
            setFailedUrl(url);
            onFailure?.();
          }}
        />
      </div>
    );
  const cover = courseCover(title, kind, service);
  const seed = Array.from(String(title)).reduce(
    (n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) >>> 0,
    7,
  );
  const art = !service && (kind === "course" || kind === "bundle");
  const hue = [164, 197, 230, 279, 346, 23][seed % 6];
  const texture = art
    ? {
        backgroundImage:
          "linear-gradient(110deg,hsla(" +
          hue +
          ",65%,19%,.98) 20%,hsla(" +
          hue +
          ",55%,30%,.82)),repeating-radial-gradient(circle at " +
          (70 + (seed % 30)) +
          "% " +
          (seed % 90) +
          "%,white 0 1px,transparent 2px " +
          (7 + (seed % 10)) +
          "px)",
        color: "#fff",
      }
    : undefined;
  return (
    <div
      className="lr-course-cover"
      style={texture}
      data-theme={cover.theme}
      data-format={String(kind)}
    >
      <div className="lr-cover-copy">
        <span style={art ? { color: "#fff" } : undefined}>
          {kind === "bundle" ? "BUNDEL · " : ""}
          {cover.label}
        </span>
        {showTitle && (
          <strong style={art ? { color: "#fff" } : undefined}>
            {String(title ?? "Produk STIFIn")}
          </strong>
        )}
      </div>
      <svg
        className="ks-illustration14"
        aria-hidden="true"
        viewBox="0 0 120 100"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle
          cx="65"
          cy="50"
          r="45"
          fill="currentColor"
          opacity=".14"
          stroke="none"
        />
        {kind === "ebook" ? (
          <path d="M64 34Q42 20 20 28V78Q42 70 64 84Q86 70 108 78V28Q86 20 64 34V84M31 42l19 3M31 55l19 3M77 45l19-3M77 58l19-3" />
        ) : service ? (
          <path d="M31 29h66v54H31zM31 44h66M46 20v16M82 20v16M50 62l10 10 20-20" />
        ) : cover.theme === "business" || cover.theme === "partner" ? (
          <path d="M30 80h68M40 68V55M60 68V45M80 68V35M28 44l23-18 13 5 26-17M76 14h14v14" />
        ) : cover.theme === "couple" || cover.theme === "parenting" ? (
          <path d="M64 81C-16 29 52 4 64 40C80 5 143 33 64 81Z" />
        ) : (
          <path d="M14 40l50-21 50 21-50 21zM34 50v22q30 19 60 0V50M110 43v29" />
        )}
      </svg>
    </div>
  );
}

import RcImage from "next/image";
