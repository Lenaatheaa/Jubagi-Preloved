import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { db as prisma } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.redirect(new URL('/?auth=login', req.url));
    }

    const formData = await req.formData();
    const amount = Number(formData.get('amount'));
    const bankName = String(formData.get('bankName') || '').trim();
    const accountNumber = String(formData.get('accountNumber') || '').trim();
    const accountName = String(formData.get('accountName') || '').trim();

    if (!Number.isFinite(amount) || !Number.isInteger(amount) || amount < 10000 || !bankName || !accountNumber || !accountName) {
      return NextResponse.redirect(new URL('/dashboard/withdrawals?error=invalid_data', req.url));
    }

    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user || user.balance < amount) {
      return NextResponse.redirect(new URL('/dashboard/withdrawals?error=insufficient_balance', req.url));
    }

    // Atomic conditional update mencegah race condition / saldo minus
    await prisma.$transaction(async (tx) => {
      const updatedUser = await tx.user.updateMany({
        where: { id: user.id, balance: { gte: amount } },
        data: { balance: { decrement: amount } },
      });

      if (updatedUser.count === 0) {
        throw new Error('INSUFFICIENT_BALANCE');
      }

      await tx.withdrawal.create({
        data: {
          userId: user.id,
          amount,
          bankName,
          accountNumber,
          accountName,
          status: 'pending',
        },
      });
    });

    return NextResponse.redirect(new URL('/dashboard/withdrawals?success=true', req.url));
  } catch (error: any) {
    if (error?.message === 'INSUFFICIENT_BALANCE') {
      return NextResponse.redirect(new URL('/dashboard/withdrawals?error=insufficient_balance', req.url));
    }
    console.error('Withdrawal error:', error);
    return NextResponse.redirect(new URL('/dashboard/withdrawals?error=server_error', req.url));
  }
}
