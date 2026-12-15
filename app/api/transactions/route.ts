import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { db as prisma } from '@/lib/db';
import midtransClient from 'midtrans-client';
import { catchAsync } from '@/lib/api/apiHandler';
import { transactionLimiter } from '@/lib/api/rateLimit';
import { createTransactionSchema } from '@/lib/schemas/transaction.schema';
import { getMidtransConfig, resolveRequestOrigin } from '@/lib/midtrans';
import { calculateShippingRates } from '@/lib/shipping';

//  GET: Ambil riwayat transaksi user yang sedang login 
export const GET = catchAsync(async (request: Request) => {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const url = new URL(request.url);
  const role = url.searchParams.get('role') || 'buyer';

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: { id: true },
  });

  if (!user) return NextResponse.json([], { status: 200 });

  // Ambil transaksi berdasarkan role (buyer atau seller)
  const transactions = await prisma.transaction.findMany({
    where: role === 'seller' ? { sellerId: user.id } : { buyerId: user.id },
    orderBy: { createdAt: 'desc' },
    include: {
      payments: {
        orderBy: { createdAt: 'desc' },
        take: 1,
      },
    },
  });

  // Ambil data produk untuk setiap transaksi
  const productIds = transactions
    .map(t => t.productId)
    .filter((id): id is number => id !== null);

  const products = await prisma.product.findMany({
    where: { id: { in: productIds } },
    include: {
      images: { take: 1 },
      user: { include: { profile: { select: { name: true } } } },
    },
  });

  const productMap = new Map(products.map(p => [p.id, p]));

  const formatted = transactions.map(t => {
    const product = t.productId ? productMap.get(t.productId) : null;
    const latestPayment = t.payments[0];

    return {
      id: t.id,
      status: t.status || 'pending',
      totalPrice: t.totalPrice ? Number(t.totalPrice) : 0,
      adminFee: t.adminFee ? Number(t.adminFee) : 0,
      sellerNet: t.sellerNet ? Number(t.sellerNet) : 0,
      feeType: t.feeType || 'seller',
      createdAt: t.createdAt,
      paymentMethod: latestPayment?.paymentMethod || null,
      paymentStatus: latestPayment?.paymentStatus || null,
      midtransOrderId: latestPayment?.midtransOrderId || null,
      shippingReceipt: (t as any).shippingReceipt || null,
      courier: (t as any).courier || null,
      shippedAt: (t as any).shippedAt || null,
      product: product
        ? {
            id: product.id,
            title: product.title || 'Produk Tidak Ditemukan',
            image: product.images[0]?.imageUrl || '',
            type: product.type,
            condition: product.condition,
            sellerName:
              product.user?.profile?.name ||
              product.user?.email?.split('@')[0] ||
              'Penjual JUBAGI',
          }
        : null,
    };
  });

  return NextResponse.json(formatted);
});

