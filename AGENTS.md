# Project rules

- Keep Meta measurement in `src/lib/meta-pixel.ts`, its invisible root component and `public/meta-pixel.html`; the isolated SDK document prevents form fields and main-page URLs/referrers from entering Meta requests.
- Gate Meta on the shared explicit marketing choice and an exact published-host allowlist; previews must not send tracking.
- Only `useConfirmedLead` connects Formspree-confirmed success to Lead; retain synchronous submission locking and event-time/current consent checks to avoid duplicate or replayed outcomes.
- Keep the SDK initialization ID-only with autoConfig and automatic SPA handling disabled; do not enable matching, automatic capture, AI or CAPI.
- Run `bun run src/lib/meta-pixel.test.ts` for tracking rules; browser regression lives in `tests/meta-pixel.browser.py`, copied into its own `/tmp/browser` folder before running so generated evidence stays out of the repository.
