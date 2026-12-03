"use client";

import { motion } from "motion/react";
import { copy } from "@/config/copy";
import { Button, Callout, Card } from "@/components/ui";

export interface PaywallPreviewProps {
  arrangementNotice?: string;
  onUnlockClick: () => void;
}

/** Panel premium terkunci: satu kali, sesudah hasil gratis. Membuka `PaywallModal`. */
export function PaywallPreview({ arrangementNotice, onUnlockClick }: PaywallPreviewProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10, scale: 0.985 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
    >
      <Card titleAs="h2" title={copy.paywall.lockedTitle} description={copy.paywall.lockedBody}>
        {arrangementNotice && (
          <div className="mb-3">
            <Callout tone="warning">
              <p>{arrangementNotice}</p>
            </Callout>
          </div>
        )}
        <Button variant="primary" size="lg" fullWidth onClick={onUnlockClick}>
          {copy.paywall.unlockButton}
        </Button>
      </Card>
    </motion.div>
  );
}
