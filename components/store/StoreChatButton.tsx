'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { MessageCircle, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/useToast';

interface StoreChatButtonProps {
  sellerId: number;
  firstProductId?: number;
}

export function StoreChatButton({ sellerId, firstProductId }: StoreChatButtonProps) {
  const router = useRouter();
  const { data: session } = useSession();
  const toast = useToast();
  const [loading, setLoading] = useState(false);

  const handleChat = async () => {
    if (!session?.user) {
      toast.error('Silakan login terlebih dahulu untuk menghubungi penjual.');
      return;
    }

    if (!firstProductId) {
      router.push('/chat');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/chat/rooms?productId=${firstProductId}&sellerId=${sellerId}`);
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || 'Gagal membuka percakapan');
        return;
      }
      if (data.room?.id) {
        router.push(`/chat?roomId=${data.room.id}`);
      } else {
        router.push('/chat');
      }
    } catch {
      toast.error('Terjadi kesalahan saat membuka chat.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleChat}
      disabled={loading}
      className="w-full bg-primary hover:bg-primary/90 text-white font-bold px-8 py-3 rounded-xl shadow-lg shadow-primary/30 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
    >
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <MessageCircle className="w-4 h-4" />}
      Chat Penjual
    </button>
  );
}
