export interface ShippingRate {
  id: string;
  name: string;
  price: number;
  days: string;
  courier: string;
}

export function calculateShippingRates(destination: string, weight = 1500): ShippingRate[] {
  const isJawa = /jakarta|bogor|depok|tangerang|bekasi|bandung|semarang|surabaya|yogyakarta|banten|jawa/i.test(destination);

  const baseReguler = isJawa ? 10000 : 25000;
  const baseExpress = isJawa ? 20000 : 40000;

  const weightFactor = Math.max(1, Math.ceil((weight || 1000) / 1000));
  const weightFee = (weightFactor - 1) * 5000;
  const lengthModifier = (destination.length % 5) * 1000;

  return [
    {
      id: 'jne_reg',
      name: 'JNE Reguler',
      price: baseReguler + lengthModifier + weightFee,
      days: isJawa ? '2-3 hari' : '4-7 hari',
      courier: 'JNE',
    },
    {
      id: 'jnt_ez',
      name: 'J&T EZ',
      price: baseReguler + lengthModifier + 2000 + weightFee,
      days: isJawa ? '2-3 hari' : '3-5 hari',
      courier: 'J&T',
    },
    {
      id: 'sicepat_best',
      name: 'SiCepat BEST',
      price: baseExpress + lengthModifier + weightFee,
      days: isJawa ? '1 hari' : '1-2 hari',
      courier: 'SiCepat',
    },
    {
      id: 'pickup',
      name: 'Ambil Sendiri',
      price: 0,
      days: 'Sesuai kesepakatan',
      courier: 'Pickup',
    },
  ];
}
