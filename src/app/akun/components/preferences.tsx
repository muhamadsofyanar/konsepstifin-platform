import { choices } from "@/lib/reading-choice";
export default function Preferences({
  district = "",
  choice = "",
}: {
  district?: string;
  choice?: string;
}) {
  return (
    <>
      <label>
        Kecamatan (opsional)
        <input
          name="district"
          autoComplete="address-level3"
          defaultValue={district}
          minLength={2}
          maxLength={100}
        />
      </label>
      <label>
        Hasil tes untuk rekomendasi ebook (opsional)
        <select name="readingType" defaultValue={choice}>
          <option value="">Lewati</option>
          <option value="untested">Belum tes</option>
          <option value="tested">Sudah tes, belum ingat tipe</option>
          {choices.slice(3).map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <small>
        Diisi sendiri untuk memilih bacaan. Anda bisa mengubah atau menghapusnya
        di profil.
      </small>
    </>
  );
}
