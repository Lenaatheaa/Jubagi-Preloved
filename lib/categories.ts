export type CategoryItem = {
  name: string;
  isActive?: boolean;
};

export type SubCategory = {
  name: string;
  items: CategoryItem[];
};

export type MainCategory = {
  id: string;
  name: string;
  iconName: string;
  iconBgColor: string;
  iconTextColor: string;
  emoji: string;
  isActive?: boolean;
  subcategories: SubCategory[];
};

export const ALL_CATEGORIES: MainCategory[] = [
  // ==========================================
  // 6 KATEGORI AKTIF (FOKUS MAHASISWA)
  // ==========================================
  {
    id: 'fashion',
    name: 'Fesyen',
    iconName: 'Shirt',
    iconBgColor: 'bg-rose-50 dark:bg-rose-500/10',
    iconTextColor: 'text-rose-500',
    emoji: '👗',
    isActive: true,
    subcategories: [{ 
      name: 'Pakaian & Aksesori', 
      items: [
        { name: 'Pakaian pria' },
        { name: 'Pakaian wanita' },
        { name: 'Sepatu' },
        { name: 'Tas dan dompet' },
        { name: 'Jam tangan' },
        { name: 'Aksesori' },
        { name: 'Baju Muslim', isActive: false },
        { name: 'Pakaian Anak', isActive: false }
      ] 
    }]
  },
  {
    id: 'elektronik',
    name: 'Elektronik & Ponsel',
    iconName: 'Tv',
    iconBgColor: 'bg-blue-50 dark:bg-blue-500/10',
    iconTextColor: 'text-blue-500',
    emoji: '💻',
    isActive: true,
    subcategories: [{ 
      name: 'Gadget & Komputer', 
      items: [
        { name: 'Ponsel' },
        { name: 'Laptop' },
        { name: 'Tablet' },
        { name: 'Aksesori gawai' },
        { name: 'Audio' },
        { name: 'Monitor' },
        { name: 'Printer' },
        { name: 'Komponen komputer' },
        { name: 'PC Desktop', isActive: false },
        { name: 'Keyboard & Mouse', isActive: false },
        { name: 'Kamera & Lensa', isActive: false },
        { name: 'Konsol Game (PS, Xbox, dll)', isActive: false }
      ] 
    }]
  },
  {
    id: 'perabotan-rumah',
    name: 'Perabot Indekos/Rumah',
    iconName: 'Sofa',
    iconBgColor: 'bg-emerald-50 dark:bg-emerald-500/10',
    iconTextColor: 'text-emerald-600',
    emoji: '🛋️',
    isActive: true,
    subcategories: [{ 
      name: 'Perlengkapan Indekos & Rumah', 
      items: [
        { name: 'Kasur dan bantal' },
        { name: 'Lemari dan rak' },
        { name: 'Meja dan kursi' },
        { name: 'Kipas angin' },
        { name: 'Rice cooker dan alat masak' },
        { name: 'Alat makan' },
        { name: 'Setrika' },
        { name: 'Lampu dan dekorasi' },
        { name: 'Gantungan dan jemuran' },
        { name: 'Kulkas & Freezer', isActive: false },
        { name: 'Mesin Cuci', isActive: false }
      ] 
    }]
  },
  {
    id: 'buku-alat-kuliah',
    name: 'Buku & Alat Kuliah',
    iconName: 'BookOpen',
    iconBgColor: 'bg-indigo-50 dark:bg-indigo-500/10',
    iconTextColor: 'text-indigo-500',
    emoji: '📚',
    isActive: true,
    subcategories: [{
      name: 'Akademik & Perkuliahan',
      items: [
        { name: 'Buku kuliah' },
        { name: 'Novel dan bacaan' },
        { name: 'Alat tulis' },
        { name: 'Kalkulator' },
        { name: 'Jas laboratorium' },
        { name: 'Alat gambar teknik' }
      ]
    }]
  },
  {
    id: 'hobi-koleksi',
    name: 'Hobi & Olahraga',
    iconName: 'Puzzle',
    iconBgColor: 'bg-purple-50 dark:bg-purple-500/10',
    iconTextColor: 'text-purple-500',
    emoji: '🎮',
    isActive: true,
    subcategories: [{ 
      name: 'Hobi, Olahraga & Sepeda', 
      items: [
        { name: 'Alat olahraga' },
        { name: 'Sepeda' },
        { name: 'Alat musik' },
        { name: 'Peralatan kemah' },
        { name: 'Koleksi dan mainan' },
        { name: 'Tiket & Voucher', isActive: false },
        { name: 'Barang Antik & Seni', isActive: false },
        { name: 'K-Pop & Merchandise', isActive: false }
      ] 
    }]
  },
  {
    id: 'jasa-lainnya',
    name: 'Lainnya',
    iconName: 'LayoutGrid',
    iconBgColor: 'bg-gray-50 dark:bg-gray-500/10',
    iconTextColor: 'text-gray-500',
    emoji: '📦',
    isActive: true,
    subcategories: [{ 
      name: 'Lain-lain', 
      items: [
        { name: 'Barang yang tidak masuk kategori di atas' },
        { name: 'Jasa Servis Elektronik', isActive: false },
        { name: 'Jasa Desain / Freelance', isActive: false },
        { name: 'Jasa Pindah / Angkut', isActive: false },
        { name: 'Barang Bekas Campur / Borongan', isActive: false }
      ] 
    }]
  },

  // ==========================================
  // KATEGORI DINONAKTIFKAN (TIDAK DIHAPUS)
  // ==========================================
  {
    id: 'kendaraan',
    name: 'Kendaraan',
    iconName: 'Car',
    iconBgColor: 'bg-indigo-50 dark:bg-indigo-500/10',
    iconTextColor: 'text-indigo-500',
    emoji: '🚗',
    isActive: false,
    subcategories: [{ 
      name: 'Otomotif', 
      items: [
        { name: 'Mobil Bekas' }, { name: 'Motor Bekas' }, { name: 'Sepeda' }, 
        { name: 'Aksesoris Mobil' }, { name: 'Aksesoris Motor' }, { name: 'Sparepart & Suku Cadang' }, 
        { name: 'Helm & Jaket Motor' }, { name: 'Velg & Ban' }
      ] 
    }]
  },
  {
    id: 'properti',
    name: 'Properti',
    iconName: 'Home',
    iconBgColor: 'bg-teal-50 dark:bg-teal-500/10',
    iconTextColor: 'text-teal-500',
    emoji: '🏠',
    isActive: false,
    subcategories: [{ 
      name: 'Properti', 
      items: [
        { name: 'Rumah' }, { name: 'Kost' }, { name: 'Apartemen' }, 
        { name: 'Tanah' }, { name: 'Ruko & Tempat Usaha' }, { name: 'Villa' }
      ] 
    }]
  },
  {
    id: 'bayi-anak',
    name: 'Bayi & Anak',
    iconName: 'Baby',
    iconBgColor: 'bg-pink-50 dark:bg-pink-500/10',
    iconTextColor: 'text-pink-500',
    emoji: '🍼',
    isActive: false,
    subcategories: [{ 
      name: 'Kebutuhan Bayi', 
      items: [
        { name: 'Pakaian Bayi & Anak' }, { name: 'Mainan Edukasi' }, { name: 'Kereta Bayi (Stroller)' }, 
        { name: 'Perlengkapan Makan & Susu' }, { name: 'Perlengkapan Mandi' }, { name: 'Box & Tempat Tidur Bayi' }
      ] 
    }]
  },
  {
    id: 'kecantikan-kesehatan',
    name: 'Kesehatan & Kecantikan',
    iconName: 'Heart',
    iconBgColor: 'bg-amber-50 dark:bg-amber-500/10',
    iconTextColor: 'text-amber-500',
    emoji: '💄',
    isActive: false,
    subcategories: [{ 
      name: 'Skincare & Medis', 
      items: [
        { name: 'Skincare & Perawatan Wajah' }, { name: 'Make Up / Kosmetik' }, { name: 'Parfum & Wewangian' }, 
        { name: 'Perawatan Rambut & Tubuh' }, { name: 'Alat Medis Pribadi' }, { name: 'Vitamin & Suplemen' }
      ] 
    }]
  },
  {
    id: 'hewan-peliharaan',
    name: 'Hewan Peliharaan',
    iconName: 'Dog',
    iconBgColor: 'bg-orange-50 dark:bg-orange-500/10',
    iconTextColor: 'text-orange-500',
    emoji: '🐱',
    isActive: false,
    subcategories: [{ 
      name: 'Kebutuhan Hewan', 
      items: [
        { name: 'Makanan Kucing' }, { name: 'Makanan Anjing' }, { name: 'Kandang & Tas Hewan' }, 
        { name: 'Aksesoris & Mainan Hewan' }, { name: 'Pasir Kucing' }, { name: 'Aquarium & Aksesoris Ikan' }
      ] 
    }]
  }
];

// Hanya ekspor kategori & subkategori yang aktif untuk UI
export const CATEGORIES: MainCategory[] = ALL_CATEGORIES
  .filter(cat => cat.isActive !== false)
  .map(cat => ({
    ...cat,
    subcategories: cat.subcategories.map(sub => ({
      ...sub,
      items: sub.items.filter(item => item.isActive !== false),
    })),
  }));
