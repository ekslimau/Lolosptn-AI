"use client";

import { useState } from "react";
import { copy } from "@/config/copy";
import { cn, focusRing, tactileControlButton } from "@/components/ui";
import { buildWhatsAppOrderUrl } from "@/lib/unlockClient";
import { QrisPlaceholder } from "./PaywallModal";

// Cara bayar di /paket. QRIS belum dipasang, jadi pembayaran diarahkan ke admin WhatsApp.
export function PaymentPlaceholder({
  packageName,
  priceLabel,
}: {
  packageName: string;
  priceLabel: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "inline-flex min-h-11 cursor-pointer items-center justify-center bg-fg px-5 text-sm font-bold text-brand-fg hover:bg-brand-hover",
          tactileControlButton,
          focusRing
        )}
      >
        {open ? copy.packages.payClose : copy.packages.payButton}
      </button>

      {open && (
        <div className="flex flex-col gap-3">
          <QrisPlaceholder />
          <p className="text-sm text-fg-muted">{copy.packages.afterPay}</p>
          <a
            href={buildWhatsAppOrderUrl({ packageName, priceLabel })}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "inline-flex min-h-11 items-center justify-center border-2 border-line px-5 text-sm font-bold text-fg hover:bg-accent-soft",
              tactileControlButton,
              focusRing
            )}
          >
            {copy.paywall.whatsappButton}
          </a>
        </div>
      )}
    </div>
  );
}
