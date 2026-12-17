import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { db as prisma } from '@/lib/db';
import { supabase } from '@/lib/supabase';

// POST /api/chat/messages
export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: { profile: true },
    });
    if (!user) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    const { roomId, message, senderName, messageType = 'text', offerAmount } = await request.json();

    if (!roomId || !message) {
      return NextResponse.json({ message: 'Data tidak lengkap' }, { status: 400 });
    }

    // Verifikasi user adalah peserta room chat tersebut
    const { data: room, error: roomError } = await supabase
      .from('chat_rooms')
      .select('id, buyer_id, seller_id')
      .eq('id', roomId)
      .maybeSingle();

    if (roomError || !room) {
      return NextResponse.json({ message: 'Room chat tidak ditemukan' }, { status: 404 });
    }

    if (room.buyer_id !== user.id && room.seller_id !== user.id) {
      return NextResponse.json({ message: 'Forbidden: Anda bukan peserta percakapan ini' }, { status: 403 });
    }

    const { data, error } = await supabase
      .from('chat_messages')
      .insert({
        room_id: roomId,
        sender_id: user.id,
        sender_name: senderName || user.profile?.name || session.user.name || 'Pengguna',
        sender_email: user.email,
        message,
        message_type: messageType,
        offer_amount: offerAmount || null,
      })
      .select()
      .single();

    if (error) {
      console.error('[POST /api/chat/messages]', error);
      return NextResponse.json({ message: 'Gagal mengirim pesan' }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: data });
  } catch (error: any) {
    console.error('[POST /api/chat/messages]', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}

// GET /api/chat/messages?roomId=X
export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });
  if (!user) {
    return NextResponse.json({ message: 'User not found' }, { status: 404 });
  }

  const { searchParams } = new URL(request.url);
  const roomId = searchParams.get('roomId');

  if (!roomId) {
    return NextResponse.json({ message: 'roomId diperlukan' }, { status: 400 });
  }

  // Verifikasi user adalah peserta room chat tersebut
  const { data: room, error: roomError } = await supabase
    .from('chat_rooms')
    .select('id, buyer_id, seller_id')
    .eq('id', roomId)
    .maybeSingle();

  if (roomError || !room) {
    return NextResponse.json({ message: 'Room chat tidak ditemukan' }, { status: 404 });
  }

  if (room.buyer_id !== user.id && room.seller_id !== user.id) {
    return NextResponse.json({ message: 'Forbidden: Anda bukan peserta percakapan ini' }, { status: 403 });
  }

  const { data, error } = await supabase
    .from('chat_messages')
    .select('*')
    .eq('room_id', roomId)
    .order('created_at', { ascending: true });

  if (error) {
    return NextResponse.json({ message: 'Gagal mengambil pesan' }, { status: 500 });
  }

  return NextResponse.json({ messages: data || [] });
}
