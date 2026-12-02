"use client";

import { useEffect, useState, type FormEvent } from "react";

// Port dari chatbox-proto/index.html. Jawaban FAQ disalin dari src/config/copy.ts (faq.items).
const ADMIN_NUMBER = "6289646307518";

type Faq = { id: string; q: string; keys: string[]; a: string };

const FAQ: Faq[] = [
  {
    id: "cara-hitung",
    q: "Cara hitung peluang",
    keys: ["hitung", "peluang", "rumus", "menghitung", "persen", "persentase", "acuan", "probabilitas", "estimasi", "akurat"],
    a: "Peluang dihitung deterministik (bukan ditebak AI) dari rasio daya tampung dibanding peminat 3 tahun terakhir yang dibobotkan (50% tahun terbaru, 30%, 20%), dipetakan ke distribusi normal, lalu diubah ke persentase dengan kurva sigmoid beserta rentang sensitivitasnya.",
  },
  {
    id: "tka-snbp",
    q: "Pengaruh TKA pada SNBP",
    keys: ["tka", "snbp", "rapor", "pdss", "alumni", "indeks", "sekolah", "eligible", "eligibilitas"],
    a: "Selain konsistensi nilai rapor, pengisian PDSS, indeks sekolah, dan rekam jejak alumni, kepemilikan nilai TKA perlu dikonfirmasi sesuai ketentuan SNPMB terbaru. Aturan SNBP 2027 menunggu juknis resmi SNPMB, jadi selalu cek info resmi sebelum mendaftar.",
  },
  {
    id: "bukan-snpmb",
    q: "Apakah ini passing grade resmi?",
    keys: ["passing", "grade", "resmi", "pengumuman", "snpmb", "lulus", "jaminan", "pasti", "kepastian"],
    a: "Bukan. Panitia SNPMB tidak pernah merilis passing grade resmi. Semua angka adalah estimasi statistik berbasis data historis daya tampung dan peminat, sebagai alat bantu strategi pemilihan prodi.",
  },
  {
    id: "privasi",
    q: "Apakah data saya disimpan?",
    keys: ["data", "privasi", "simpan", "disimpan", "nisn", "nama", "email", "pribadi", "identitas"],
    a: "Tidak. Kami tidak meminta nama, NISN, email, maupun asal sekolah. Hanya angka skor atau nilai dan pilihan prodi yang diproses sementara untuk menampilkan hasil.",
  },
  {
    id: "gratis",
    q: "Apa yang gratis?",
    keys: ["gratis", "free", "premium", "beta", "strategi", "ai", "fitur"],
    a: "Perhitungan peluang, target skor 75%, tren historis, ringkasan otomatis, dan 3 alternatif prodi gratis tanpa kode. Strategi AI tersedia di fitur premium/beta.",
  },
];

// Tautan halaman website per FAQ (tujuan internal, bukan dari input pengguna)
const PAGE_LINKS: Record<string, { href: string; label: string }> = {
  "cara-hitung": { href: "/kalkulator", label: "Coba di kalkulator" },
  "tka-snbp": { href: "/kalkulator", label: "Cek eligibilitas di kalkulator" },
  "bukan-snpmb": { href: "/#faq", label: "Lihat FAQ lengkap" },
  privasi: { href: "/syarat", label: "Baca syarat & privasi" },
  gratis: { href: "/#keunggulan", label: "Lihat fitur di beranda" },
};

// Kendala atau pertanyaan lanjutan: langsung ke admin
const ESCALATE = ["bayar", "pembayaran", "transfer", "qris", "refund", "kembali uang", "kode akses", "kode saya", "gagal", "error", "eror", "tidak bisa", "ga bisa", "gak bisa", "rusak", "salah", "tidak masuk", "belum dapat", "hilang", "kirim kode"];

const GREETING = "Hai, aku Lolo! 👋 Mau tanya apa hari ini? Ketik pertanyaanmu atau pilih topik di bawah ya.";

type Msg = {
  who: "bot" | "me";
  text: string;
  faqId?: string;
  escalate?: boolean;
  question?: string;
};

type Chips = "faq" | "answer" | "escalate";

function norm(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}

function waLink(question: string | null): string {
  const msg = question
    ? "Halo Admin LolosPTN.AI, saya ingin bertanya: " + question
    : "Halo Admin LolosPTN.AI, saya butuh bantuan.";
  return "https://wa.me/" + ADMIN_NUMBER + "?text=" + encodeURIComponent(msg);
}

