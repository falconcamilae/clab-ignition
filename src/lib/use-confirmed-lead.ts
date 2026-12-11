import { useEffect, useRef } from "react";
import type { FormEvent } from "react";
import { beginMetaLead, confirmMetaLead } from "./meta-pixel";
import type { LeadAttempt } from "./meta-pixel";

/** Only Formspree's confirmed success can consume an attempt; no form data enters tracking. */
export function useConfirmedLead(
  succeeded: boolean,
  handleSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>,
) {
  const attempt = useRef<LeadAttempt | null>(null);
  const busy = useRef(false);
  const confirmed = useRef(false);

  useEffect(() => {
    if (!succeeded || !attempt.current || confirmed.current) return;
    confirmed.current = true;
    confirmMetaLead(attempt.current);
    attempt.current = null;
  }, [succeeded]);

  return async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy.current || confirmed.current || succeeded) return;
    busy.current = true;
    attempt.current = beginMetaLead();
    try {
      await handleSubmit(event);
    } finally {
      busy.current = false;
    }
  };
}