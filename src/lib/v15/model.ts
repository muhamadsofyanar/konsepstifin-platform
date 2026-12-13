import { z } from "zod";
const short = z.string().trim().min(1).max(200);
const question = z
  .object({
    type: z.enum(["pilihan", "boolean", "esai"]),
    text: z.string().trim().min(1).max(2000),
    options: z.array(short).max(8),
    key: z.string().max(200),
    explanation: z.string().max(2000),
  })
  .refine((q) =>
    q.type === "esai"
      ? q.options.length === 0 && q.key === ""
      : q.options.length >= 2 &&
        new Set(q.options).size === q.options.length &&
        q.options.includes(q.key) &&
        (q.type !== "boolean" || q.options.join() === "Benar,Salah"),
  );
const date = z.union([z.literal(""), z.iso.datetime()]);
export const schema = z
  .object({
    title: short,
    minutes: z.int().min(1).max(360),
    minimum: z.int().min(1).max(100),
    tries: z.int().min(1).max(100),
    active: z.boolean(),
    required: z.boolean(),
    shuffle: z.boolean(),
    opens: date,
    closes: date,
    questions: z.array(question).min(1).max(100),
  })
  .refine(
    (c) => !c.opens || !c.closes || Date.parse(c.opens) < Date.parse(c.closes),
  );
export type Exam = z.infer<typeof schema>;
export function mark(c: Exam, a: string[], manual?: number[]) {
  if (a.length !== c.questions.length)
    throw Error("Jumlah jawaban tidak sesuai");
  const count = c.questions.filter((q) => q.type === "esai").length;
  if (count && !manual) return null;
  if (count !== (manual?.length ?? 0)) throw Error("Nilai esai tidak lengkap");
  let n = 0;
  return Math.round(
    c.questions.reduce(
      (s, q, i) =>
        s + (q.type === "esai" ? manual![n++] : a[i] === q.key ? 100 : 0),
      0,
    ) / a.length,
  );
}
export function mix<T>(a: T[]) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function paper(c: Exam) {
  return c.questions.map((q) => ({
    text: q.text,
    type: q.type,
    options: q.options,
  }));
}
