'use client';

import { useState, useEffect } from 'react';
import { ShoppingBag, X, Mail, Lock, User, Phone, MapPin, Loader2 } from 'lucide-react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode?: 'login' | 'register';
  initialError?: string;
}

export function AuthModal({ isOpen, onClose, mode: initialMode = 'login', initialError = '' }: AuthModalProps) {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [isLoading, setIsLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState(initialError);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    address: '',
  });

  useEffect(() => {
    setMode(initialMode);
    setError(initialError);
    setGoogleLoading(false);
    setFormData({ name: '', email: '', password: '', phone: '', address: '' });
  }, [initialMode, initialError, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const res = await signIn('credentials', {
        redirect: false,
        email: formData.email,
        password: formData.password,
      });

      if (res?.error) {
        setError(res.error);
      } else {
        onClose();
        // Admin: langsung redirect ke dashboard admin
        if (formData.email === 'admin') {
          router.push('/admin');
        } else {
          router.refresh();
        }
      }
    } catch (err) {
      setError('Terjadi kesalahan pada server');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || 'Gagal mendaftar');
        setIsLoading(false);
        return;
      }

      // Jika register sukses, langsung login-kan
      const loginRes = await signIn('credentials', {
        redirect: false,
        email: formData.email,
        password: formData.password,
      });

      if (loginRes?.error) {
        setError('Pendaftaran berhasil, tetapi gagal masuk secara otomatis');
      } else {
        router.refresh();
        onClose();
      }
    } catch (err) {
      setError('Terjadi kesalahan pada server');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="relative bg-card rounded-[2rem] w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute right-4 top-4 w-8 h-8 flex items-center justify-center bg-muted hover:bg-gray-200 rounded-full text-muted-foreground transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header (Logo & Title) */}
        <div className="pt-8 pb-4 px-8 flex flex-col items-center justify-center text-center relative">
           <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-primary/10 to-transparent -z-10" />
           <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center text-white shadow-lg shadow-primary/30 mb-3">
              <ShoppingBag className="w-7 h-7" />
           </div>
           <h2 className="text-2xl font-black tracking-tight text-foreground mb-1">
              JU<span className="text-primary">BAGI</span>
           </h2>
           <p className="text-sm text-muted-foreground">
              {mode === 'login' ? 'Selamat datang kembali!' : 'Daftar untuk mulai berbagi'}
           </p>
           {error && <p className="text-sm text-red-500 mt-2 font-medium bg-red-50 px-3 py-1 rounded-md">{error}</p>}
        </div>

        {/* Form Container */}
        <div className="px-8 pb-8">
          {mode === 'login' ? (
            // ================= LOGIN FORM =================
            <form onSubmit={handleLogin} className="flex flex-col gap-4">
              <div className="space-y-3">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <input required name="email" value={formData.email} onChange={handleChange} type="text" placeholder="Email" className="w-full pl-11 pr-4 py-3 bg-muted border border-border rounded-xl focus:bg-card focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all outline-none" />
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <input required name="password" value={formData.password} onChange={handleChange} type="password" placeholder="Password" className="w-full pl-11 pr-4 py-3 bg-muted border border-border rounded-xl focus:bg-card focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all outline-none" />
                </div>
                <div className="flex justify-end">
                  <button type="button" onClick={() => { onClose(); router.push('/forgot-password'); }} className="text-sm font-medium text-primary hover:underline">Lupa Password?</button>
                </div>
              </div>

              <button disabled={isLoading} type="submit" className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-3 rounded-xl transition-all shadow-md hover:shadow-lg hover:shadow-primary/30 active:scale-[0.98] disabled:opacity-70 flex justify-center items-center">
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Masuk'}
              </button>

              <div className="relative flex items-center py-2">
                <div className="flex-grow border-t border-border"></div>
                <span className="flex-shrink-0 mx-4 text-xs text-muted-foreground font-medium uppercase">Atau</span>
                <div className="flex-grow border-t border-border"></div>
              </div>

              <button 
                type="button" 
                disabled={googleLoading || isLoading}
                onClick={() => {
                  setGoogleLoading(true);
                  setError('');
                  signIn('google', { callbackUrl: '/' });
                }}
                className="w-full bg-card border border-border hover:bg-muted text-foreground font-bold py-3 rounded-xl transition-all shadow-sm active:scale-[0.98] disabled:opacity-70 flex items-center justify-center gap-2"
              >
                 {googleLoading ? (
                   <Loader2 className="w-5 h-5 animate-spin" />
                 ) : (
                   <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                   </svg>
                 )}
                 Lanjutkan dengan Gmail
              </button>

              <p className="text-center text-sm text-muted-foreground mt-2">
                Belum punya akun?{' '}
                <button type="button" onClick={() => { setMode('register'); setError(''); }} className="font-bold text-primary hover:underline">
                  Daftar di sini
                </button>
              </p>
            </form>
          ) : (
            // ================= REGISTER FORM =================
            <form onSubmit={handleRegister} className="flex flex-col gap-4">
              <div className="space-y-3 max-h-[40vh] overflow-y-auto px-1 -mx-1 pb-1 custom-scrollbar">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <input required name="name" value={formData.name} onChange={handleChange} type="text" placeholder="Username / Nama Lengkap" className="w-full pl-11 pr-4 py-3 bg-muted border border-border rounded-xl focus:bg-card focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all outline-none" />
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <input required name="email" value={formData.email} onChange={handleChange} type="email" placeholder="Alamat Email" className="w-full pl-11 pr-4 py-3 bg-muted border border-border rounded-xl focus:bg-card focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all outline-none" />
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <input required name="password" value={formData.password} onChange={handleChange} type="password" placeholder="Password (Min. 8 karakter)" className="w-full pl-11 pr-4 py-3 bg-muted border border-border rounded-xl focus:bg-card focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all outline-none" />
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Phone className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <input required name="phone" value={formData.phone} onChange={handleChange} type="tel" placeholder="Nomor Telepon (Contoh: 0812...)" className="w-full pl-11 pr-4 py-3 bg-muted border border-border rounded-xl focus:bg-card focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all outline-none" />
                </div>
                <div className="relative">
                  <div className="absolute top-3 left-0 pl-4 pointer-events-none">
                    <MapPin className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <textarea required name="address" value={formData.address} onChange={handleChange} placeholder="Alamat Lengkap Pengiriman" rows={2} className="w-full pl-11 pr-4 py-3 bg-muted border border-border rounded-xl focus:bg-card focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all outline-none resize-none" />
                </div>
              </div>

              <button disabled={isLoading} type="submit" className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-3 rounded-xl transition-all shadow-md hover:shadow-lg hover:shadow-primary/30 active:scale-[0.98] mt-2 flex justify-center items-center">
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Buat Akun JUBAGI'}
              </button>

              <p className="text-center text-sm text-muted-foreground mt-2">
                Sudah punya akun?{' '}
                <button type="button" onClick={() => { setMode('login'); setError(''); }} className="font-bold text-primary hover:underline">
                  Masuk di sini
                </button>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
