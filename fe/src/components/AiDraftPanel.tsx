import { useState } from 'react';
import { generateFurnitureDraft } from '../services/aiAPI';
import type { AiDraftResponse } from '../services/aiAPI';

interface AiDraftPanelProps {
  onDraft: (result: AiDraftResponse) => void;
}

const MAX_LEN = 1000;

const AiDraftPanel = ({ onDraft }: AiDraftPanelProps) => {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    const trimmed = text.trim();
    if (trimmed.length < 10) {
      setError('Tulis deskripsi minimal 10 karakter.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const result = await generateFurnitureDraft(trimmed);
      onDraft(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghubungi layanan AI');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-dashed border-brand-blue/40 bg-brand-blue/5 p-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-brand-blue">✨ Isi dengan AI (opsional)</span>
        <span className="text-xs text-brand-gray">
          {text.length}/{MAX_LEN}
        </span>
      </div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value.slice(0, MAX_LEN))}
        rows={3}
        placeholder="Tempel deskripsi bebas, mis: Sofa minimalis 3 dudukan warna abu-abu, rangka kayu jati, harga 4,5 juta."
        className="resize-none rounded-xl border border-black/10 bg-white px-3 py-2 text-sm outline-none transition focus:border-brand-blue focus:ring-4 focus:ring-brand-blue/15"
      />
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-brand-gray">
          AI hanya mengisi form sebagai <b>draf</b>. Data baru tersimpan setelah Anda menekan tombol simpan.
        </p>
        <button
          type="button"
          onClick={handleGenerate}
          disabled={loading}
          className="shrink-0 rounded-full bg-brand-text px-5 py-2 text-sm font-medium text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? 'Memproses…' : 'Buat Draf'}
        </button>
      </div>
      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
          ⚠️ {error}
        </p>
      )}
    </div>
  );
};

export default AiDraftPanel;
