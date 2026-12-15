import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const inputClass =
  'w-full rounded-xl border border-black/10 bg-brand-bg px-3.5 py-3 text-base outline-none transition placeholder:text-black/30 focus:border-brand-blue focus:bg-white focus:ring-4 focus:ring-brand-blue/15';

export default function RegisterPage() {
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await register(name, email, password);
      navigate('/login', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mendaftar');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-brand-bg px-5 py-12">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl shadow-black/5 sm:p-10">
        <div className="mb-8 text-center">
          <Link
            to="/"
            className="text-xs font-semibold uppercase tracking-wider text-brand-blue hover:underline"
          >
            ← Kembali ke Katalog
          </Link>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight">
            Daftar Akun Admin
          </h1>
          <p className="mt-2 text-sm text-brand-gray">
            Buat akun untuk mengakses Dashboard Admin.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <label className="flex flex-col gap-2 text-sm font-medium">
            Nama Lengkap
            <input
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Muhammad Rasyid"
              className={inputClass}
            />
          </label>

          <label className="flex flex-col gap-2 text-sm font-medium">
            Email
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@furniture.com"
              className={inputClass}
            />
          </label>

          <label className="flex flex-col gap-2 text-sm font-medium">
            Password
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              className={inputClass}
            />
          </label>

          {error && (
            <p className="rounded-xl bg-red-50 px-4 py-3 text-center text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 w-full rounded-full bg-brand-blue py-3.5 text-base font-medium text-white transition hover:bg-brand-blue-hover disabled:opacity-60"
          >
            {submitting ? 'Mendaftar...' : 'Daftar'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-brand-gray">
          Sudah punya akun?{' '}
          <Link
            to="/login"
            className="font-medium text-brand-blue hover:underline"
          >
            Masuk di sini
          </Link>
        </p>
      </div>
    </div>
  );
}
