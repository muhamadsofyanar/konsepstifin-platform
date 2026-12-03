'use client';
import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { articleAiStatus } from '@/lib/integration-settings';

type Status = ReturnType<typeof articleAiStatus>;
export default function ArticleAiPanel({ initial, owner }: { initial: Status; owner: boolean }) {
  const router = useRouter();
  const [saved, setSaved] = useState(initial);
  const [provider, setProvider] = useState(initial.provider);
  const [model, setModel] = useState(initial[initial.provider].model);
  const [key, setKey] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch('/api/admin/integrations/article-ai', {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider, model, apiKey: key }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setSaved(data.settings);
      setKey('');
      setMessage('Tersimpan. Pengaturan berlaku untuk pembuatan dan revisi artikel berikutnya.');
      router.refresh();
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Gagal menyimpan.'); }
    finally { setBusy(false); }
  }
  return <section className="portal-card" id="ai-artikel">
    <div className="portal-card-heading"><h2>AI artikel</h2><Link href="/admin/artikel">Buka editor artikel →</Link></div>
    <p>{saved[saved.provider].configured ? `Terkonfigurasi · ${saved.provider === 'gemini' ? 'Gemini' : 'OpenAI'} · ${saved[saved.provider].model}` : 'Belum diatur. Pilih penyedia untuk membuat draf dan membantu revisi artikel.'}</p>
    {owner ? <form className="portal-form" onSubmit={save}><fieldset disabled={busy} className="ai-settings-fields">
      <label>Penyedia<select value={provider} onChange={e => {
        const next = e.target.value as Status['provider'];
        setProvider(next); setModel(saved[next].model); setKey(''); setMessage('');
      }}><option value="gemini">Google Gemini</option><option value="openai">OpenAI</option></select></label>
      <label>Model<input required maxLength={100} value={model} onChange={e => setModel(e.target.value)} /></label>
      <label>API key<input type="password" autoComplete="new-password" required={!saved[provider].configured} value={key} onChange={e => setKey(e.target.value)} placeholder={saved[provider].configured ? 'Kosongkan untuk memakai kunci tersimpan' : 'Tempel API key penyedia'} /></label>
      <button className="portal-primary" type="submit">{busy ? 'Menyimpan…' : 'Simpan AI artikel'}</button>
    </fieldset></form> : <p>Pemilik platform dapat mengubah pengaturan ini.</p>}
    <p role="status">{message}</p>
  </section>;
}
