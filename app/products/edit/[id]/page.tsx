'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import { useToast } from '@/hooks/useToast';

export default function EditProductPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: session, status } = useSession();
  const toast = useToast();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [productType, setProductType] = useState<'jual' | 'hibah'>('jual');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [condition, setCondition] = useState('lightly_used');
  const [size, setSize] = useState('');
  const [brand, setBrand] = useState('');
  const [dealMethod, setDealMethod] = useState<'pickup' | 'delivery' | 'both'>('both');

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/');
      return;
    }
    if (status === 'authenticated' && id) {
      fetchProduct();
    }
  }, [status, id]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/products/${id}`);
      if (!res.ok) {
        toast.error('Produk tidak ditemukan');
        router.push('/profile');
        return;
      }
      const data = await res.json();
      const currentEmail = session?.user?.email?.toLowerCase();
      if (data.user?.email && currentEmail && data.user.email.toLowerCase() !== currentEmail) {
        toast.error('Anda tidak memiliki izin mengedit produk ini');
        router.push(`/products/${id}`);
        return;
      }

      setProductType(data.type === 'hibah' ? 'hibah' : 'jual');
      setTitle(data.title || '');
      setDescription(data.description || '');
      setPrice(data.price ? String(data.price) : '');
      setCondition(data.condition || 'lightly_used');
      setSize(data.size || '');
      setBrand(data.brand || '');
      setDealMethod(data.dealMethod || 'both');
    } catch {
      toast.error('Gagal memuat data produk');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 3) {
      toast.error('Judul produk minimal 3 karakter');
      return;
    }
    if (productType === 'jual' && (!price || Number(price) <= 0)) {
      toast.error('Harga wajib diisi untuk barang dijual');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          price: productType === 'hibah' ? null : Number(price),
          condition,
          size: size.trim() || null,
          brand: brand.trim() || null,
          dealMethod,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Gagal memperbarui produk');
      }

      toast.success('Produk berhasil diperbarui!');
      router.push(`/products/${id}`);
      router.refresh();
    } catch (error: any) {
      toast.error(error.message || 'Terjadi kesalahan');
    } finally {
      setSaving(false);
    }
  };

  if (loading || status === 'loading') {
    return (
      <div className="min-h-screen bg-muted flex items-center justify-center pt-20">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted pt-28 pb-20">
      <div className="max-w-2xl mx-auto px-4 lg:px-6">
        <Link
          href={`/products/${id}`}
          className="inline-flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Detail Produk
        </Link>

        <div className="bg-card rounded-3xl p-6 md:p-8 shadow-sm border border-border">
          <h1 className="text-2xl font-black text-foreground mb-6">Edit Produk</h1>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-foreground mb-2">Judul Produk</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full bg-muted border border-border rounded-xl px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>

            {productType === 'jual' && (
              <div>
                <label className="block text-sm font-bold text-foreground mb-2">Harga (Rp)</label>
                <input
                  type="number"
                  min={1}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                  className="w-full bg-muted border border-border rounded-xl px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-foreground mb-2">Kondisi</label>
                <select
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                  className="w-full bg-muted border border-border rounded-xl px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                >
                  <option value="brand_new">Baru (Brand New)</option>
                  <option value="like_new">Seperti Baru (Like New)</option>
                  <option value="lightly_used">Jarang Dipakai (Lightly Used)</option>
                  <option value="well_used">Sering Dipakai (Well Used)</option>
                  <option value="heavily_used">Pemakaian Berat (Heavily Used)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-foreground mb-2">Metode Transaksi</label>
                <select
                  value={dealMethod}
                  onChange={(e) => setDealMethod(e.target.value as 'pickup' | 'delivery' | 'both')}
                  className="w-full bg-muted border border-border rounded-xl px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                >
                  <option value="both">COD / Pengiriman</option>
                  <option value="delivery">Pengiriman Saja</option>
                  <option value="pickup">Ambil Sendiri / COD</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-foreground mb-2">Merek (Opsional)</label>
                <input
                  type="text"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  className="w-full bg-muted border border-border rounded-xl px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-foreground mb-2">Ukuran / Varian (Opsional)</label>
                <input
                  type="text"
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  className="w-full bg-muted border border-border rounded-xl px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-foreground mb-2">Deskripsi</label>
              <textarea
                rows={5}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-muted border border-border rounded-xl px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-3.5 rounded-xl transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
              Simpan Perubahan
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
