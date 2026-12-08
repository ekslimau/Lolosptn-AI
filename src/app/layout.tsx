import type { Metadata } from "next";
import { Doto, Kanit, Noto_Color_Emoji, Nunito } from "next/font/google";
import { LoloChatbox } from "@/components/features/LoloChatbox";
import { MotionProvider } from "@/components/ui";
import { THEME } from "@/config/theme";
import { THEME_SCRIPT } from "@/config/themeScript";
import "./globals.css";

// h1 dan angka besar: dot-matrix
const doto = Doto({
  variable: "--font-doto",
  subsets: ["latin"],
  display: "swap",
});

// Isi dan judul kecil
const kanit = Kanit({
  variable: "--font-kanit",
  subsets: ["latin"],
  weight: ["400", "500", "700", "800"],
  display: "swap",
});

// Chat Lolo: huruf bulat dan lapang agar balasan panjang enak dibaca di HP
const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

// Emoji chat seragam di semua perangkat; browser hanya mengunduh potongan yang dipakai
const notoEmoji = Noto_Color_Emoji({
  variable: "--font-noto-emoji",
  subsets: ["emoji"],
  weight: "400",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: THEME.metadata.title,
  description: THEME.metadata.description,
  applicationName: THEME.brandName,
  openGraph: {
    title: THEME.metadata.title,
    description: THEME.metadata.description,
    siteName: THEME.brandName,
    locale: THEME.metadata.locale,
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang={THEME.metadata.lang}
      // data-theme dipasang skrip sebelum cat pertama
      suppressHydrationWarning
      className={`${doto.variable} ${kanit.variable} ${nunito.variable} ${notoEmoji.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col bg-canvas font-sans text-fg">
        <MotionProvider>{children}</MotionProvider>
        <LoloChatbox />
      </body>
    </html>
  );
}
