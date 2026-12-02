'use client';

import { useRef, useState } from 'react';

type Option = { code: string; name: string };
type Props = {
  branches: string[]; branch: string; promoter: string;
  promoters: Option[]; start: string; end: string;
};

export default function NationalReportFilters(props: Props) {
  const [branch, setBranch] = useState(props.branch);
  const [promoter, setPromoter] = useState(props.promoter);
  const [options, setOptions] = useState(props.promoters);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const request = useRef<AbortController | null>(null);

  async function chooseBranch(next: string) {
    request.current?.abort();
    setBranch(next);
    setPromoter('');
    setOptions([]);
    setError('');
    setLoading(Boolean(next));
    if (!next) return;

    const controller = new AbortController();
    request.current = controller;
    try {
      const params = new URLSearchParams({ branch: next });
      const response = await fetch(`/api/admin/promotor/report-options?${params}`, { signal: controller.signal });
      if (!response.ok) throw new Error('Daftar belum tersedia');
      const data: { promoters: Option[] } = await response.json();
      if (!controller.signal.aborted) setOptions(data.promoters);
    } catch {
      if (!controller.signal.aborted) setError('Daftar promotor belum dapat dimuat.');
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }

  return <form className="admin-report-filters" action="/admin/promotor#hasil-tes-nasional">
    <label>Cabang <select name="laporanCabang" value={branch} required
      onChange={event => void chooseBranch(event.target.value)}>
      <option value="">Pilih cabang</option>
      {props.branches.map(code => <option key={code} value={code}>{code}</option>)}
    </select></label>{' '}
    <label>Promotor <select name="laporanPromotor" value={promoter} disabled={!branch || loading || Boolean(error)}
      onChange={event => setPromoter(event.target.value)}>
      <option value="">{loading ? 'Memuat promotor…' : 'Semua promotor'}</option>
      {options.map(option => <option key={option.code} value={option.code}>{option.name} ({option.code})</option>)}
    </select></label>{' '}
    <label>Tanggal mulai <input type="date" name="mulai" defaultValue={props.start} required /></label>{' '}
    <label>Tanggal akhir <input type="date" name="akhir" defaultValue={props.end} required /></label>{' '}
    <button type="submit" disabled={!branch || loading}>Tampilkan</button>
    {branch && <p className="admin-report-links">
      <a href={`/admin/promotor/cabang/${encodeURIComponent(branch)}`}>Buka profil cabang</a>
      {promoter && <>{' · '}<a href={`/admin/promotor/profil/${encodeURIComponent(promoter)}`}>Buka profil promotor</a></>}
    </p>}
    {error && <p role="alert">{error} <button type="button" onClick={() => void chooseBranch(branch)}>Coba lagi</button></p>}
  </form>;
}