//  POST: Buat transaksi baru 
export const POST = catchAsync(async (request: Request) => {
  // Terapkan rate limiting
  const rateLimitResponse = transactionLimiter(request, 'create_transaction');
  if (rateLimitResponse) return rateLimitResponse;

  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();

  // Validasi input dengan Zod
  const validation = createTransactionSchema.safeParse(body);
  if (!validation.success) {
    return NextResponse.json({
      success: false,
      message: 'Validasi input transaksi gagal',
      errors: validation.error.format()
    }, { status: 400 });
  }

  const { productId, offerPrice, shippingMethod, paymentMethod } = validation.data;

  let platformFeeRate = 0.05;
  try {
    const feeSetting = await prisma.platformSetting.findUnique({ where: { key: 'PLATFORM_FEE_RATE' } });
    if (feeSetting && feeSetting.value) {
      platformFeeRate = Number(feeSetting.value);
    }
  } catch (e) {
    console.warn('Could not load PLATFORM_FEE_RATE from db', e);
  }
  const calculateAdminFee = (amount: number) => Math.round(amount * platformFeeRate);

  // 1. Get user dengan profile
  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: { profile: true },
  });

  if (!user) return NextResponse.json({ message: 'User not found' }, { status: 404 });

  // Validasi profil lengkap
  if (!user.profile?.phone || !user.profile?.address) {
    return NextResponse.json(
      { message: 'Profil tidak lengkap', missingProfile: true },
      { status: 400 }
    );
  }

  // 2. Get product
  const product = await prisma.product.findUnique({
    where: { id: parseInt(productId) },
  });

  if (!product || product.deletedAt) {
    return NextResponse.json({ message: 'Produk tidak ditemukan' }, { status: 404 });
  }

  if (product.userId === user.id) {
    return NextResponse.json({ message: 'Kamu tidak bisa membeli atau mengambil barang milikmu sendiri' }, { status: 400 });
  }

  const isHibah = product.type === 'hibah';

  if (isHibah) {
    if (product.status !== 'available' && product.status !== 'given') {
      return NextResponse.json({ message: 'Produk hibah ini sudah tidak tersedia' }, { status: 400 });
    }
    if (product.status === 'given') {
      const approvedHibah = await prisma.hibahRequest.findFirst({
        where: { productId: product.id, requesterId: user.id, status: 'approved' },
      });
      if (!approvedHibah) {
        return NextResponse.json({ message: 'Produk hibah ini sudah diberikan ke peminat lain' }, { status: 400 });
      }
    }
  } else if (product.status !== 'available') {
    return NextResponse.json({ message: 'Produk ini sudah terjual atau tidak tersedia' }, { status: 400 });
  }

  // Validasi harga penawaran jika menggunakan offerPrice
  let productPrice = isHibah ? 0 : Number(product.price ?? 0);
  if (!isHibah && offerPrice !== undefined) {
    const acceptedOffer = await prisma.priceOffer.findFirst({
      where: {
        productId: product.id,
        buyerId: user.id,
        offerPrice: BigInt(offerPrice),
        status: 'accepted',
      },
    });
    if (!acceptedOffer) {
      return NextResponse.json(
        { message: 'Harga tawaran belum disetujui penjual atau tidak valid' },
        { status: 400 }
      );
    }
    productPrice = Number(acceptedOffer.offerPrice);
  }

  // Hitung ongkos kirim di server agar konsisten dengan checkout UI
  const rates = calculateShippingRates(user.profile.address, 1500);
  const selectedRate = rates.find(r => r.id === shippingMethod) || rates[0];
  const shippingPrice = isHibah || shippingMethod === 'pickup' ? 0 : selectedRate.price;

  const finalPrice = isHibah ? 0 : productPrice + shippingPrice;
  const adminFee = isHibah ? 0 : calculateAdminFee(productPrice);
  const sellerNet = isHibah ? 0 : Math.max(finalPrice - adminFee, 0);

  // 3. Buat transaksi di database
  const transaction = await prisma.transaction.create({
    data: {
      productId: product.id,
      buyerId: user.id,
      sellerId: product.userId,
      totalPrice: BigInt(finalPrice),
      adminFee: BigInt(adminFee),
      sellerNet: BigInt(sellerNet),
      feeType: 'seller',
      status: isHibah ? 'success' : 'pending',
    },
  });

  // Catat riwayat status (audit trail)  aman jika tabel belum ada
  try {
    await prisma.orderStatusHistory.create({
      data: {
        transactionId: transaction.id,
        status: transaction.status || 'pending',
        note: isHibah
          ? 'Transaksi hibah gratis berhasil dibuat dan disetujui otomatis'
          : 'Transaksi berhasil dibuat, menunggu pembayaran dari pembeli',
      },
    });
  } catch {
    console.warn('[Transactions] Gagal mencatat OrderStatusHistory  tabel mungkin belum di-migrate');
  }

  // 4. Jika hibah, langsung sukses tanpa pembayaran Midtrans
  if (isHibah) {
    await prisma.payment.create({
      data: {
        transactionId: transaction.id,
        midtransOrderId: `HIBAH-${transaction.id}`,
        paymentMethod: 'hibah',
        paymentStatus: 'success',
        amount: BigInt(0),
      },
    });
    return NextResponse.json({
      isHibah: true,
      transactionId: transaction.id,
      redirectUrl: `/checkout/${product.id}/success?id=${transaction.id}&hibah=1`,
    });
  }

  // 5. Init Midtrans untuk produk berbayar
  const { serverKey, clientKey, isProduction } = getMidtransConfig();
  console.log(`[Transactions] Initializing Midtrans (isProduction: ${isProduction})...`);
  
  const snap = new midtransClient.Snap({
    isProduction,
    serverKey,
    clientKey,
  });

  const orderId = `JUBAGI-${transaction.id}-${Date.now()}`;
  console.log('[Transactions] Creating Snap parameter for order:', orderId);

  const itemDetails: Array<{ id: string; price: number; quantity: number; name: string }> = [
    {
      id: product.id.toString(),
      price: productPrice,
      quantity: 1,
      name: product.title?.substring(0, 50) || 'Barang JUBAGI',
    },
  ];
  if (shippingPrice > 0) {
    itemDetails.push({
      id: `SHIP-${selectedRate.id}`,
      price: shippingPrice,
      quantity: 1,
      name: `Ongkir (${selectedRate.name})`.substring(0, 50),
    });
  }

  // 6. Create Snap parameters
  const baseUrl = resolveRequestOrigin(request);
  const parameter = {
    transaction_details: {
      order_id: orderId,
      gross_amount: finalPrice,
    },
    item_details: itemDetails,
    customer_details: {
      first_name: user.profile.name || user.email.split('@')[0],
      email: user.email,
      phone: user.profile.phone,
      billing_address: {
        first_name: user.profile.name || user.email.split('@')[0],
        email: user.email,
        phone: user.profile.phone,
        address: user.profile.address,
      },
    },
    callbacks: {
      finish: `${baseUrl}/transactions?role=buyer&payment=success&order_id=${orderId}&trx_id=${transaction.id}`,
      unfinish: `${baseUrl}/transactions?role=buyer&payment=pending&order_id=${orderId}&trx_id=${transaction.id}`,
      error: `${baseUrl}/transactions?role=buyer&payment=error&order_id=${orderId}&trx_id=${transaction.id}`,
    },
  };

  // Map JUBAGI paymentMethod to Midtrans enabled_payments
  let enabledPayments: string[] = [];
  switch (paymentMethod) {
    case 'qris': enabledPayments = ['other_qris', 'gopay', 'shopeepay']; break;
    case 'bca_va': enabledPayments = ['bca_va']; break;
    case 'bni_va': enabledPayments = ['bni_va']; break;
    case 'mandiri_va': enabledPayments = ['echannel']; break;
    case 'permata_va': enabledPayments = ['permata_va']; break;
    default: enabledPayments = ['other_qris'];
  }
  (parameter as any).enabled_payments = enabledPayments;

  // 7. Get Token dari Midtrans
  console.log('[Transactions] Calling snap.createTransaction()...');
  const snapResponse = await snap.createTransaction(parameter);
  console.log('[Transactions] Got Snap Response:', snapResponse);
  const snapToken = snapResponse.token;
  const redirectUrl = snapResponse.redirect_url;

  // 8. Catat payment record
  await prisma.payment.create({
    data: {
      transactionId: transaction.id,
      midtransOrderId: orderId,
      paymentMethod: paymentMethod,
      paymentStatus: 'pending',
      amount: BigInt(finalPrice),
    },
  });

  return NextResponse.json({
    token: snapToken,
    redirectUrl,
    transactionId: transaction.id,
    orderId,
  });
});
