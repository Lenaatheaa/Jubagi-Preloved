import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { db as prisma } from '@/lib/db';

const ALLOWED_STATUSES = ['success', 'processing', 'shipped', 'review', 'completed'] as const;

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json();
  const { status } = body;

  if (!status || !ALLOWED_STATUSES.includes(status)) {
    return NextResponse.json({ message: 'Status tidak valid' }, { status: 400 });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) return NextResponse.json({ message: 'User not found' }, { status: 404 });

    const transactionId = parseInt(resolvedParams.id, 10);
    if (isNaN(transactionId)) {
      return NextResponse.json({ message: 'ID transaksi tidak valid' }, { status: 400 });
    }

    const transaction = await prisma.transaction.findUnique({
      where: { id: transactionId },
      include: { product: { select: { type: true } } },
    });

    if (!transaction) return NextResponse.json({ message: 'Transaction not found' }, { status: 404 });

    const isBuyer = transaction.buyerId === user.id;
    const isSeller = transaction.sellerId === user.id;

    if (!isBuyer && !isSeller) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
    }

    const currentStatus = transaction.status || 'pending';

    // Validasi aturan transisi status & otorisasi role
    if (status === 'success') {
      if (process.env.NODE_ENV !== 'development') {
        return NextResponse.json(
          { message: 'Konfirmasi pembayaran harus melalui Midtrans' },
          { status: 403 }
        );
      }
      if (!isBuyer || currentStatus !== 'pending') {
        return NextResponse.json({ message: 'Transisi status tidak diizinkan' }, { status: 400 });
      }
    } else if (status === 'processing') {
      if (!isSeller || currentStatus !== 'success') {
        return NextResponse.json(
          { message: 'Hanya penjual yang dapat memproses pesanan yang sudah dibayar' },
          { status: 403 }
        );
      }
    } else if (status === 'shipped') {
      if (!isSeller || currentStatus !== 'processing') {
        return NextResponse.json(
          { message: 'Hanya penjual yang dapat menandai pesanan dikirim setelah diproses' },
          { status: 403 }
        );
      }
    } else if (status === 'review') {
      if (!isBuyer || currentStatus !== 'shipped') {
        return NextResponse.json(
          { message: 'Hanya pembeli yang dapat mengonfirmasi penerimaan barang yang sedang dikirim' },
          { status: 403 }
        );
      }
    } else if (status === 'completed') {
      if (!isBuyer || currentStatus !== 'review') {
        return NextResponse.json(
          { message: 'Pesanan hanya dapat diselesaikan setelah dikonfirmasi diterima' },
          { status: 400 }
        );
      }
    }

    await prisma.$transaction(async (tx) => {
      // Atomic conditional update untuk mencegah race condition / double-credit saldo seller
      const updated = await tx.transaction.updateMany({
        where: { id: transaction.id, status: currentStatus },
        data: {
          status,
          ...(status === 'completed' ? { completedAt: new Date() } : {}),
        },
      });

      if (updated.count === 0) {
        throw new Error('Status transaksi sudah berubah. Silakan muat ulang halaman.');
      }

      if (status === 'success') {
        await tx.payment.updateMany({
          where: { transactionId: transaction.id },
          data: { paymentStatus: 'success' },
        });

        if (transaction.productId) {
          await tx.product.update({
            where: { id: transaction.productId },
            data: { status: 'sold' },
          });
        }
      }

      if (status === 'review' && transaction.sellerId) {
        const amountToTransfer = Number(transaction.sellerNet ?? transaction.totalPrice ?? 0);
        if (amountToTransfer > 0) {
          await tx.user.update({
            where: { id: transaction.sellerId },
            data: {
              balance: {
                increment: amountToTransfer,
              },
            },
          });
        }
      }
    });

    try {
      await prisma.orderStatusHistory.create({
        data: {
          transactionId: transaction.id,
          status,
          note: `Status diubah menjadi ${status}`,
        },
      });
    } catch {
      // Ignore if table not migrated
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    const statusCode = error.message?.includes('sudah berubah') ? 409 : 500;
    return NextResponse.json({ message: error.message || 'Server error' }, { status: statusCode });
  }
}
