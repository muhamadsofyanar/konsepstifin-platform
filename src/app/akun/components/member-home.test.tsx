// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import MemberHome from "./member-home";
const query = vi.hoisted(() => vi.fn());
vi.mock("../../belajar/ui", () => ({ query }));
afterEach(() => {
  cleanup();
  query.mockReset();
});
const props = {
  next: null,
  verify: false,
  tested: false,
  wantsPromotion: false,
};
const course = {
  status: "active",
  kind: "course",
  title: "Cara belajar",
  product_id: 4,
  required_lessons: [2, 3],
  last_lesson_id: 3,
};
it("mulai gratis saat akses kosong dan tampilkan verifikasi terpisah", async () => {
  query.mockResolvedValue({ grants: [] });
  render(<MemberHome {...props} verify />);
  expect(await screen.findByText("Pilih e-book gratis")).toHaveAttribute(
    "href",
    "/akun/ebook?filter=gratis",
  );
  expect(screen.getByText(/Verifikasi email/)).toHaveAttribute(
    "href",
    "/akun/keamanan",
  );
  expect(screen.getByText(/Hitung biaya/)).toHaveAttribute(
    "href",
    "/cek-biaya-tes",
  );
});
it("lanjutkan materi aktif dan cari koleksi tanpa menampilkan akses lama", async () => {
  query.mockResolvedValue({
    grants: [
      course,
      {
        ...course,
        title: "Materi lanjutan",
        product_id: 9,
        last_lesson_id: null,
        required_lessons: [],
      },
      { ...course, title: "Dicabut", product_id: 5, status: "revoked" },
      { ...course, title: "Lama", product_id: 6, expires_at: "2020-01-01" },
    ],
    progress: [{ product_id: 4, lesson_id: 2 }],
    summary: [{ unpaid: 2 }],
  });
  render(
    <MemberHome {...props} next={{ service: "Tes keluarga", when: "Besok" }} />,
  );
  expect(await screen.findByText("Kembali ke materi")).toHaveAttribute(
    "href",
    "/belajar/kelas/4?materi=3",
  );
  expect(screen.getByText(/2 pesanan/)).toHaveAttribute(
    "href",
    "/belajar?tab=orders",
  );
  expect(screen.queryByText(/Hitung biaya|Dicabut|Lama/)).toBeNull();
  fireEvent.click(screen.getByText(/Koleksi saya/));
  fireEvent.change(screen.getByRole("searchbox"), {
    target: { value: "lain" },
  });
  fireEvent.click(screen.getByText("Atur ulang"));
  expect(screen.getByText("50%")).toBeVisible();
  fireEvent.change(screen.getByLabelText("Jenis materi"), {
    target: { value: "ebook" },
  });
  expect(screen.queryByText("50%")).toBeNull();
  fireEvent.click(screen.getByText("Atur ulang"));
  expect(screen.getByText("50%")).toBeVisible();
});
it("arahkan ke kelas baru setelah selesai dan jalur promotor sesuai minat", async () => {
  query.mockResolvedValue({
    grants: [course],
    progress: [2, 3].map((lesson_id) => ({ product_id: 4, lesson_id })),
  });
  render(<MemberHome {...props} tested wantsPromotion />);
  expect(await screen.findByText("Jelajahi kelas")).toHaveAttribute(
    "href",
    "/belajar?tab=catalog&jenis=course",
  );
  expect(screen.getByText(/Pelajari jalurnya/)).toHaveAttribute(
    "href",
    "/akun/jalur-promotor",
  );
});
it("sediakan coba lagi saat gagal, tanpa menyatakan akses kosong", async () => {
  query
    .mockRejectedValueOnce(Error())
    .mockResolvedValue({ grants: [{ ...course, kind: "ebook" }] });
  render(<MemberHome {...props} />);
  fireEvent.click(await screen.findByText("Coba lagi"));
  expect(await screen.findByText("Lanjutkan membaca")).toHaveAttribute(
    "href",
    "/belajar/kelas/4?materi=3",
  );
});
it("menyapa member dan tidak menawarkan ulang kelas utama", async () => {
  query.mockResolvedValue({ grants: [course], summary: [{ unpaid: 0 }] });
  render(
    <MemberHome
      {...props}
      firstName="Nisa" hourWib={9}
      code="Ti"
      courses={[
        { id: 4, owned: true, title: course.title, price: 0, slug: "belajar" },
      ]}
    />,
  );
  expect(await screen.findByText("Kembali ke materi")).toBeVisible();
  expect(screen.getByText("Selamat pagi, Nisa!")).toBeVisible();
  expect(screen.getByText(/Thinking Introvert/)).toBeVisible();
  expect(screen.queryByText("Buka kelas saya")).toBeNull();
  expect(screen.queryByText("Cari & filter")).toBeNull();
});
it("tidak menggandakan jadwal atau menawarkan pesanan baru", async () => {
  query.mockResolvedValue({ grants: [], summary: [{ unpaid: 1 }] });
  render(<MemberHome {...props} next={{ service: "Tes", when: "Besok" }} />);
  await screen.findByText(/1 pesanan/);
  expect(
    document.querySelectorAll('a[href="/akun/aktivitas#permintaan"]'),
  ).toHaveLength(1);
  expect(
    document.querySelectorAll('a[href="/belajar?tab=orders"]'),
  ).toHaveLength(1);
  expect(screen.queryByText("Untuk Anda")).toBeNull();
});
it("menampilkan dua materi lain tanpa mengulang kelas utama", async () => {
  query.mockResolvedValue({
    grants: [
      course,
      ...[5, 6, 7].map((product_id) => ({
        ...course,
        product_id,
        title: "Buku " + product_id,
        kind: "ebook",
        last_lesson_id: null,
      })),
    ],
  });
  render(<MemberHome {...props} />);
  await screen.findByText("Kembali ke materi");
  expect(screen.getByRole("link", { name: /Buku 5/ })).toHaveAttribute(
    "href",
    "/belajar/kelas/5",
  );
  expect(screen.getAllByRole("link", { name: /Buku [567]/ })).toHaveLength(2);
  expect(
    screen.getAllByRole("link", { name: /Kembali ke materi|Cara belajar/ }),
  ).toHaveLength(1);
});
it("mendahulukan tagihan untuk akun tanpa akses", async () => {
  query.mockResolvedValue({ grants: [], summary: [{ unpaid: 1 }] });
  render(<MemberHome {...props} />);
  await screen.findByText(/1 pesanan/);
  expect(screen.queryByText("Pilih e-book gratis")).toBeNull();
  expect(screen.queryByText("Untuk Anda")).toBeNull();
});
it("mengenali e-book yang pernah dibaca tanpa progres materi wajib", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      Response.json({ marks: [{ kind: "read", target: "4", value: "1" }] }),
    ),
  );
  try {
    query.mockResolvedValue({
      grants: [
        {
          ...course,
          kind: "ebook",
          last_lesson_id: null,
          required_lessons: [],
        },
      ],
    });
    render(<MemberHome {...props} />);
    expect(await screen.findByText("Lanjutkan membaca")).toHaveAttribute(
      "href",
      "/belajar/kelas/4",
    );
  } finally {
    vi.unstubAllGlobals();
  }
});
it("menampilkan jalur pengenalan sebelum tes jika dipilih member", async () => {
  query.mockResolvedValue({ grants: [] });
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockImplementation(async () =>
        Response.json({
          marks: [{ kind: "goal", target: "primary", value: "Promotor" }],
        }),
      ),
  );
  try {
    render(<MemberHome {...props} personalSetup />);
    expect(await screen.findByText(/Mulai belajar · 1 dari 3 langkah/)).toBeInTheDocument();
    expect(document.querySelectorAll('a[href="#latihan"]')).toHaveLength(1);
    expect(await screen.findByText(/Pelajari jalurnya/)).toHaveAttribute(
      "href",
      "/akun/jalur-promotor",
    );
  } finally {
    vi.unstubAllGlobals();
  }
});
it("welcomes a new member before offering additional choices",async()=>{
  query.mockResolvedValue({grants:[]});
  vi.stubGlobal("fetch",vi.fn(async()=>Response.json({marks:[]})));
  try {
    render(<MemberHome {...props} personalSetup />);
    expect(await screen.findByText(/Senang bisa belajar/)).toBeVisible();
    expect(screen.queryByText("Untuk Anda")).toBeNull();
    expect(screen.queryByText(/Hitung biaya/)).toBeNull();
  } finally {vi.unstubAllGlobals()}
});
it("mengantar alumni tanpa koleksi ke buku hasil tes", async () => {
  query.mockResolvedValue({ grants: [] });
  render(<MemberHome {...props} tested />);
  expect(await screen.findByText("Pahami hasil tes Anda")).toBeVisible();
  expect(screen.getByRole("navigation", {name:"Pintasan belajar"})).toBeVisible();
  expect(screen.queryByText("Hitung biaya tes")).toBeNull();
});

