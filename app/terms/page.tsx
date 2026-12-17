import { FileText } from 'lucide-react';

export const metadata = {
  title: 'Syarat & Ketentuan - JUBAGI',
  description: 'Syarat dan ketentuan penggunaan platform marketplace & hibah JUBAGI.',
};

export default function TermsPage() {
  const sections = [
    {
      title: '1. Ketentuan Umum',
      content:
        'Dengan mengakses dan menggunakan platform JUBAGI, Anda setuju untuk mematuhi seluruh syarat dan ketentuan yang berlaku. Platform ini memfasilitasi jual-beli barang preloved secara aman serta program hibah (berbagi barang gratis) antar pengguna.',
    },
    {
      title: '2. Akun & Verifikasi Pengguna',
      content:
        'Pengguna wajib memberikan data yang akurat, termasuk nomor telepon dan alamat pengiriman yang valid. Penjual wajib menyetujui ketentuan berjualan sebelum mengunggah produk.',
    },
    {
      title: '3. Barang yang Dilarang',
      content:
        'Pengguna dilarang memperjualbelikan atau menghibahkan barang ilegal, berbahaya, obat-obatan terlarang, senjata, barang bajakan, maupun konten yang melanggar hukum di Indonesia. Admin berhak menurunkan (takedown) iklan yang melanggar.',
    },
    {
      title: '4. Transaksi, Escrow, & Sengketa',
      content:
        'Dana pembayaran pembeli ditahan oleh sistem JUBAGI (Rekening Bersama/Escrow) dan baru diteruskan ke saldo penjual setelah pembeli mengonfirmasi pesanan diterima. Jika terjadi ketidaksesuaian barang, pembeli dapat mengajukan sengketa (dispute) sebelum konfirmasi selesai.',
    },
    {
      title: '5. Biaya Layanan & Penarikan Saldo',
      content:
        'Transaksi penjualan dikenakan biaya administrasi platform sesuai tarif yang berlaku pada halaman Pengaturan Platform. Penarikan saldo penjual dapat diajukan minimal Rp 10.000 melalui menu Dompet.',
    },
  ];

  return (
    <main className="min-h-screen bg-background pt-28 pb-20">
      <div className="max-w-4xl mx-auto px-4 lg:px-6">
        <div className="flex items-center gap-4 mb-10">
          <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center">
            <FileText className="w-7 h-7 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-foreground">Syarat & Ketentuan</h1>
            <p className="text-muted-foreground">Aturan penggunaan layanan JUBAGI</p>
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
