import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { db as prisma } from '@/lib/db';

// GET /api/reviews?sellerId=X
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const sellerIdParam = searchParams.get('sellerId');
    const sellerId = sellerIdParam ? parseInt(sellerIdParam, 10) : NaN;

    if (isNaN(sellerId)) {
      return NextResponse.json({ message: 'sellerId tidak valid' }, { status: 400 });
    }

    const reviews = await prisma.review.findMany({
      where: {
        transaction: {
          sellerId,
        },
      },
      include: {
        transaction: {
          include: {
            product: {
              select: { title: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const reviewerIds = Array.from(
      new Set(reviews.map((r) => r.reviewerId).filter((id): id is number => id !== null))
    );

    const reviewers = reviewerIds.length > 0
      ? await prisma.user.findMany({
          where: { id: { in: reviewerIds } },
          include: { profile: true },
        })
      : [];

    const reviewerMap = new Map(reviewers.map((u) => [u.id, u]));

    const formatted = reviews.map((rev) => {
      const reviewer = rev.reviewerId ? reviewerMap.get(rev.reviewerId) : null;
      return {
        id: rev.id,
        rating: rev.rating || 0,
        comment: rev.comment || '',
        createdAt: rev.createdAt,
        reviewerName: reviewer?.profile?.name || reviewer?.email?.split('@')[0] || 'Pembeli',
        reviewerAvatar: reviewer?.profile?.avatar || null,
        productTitle: rev.transaction?.product?.title || 'Produk',
      };
    });

    return NextResponse.json(formatted);
  } catch (error: any) {
    console.error('[GET /api/reviews]', error);
    return NextResponse.json({ message: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { transactionId, rating, comment } = body;
    const txId = Number(transactionId);
    const numRating = Number(rating);

    if (!txId || isNaN(txId) || !numRating || numRating < 1 || numRating > 5) {
      return NextResponse.json({ message: 'Data ulasan tidak valid (rating 1-5 wajib diisi)' }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    });

    if (!user) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    const transaction = await prisma.transaction.findUnique({
      where: { id: txId },
    });

    if (!transaction) {
      return NextResponse.json({ message: 'Transaksi tidak ditemukan' }, { status: 404 });
    }

    if (transaction.buyerId !== user.id) {
      return NextResponse.json({ message: 'Forbidden: Hanya pembeli transaksi ini yang dapat memberi ulasan' }, { status: 403 });
    }

    if (transaction.status !== 'review' && transaction.status !== 'completed') {
      return NextResponse.json({ message: 'Transaksi belum siap untuk diberi ulasan' }, { status: 400 });
    }

    const existingReview = await prisma.review.findFirst({
      where: {
        transactionId: txId,
        reviewerId: user.id,
      },
    });

    if (existingReview) {
      return NextResponse.json({ message: 'Anda sudah memberikan ulasan untuk transaksi ini' }, { status: 400 });
    }

    const review = await prisma.review.create({
      data: {
        rating: numRating,
        comment: typeof comment === 'string' ? comment.trim() : '',
        transactionId: txId,
        reviewerId: user.id,
      },
    });

    return NextResponse.json({ success: true, review });
  } catch (error: any) {
    console.error('[POST /api/reviews]', error);
    return NextResponse.json({ message: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