export function LoloChatbox() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([{ who: "bot", text: GREETING }]);
  const [chips, setChips] = useState<Chips>("faq");
  const [lastQuestion, setLastQuestion] = useState("");
  const [value, setValue] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  function push(msg: Msg) {
    setMsgs((prev) => [...prev, msg]);
  }

  function answer(f: Faq) {
    push({ who: "bot", text: f.a, faqId: f.id });
    setChips("answer");
  }

  function escalate(note: string | null, question: string) {
    const base = "Kamu bisa langsung chat admin kami ya 😊 (buka 08.00-21.00 WIB).";
    push({ who: "bot", text: note ? note + " " + base : base, escalate: true, question });
    setChips("escalate");
  }

  function pickFaq(f: Faq) {
    push({ who: "me", text: f.q });
    setLastQuestion(f.q);
    answer(f);
  }

  function handleQuestion(raw: string) {
    const text = norm(raw);
    if (!text) return;
    if (ESCALATE.some((k) => text.includes(k))) {
      escalate("Wah, kendala ini paling enak dibantu langsung sama admin 🙏", raw);
      return;
    }
    // Cari FAQ dengan kata kunci terbanyak (per kata, bukan substring)
    const words = text.split(" ");
    let best: Faq | null = null;
    let bestScore = 0;
    for (const f of FAQ) {
      const score = f.keys.filter((k) => words.includes(k)).length;
      if (score > bestScore) {
        best = f;
        bestScore = score;
      }
    }
    if (best) {
      answer(best);
      return;
    }
    escalate("Yah, maaf ya, aku belum punya jawaban untuk kamu 😔.", raw);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const v = value.trim();
    if (!v) return;
    setLastQuestion(v);
    push({ who: "me", text: v });
    setValue("");
    handleQuestion(v);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Buka bantuan Lolo"
        aria-expanded={open}
        aria-controls="lolo-chat"
        className="fixed right-5 bottom-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-700 text-white shadow-lg hover:bg-emerald-800 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-black"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7" aria-hidden="true">
          <path d="M3 14v-2a9 9 0 0 1 18 0v2" />
          <path d="M21 14v3a2 2 0 0 1-2 2h-2v-6h2a2 2 0 0 1 2 1z" />
          <path d="M3 14v3a2 2 0 0 0 2 2h2v-6H5a2 2 0 0 0-2 1z" />
        </svg>
      </button>

      {open && (
        <div
          id="lolo-chat"
          role="dialog"
          aria-label="Bantuan LolosPTN.AI"
          className="fixed right-5 bottom-24 z-50 flex h-[520px] max-h-[calc(100vh-120px)] w-[360px] max-w-[calc(100vw-40px)] flex-col overflow-hidden rounded-xl border border-line bg-white shadow-2xl"
        >
          <div className="flex items-center justify-between bg-zinc-900 px-3.5 py-3 font-semibold text-white">
            <span>Lolo 👋 Asisten LolosPTN.AI</span>
            <button type="button" onClick={() => setOpen(false)} aria-label="Tutup" className="text-lg leading-none">
              &times;
            </button>
          </div>

          <div className="flex flex-1 flex-col gap-2 overflow-y-auto p-3">
            {msgs.map((m, i) => (
              <div
                key={i}
                className={
                  "max-w-[85%] whitespace-pre-line rounded-lg px-2.5 py-2 text-sm leading-relaxed " +
                  (m.who === "bot" ? "self-start bg-indigo-50 text-zinc-900" : "self-end bg-zinc-900 text-white")
                }
              >
                {m.text}
                {m.who === "bot" && m.faqId && PAGE_LINKS[m.faqId] && (
                  <div className="mt-2">
                    <a href={PAGE_LINKS[m.faqId].href} className="inline-block rounded-md bg-emerald-700 px-2.5 py-1.5 text-xs text-white">
                      {PAGE_LINKS[m.faqId].label}
                    </a>
                  </div>
                )}
                {m.who === "bot" && m.escalate && (
                  <div className="mt-2">
                    <a href={waLink(m.question ?? null)} target="_blank" rel="noopener noreferrer" className="inline-block rounded-md bg-emerald-700 px-2.5 py-1.5 text-xs text-white">
                      Chat admin di WhatsApp
                    </a>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5 bg-white px-3 pb-2">
            {chips === "faq" &&
              FAQ.map((f) => (
                <button key={f.id} type="button" onClick={() => pickFaq(f)} className="rounded-full border border-zinc-300 px-2.5 py-1.5 text-xs hover:border-zinc-900">
                  {f.q}
                </button>
              ))}
            {chips === "answer" && (
              <>
                <button type="button" onClick={() => setChips("faq")} className="rounded-full border border-zinc-300 px-2.5 py-1.5 text-xs hover:border-zinc-900">
                  Tanya hal lain 🙂
                </button>
                <button type="button" onClick={() => escalate(null, lastQuestion)} className="rounded-full border border-zinc-300 px-2.5 py-1.5 text-xs hover:border-zinc-900">
                  Chat admin
                </button>
              </>
            )}
            {chips === "escalate" && (
              <button type="button" onClick={() => setChips("faq")} className="rounded-full border border-zinc-300 px-2.5 py-1.5 text-xs hover:border-zinc-900">
                Pertanyaan lain
              </button>
            )}
          </div>

          <form onSubmit={onSubmit} className="flex gap-1.5 border-t border-zinc-200 p-2.5">
            <input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Ketik pertanyaanmu di sini..."
              autoComplete="off"
              aria-label="Pertanyaan untuk Lolo"
              className="flex-1 rounded-lg border border-zinc-300 px-2 py-2 text-sm"
            />
            <button type="submit" className="rounded-lg bg-zinc-900 px-3 py-2 text-sm text-white">
              Kirim
            </button>
          </form>
          <div className="bg-white px-3 pb-2.5 text-xs text-zinc-500">
            Lolo menjawab dari daftar FAQ. Untuk hal lain, ngobrol sama admin kami ya 😊
          </div>
        </div>
      )}
    </>
  );
}
