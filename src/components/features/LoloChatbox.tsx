"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore, type FormEvent } from "react";

// Port dari chatbox-proto/index.html. Jawaban FAQ disalin dari src/config/copy.ts (faq.items).
const ADMIN_NUMBER = "6289646307518";

// Tombol melayang dan bertanda seru hanya sampai chat pernah dibuka di browser ini
const SEEN_KEY = "lolosptn:lolo-seen";
const noSubscribe = () => () => {};
function readSeen(): boolean {
  // Link review: ?sapa memunculkan lagi sapaan tanpa menghapus data browser
  if (new URLSearchParams(location.search).has("sapa")) return false;
  try {
    return localStorage.getItem(SEEN_KEY) !== null;
  } catch {
    return false;
  }
}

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
    a: "Tidak. Kami tidak meminta nama, NISN, email, maupun asal sekolah. Skor dan pilihan prodi diproses sementara untuk menampilkan hasil. Pertanyaan di luar FAQ diproses layanan AI Google, jadi jangan tulis data pribadi di sini.",
  },
  {
    id: "gratis",
    q: "Apa yang gratis?",
    keys: ["gratis", "free", "premium", "paket", "strategi", "ai", "fitur"],
    a: "Perhitungan peluang, target skor 75%, tren historis, ringkasan otomatis, dan 3 alternatif prodi gratis tanpa kode. Kode akses membuka 10 alternatif, simulator, dan Ringkasan Strategi.",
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

// Potongan ganjil hasil split adalah emoji
const EMOJI = /(\p{Extended_Pictographic}\uFE0F?)/u;
function withEmoji(text: string) {
  return text.split(EMOJI).map((part, i) =>
    i % 2 ? (
      <span key={i} className={part === "👋" ? "emoji emoji-wave" : "emoji"}>
        {part}
      </span>
    ) : (
      part
    )
  );
}

function waLink(question: string | null): string {
  const msg = question
    ? "Halo Admin LolosPTN.AI, saya ingin bertanya: " + question
    : "Halo Admin LolosPTN.AI, saya butuh bantuan.";
  return "https://wa.me/" + ADMIN_NUMBER + "?text=" + encodeURIComponent(msg);
}

// Maskot Lolo dot-matrix: '#' kepala, 'e' mata, 'a' lampu antena
const MASCOT = [
  "....a....",
  "....#....",
  ".#######.",
  "#########",
  "#ee###ee#",
  "#ee###ee#",
  "#########",
  "##.....##",
  ".#######.",
];

function Mascot({ className }: { className: string }) {
  const dots = (kind: string, fill: string) =>
    MASCOT.flatMap((row, y) =>
      [...row].map((dot, x) =>
        dot === kind ? (
          <circle key={`${x}-${y}`} cx={x * 10 + 5} cy={y * 10 + 5} r={5.2} style={{ fill }} />
        ) : null
      )
    );
  return (
    <svg aria-hidden="true" viewBox="0 0 90 90" className={className}>
      {dots("#", "currentColor")}
      {dots("a", "var(--color-alert)")}
      <g className="lolo-eyes">{dots("e", "var(--color-ink)")}</g>
    </svg>
  );
}

export function LoloChatbox() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([{ who: "bot", text: GREETING }]);
  const [chips, setChips] = useState<Chips>("faq");
  const [lastQuestion, setLastQuestion] = useState("");
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const seen = useSyncExternalStore(noSubscribe, readSeen, () => true);
  const [opened, setOpened] = useState(false);
  const fresh = !seen && !opened;
  // Gelembung sapaan hanya di beranda agar tidak menutupi isian kalkulator
  const greet = usePathname() === "/" && fresh;

  function markSeen() {
    setOpened(true);
    try {
      localStorage.setItem(SEEN_KEY, "1");
    } catch {}
  }

  function toggle() {
    setOpen((o) => !o);
    markSeen();
  }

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
    void askAi(raw);
  }

  // Pertanyaan di luar FAQ: jawab lewat /api/chat (AI hemat, cache, lalu template). Gagal = eskalasi.
  async function askAi(question: string) {
    setBusy(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: question }),
      });
      if (!res.ok) throw new Error("chat failed");
      const data = (await res.json()) as { reply?: string };
      if (!data.reply) throw new Error("empty reply");
      // Chat tidak merender markdown: buang tanda bintang dari balasan AI
      push({ who: "bot", text: data.reply.replace(/\*+([^*\n]+)\*+/g, "$1") });
      setChips("answer");
    } catch {
      escalate("Yah, maaf ya, aku belum punya jawaban untuk kamu 😔.", question);
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const v = value.trim();
    if (!v || busy) return;
    setLastQuestion(v);
    push({ who: "me", text: v });
    setValue("");
    handleQuestion(v);
  }

  return (
    <>
      {greet && (
        <div className="lolo-bubble fixed right-3 bottom-[5.5rem] z-40 flex max-w-60 items-start gap-1 rounded-2xl rounded-br-sm border-2 border-brand bg-surface p-1.5 font-chat shadow-popover sm:right-5 sm:bottom-28">
          <button
            type="button"
            onClick={toggle}
            className="cursor-pointer rounded-lg px-2 py-1.5 text-left text-[15px] leading-snug font-bold text-fg focus-visible:outline-3 focus-visible:outline-focus"
          >
            Bingung pilih jurusan? Tanya aku!
          </button>
          <button
            type="button"
            onClick={markSeen}
            aria-label="Tutup sapaan Lolo"
            className="size-8 shrink-0 cursor-pointer rounded-full text-lg leading-none text-fg-muted hover:bg-surface-muted focus-visible:outline-3 focus-visible:outline-focus"
          >
            &times;
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={toggle}
        aria-label="Tanya Lolo! Buka bantuan"
        title="Tanya Lolo!"
        aria-expanded={open}
        aria-controls="lolo-chat"
        className={
          "fixed right-3 bottom-3 z-40 flex size-14 cursor-pointer items-center justify-center rounded-full border-2 border-brand-fg bg-brand text-brand-fg shadow-popover hover:bg-brand-hover focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus sm:right-5 sm:bottom-5 sm:size-16" +
          (fresh ? " lolo-float" : "")
        }
      >
        {fresh && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 rounded-full bg-brand motion-safe:animate-[ping_1.6s_cubic-bezier(0,0,0.2,1)_infinite] motion-reduce:hidden"
          />
        )}
        <Mascot className="size-9 sm:size-10" />
        {fresh && (
          <span
            aria-hidden="true"
            className="absolute -top-1.5 -right-1 flex size-6 items-center justify-center rounded-full border-2 border-surface bg-alert text-base leading-none font-extrabold text-brand-fg"
          >
            !
          </span>
        )}
      </button>

      {open && (
        <div
          id="lolo-chat"
          data-lenis-prevent
          role="dialog"
          aria-label="Bantuan LolosPTN.AI"
          className="fixed right-5 bottom-24 z-50 flex h-[520px] max-h-[calc(100vh-120px)] w-[360px] max-w-[calc(100vw-40px)] flex-col overflow-hidden rounded-2xl border-2 border-line bg-surface font-chat shadow-2xl"
        >
          <div className="flex items-center justify-between bg-ink px-3.5 py-3 font-semibold text-ink-fg">
            <span>{withEmoji("Lolo 👋 Asisten LolosPTN.AI")}</span>
            <button type="button" onClick={() => setOpen(false)} aria-label="Tutup" className="text-lg leading-none">
              &times;
            </button>
          </div>

          <div className="flex flex-1 flex-col gap-2 overflow-y-auto p-3">
            {msgs.map((m, i) => (
              <div
                key={i}
                className={
                  "max-w-[85%] whitespace-pre-line rounded-2xl px-3 py-2 text-[15px] leading-relaxed font-medium " +
                  (m.who === "bot" ? "self-start bg-accent-soft text-fg" : "self-end bg-ink text-ink-fg")
                }
              >
                {withEmoji(m.text)}
                {m.who === "bot" && m.faqId && PAGE_LINKS[m.faqId] && (
                  <div className="mt-2">
                    <a href={PAGE_LINKS[m.faqId].href} className="inline-block rounded-md bg-ink px-2.5 py-1.5 text-xs text-ink-fg">
                      {PAGE_LINKS[m.faqId].label}
                    </a>
                  </div>
                )}
                {m.who === "bot" && m.escalate && (
                  <div className="mt-2">
                    <a href={waLink(m.question ?? null)} target="_blank" rel="noopener noreferrer" className="inline-block rounded-md bg-ink px-2.5 py-1.5 text-xs text-ink-fg">
                      Chat admin di WhatsApp
                    </a>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5 bg-surface px-3 pb-2">
            {chips === "faq" &&
              FAQ.map((f) => (
                <button key={f.id} type="button" onClick={() => pickFaq(f)} className="rounded-full border border-line px-2.5 py-1.5 text-[13px] font-semibold hover:border-fg">
                  {f.q}
                </button>
              ))}
            {chips === "answer" && (
              <>
                <button type="button" onClick={() => setChips("faq")} className="rounded-full border border-line px-2.5 py-1.5 text-[13px] font-semibold hover:border-fg">
                  {withEmoji("Tanya hal lain 🙂")}
                </button>
                <button type="button" onClick={() => escalate(null, lastQuestion)} className="rounded-full border border-line px-2.5 py-1.5 text-[13px] font-semibold hover:border-fg">
                  Chat admin
                </button>
              </>
            )}
            {chips === "escalate" && (
              <button type="button" onClick={() => setChips("faq")} className="rounded-full border border-line px-2.5 py-1.5 text-[13px] font-semibold hover:border-fg">
                Pertanyaan lain
              </button>
            )}
          </div>

          <form onSubmit={onSubmit} className="flex gap-1.5 border-t border-line-soft p-2.5">
            <input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Ketik pertanyaanmu di sini..."
              autoComplete="off"
              aria-label="Pertanyaan untuk Lolo"
              disabled={busy}
              className="min-w-0 flex-1 rounded-lg border border-line px-3 py-2 text-base sm:text-sm"
            />
            <button type="submit" disabled={busy} className="rounded-lg bg-ink px-3 py-2 text-sm font-bold text-ink-fg disabled:opacity-50">
              {busy ? "..." : "Kirim"}
            </button>
          </form>
          <div className="bg-surface px-3 pb-2.5 text-xs text-fg-muted">
            Lolo menjawab dari daftar FAQ. Pertanyaan lain dibantu AI Google, jadi jangan tulis data pribadi. Selebihnya, chat admin.
          </div>
        </div>
      )}
    </>
  );
}
