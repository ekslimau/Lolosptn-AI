"use client";

import { useState } from "react";
import { cn, focusRing, tactileControlButton } from "@/components/ui";
import { buildWhatsAppOrderUrl } from "@/lib/unlockClient";
import { QrisPlaceholder } from "./PaywallModal";

// Placeholder pembayaran QRIS untuk layar kecil. Metode lain diarahkan ke admin WhatsApp.
export function PaymentPlaceholder({
  packageName,
  priceLabel,
}: {
  packageName: string;
  priceLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const waUrl = buildWhatsAppOrderUrl({ packageName, priceLabel });

  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "inline-flex min-h-11 items-center justify-center rounded-control border-2 border-line bg-brand px-5 text-sm font-bold text-brand-fg hover:bg-brand-hover",
          tactileControlButton,
          focusRing
        )}
      >
        {open ? "Tutup QRIS" : "Bayar dengan QRIS"}
      </button>

      {open && (
        <div className="flex flex-col gap-3">
          <QrisPlaceholder />
          <p className="text-xs text-fg-muted">
            Setelah bayar, kirim bukti ke admin lewat WhatsApp untuk dapat kode akses.
          </p>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "inline-flex min-h-11 items-center justify-center rounded-control border-2 border-line bg-surface px-5 text-sm font-bold text-fg hover:bg-surface-muted",
              tactileControlButton,
              focusRing
            )}
          >
            Kirim bukti via WhatsApp
          </a>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-center text-sm font-semibold text-brand underline underline-offset-4"
          >
            Mau metode lain? Chat admin
          </a>
        </div>
      )}
    </div>
  );
}
