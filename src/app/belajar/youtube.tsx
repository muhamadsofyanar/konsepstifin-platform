"use client";
import { useEffect, useRef, useState } from "react";

type Player = {
  getCurrentTime: () => number;
  getDuration: () => number;
  seekTo: (seconds: number, allow: boolean) => void;
  playVideo: () => void;
  destroy: () => void;
};
type API = {
  Player: new (
    el: HTMLIFrameElement,
    options: {
      events: {
        onReady: () => void;
        onStateChange: (e: { data: number }) => void;
        onError: () => void;
      };
    },
  ) => Player;
};
let pending: Promise<API> | undefined;
function load() {
  const w = window as Window & {
    YT?: API;
    onYouTubeIframeAPIReady?: () => void;
  };
  if (w.YT?.Player) return Promise.resolve(w.YT);
  return (pending ??= new Promise<API>((resolve, reject) => {
    const prior = w.onYouTubeIframeAPIReady;
    const script = document.createElement("script");
    const timeout = setTimeout(fail, 15000);
    function cleanup() {
      clearTimeout(timeout);
      if (w.onYouTubeIframeAPIReady === ready)
        w.onYouTubeIframeAPIReady = prior;
    }
    function fail() {
      cleanup();
      script.remove();
      pending = undefined;
      reject(Error("API unavailable"));
    }
    function ready() {
      cleanup();
      if (w.YT?.Player) resolve(w.YT);
      else fail();
      prior?.();
    }
    w.onYouTubeIframeAPIReady = ready;
    script.src = "https://www.youtube.com/iframe_api";
    script.onerror = fail;
    document.head.append(script);
  }));
}
export default function Youtube({
  id,
  title,
  bookmark,
}: {
  id: string;
  title: string;
  bookmark?: string;
}) {
  const box = useRef<HTMLDivElement>(null),
    player = useRef<Player | null>(null);
  const [attempt, retry] = useState(0),
    [hint, setHint] = useState(""),
    [error, warn] = useState(""),
    [resume, setResume] = useState(0),
    [ready, setReady] = useState(false);
  useEffect(() => {
    const root = box.current!;
    const frame = document.createElement("iframe");
    const src = new URL("https://www.youtube-nocookie.com/embed/" + id);
    src.searchParams.set("enablejsapi", "1");
    src.searchParams.set("origin", location.origin);
    src.searchParams.set("playsinline", "1");
    src.searchParams.set("rel", "0");
    frame.src = src.href;
    frame.title = title;
    frame.width = "100%";
    frame.height = "100%";
    frame.allowFullscreen = true;
    frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    root.replaceChildren(frame);
    const key = bookmark && bookmark + ":" + id;
    let live = true,
      playing = false,
      timer: number | undefined;
    function save() {
      if (!key || !playing || !player.current) return;
      try {
        const t = Math.floor(player.current.getCurrentTime()),
          duration = player.current.getDuration();
        if (!Number.isFinite(t) || !(duration > 0)) return;
        if (t >= 5 && t < duration - 3) localStorage.setItem(key, String(t));
        else localStorage.removeItem(key);
      } catch {}
    }
    function failed() {
      if (live) warn("Video belum bisa diputar. Yuk, coba lagi.");
    }
    frame.onerror = failed;
    load()
      .then((api) => {
        if (!live) return;
        player.current = new api.Player(frame, {
          events: {
            onReady() {
              if (!live) return;
              setReady(true);
              warn("");
              try {
                const seconds = Number(key && localStorage.getItem(key));
                const duration = player.current?.getDuration() ?? 0;
                if (Number.isSafeInteger(seconds) && seconds >= 5 && (!duration || seconds < duration - 3))
                  setResume(seconds);
                else if (key) localStorage.removeItem(key);
              } catch {}
            },
            onStateChange({ data }) {
              if (!live) return;
              if (data === 1) {
                playing = true;
                warn("");
                setResume(0);
              }
              if (data === 2) {
                save();
                playing = false;
              }
              if (data === 0) {
                playing = false;
                setResume(0);
                try {
                  if (key) localStorage.removeItem(key);
                } catch {}
              }
            },
            onError: failed,
          },
        });
        timer = window.setInterval(save, 5000);
      })
      .catch(() => {
        // The inline player works independently of the optional progress API.
      });
    window.addEventListener("pagehide", save);
    return () => {
      save();
      live = false;
      window.removeEventListener("pagehide", save);
      clearInterval(timer);
      player.current?.destroy?.();
      player.current = null;
      root.replaceChildren();
    };
  }, [id, title, bookmark, attempt]);
  function jump(t: number) {
    player.current?.seekTo(t, true);
    player.current?.playVideo();
    setResume(0);
  }
  return (
    <section className="lr-video-block" aria-label={"Video " + title}>
      <div className="lr-video-frame" ref={box} />
      {resume > 0 && ready && !error && (
        <div className="lr-resume">
          <span>Posisi terakhir di perangkat ini</span>
          <button onClick={() => jump(resume)}>
            Lanjut dari {Math.floor(resume / 60)}:
            {String(resume % 60).padStart(2, "0")}
          </button>
          <button onClick={() => jump(0)}>Dari awal</button>
        </div>
      )}
      {hint && !error && <p role="status">{hint}</p>}
      {error && <p role="alert">{error}</p>}
      <div className="ks-video-tools">
        {error ? (
          <button
            onClick={() => {
              warn("");
              setHint("");
              setReady(false);
              setResume(0);
              retry((v) => v + 1);
            }}
          >
            Coba lagi
          </button>
        ) : (
          <button
            onClick={async () => {
              try {
                const el = box.current?.querySelector("iframe");
                if (!el?.requestFullscreen) throw Error();
                await el.requestFullscreen();
              } catch {
                setHint("Gunakan tombol layar penuh di dalam video.");
              }
            }}
          >
            Layar penuh
          </button>
        )}
      </div>
    </section>
  );
}
