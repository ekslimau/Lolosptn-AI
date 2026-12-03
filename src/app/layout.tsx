import type { Metadata } from "next";
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from "next/font/google";
import { MotionProvider } from "@/components/ui";
import { THEME } from "@/config/theme";
import "./globals.css";

// Judul: Bricolage Grotesque, dipadatkan lewat sumbu wdth (lihat globals.css)
const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
  display: "swap",
});

// Isi: Plus Jakarta Sans, rancangan Tokotype untuk identitas kota Jakarta
const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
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
      className={`${bricolage.variable} ${jakarta.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-canvas font-sans text-fg">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
