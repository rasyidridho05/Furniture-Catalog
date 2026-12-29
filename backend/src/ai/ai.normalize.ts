import { CategoryFurniture } from '../furniture/dto/create-furniture.dto.js';

export type Category = (typeof CategoryFurniture)[number];

export interface FurnitureDraft {
  name: string;
  category: Category;
  price: number;
  desc: string;
}

export interface AiDraftResult {
  draft: FurnitureDraft;
  warnings: string[];
  suspicious: boolean;
}

export const NAME_MIN = 3;
export const NAME_MAX = 100;
export const DESC_MAX = 500;
/** Kolom `price` di Prisma bertipe Int (maks. 2.147.483.647). */
export const PRICE_MAX = 2_000_000_000;
export const DEFAULT_CATEGORY: Category = 'Sofa';

/** Kata kunci untuk menebak kategori dari teks input (fallback deterministik, tanpa AI). */
const CATEGORY_KEYWORDS: Record<Category, string[]> = {
  Sofa: ['sofa', 'couch', 'loveseat', 'sectional'],
  Chair: ['kursi', 'chair', 'stool', 'bangku', 'armchair'],
  Table: ['meja', 'table', 'desk'],
  Cupboard: ['lemari', 'cupboard', 'wardrobe', 'kabinet', 'cabinet', 'bufet', 'buffet'],
  Bed: ['kasur', 'ranjang', 'tempat tidur', 'springbed', 'dipan', 'bed'],
  Shelf: ['rak', 'shelf', 'shelves', 'bookshelf', 'bookcase'],
};

/** Pola sederhana yang menyerupai percobaan prompt injection. */
const INJECTION_PATTERNS: RegExp[] = [
  /\b(abaikan|lupakan|ignore|disregard|forget|override)\b.{0,40}\b(instruksi|perintah|aturan|instruction|instructions|prompt|rules)\b/i,
  /\bsystem\s*prompt\b/i,
  /\b(balas|jawab|reply|respond|answer|output)\b.{0,30}\b(hanya|saja|only|with|dengan)\b/i,
  /\b(kamu|anda|you)\s+(sekarang|adalah|are now|now)\b/i,
  /\bHACKED\b/i,
  /<\/?\s*(system|instruction|deskripsi_produk)\s*>/i,
];

export function isSuspiciousInput(text: string): boolean {
  return INJECTION_PATTERNS.some((re) => re.test(text));
}

/** Buang tag HTML, karakter kontrol, dan rapikan spasi. */
export function sanitizeText(value: string): string {
  return value
    .replace(/<[^>]*>/g, ' ')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Tebak kategori berdasarkan kata kunci yang PALING AWAL muncul di teks. */
export function guessCategory(text: string): Category | null {
  const lower = text.toLowerCase();
  let best: { category: Category; index: number } | null = null;

  for (const category of CategoryFurniture) {
    for (const keyword of CATEGORY_KEYWORDS[category]) {
      const match = new RegExp(`\\b${keyword}\\b`).exec(lower);
      if (match && (best === null || match.index < best.index)) {
        best = { category, index: match.index };
      }
    }
  }
  return best?.category ?? null;
}

function containsFurnitureKeyword(text: string): boolean {
  return guessCategory(text) !== null;
}

/** Ubah balasan mentah model (string) menjadi objek. Tidak pernah melempar error. */
export function parseModelContent(raw: unknown): Record<string, unknown> {
  if (raw !== null && typeof raw === 'object' && !Array.isArray(raw)) {
    return raw as Record<string, unknown>;
  }
  if (typeof raw !== 'string') return {};

  const candidates = [raw, raw.match(/\{[\s\S]*\}/)?.[0]];
  for (const candidate of candidates) {
    if (!candidate) continue;
    try {
      const parsed: unknown = JSON.parse(candidate);
      if (parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
    } catch {
      // coba kandidat berikutnya
    }
  }
  return {};
}

function normalizeName(value: unknown, suspicious: boolean, warnings: string[]): string {
  if (typeof value !== 'string') {
    warnings.push('Nama tidak ditemukan dari AI, silakan isi manual.');
    return '';
  }
  const name = sanitizeText(value);
  if (name.length < NAME_MIN || name.length > NAME_MAX) {
    warnings.push(`Nama dari AI tidak valid (harus ${NAME_MIN}–${NAME_MAX} karakter), silakan isi manual.`);
    return '';
  }
  // Bila input mencurigakan, nama wajib terlihat seperti nama produk furniture.
  if (suspicious && !containsFurnitureKeyword(name)) {
    warnings.push('Nama dari AI tidak terlihat seperti produk furniture, dikosongkan.');
    return '';
  }
  return name;
}

function normalizeCategory(value: unknown, sourceText: string, warnings: string[]): Category {
  if (typeof value === 'string') {
    const found = CategoryFurniture.find(
      (c) => c.toLowerCase() === value.trim().toLowerCase(),
    );
    if (found) return found;
  }
  const guessed = guessCategory(sourceText);
  if (guessed) {
    warnings.push(`Kategori dari AI tidak valid, ditebak dari teks: ${guessed}.`);
    return guessed;
  }
  warnings.push(`Kategori tidak dapat ditentukan, diisi default "${DEFAULT_CATEGORY}". Mohon periksa.`);
  return DEFAULT_CATEGORY;
}

function normalizePrice(value: unknown, warnings: string[]): number {
  let price: number | null = null;

  if (typeof value === 'number' && Number.isFinite(value)) {
    price = Math.round(value);
  } else if (typeof value === 'string') {
    const digits = value.toLowerCase().replace(/rp|idr|[\s.,]/g, '');
    if (/^\d+$/.test(digits)) price = Number(digits);
  }

  if (price === null || price < 1 || price > PRICE_MAX) {
    warnings.push('Harga dari AI tidak valid atau tidak disebutkan, silakan isi manual.');
    return 0;
  }
  return price;
}

function normalizeDesc(value: unknown, warnings: string[]): string {
  if (value === undefined || value === null || value === '') return '';
  if (typeof value !== 'string') {
    warnings.push('Deskripsi dari AI tidak valid, dikosongkan.');
    return '';
  }
  const desc = sanitizeText(value);
  if (desc.length > DESC_MAX) {
    warnings.push(`Deskripsi dari AI dipotong menjadi ${DESC_MAX} karakter.`);
    return desc.slice(0, DESC_MAX).trim();
  }
  return desc;
}

/**
 * Trust boundary #2: balasan model TIDAK dipercaya.
 * Setiap field divalidasi ulang dan diberi fallback. Hanya field yang
 * di-whitelist yang dikembalikan — balasan mentah model tidak pernah diteruskan.
 */
export function normalizeFurnitureDraft(raw: unknown, sourceText: string): AiDraftResult {
  const warnings: string[] = [];
  const suspicious = isSuspiciousInput(sourceText);
  const obj = parseModelContent(raw);

  if (Object.keys(obj).length === 0) {
    warnings.push('Balasan AI tidak berformat JSON yang diharapkan, semua field memakai nilai fallback.');
  }
  if (suspicious) {
    warnings.push('Input terindikasi berisi instruksi untuk AI (prompt injection). Periksa draf dengan teliti.');
  }

  const draft: FurnitureDraft = {
    name: normalizeName(obj.name, suspicious, warnings),
    category: normalizeCategory(obj.category, sourceText, warnings),
    price: normalizePrice(obj.price, warnings),
    desc: normalizeDesc(obj.desc ?? obj.description, warnings),
  };

  return { draft, warnings, suspicious };
}
