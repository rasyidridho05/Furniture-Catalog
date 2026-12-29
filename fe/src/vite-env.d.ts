/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL backend, mis. https://furniture-catalog-api.onrender.com (tanpa "/" di akhir). */
  readonly VITE_API_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
