import { useState, useEffect } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { ListCategory } from '../types/furniture';
import type { CategoryFurniture } from '../types/furniture';
import type { Furniture } from '../types/furniture';
import AiDraftPanel from './AiDraftPanel';
import type { AiDraftResponse } from '../services/aiAPI';



export interface DataForm {
    name: string;
    category: CategoryFurniture;
    price: number;
    desc: string;
    image: string;
}

interface FormAddProps {
    initial?: Furniture;
    onAdd: (data: DataForm) => Promise<void> | void;
    onClose: () => void;
}

const defaultForm = {
    name: '',
    category: 'Sofa' as CategoryFurniture,
    price: '',
    desc: '',
    image: ''
}

const label = 'flex flex-col gap-2 text-sm font-medium';
const input = 'rounded-xl border border-black/10 bg-brand-bg px-2 py-3 text-base font-normal outline-none transition placeholder:text-black/30 focus:border-brand-blue focus:bg-white focus:ring-4 focus:ring-brand-blue/15';

const FormAdd = ({ initial, onAdd, onClose }: FormAddProps) => {
    const [form, setForm] = useState(initial
        ? {
            name: initial.name,
            category: initial.category,
            price: String(initial.price),
            desc: initial.desc,
            image: initial.image,
        }
        : defaultForm
    );
    const [error, setError] = useState('');
    const [aiInfo, setAiInfo] = useState<Pick<AiDraftResponse, 'warnings' | 'suspicious'> | null>(null);
    const [reviewed, setReviewed] = useState(false);

    // Human-in-the-loop: hasil AI hanya mengisi form sebagai draf, TIDAK disimpan otomatis.
    const handleDraft = ({ draft, warnings, suspicious }: AiDraftResponse) => {
        setForm((prev) => ({
            ...prev,
            name: draft.name,
            category: draft.category,
            price: draft.price > 0 ? String(draft.price) : '',
            desc: draft.desc,
        }));
        setAiInfo({ warnings, suspicious });
        setReviewed(false);
        setError('');
    };

    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', handleKey);
        const overflowAwal = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        return () => {
            document.removeEventListener('keydown', handleKey);
            document.body.style.overflow = overflowAwal;
        };
    }, [onClose]);


    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (aiInfo && !reviewed) {
            setError('Centang konfirmasi bahwa Anda sudah memeriksa draf dari AI.');
            return;
        }

        const price = Number(form.price);
        if (!form.name.trim() || !price || price <= 0) {
            setError('Nama dan harga (lebih dari 0) wajib diisi.');
            return;
        }

        try {
            await onAdd({
                name: form.name.trim(),
                category: form.category,
                price,
                desc: form.desc.trim() || 'Belum ada deskripsi.',
                image: form.image.trim(),
            });
            onClose();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Gagal menyimpan data');
        }
    };

    return (
        <>
            <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 backdrop-blur-sm sm:items-center sm:p-6" onClick={onClose}>

                <form
                    onSubmit={handleSubmit}
                    onClick={(e) => e.stopPropagation()}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="judul-modal"
                    className="relative flex max-h-[92vh] w-full max-w-2xl flex-col gap-5 overflow-y-auto rounded-t-3xl bg-white p-8 shadow-2xl sm:rounded-3xl sm:p-10"
                >
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close"
                        className="absolute right-5 top-5 flex h-8 w-8 items-center justify-center rounded-full bg-brand-bg text-brand-gray transition hover:bg-black/10"
                    >
                        ✕
                    </button>

                    <div className="mb-2 text-center">
                        <h2 className="text-3xl font-semibold tracking-tight">{initial ? 'Edit Furniture' : 'Add new Furniture'}</h2>
                        <p className="mt-1 text-brand-gray">Lengkapi detail untuk menambahkan ke katalog.</p>
                    </div>

                    {!initial && <AiDraftPanel onDraft={handleDraft} />}

                    {aiInfo && (
                        <div
                            className={`rounded-2xl px-4 py-3 text-sm ${aiInfo.suspicious || aiInfo.warnings.length > 0 ? 'bg-amber-50 text-amber-800' : 'bg-emerald-50 text-emerald-800'}`}
                        >
                            <p className="font-semibold">
                                📝 Form diisi oleh AI sebagai DRAF — periksa setiap field sebelum menyimpan.
                            </p>
                            {aiInfo.warnings.length > 0 && (
                                <ul className="mt-1 list-disc pl-5">
                                    {aiInfo.warnings.map((w) => (
                                        <li key={w}>{w}</li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    )}

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                        <label className={label}>
                            Furniture Name
                            <input
                                type="text"
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                placeholder="Meja Makan Jati 6 Kursi"
                                className={input}
                            />
                        </label>

                        <label className={label}>
                            Kategori
                            <select
                                name="category"
                                value={form.category}
                                onChange={handleChange}
                                className={input}
                            >
                                {ListCategory.map((k) => (
                                    <option key={k} value={k}>
                                        {k}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label className={label}>
                            Price (Rp)
                            <input
                                type="number"
                                name="price"
                                value={form.price}
                                onChange={handleChange}
                                placeholder="2500000"
                                min={0}
                                className={input}
                            />
                        </label>

                        <label className={label}>
                            URL Image (opsional)
                            <input
                                type="url"
                                name="image"
                                value={form.image}
                                onChange={handleChange}
                                placeholder="https://..."
                                className={input}
                            />
                        </label>
                    </div>

                    <label className={label}>
                        Description
                        <textarea
                            name="desc"
                            value={form.desc}
                            onChange={handleChange}
                            rows={3}
                            placeholder="Product description"
                            className={`${input} resize-none`}
                        />
                    </label>

                    {aiInfo && (
                        <label className="flex items-center justify-center gap-2 text-sm text-brand-text">
                            <input
                                type="checkbox"
                                checked={reviewed}
                                onChange={(e) => setReviewed(e.target.checked)}
                                className="h-4 w-4 accent-brand-blue"
                            />
                            Saya sudah memeriksa dan menyetujui draf dari AI
                        </label>
                    )}

                    {error && <p className="text-center text-sm text-red-600">{error}</p>}

                    <button
                        type="submit"
                        disabled={Boolean(aiInfo) && !reviewed}
                        className="mx-auto mt-2 rounded-full bg-brand-blue px-8 py-3 text-base font-medium text-white transition hover:bg-brand-blue-hover active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {initial ? 'Save' : aiInfo ? 'Konfirmasi & Simpan' : 'Add'}
                    </button>
                </form>
            </div>
        </>
    )
}

export default FormAdd