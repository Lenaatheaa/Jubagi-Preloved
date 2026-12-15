import { NextResponse } from 'next/server';
import { calculateShippingRates } from '@/lib/shipping';

export async function POST(req: Request) {
  try {
    const { destination, weight } = await req.json();

    // Simulasi delay jaringan ringan
    await new Promise(resolve => setTimeout(resolve, 300));

    if (!destination || destination.trim().length < 3) {
      return NextResponse.json({ message: 'Alamat tujuan tidak valid' }, { status: 400 });
    }

    const rates = calculateShippingRates(destination, weight);

    return NextResponse.json({
      success: true,
      origin: 'Jakarta Selatan',
      destination,
      weight,
      results: rates,
    }, { status: 200 });
  } catch {
    return NextResponse.json({ message: 'Terjadi kesalahan pada server' }, { status: 500 });
  }
}