const books = [
  { title: "Belajar (Fe)", slug: "fe" },
  { title: "Mengenal 9 Personaliti Genetik", slug: "umum" },
  { title: "Belajar (Ti)", slug: "ti" },
];
it.each([["Ti", "ti"], ["untested", "umum"], ["Se", "umum"]])(
  "tawarkan bacaan untuk %s atau pengantar umum tanpa membuka pesanan",
  async (code, slug) => {
    query.mockResolvedValue({ grants: [] });
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ marks: [] })));
    try {
      render(<MemberHome {...props} personalSetup code={code} books={books} />);
      expect(await screen.findByText("Lihat e-book gratis")).toHaveAttribute("href", "/produk/" + slug);
      expect(screen.queryByText("Belajar (Fe)")).toBeNull();
    } finally { vi.unstubAllGlobals(); }
  },
);
it("latihan hari ini tidak menutup panduan atau menganggap fokus yang dilewati tersimpan", async () => {
  const { dayWib } = await import("@/lib/member-study");
  query.mockResolvedValue({ grants: [] });
  vi.stubGlobal("fetch", vi.fn(async () => Response.json({ marks: [
    { kind: "goal", target: "intro", value: "1" },
    { kind: "daily", target: dayWib(), value: "1" },
  ] })));
  try {
    render(<MemberHome {...props} personalSetup books={books.slice(0, 1)} />);
    fireEvent.click(await screen.findByText(/Mulai belajar · 1 dari 3 langkah/));
    expect(screen.getByText("Pilih fokus belajar (opsional)")).toHaveAttribute("href", "#fokus-belajar");
    expect(screen.getByText("Pilih e-book gratis")).toHaveAttribute("href", "/akun/ebook?filter=gratis");
    expect(document.querySelector('a[href="#latihan"]')).toHaveTextContent("Latihan hari ini selesai");
  } finally { vi.unstubAllGlobals(); }
});
it("bisa mengulang kelas yang selesai dan masih aktif", async () => {
  query.mockResolvedValue({ grants: [course], progress: [2,3].map(lesson_id => ({product_id: 4, lesson_id})) });
  render(<MemberHome {...props} />);
  expect(await screen.findByRole("link", {name: "Ulangi materi Cara belajar"})).toHaveAttribute("href", "/belajar/kelas/4?materi=3");
});
