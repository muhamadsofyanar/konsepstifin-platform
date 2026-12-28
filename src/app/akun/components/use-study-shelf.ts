"use client";
import { useEffect, useState } from "react";
import { groupLearningGrants, learningAccess } from "@/lib/portal-ui";
import { lessonSummary } from "@/lib/learning-presentation";
import { query, type DataRow } from "../../belajar/ui";
export function useStudyShelf() {
  const [data, setData] = useState<{
    grants?: DataRow[];
    progress?: DataRow[];
    purchases?: DataRow[];
    summary?: DataRow[];
  } | null>(null);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const refresh = () => setNow(Date.now());
    const timer = setInterval(refresh, 60000);
    window.addEventListener("focus", refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, []);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let alive = true;
    query("view=dashboard&section=overview")
      .then((result) => {
        if (alive) setData(result);
      })
      .catch(() => {
        if (alive) setFailed(true);
      });
    return () => {
      alive = false;
    };
  }, [attempt]);
  const active = groupLearningGrants(data?.grants ?? [], now).filter(
    (g) => learningAccess(g, 0, now).active && Number(g.product_id) > 0,
  );
  const rows = active
    .map((g) => {
      const stats = lessonSummary(
        g.required_lessons,
        (data?.progress ?? []).filter(
          (p) => Number(p.product_id) === Number(g.product_id),
        ),
      );
      const started = Number(g.last_lesson_id) > 0 || stats.done > 0;
      const finished = stats.total > 0 && stats.done >= stats.total;
      const expiry = Date.parse(String(g.expires_at));
      const soon = expiry > now && expiry <= now + 7 * 86400000;
      return {
        g,
        stats,
        started,
        finished,
        expiry,
        soon,
        rank: finished ? 2 : started ? 0 : 1,
      };
    })
    .sort((a, b) => a.rank - b.rank);
  const urgent = rows
    .filter((row) => row.soon)
    .sort((a, b) => a.expiry - b.expiry);
  return {
    data,
    active,
    rows,
    urgent,
    failed,
    retry: () => {
      setFailed(false);
      setAttempt((v) => v + 1);
    },
  };
}
