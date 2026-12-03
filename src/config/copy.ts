/**
 * Semua teks UI LolosPTN.AI (Bahasa Indonesia) — PRD Bagian 7.4.
 * Komponen tidak boleh berisi string UI; ambil dari objek ini.
 */

export const copy = {
  meta: {
    title: "LolosPTN.AI: Hitung peluang SNBP dan SNBT di PTN Jawa Timur",
    description: "Hitung peluang SNBP dan SNBT di 17 PTN Jawa Timur dari data daya tampung dan peminat SNPMB. Gratis: tren, target skor, ringkasan otomatis, dan 3 alternatif prodi.",
    kalkulatorTitle: "Kalkulator peluang SNBP dan SNBT | LolosPTN.AI",
    kalkulatorDescription: "Hitung peluang SNBP dan SNBT di 17 PTN Jawa Timur. Gratis: tren, target skor 75% (SNBT), ringkasan otomatis, dan 3 alternatif prodi.",
  },

  /** Teks umum yang dipakai komponen primitif `ui/` */
  common: {
    close: "Tutup",
    cancel: "Batal",
    confirm: "Lanjutkan",
    loading: "Memuat…",
    selectPlaceholder: "Pilih salah satu",
    searchPlaceholder: "Ketik untuk mencari…",
    noResults: "Tidak ada hasil yang cocok.",
    resultCount: (n: number) => `${n} hasil`,
    clearSelection: "Hapus pilihan",
    required: "wajib",
    optional: "opsional",
  },

  nav: {
    skipToContent: "Lewati ke konten utama",
    ariaLabel: "Navigasi utama",
    links: {
      keunggulan: "Fitur",
      kalkulator: "Kalkulator",
      faq: "FAQ",
      syarat: "Syarat pembelian",
      paket: "Beli paket",
    },
    cta: "Cek peluang",
  },

  hero: {
    brand: "LolosPTN.AI",
    titleTop: "Isi skormu.",
    titleBottom: "Baca peluangnya.",
    subtitle:
      "17 PTN Jawa Timur, 740 prodi. Dihitung dari daya tampung dan peminat SNPMB.",
    sheetTitle: "Skor UTBK: hitamkan angkamu",
    digits: ["Ratusan", "Puluhan", "Satuan"],
    scoreLabel: "Skormu",
    sampleNote: "Dua prodi contoh. Pilih prodimu sendiri di kalkulator.",
    refLine: (ref: string, low: string, high: string) =>
      `Acuan ${ref} · rentang ${low}% – ${high}%`,
    loading: "Menghitung…",
    cta: "Hitung peluangku",
    trustNote: "Gratis, tanpa login. Nama dan data pribadi tidak diminta.",
  },

  bento: {
    title: "Yang gratis dan yang pakai kode",
    subtitle:
      "Hitungan dasarnya gratis. Kode akses menambah pilihan prodi dan alat banding.",
    colFeature: "Fitur",
    colFree: "Gratis",
    colPaid: "Pakai kode",
    yes: "Termasuk",
    no: "Tidak termasuk",
    rows: [
      { label: "Peluang dan rentang untuk 2 pilihan", free: true },
      { label: "Target skor 75% (SNBT)", free: true },
      { label: "Tren peminat dan daya tampung", free: true },
      { label: "Ringkasan otomatis", free: true },
      { label: "3 alternatif prodi serumpun", free: true },
      { label: "Hingga 10 alternatif prodi", free: false },
      { label: "Target skor 60%, 75%, 90% (SNBT)", free: false },
      { label: "Simulator susunan pilihan", free: false },
      { label: "Ringkasan Strategi (disusun otomatis, bukan AI)", free: false },
    ],
    codeTitle: "Cara dapat kode akses",
    codeSteps: [
      "Pilih paket, lalu tanya cara bayar ke admin lewat WhatsApp. QRIS belum dipasang.",
      "Bayar dan kirim buktinya. Admin mengecek lalu mengirim kode.",
      "Masukkan kode di kalkulator.",
    ],
    codeCta: "Lihat paket",
  },

  calcSection: {
    title: "Kalkulator peluang",
    subtitle: "Pilih jalur, pilih prodi, lalu isi skor atau rapormu.",
    emptyStateTitle: "Hasilmu muncul di sini",
    emptyStateBody:
      "Isi Pilihan 1 dan nilaimu, lalu tekan \"Hitung Peluang Saya\". Pilihan 2 boleh kosong.",
    detailTabsLabel: "Detail analisis",
    detailTabs: {
      insights: "Ringkasan & 3 alternatif (gratis)",
      tren: "Tren peminat vs daya tampung",
      premiumTable: "10 alternatif & target",
      simulator: "Simulator (rentang)",
    },
  },

  form: {
    title: "Data Pilihan & Nilaimu",
    jalurLabel: "Pilih jalur seleksi",
    jalur: {
      snbt: "SNBT",
      snbp: "SNBP",
    },
    pilihan1: "Pilihan 1",
    pilihan2: "Pilihan 2",
    pilihan2OptionalHint: "Boleh dikosongkan.",
    ptnLabel: "PTN",
    ptnPlaceholder: "Pilih PTN",
    ptnSearch: "Cari nama PTN…",
    prodiLabel: "Program Studi",
    prodiPlaceholder: "Pilih program studi",
    prodiSearch: "Cari nama prodi…",
    prodiDisabledHint: "Pilih PTN terlebih dahulu.",
    submit: "Hitung Peluang Saya",
    reset: "Atur Ulang",

    snbt: {
      sectionTitle: "Skor UTBK",
      modeSubtests: "Isi 7 Subtes",
      modeAverage: "Rata-rata Langsung",
      averageLabel: "Rata-rata skor UTBK",
      averageHelper: "Rentang 200–1000.",
      subtestsHelper:
        "Isi skor tiap subtes (200–1000). Rata-rata dihitung otomatis.",
      subtests: [
        "Penalaran Umum (PU)",
        "Pengetahuan & Pemahaman Umum (PPU)",
        "Pemahaman Bacaan & Menulis (PBM)",
        "Pengetahuan Kuantitatif (PK)",
        "Literasi Bahasa Indonesia (LBI)",
        "Literasi Bahasa Inggris (LBE)",
        "Penalaran Matematika (PM)",
      ],
      averagePreview: (avg: string) => `Rata-rata sementara: ${avg}`,
      switchSnbpHint: "SNBP memakai rapor. Ganti jalur di bagian atas formulir.",
    },

    snbp: {
      sectionTitle: "Data Rapor & Sekolah",
      eligibility: {
        question:
          "Apakah sekolahmu dan kamu masuk daftar eligible SNBP tahun ini?",
        yes: "Ya, sudah eligible",
        no: "Tidak / Belum tahu",
        warningTitle: "Pastikan status eligibilitasmu",
        warningBody:
          "Hanya siswa eligible yang dapat mendaftar SNBP. Tanyakan ke guru BK atau cek informasi resmi di situs SNPMB sebelum memakai hasil perhitungan ini.",
        tkaReminderTitle: "Konfirmasi nilai TKA & juknis resmi",
        tkaCheckboxLabel:
          "Saya memahami bahwa kepemilikan nilai TKA perlu dikonfirmasi sesuai ketentuan SNPMB terbaru.",
        juknis2027Note:
          "Catatan: Aturan SNBP 2027 menunggu juknis resmi SNPMB. Selalu cek info resmi sebelum mendaftar.",
        officialLinkLabel: "Buka info resmi SNPMB",
        officialUrl: "https://snpmb.id",
      },
      raporLabel: "Rata-rata rapor semester 1–5",
      raporHelper: "Rentang 0–100.",
      mapelLabel: "Rata-rata 2 mapel pendukung jurusan",
      mapelHelper: "Rentang 0–100. Contoh: Matematika & Fisika untuk Teknik.",
      akreditasiLabel: "Akreditasi sekolah",
      akreditasi: { A: "A", B: "B", C: "C" },
      alumniLabel: (pilihan: string) => `Rekam jejak alumni di PTN ${pilihan}`,
      alumniHelper:
        "Apakah ada kakak kelas dari sekolahmu yang diterima di PTN ini lewat SNBP?",
      alumni: { ada: "Ada", tidakAda: "Tidak Ada" },
      prestasiLabel: "Prestasi tertinggi",
      prestasi: {
        nasional: "Nasional / Internasional",
        provinsi: "Provinsi",
        kabupaten: "Kabupaten / Kota",
        tidak_ada: "Tidak Ada",
      },
    },

    validation: {
      required: "Bagian ini wajib diisi.",
      notNumber: "Masukkan angka yang valid.",
      range: (min: number, max: number) =>
        `Nilai harus di antara ${min} dan ${max}.`,
      selectPtn: "Pilih PTN terlebih dahulu.",
      selectProdi: "Pilih program studi.",
      sameProdi: "Pilihan 1 dan Pilihan 2 tidak boleh prodi yang sama.",
      eligibilityRequired: "Jawab pertanyaan eligibilitas SNBP terlebih dahulu.",
    },
  },

  hasil: {
    title: "Hasil Peluangmu",
    peluangLabel: "Peluang diterima",
    peluang: (p: string) => `${p}%`,
    rentangSensitivitas: (low: string, high: string) =>
      `Rentang sensitivitas: ${low}% – ${high}%`,
    rentangSensitivitasNote:
      "Rentang ini menunjukkan sensitivitas terhadap ketidakpastian skor acuan, bukan jaminan statistik.",
    uncertainNote:
      "Prodi baru atau data historis kurang dari 3 tahun, sehingga rentang sensitivitas diperlebar.",
    skorKamu: "Skor UTBK",
    skorAcuan: "Acuan estimasi",
    raporKamu: "Komposit SNBP",
    raporAcuan: "Acuan estimasi",
    selisih: "Selisih",
    kuotaTerbaru: "Kuota tahun ini",
    kuotaUnavailable: "Belum tersedia",
    portofolio: "Portofolio",
    targetSafeLabel: "Target skor Aman (75%)",
    targetSafeAlready: (score: string) => `${score} (Sudah memenuhi)`,
    targetSafeGap: (score: string, gap: string) =>
      `${score} (+${gap} dari skormu)`,
    targetSafeOutOfScale: "Di luar skala (> 1000)",
    acuanClampedHigh: (max: number) =>
      `Acuan dibatasi ${max}. Persaingan sebenarnya bisa lebih ketat, sehingga target ini kemungkinan terlalu rendah.`,
    acuanClampedLow: (min: number) =>
      `Acuan dibatasi ${min}. Target ini kemungkinan terlalu tinggi.`,
    dataSource: "Sumber: Data historis publik SNPMB",
    dataSourceWithYears: (years: string) =>
      `Sumber: Data historis publik SNPMB (${years})`,
    pilihanBadge: (slot: number) => `PILIHAN ${slot}`,
    lihatMetodologi: "Lihat Metodologi",
    hitungUlang: "Hitung Ulang",
    legend: {
      safe: "Aman ≥ 75%",
      target: "Moderat 50–74%",
      reach: "Spekulatif < 50%",
    },
  },

  status: {
    safe: {
      label: "Aman",
      english: "Safety",
      description: "Peluang 75% ke atas. Pilihan yang relatif aman.",
    },
    target: {
      label: "Moderat",
      english: "Target",
      description: "Peluang 50%–74%. Realistis, tapi tetap ada persaingan.",
    },
    reach: {
      label: "Spekulatif",
      english: "Reach",
      description:
        "Peluang di bawah 50%. Butuh peningkatan skor atau strategi cadangan.",
    },
  },

  tren: {
    title: "Tren Peminat vs Daya Tampung",
    peminat: "Peminat",
    dayaTampung: "Daya Tampung",
    tahun: "Tahun",
    rasio: "Rasio diterima (tertimbang)",
    empty: "Belum ada data historis untuk prodi ini.",
    tableCaption: "Data historis SNPMB per tahun",
  },

  disclaimer: {
    title: "Perlu diingat",
    body: "SNPMB tidak mengumumkan passing grade resmi. Angka di sini adalah estimasi dari tren daya tampung dan peminat, dan bisa berubah. Pakai sebagai acuan, bukan kepastian.",
    privacyTitle: "Privasi",
    privacy: "Kami tidak meminta nama, NISN, email, atau asal sekolah. Hitungan hanya memproses angka nilai dan pilihan prodi.",
  },

  metodologi: {
    title: "Metodologi Perhitungan",
    intro:
      "Semua angka peluang dihitung secara deterministik dari data publik SNPMB, bukan oleh AI.",
    sections: [
      {
        heading: "1. Rasio diterima",
        body:
          "Rasio = daya tampung ÷ peminat per tahun, dirata-rata tertimbang (tahun terbaru 50%, sebelumnya 30%, dan 20%). Prodi baru memakai nilai bawaan 15%.",
      },
      {
        heading: "2. Pemetaan persentil normal",
        body:
          "Rasio diubah menjadi skor acuan dengan distribusi normal: makin kecil rasio diterima, makin tinggi skor acuan yang diperkirakan.",
      },
      {
        heading: "3. Kurva peluang (sigmoid)",
        body:
          "Selisih skor kamu dengan skor acuan diubah menjadi persentase peluang memakai fungsi logistik (koefisien k = 0,025 untuk SNBT dan k = 0,47 untuk SNBP). Skor sama dengan acuan berarti peluang tepat 50%.",
      },
      {
        heading: "4. Rentang sensitivitas",
        body:
          "Rentang dihitung dengan menggeser skor acuan naik dan turun (±15 poin SNBT / ±1,0 poin SNBP, atau ±25 / ±1,8 untuk prodi baru atau histori < 3 tahun). Ini heuristik untuk menunjukkan sensitivitas, bukan interval kepercayaan statistik.",
      },
      {
        heading: "5. Keterbatasan",
        body:
          "SNPMB tidak merilis data hasil per individu, sehingga perhitungan ini tidak bisa menjamin akurasi untuk setiap orang.",
      },
    ],
  },

  freeInsights: {
    title: "Ringkasan & 3 alternatif",
    chip: "Gratis",
    summaryTitle: "Ringkasan otomatis",
    summarySubtitle: "Disusun otomatis dari angka perhitunganmu, bukan oleh AI.",
    alternativesTitle: "3 alternatif prodi serumpun",
    alternativesSubtitle: "Prodi serumpun dengan Pilihan 1 yang paling realistis untuk posisimu.",
    loading: "Menyiapkan ringkasan dan 3 alternatif…",
    error: "Ringkasan dan alternatif gagal dimuat. Coba lagi.",
  },

  paywall: {
    lockedTitle: "Mau lihat lebih banyak pilihan?",
    lockedBody: "Kode akses membuka hingga 10 alternatif prodi, target skor 60/75/90% (SNBT), simulator susunan pilihan, dan Ringkasan Strategi.",
    unlockButton: "Buka dengan kode (mulai Rp5.000)",
    modalTitle: "Buka analisis lengkap",
    step1: "1. Pilih paket.",
    step2: "2. Tanya cara bayar ke admin, bayar, lalu kirim buktinya.",
    step3: "3. Masukkan kode akses.",
    beta: {
      headerTitle: "FITUR PREMIUM & BETA",
      headerChip: "Beta & Uji Minat",
      unlockButton: "Buka Strategi AI (Gratis Beta)",
      modalTitle: "Fitur Premium & Beta",
      intro:
        "Cek peluang, target skor 75%, ringkasan otomatis, dan 3 alternatif prodi sudah gratis. Di bawah ini adalah fitur lanjutan yang sedang diuji minatnya.",
      aiCardTitle: "Strategi Pilihan AI",
      aiCardBadge: "Beta Gratis",
      aiCardBody:
        "Narasi strategi personal dari AI untuk mengevaluasi susunan pilihanmu. Selama masa Beta, kamu bisa membukanya gratis dengan mengisi kuesioner 1 menit — atau masukkan kode akses bila sudah punya.",
      step1:
        "1. Isi kuesioner 1 menit berikut untuk mendapatkan kode akses di pesan konfirmasi setelah submit.",
      questionnaireButton: "Isi Kuesioner 1 Menit & Ambil Kode Beta AI",
      step2:
        "2. Masukkan kode akses di bawah ini.",
    },
    fakeDoor: {
      sectionTitle: "Fitur Lanjutan (Segera Hadir)",
      upcomingBadge: "Segera Hadir",
      interestButton: "Minat Fitur Ini",
      items: [
        {
          id: "tabel" as const,
          event: "klik_fd_tabel" as const,
          title: "Tabel 10 Alternatif + Target Skor 60/75/90%",
          description:
            "Bandingkan hingga 10 prodi serumpun dari Pilihan 1 & 2 lengkap dengan target skor 60%, 75%, dan 90%, filter kota/PTN, serta tren peminat.",
        },
        {
          id: "simulator" as const,
          event: "klik_fd_simulator" as const,
          title: "Simulator Susunan Pilihan",
          description:
            "Simulasikan penggantian Pilihan 1 atau 2 dan lihat rentang estimasi peluang gabungan beserta asumsi perhitungannya.",
        },
      ],
      modalTitle: "Fitur Sedang Disiapkan",
      modalBody: (featureName: string) =>
        `Terima kasih atas minatmu! Fitur "${featureName}" sedang kami siapkan dan belum dijual saat ini. Bantu kami menentukan prioritas fitur serta kisaran harga yang sesuai lewat kuesioner 1 menit (sekaligus dapatkan kode akses Beta AI gratis).`,
      modalCta: "Isi Kuesioner 1 Menit",
    },
    qrisPlaceholderTitle: "QRIS belum dipasang",
    qrisPlaceholderNote: "Tidak ada yang bisa dipindai di sini. Tanyakan cara bayar ke admin lewat WhatsApp.",
    whatsappButton: "Chat admin di WhatsApp",
    codeLabel: "Kode akses",
    codePlaceholder: "Masukkan kode akses…",
    codeHelper: "Kode hanya diingat selama halaman ini terbuka.",
    codeRequired: "Masukkan kode akses terlebih dahulu.",
    codeSubmit: "Buka Analisis",
    submitting: "Memverifikasi kode & menyiapkan fitur…",
    screenshotReminderTitle: "Pengingat",
    screenshotReminder: "Screenshot atau simpan ringkasan ini sebelum menutup halaman.",
    unlockedTitle: "Ringkasan Strategi",
    alternativesTitle: "Alternatif prodi serumpun",
    alternativesSubtitle:
      "Pilihan prodi di rumpun yang sama dengan Pilihan 1 yang paling realistis untuk posisimu.",
    aiTitle: "Ringkasan Strategi",
    aiChip: "Ringkasan Strategi",
    aiSubtitle: "Disusun otomatis dari angka perhitunganmu, bukan oleh AI.",
    refScoreShort: (jalur: "snbt" | "snbp", value: number) =>
      `${jalur === "snbt" ? "Skor" : "Nilai"} acuan: ${value.toLocaleString("id-ID")}`,
  },

  packages: {
    title: "Pilih paket",
    subtitle: "Sekali bayar, bukan langganan.",
    deliveryTitle: "Kode dikirim admin lewat WhatsApp",
    deliveryNotice: "Hitungan gratis langsung muncul. Kode akses dikirim admin setelah pembayaran dicek.",
    deliveryEstimateLabel: "Estimasi kirim:",
    serviceHoursLabel: "Jam layanan:",
    syaratLinkLabel: "Baca syarat pembelian",
    payButton: "Cara bayar",
    payClose: "Tutup",
    afterPay: "Setelah bayar, kirim buktinya ke admin untuk dapat kode akses.",
    haveCode: "Sudah punya kode? Buka kalkulator",
    items: [
      {
        key: "sekali_cek" as const,
        name: "Sekali Cek",
        priceLabel: "Rp5.000",
        badge: "1 susunan",
        description:
          "10 alternatif, target 60/75/90%, dan simulator untuk 1 susunan pilihan (skor boleh diubah). Ringkasan Strategi untuk susunan itu, bisa dibuat ulang. Aktif 7 hari.",
      },
      {
        key: "strategi" as const,
        name: "Paket Strategi",
        priceLabel: "Rp9.900",
        badge: "Susunan bebas",
        description:
          "Ganti susunan pilihan sesukamu selama 7 hari. 10 alternatif, target skor, simulator, dan Ringkasan Strategi untuk 3 susunan pilihan.",
      },
      {
        key: "barengan" as const,
        name: "Barengan (3 Kode)",
        priceLabel: "Rp20.000",
        badge: "Patungan",
        description:
          "3 kode Paket Strategi untuk patungan dengan teman. Tiap kode aktif 7 hari dengan Ringkasan Strategi untuk 3 susunan pilihan.",
      },
    ],
  },

  premium: {
    packageLabels: {
      sekali_cek: "Sekali Cek",
      strategi: "Paket Strategi",
      barengan: "Paket Strategi (Barengan)",
      promo: "Promo Peluncuran",
    },
    aiRemainingBadge: (remaining: number, limit: number) =>
      `Sisa susunan untuk Ringkasan Strategi: ${remaining}/${limit}`,
    expiresLabel: (dateStr: string) => `Aktif hingga ${dateStr}`,
    arrangementLockedBanner:
      "Kode Sekali Cek aktif dan terkunci pada susunan pilihan pertamamu (ubah skor & tukar urutan diperbolehkan).",
    askAiButton: "Buat Ringkasan Strategi",
    askingAi: "Menyusun ringkasan…",
    aiReadyIdleBody: "10 alternatif dan simulator sudah terbuka tanpa memakai jatah. Tekan tombol hanya saat kamu butuh Ringkasan Strategi untuk susunan ini.",
    aiExhaustedNote: "Jatah Ringkasan Strategi sudah habis. 10 alternatif, target skor, dan simulator tetap bisa dipakai selama kode aktif.",
    partnerBadge: "Kerja sama",
    partnerNeutralityNote: (partnerName: string) =>
      `Kode ini bagian dari kerja sama dengan ${partnerName}. Sesuai prinsip netralitas, angka peluang, skor target, dan urutan alternatif tidak dipengaruhi mitra.`,

    table: {
      title: "Tabel 10 Alternatif Serumpun & Target Skor",
      subtitle:
        "Menggabungkan hingga 5 prodi dari rumpun Pilihan 1 dan 5 dari rumpun Pilihan 2 (atau 10 jika serumpun/1 pilihan), tanpa duplikat.",
      filterKotaLabel: "Filter Kota/Kab",
      filterKotaAll: "Semua Kota",
      filterPtnLabel: "Filter PTN",
      filterPtnAll: "Semua PTN",
      targetProbLabel: "Tingkat peluang target (SNBT)",
      colProdi: "Prodi & PTN",
      colPeluang: "Peluang Saat Ini",
      colTarget: (prob: number) => `Target ${prob}%`,
      colTren: "Tren Peminat",
      colStatus: "Status",
      trendDown: (pct: number, y1: number, y2: number) =>
        `Peminat turun ${Math.abs(pct).toLocaleString("id-ID")}% (${y1}→${y2})`,
      trendUp: (pct: number, y1: number, y2: number) =>
        `Peminat naik ${pct.toLocaleString("id-ID")}% (${y1}→${y2})`,
      trendFlat: (y1: number, y2: number) =>
        `Peminat stabil (${y1}→${y2})`,
      trendEmpty: "Data tren < 2 tahun",
      snbpNote:
        "Pada jalur SNBP, kolom target skor tidak ditampilkan karena selisih poin komposit kecil, rapor semester 1–5 sudah tetap, dan model SNBP belum terkalibrasi. Gunakan peluang & status sebagai gambaran arah.",
      outOfScale: "Di luar skala (> 1000)",
      alreadyMet: (score: string) => `${score} (Tercapai)`,
      needMore: (score: string, gap: string) => `${score} (+${gap})`,
      clampHigh: (max: number) => `Acuan dibatasi ${max} (bisa lebih ketat)`,
      clampLow: (min: number) => `Acuan dibatasi ${min} (bisa lebih rendah)`,
      emptyFilter: "Tidak ada prodi yang cocok dengan filter kota/PTN terpilih.",
      emptyAll:
        "Belum ada alternatif berstatus Aman atau Moderat di rumpun pilihanmu.",
    },

    simulator: {
      title: "Simulator Susunan Pilihan (Rentang)",
      subtitle:
        "Bandingkan estimasi rentang peluang lolos minimal satu pilihan jika salah satu pilihan diganti prodi alternatif.",
      assumptionTitle: "Penting: Asumsi Rentang Peluang Gabungan",
      assumptionBody:
        "Batas bawah (max(P1, P2)) memakai asumsi tumpang tindih maksimal karena kedua pilihan dinilai dari skor yang sama. Batas atas (1 − (1−P1)(1−P2)) memakai asumsi independen yang terlalu optimistis. Angka ini BUKAN probabilitas terkalibrasi.",
      noOrderChangeNote:
        "Menukar urutan Pilihan 1 dan Pilihan 2 tidak mengubah peluang total — urutan hanya menentukan prodi mana yang kamu peroleh jika memenuhi keduanya. Taruh prodi yang paling kamu inginkan di Pilihan 1.",
      juknis2027Note:
        "Catatan: Ketentuan jumlah dan kombinasi pilihan SNPMB 2027 wajib dicek ulang pada juknis resmi SNPMB sebelum mendaftar.",
      currentLabel: "Susunanmu saat ini",
      singleChoiceNote: "Baru 1 pilihan terisi",
      slotModeLabel: "Simulasikan penggantian",
      replaceP2: "Ganti Pilihan 2",
      replaceP1: "Ganti Pilihan 1",
      selectAltLabel: "Pilih prodi pengganti (dari 10 alternatif)",
      beforeLabel: "Rentang Sebelum",
      afterLabel: "Rentang Sesudah",
      rangeValue: (low: string, high: string) => `${low}% – ${high}%`,
      singleValue: (val: string) => `${val}%`,
      emptyAlts:
        "Belum ada alternatif serumpun yang bisa disimulasikan untuk skor dan pilihan saat ini.",
    },
  },

  syarat: {
    metaTitle: "Syarat Pembelian & Ketentuan Layanan — LolosPTN.AI",
    metaDescription:
      "Ketentuan pembelian kode akses, identitas pengelola, batasan estimasi statistik, privasi, dan kebijakan kode bermasalah di LolosPTN.AI.",
    title: "Syarat Pembelian & Ketentuan Layanan",
    subtitle:
      "Ringkasan ketentuan produk digital LolosPTN.AI yang disusun singkat dan jelas untuk pelajar maupun orang tua/wali.",
    backToCalc: "Kembali ke Kalkulator",
    sections: [
      {
        title: "1. Identitas Pengelola & Kontak",
        items: [
          "Pengelola: [seller.name]",
          "Email: [seller.email]",
          "WhatsApp Admin: [seller.whatsappDisplay]",
          "Jam layanan konfirmasi kode: [seller.serviceHours]",
        ],
      },
      {
        title: "2. Apa yang Kamu Beli",
        body: "Kamu membeli kode akses sementara untuk fitur lanjutan LolosPTN.AI (tabel hingga 10 alternatif + target skor 60/75/90%, simulator susunan pilihan berbasis rentang, dan jatah Ringkasan Strategi sesuai paket). Ringkasan Strategi disusun otomatis dari angka hitunganmu, bukan oleh AI. Jatah dihitung per susunan pilihan; membuat ulang ringkasan untuk susunan yang sama tidak memotong jatah. Masa aktif dihitung sejak kode pertama kali dipakai, bukan sejak tanggal pembuatan.",
      },
      {
        title: "3. Estimasi Statistik, Bukan Jaminan Kelulusan",
        body: "SNPMB tidak merilis passing grade resmi maupun data hasil seleksi per individu. Seluruh angka di LolosPTN.AI adalah estimasi statistik berbasis data historis daya tampung dan peminat SNPMB (dan model SNBP belum terkalibrasi), digunakan hanya sebagai alat bantu keputusan.",
      },
      {
        title: "4. Pengiriman Kode & Kebijakan Kode Bermasalah",
        body: "Perhitungan di situs berlangsung instan, sedangkan pengiriman kode setelah transfer dilakukan manual oleh admin melalui WhatsApp pada jam layanan. Jika kode gagal dipakai karena kendala sistem: langkah pertama adalah pemberian kode pengganti; jika kode tidak terkirim melewati estimasi waktu atau tetap tidak dapat digunakan, pembeli berhak atas pengembalian dana penuh.",
      },
      {
        title: "5. Pembeli di Bawah 18 Tahun & Privasi",
        body: "Sebagian besar pengguna adalah siswa SMA/sederajat. Jika kamu berusia di bawah 18 tahun, mintalah izin dan persetujuan orang tua atau wali sebelum melakukan pembayaran. LolosPTN.AI tidak meminta nama, NISN, email, maupun asal sekolah.",
      },
      {
        title: "6. Netralitas Mitra",
        body: "Jika kamu menggunakan kode dari mitra pendidikan, kontennya diberi label 'Kerja sama'. Pihak mitra tidak dapat memengaruhi angka peluang, skor target, urutan alternatif, maupun isi Ringkasan Strategi.",
      },
    ],
  },

  faq: {
    title: "Pertanyaan yang sering ditanyakan",
    items: [
      {
        id: "cara-hitung",
        question: "Bagaimana peluang diterima dihitung?",
        answer:
          "Dengan rumus tetap, bukan tebakan AI. Rasio daya tampung terhadap peminat 3 tahun terakhir dibobotkan (50% tahun terbaru, 30%, 20%), dipetakan ke distribusi normal, lalu diubah menjadi persentase dengan kurva sigmoid beserta rentang sensitivitasnya.",
      },
      {
        id: "tka-snbp",
        question: "Apa pengaruh TKA pada jalur SNBP?",
        answer:
          "Selain nilai rapor, pengisian PDSS, indeks sekolah, dan rekam jejak alumni, kepemilikan nilai TKA perlu dikonfirmasi sesuai ketentuan SNPMB terbaru. Aturan SNBP 2027 masih menunggu juknis resmi, jadi cek info SNPMB sebelum mendaftar.",
      },
      {
        id: "bukan-snpmb",
        question: "Apakah ini passing grade resmi SNPMB?",
        answer:
          "Bukan. Panitia SNPMB tidak pernah merilis passing grade. Angka di sini adalah estimasi dari data daya tampung dan peminat yang dipublikasikan, untuk membantu memilih prodi.",
      },
      {
        id: "privasi",
        question: "Apakah data dan skorku disimpan?",
        answer:
          "Kami tidak meminta nama, NISN, email, atau asal sekolah. Skor dan pilihan prodi diproses sementara untuk menampilkan hasil.",
      },
      {
        id: "gratis-kode",
        question: "Apa yang gratis, dan bagaimana dapat kode akses?",
        answer:
          "Gratis tanpa kode: peluang, target skor 75% (SNBT), tren, ringkasan otomatis, dan 3 alternatif prodi. Untuk 10 alternatif, simulator, dan Ringkasan Strategi, pilih paket, tanya cara bayar ke admin di WhatsApp, kirim bukti bayar, lalu masukkan kode yang dikirim admin.",
      },
    ],
  },

  closingCta: {
    title: "Sudah tahu skormu?",
    subtitle: "Pilih sampai 2 prodi dan lihat peluangnya. Gratis, tanpa login.",
    button: "Buka kalkulator",
  },

  feedback: {
    title: "Bantu cek ketepatan hitungan",
    body: "Sudah dapat hasil SNBP atau SNBT? Kirim jalur, prodi, rentang nilai, dan lolos atau tidak, tanpa nama, kontak, atau asal sekolah.",
    cta: "Isi laporan anonim",
  },

  footer: {
    brandNote: "LolosPTN.AI · 17 PTN Jawa Timur",
    tagline: "Untuk siswa SMA dan gap year.",
    navLabel: "Navigasi footer",
  },

  fallback: {
    noAlternatives:
      "Belum ada alternatif yang cocok di rumpun yang sama. Coba pilihan prodi lain atau tingkatkan skormu.",
  },

  error: {
    generic: "Terjadi kesalahan. Silakan coba lagi.",
    badRequest: "Data input tidak valid. Periksa kembali isianmu.",
    network: "Koneksi bermasalah. Periksa internetmu lalu coba lagi.",
    datasetLoad: "Gagal memuat data PTN. Muat ulang halaman untuk mencoba lagi.",
    invalidCode: "Kode akses tidak valid.",
    codeExpired: "Masa berlaku kode akses ini sudah berakhir.",
    arrangementLocked:
      "Kode Sekali Cek terkunci pada susunan pilihan pertamamu. Ubah skor diperbolehkan, tetapi mengganti prodi/jalur membutuhkan kode baru.",
    codeExhausted: "Jatah Ringkasan Strategi untuk kode ini sudah habis.",
    rateLimited: "Terlalu banyak permintaan. Coba lagi beberapa menit lagi.",
    retry: "Coba Lagi",
  },

  /** Teks galeri komponen /design (khusus development) */
  design: {
    title: "Galeri Komponen",
    subtitle:
      "Hanya tersedia di mode development. Dipakai untuk mengecek dampak perubahan token.",
    sections: {
      buttons: "Button",
      badges: "Badge Status",
      callouts: "Callout",
      cards: "Card",
      inputs: "Input",
      select: "Select (searchable)",
      tabs: "Tabs",
      modal: "Modal",
      skeleton: "Skeleton",
    },
    buttonPrimary: "Utama",
    buttonSecondary: "Sekunder",
    buttonGhost: "Ghost",
    buttonDisabled: "Nonaktif",
    buttonLoading: "Memuat",
    cardTitle: "Contoh Kartu",
    cardBody:
      "Kartu memakai token surface, line, radius-card, dan shadow-card.",
    inputSampleLabel: "Contoh input angka",
    inputErrorLabel: "Contoh input dengan galat",
    tabsPanel: (label: string) => `Konten panel ${label}.`,
    selectedValue: (v: string) => `Nilai terpilih: ${v}`,
    nothingSelected: "Belum ada yang dipilih.",
    openModal: "Buka Modal",
    modalBody: "Tutup dengan tombol, tombol ESC, atau klik di luar kotak.",
    infoCalloutTitle: "Info",
    infoCalloutBody: "Varian callout informasi netral.",
  },
} as const;

export type Copy = typeof copy;
