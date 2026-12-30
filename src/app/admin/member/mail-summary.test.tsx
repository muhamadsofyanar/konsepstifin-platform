// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { it, expect, afterEach } from "vitest";
import { MailSummary } from "./mail-summary";
afterEach(cleanup);
const report = {
  list: "96087",
  name: "Member Baru",
  tokenReady: true,
  changed: false,
  counts: [
    { state: "existing", n: 2 },
    { state: "verify", n: 1 },
  ],
};
it("shows consent and server blockers independently", () => {
  render(<MailSummary report={report} enabled={false} alive={false} />);
  expect(screen.getByText(/Sinkronisasi kontak nonaktif/)).toBeVisible();
  expect(screen.getByText(/Aktifkan di Pengaturan/)).toHaveAttribute("href","/admin/pengaturan#mailketing");
  expect(screen.getByText(/belum terpantau/)).toBeVisible();
  expect(screen.getByText("3 akun member")).toBeVisible();
  expect(screen.getByText("Sudah terdaftar")).toBeVisible();
  expect(screen.getByText("Menunggu verifikasi email")).toBeVisible();
});
it("warns about stale mapping without showing a token", () => {
  render(
    <MailSummary
      report={{ ...report, changed: true }}
      enabled
      alive
    />,
  );
  expect(screen.getByText(/Token berubah/)).toBeVisible();
  expect(screen.getByText(/#96087/)).toBeVisible();
  expect(screen.queryByText(/dijeda/)).toBeNull();
});
