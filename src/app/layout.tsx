import type { Metadata } from "next";
import { Doto, Kanit } from "next/font/google";
import { LoloChatbox } from "@/components/features/LoloChatbox";
import { MotionProvider } from "@/components/ui";
import { THEME } from "@/config/theme";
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
      data-theme={THEME.activeTheme}
      className={`${doto.variable} ${kanit.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-canvas font-sans text-fg">
        <MotionProvider>{children}</MotionProvider>
        <LoloChatbox />
      </body>
    </html>
  );
}
