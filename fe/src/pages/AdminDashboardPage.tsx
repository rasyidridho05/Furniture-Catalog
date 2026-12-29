import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { Furniture } from '../types/furniture';
import { ListCategory } from '../types/furniture';
import { useAuth } from '../context/AuthContext';
import CatalogSummary from '../components/CatalogSummary';
import FormAdd from '../components/FormAdd';
import type { DataForm } from '../components/FormAdd';
import Footer from '../components/Footer';
import { API_BASE_URL, ApiError } from '../services/apiClient';
import {
  createFurniture,
  deleteFurniture,
  getAllFurniture,
  updateFurniture,
} from '../services/furnitureAPI';
import { rupiahFormat } from '../utils/rupiah.format';

export default function AdminDashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [list, setList] = useState<Furniture[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<Furniture | null>(null);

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

  const handleAuthError = useCallback(
    (err: unknown) => {
      if (err instanceof ApiError && err.status === 401) {
        logout();
        navigate('/login', { replace: true });
        return true;
      }
      return false;
    },
    [logout, navigate],
  );

  const openAdd = () => {
    setEditing(null);
    setIsModalOpen(true);
  };

  const openEdit = (item: Furniture) => {
    setEditing(item);
    setIsModalOpen(true);
  };

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    setEditing(null);
  }, []);

  const handleSubmit = async (data: DataForm) => {
    try {
      if (editing) {
        const updated = await updateFurniture(editing.id, data);
        setList((prev) => prev.map((f) => (f.id === updated.id ? updated : f)));
      } else {
        const created = await createFurniture(data);
        setList((prev) => [created, ...prev]);
      }
    } catch (err) {
      if (handleAuthError(err)) return;
      throw err;
    }
  };

  const handleDelete = async (item: Furniture) => {
    const confirmed = window.confirm(
      `Hapus produk "${item.name}" dari katalog?`,
    );
    if (!confirmed) return;

    try {
      await deleteFurniture(item.id);
      setList((prev) => prev.filter((f) => f.id !== item.id));
    } catch (err) {
      if (handleAuthError(err)) return;
      alert(err instanceof Error ? err.message : 'Gagal menghapus data');
    }
  };

  const filteredList = useMemo(() => {
    const query = search.trim().toLowerCase();
    return list.filter((item) => {
      const matchCategory = !categoryFilter || item.category === categoryFilter;
      const matchSearch =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.desc.toLowerCase().includes(query);
      return matchCategory && matchSearch;
    });
  }, [list, search, categoryFilter]);

  const totalCategory = new Set(list.map((f) => f.category)).size;
  const cheapest =
    list.length > 0 ? Math.min(...list.map((f) => f.price)) : null;

  return (
    <>
      <nav className="sticky top-0 z-20 border-b border-black/5 bg-white/70 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5">
          <div className="flex items-center gap-4">
            <span className="text-sm font-semibold tracking-tight">
              Admin Dashboard
            </span>
            <Link
              to="/"
              className="text-sm text-brand-gray transition hover:text-brand-blue"
            >
              Lihat Katalog
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-brand-gray sm:inline">
              {user?.name} ({user?.email})
            </span>
            <button
              onClick={() => {
                logout();
                navigate('/login');
              }}
              className="rounded-full border border-black/10 bg-white px-4 py-1.5 text-sm font-medium text-brand-text transition hover:bg-black/5"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <header className="px-5 pb-8 pt-10">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-blue">
              JWT Protected Workspace
            </span>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">
              Kelola Produk Katalog
            </h1>
            <p className="mt-1 text-sm text-brand-gray">
              Tambah, ubah, dan hapus data furniture langsung ke database.
            </p>
          </div>

          <button
            onClick={openAdd}
            className="h-fit rounded-xl bg-brand-blue px-6 py-3 text-sm font-medium text-white transition hover:bg-brand-blue-hover"
          >
            + Tambah Produk
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5">
        <CatalogSummary
          totalItem={list.length}
          totalCategory={totalCategory}
          cheapest={cheapest}
        />

        <section className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama atau deskripsi produk..."
              className="w-full rounded-xl border border-black/10 bg-brand-bg px-4 py-2.5 text-sm outline-none transition focus:border-brand-blue focus:bg-white sm:max-w-xs"
            />

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-xl border border-black/10 bg-brand-bg px-4 py-2.5 text-sm outline-none transition focus:border-brand-blue focus:bg-white"
            >
              <option value="">Semua Kategori</option>
              {ListCategory.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {loading && (
            <p className="py-16 text-center text-brand-gray">Memuat data...</p>
          )}
          {errorMsg && (
            <p className="py-16 text-center text-red-600">{errorMsg}</p>
          )}

          {!loading && !errorMsg && filteredList.length === 0 && (
            <p className="py-16 text-center text-brand-gray">
              Tidak ada produk yang sesuai.
            </p>
          )}

          {!loading && !errorMsg && filteredList.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-black/10 text-xs uppercase tracking-wider text-brand-gray">
                    <th className="pb-3 pr-4 font-semibold">Produk</th>
                    <th className="pb-3 pr-4 font-semibold">Kategori</th>
                    <th className="pb-3 pr-4 font-semibold">Harga</th>
                    <th className="pb-3 pr-4 font-semibold">Deskripsi</th>
                    <th className="pb-3 text-right font-semibold">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5">
                  {filteredList.map((item) => (
                    <tr key={item.id} className="align-middle">
                      <td className="py-4 pr-4">
                        <div className="flex items-center gap-3">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="h-12 w-12 rounded-xl object-cover bg-brand-bg"
                            />
                          ) : (
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-bg text-[10px] text-brand-gray">
                              No Img
                            </div>
                          )}
                          <span className="font-medium text-brand-text">
                            {item.name}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 pr-4">
                        <span className="rounded-full bg-brand-bg px-3 py-1 text-xs font-medium text-brand-blue">
                          {item.category}
                        </span>
                      </td>
                      <td className="py-4 pr-4 font-medium">
                        {rupiahFormat(item.price)}
                      </td>
                      <td className="max-w-xs truncate py-4 pr-4 text-brand-gray">
                        {item.desc}
                      </td>
                      <td className="py-4 text-right">
                        <div className="flex justify-end gap-3">
                          <button
                            onClick={() => openEdit(item)}
                            className="text-sm font-medium text-orange-500 transition hover:underline"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(item)}
                            className="text-sm font-medium text-red-500 transition hover:underline"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      <Footer />

      {isModalOpen && (
        <FormAdd
          key={editing?.id ?? 'new'}
          initial={editing ?? undefined}
          onAdd={handleSubmit}
          onClose={closeModal}
        />
      )}
    </>
  );
}
