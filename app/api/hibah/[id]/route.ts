import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { db as prisma } from '@/lib/db';

// PATCH /api/hibah/[id]  owner approve/reject request
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

  const { status } = await req.json(); // 'approved' | 'rejected'

  try {
    const user = await prisma.user.findUnique({ 
      where: { email: session.user.email! },
      include: { profile: true }
    });
    const request = await prisma.hibahRequest.findUnique({
      where: { id: Number(resolvedParams.id) },
    });

    if (!request) return NextResponse.json({ message: 'Not found' }, { status: 404 });

    const product = await prisma.product.findUnique({
      where: { id: request.productId! }
    });

    if (!product || product.userId !== user?.id) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
    }

    const updated = await prisma.hibahRequest.update({
      where: { id: Number(resolvedParams.id) },
      data: { status },
    });

    // Jika approved, reject semua request lain untuk produk yang sama
    if (status === 'approved') {
      await prisma.hibahRequest.updateMany({
        where: {
          productId: request.productId!,
          id: { not: Number(resolvedParams.id) },
        },
        data: { status: 'rejected' },
      });
      // Update status produk menjadi tidak tersedia
      await prisma.product.update({
        where: { id: request.productId! },
        data: { status: 'given' },
      });

      // Cari atau buat ChatRoom di Supabase agar sinkron dengan /chat
      const { supabase } = await import('@/lib/supabase');
      const requesterUser = request.requesterId
        ? await prisma.user.findUnique({ where: { id: request.requesterId }, select: { email: true } })
        : null;

      const { data: existingRooms } = await supabase
        .from('chat_rooms')
        .select('id')
        .or(`and(buyer_id.eq.${request.requesterId},seller_id.eq.${user.id}),and(buyer_id.eq.${user.id},seller_id.eq.${request.requesterId})`)
        .limit(1);

      let roomId = existingRooms?.[0]?.id;

      if (!roomId && request.requesterId) {
        const { data: newRoom } = await supabase
          .from('chat_rooms')
          .insert({
            product_id: product.id,
            buyer_id: request.requesterId,
            seller_id: user.id,
            buyer_email: requesterUser?.email || '',
            seller_email: user.email,
            product_title: product.title || 'Produk Hibah',
          })
          .select('id')
          .single();
        roomId = newRoom?.id;
      }

      // Send automated message via Supabase
      if (roomId) {
        await supabase.from('chat_messages').insert({
          room_id: roomId,
          sender_id: user.id,
          sender_name: user.profile?.name || user.email.split('@')[0],
          sender_email: user.email,
          message: `[PRODUK:${product.id}:${product.title}]\nPengajuan Hibah DITERIMA! Checkout Sekarang`,
          message_type: 'text'
        });
      }
    }

    return NextResponse.json({ success: true, updated });
  } catch (e: any) {
    return NextResponse.json({ message: e.message }, { status: 500 });
  }
}
