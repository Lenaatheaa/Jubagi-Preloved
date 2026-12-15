import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { db as prisma } from '@/lib/db';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any)?.role !== 'admin') {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 403 });
    }

    const disputes = await prisma.dispute.findMany({
      include: {
        transaction: {
          include: {
            product: true,
          },
        },
        complainant: {
          select: {
            profile: { select: { name: true } },
            email: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const formatted = disputes.map((d) => ({
      ...d,
      transaction: {
        ...d.transaction,
        totalPrice: d.transaction.totalPrice ? Number(d.transaction.totalPrice) : 0,
        adminFee: d.transaction.adminFee ? Number(d.transaction.adminFee) : 0,
        sellerNet: d.transaction.sellerNet ? Number(d.transaction.sellerNet) : 0,
        product: d.transaction.product
          ? {
              ...d.transaction.product,
              price: d.transaction.product.price ? Number(d.transaction.product.price) : 0,
            }
          : null,
      },
    }));

    return NextResponse.json(formatted, { status: 200 });
  } catch (error) {
    console.error('Fetch disputes error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
