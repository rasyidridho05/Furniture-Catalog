import { useEffect, useState } from 'react';
import type { Furniture } from '../types/furniture';
import Header from '../components/Header';
import CatalogSummary from '../components/CatalogSummary';
import List from '../components/List';
import Footer from '../components/Footer';
import { getAllFurniture } from '../services/furnitureAPI';
import { API_BASE_URL } from '../services/apiClient';

export default function CatalogPage() {
  const [list, setList] = useState<Furniture[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    getAllFurniture()
      .then(setList)
      .catch(() =>
        setErrorMsg(
          `Gagal memuat data. Pastikan backend berjalan di ${API_BASE_URL}`,
        ),
      )
      .finally(() => setLoading(false));
  }, []);

  const totalCategory = new Set(list.map((f) => f.category)).size;
  const cheapest =
    list.length > 0 ? Math.min(...list.map((f) => f.price)) : null;

  return (
    <>
      <Header
        title="Katalog Furniture"
        subtitle="Rancang rumah impianmu. Satu furniture pada satu waktu."
      />

      <main className="mx-auto max-w-6xl px-5">
        <CatalogSummary
          totalItem={list.length}
          totalCategory={totalCategory}
          cheapest={cheapest}
        />

        {loading && (
          <p className="py-20 text-center text-brand-gray">Memuat data...</p>
        )}
        {errorMsg && (
          <p className="py-20 text-center text-red-600">{errorMsg}</p>
        )}

        {!loading && !errorMsg && <List list={list} />}
      </main>

      <Footer />
    </>
  );
}
