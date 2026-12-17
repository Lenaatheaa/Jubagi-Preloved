import { Shield } from 'lucide-react';

export const metadata = {
  title: 'Kebijakan Privasi - JUBAGI',
  description: 'Kebijakan privasi dan perlindungan data pengguna di JUBAGI.',
};

export default function PrivacyPage() {
  const sections = [
    {
      title: '1. Data yang Kami Kumpulkan',
      content:
        'JUBAGI mengumpulkan informasi yang Anda berikan saat mendaftar dan bertransaksi, meliputi nama, alamat email, nomor telepon, alamat pengiriman, foto profil, serta riwayat transaksi dan percakapan di dalam platform.',
    },
    {
      title: '2. Penggunaan Informasi',
      content:
        'Data Anda digunakan untuk memproses pesanan, menghitung ongkos kirim, memfasilitasi komunikasi pembeli dan penjual, memverifikasi akun (KYC), serta mengirimkan notifikasi terkait aktivitas akun dan transaksi.',
    },
    {
      title: '3. Keamanan & Penyimpanan Data',
      content:
        'Password pengguna dienkripsi menggunakan hashing satu arah (bcrypt). Pembayaran diproses melalui gateway resmi Midtrans tanpa menyimpan detail kartu atau kredensial perbankan sensitif Anda di server JUBAGI.',
    },
    {
      title: '4. Kontrol Privasi Pengguna',
      content:
        'Anda dapat memperbarui informasi profil, mengatur visibilitas profil publik, serta mengaktifkan atau menonaktifkan preferensi notifikasi kapan saja melalui halaman Pengaturan Akun.',
    },
    {
      title: '5. Hubungi Kami',
      content:
        'Jika Anda memiliki pertanyaan terkait privasi atau ingin mengajukan penghapusan data akun, silakan hubungi tim kami melalui email jubagipreloved@gmail.com.',
    },
  ];

  return (
    <main className="min-h-screen bg-background pt-28 pb-20">
      <div className="max-w-4xl mx-auto px-4 lg:px-6">
        <div className="flex items-center gap-4 mb-10">
          <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center">
            <Shield className="w-7 h-7 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-foreground">Kebijakan Privasi</h1>
            <p className="text-muted-foreground">Perlindungan data pribadi pengguna JUBAGI</p>
          </div>
        </div>

        <div className="space-y-4">
          {sections.map((sec) => (
            <div key={sec.title} className="bg-card border border-border rounded-2xl p-6 shadow-sm">
              <h2 className="text-lg font-bold text-foreground mb-2">{sec.title}</h2>
              <p className="text-muted-foreground leading-relaxed text-sm">{sec.content}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
