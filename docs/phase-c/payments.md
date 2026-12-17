# PayChaser payment verification · Phase C

**Release is locked.** The public checkout stays in preview. The HTTP routes for orders, proof, status and the old hash submission return 503. The payment scheduler cannot run even with an active environment flag. The reminder job has no scheduled execution path. No live migration, cron, RPC credentials, email, transaction or checkout changes were made. This document describes the branch and its offline simulations.

## What a payment must prove

1. The buyer signs in. D1 creates a random order reference and nonce before payment instructions. Only one active order per account is allowed. A recent scanner cursor is required. The order fixes the plan, asset, public recipient, buyer wallet, amount and expiry. The proposed 30-minute window starts at creation.
2. The wallet signs a one-time EIP-191 message off-chain. It includes the PayChaser origin, account-bound order ID, wallet, plan, chain and token, recipient, amount, units, nonce and expiry. Local public-key recovery verifies the address. The write consumes the challenge once and records the current block and hash. The server has no signing key or permission to spend. Only the buyer's wallet signs the text.
3. The UI then shows the expected network, exact amount, wallet and recipient, copy controls, first-party EIP-681 QR, remaining time and order state. Instructions disappear when a payment is observed, the window closes or a status check fails. A signed-in buyer can see the decoded observed amount, including an underpayment. The admin sees raw units too. Cards remain unavailable.
4. Two HTTPS RPC hosts must agree. The reader checks chain ID 56, a common canonical block, contract bytecode hash, ABI-encoded symbol and decimals. It uses both providers’ finalized heights and the lower head minus an explicitly configured positive depth. There is no fallback from finalized to latest. A successful transaction receipt alone cannot activate a plan.
5. Scan the recipient's Transfer logs from a persistent block cursor, including a provisional look ahead. Compare log identity, block, transaction, receipt, success, sender, recipient, token, chain, direct transfer calldata and the raw uint256. A transfer must be included strictly after reservation in both block number and time, and strictly before expiry. Same-second and expiry-boundary transfers need review. A timely transfer can finish confirming after expiry.
6. Wait for the **whole window** to finalize so the verifier can catch second or split payments. Recheck reservation and transfer block hashes before credit. Repeated observation of one log is harmless. A second transfer is distinct evidence. Never sum payments to reach a price.
7. A conditional D1 credit insert and trigger atomically claim the order and transaction, write the payment, apply one 30-day term, update statuses and queue one receipt. Same-plan renewals extend an unexpired term. Switching plans starts the new term at credit, as in the legacy checkout. A failed write rolls back the whole credit.
8. The internal `payment.confirmed` event carries a stable ID, order, chain, asset, amount, units, hash, plan and credit time. The receipt subscriber retries up to six times with one Resend idempotency key. The outbox records exhausted attempts for the owner. A delivery failure cannot extend the plan again. No public event endpoint exists.

## Exact amount and identity

The owner verified `decimals() = 18` on BSC for `0x55d398326f99059fF775485246999027B3197955`. Independent live RPC verification is **blocked-by-sandbox**. The runtime checks that evidence against the pinned configuration on each snapshot before it accepts chain data. Neither a symbol alone nor an inferred decimal scale is sufficient.

| Plan or fixture | Base units as decimal text | Human amount in USDT |
|---|---:|---:|
| Starter | 19000000000000000000 | 19 |
| Pro | 49000000000000000000 | 49 |
| Prior six-decimal Starter value | 19000000 | 0.000000000019 |
| One base unit below Starter | 18999999999999999999 | 18.999999999999999999 |
| One base unit above Starter | 19000000000000000001 | 19.000000000000000001 |

Token conversions and comparisons use BigInt and canonical decimal strings. Both prices exceed SQLite's signed 64-bit integer maximum in base units. Historical values remain untouched. The new ledger records exact human amounts and raw units separately. The asset configuration and EVM reader are separate from Invoice Chaser fulfillment. Only this BSC asset is configured. A further EVM asset also needs approved finality parameters, display labels, pricing and regenerated QR fixtures.

## Matching decisions for owner review

- Reserve a verified wallet permanently for one order per asset, even if the order expires. Require a fresh self-custody sender for a new automatic order. This deliberately covers reuse at a different price too, because a late or incorrect amount could look like a new payment. Renewing from a previously used address needs review. This is stricter than reserving only an identical wallet and price.
- Unproven or exchange senders remain unmatched. Reused senders, indirect transfers, wrong amounts, multiple payments, early or late inclusion, reorgs and previously recorded hashes need review. Never auto-credit, combine or refund those funds. Another network or token may be invisible to this watcher.
- Poll every 15 seconds while open. Finalized scans cover at most 512 blocks per tick and shrink ranges with more than four incoming logs. A single block above that bound halts the cursor for reconciliation. A pending look-ahead may show only one provisional transfer per tick. Finalized ranges are never truncated. The current implementation settles at most one eligible order per tick.
- This design trades speed and returning-wallet convenience for lower attribution risk. The window and fresh-wallet rule are **proposals for review**. No buyer has been moved onto this flow.

## D1 records and access

[Migration 0003](../../migrations/0003_checkout.sql) adds order, event, cursor, history, credit and outbox tables. Observation identity is asset, transaction hash and log index. Unique credit keys cover both order ID and chain plus hash. Legacy confirmed and flagged hashes also block replay, including case differences.

`GET /admin/payments` requires a valid session matching both the pinned owner user ID and owner email. An email match by itself cannot grant access. Views cover orders, events, review, transition history, credits, receipt attempts, legacy payments and cursor evidence. CSV export is per page of 100 rows. Import amounts and units as text. The view is read-only. It provides no manual credit, refund or override button. Review reasons remain on the original records.

## Offline verification

The 39 [payment tests](../../scripts/test-payments.mjs) use local SQLite, a simulated clock and synthetic RPC batches. The signature recovery test uses a synthetic signature and known recovered address. End-to-end matching fixtures inject a recovered address. No private keys or real wallet authorizations are used. The [local D1 integration](../../scripts/test-d1.mjs) runs all three migrations on ephemeral Miniflare D1 and checks the built Worker's public lock. The [browser test](../../scripts/browser-payment.py) renders the component directly with an intercepted wallet and simulated HTTP responses.

| Scenario | Observed result |
|---|---|
| Exact Starter transfer, provisional then finalized | One credit after window finality, one 30-day term |
| Same event replayed, overlapping ticks | One event, one credit in total |
| Exact Pro fixture on local D1, replayed | One Pro credit, one ledger row and one queued receipt |
| Under, over, legacy dust, split or repeated payment | Review, zero credits |
| No payment, at expiry, after expiry, before proof | Zero credits, expired or review as appropriate |
| Included just before expiry with delayed finality | No early credit, one credit after finality |
| Exchange, indirect, changed reservation block, lost provisional event | Review, zero credits |
| Cross-account proof, duplicate nonce, expired proof, reused wallet | No new verified reservation |
| Invalid receipt, token, recipient, event, chain or block | Scanner cannot advance past invalid evidence |
| RPC outage, disagreement, mismatched bytecode, oversized block | Fail closed, no credit |
| Failed write to receipt queue | Full rollback, then one credit after successful retry |
| Callback race and mail retry | One callback claim, stable retry key, no duplicate term |
| Owner and export access | 401 without session, 403 without owner ID, authorized review and CSV pass |
| Locked HTTP routes and stale cron calls | No activation, wallet instructions or reminder dispatch |

## Before any future release

Owner approval is still required. Do not change the release lock, apply a remote migration or add a scheduled trigger as part of this checkpoint.

- Independently verify the recipient, token provenance, finalized block, bytecode hash, raw decimals and symbol. Validate the additional depth against current BSC finality guidance. Require two independently operated providers with agreement on historical logs, finalized blocks, batches and receipts. Distinct hostnames alone cannot establish independence.
- Confirm free-tier capacity for an available trigger, 1,440 one-minute ticks per day, provider calls and rate limits, D1 operations, polling, Worker CPU including cold signature recovery, receipt quotas and backlog recovery. These are unresolved operational checks. No production providers, depth or code hash were assumed. If capacity is insufficient, keep checkout paused and consider owner-approved manual reconciliation.
- Verify the existing owner's account ID independently. Review the window, wallet reuse policy, pricing text, actual mobile wallet and QR support, monitoring, migration backup, review handling and receipt delivery. Production configuration would require `PAYMENT_OWNER_ID`, `OWNER_EMAIL`, `BSC_PRIMARY`, `BSC_SECONDARY`, `BSC_TOKEN_CODE_HASH`, `BSC_DEPTH` and the existing mail configuration. The code lock is separate from `PAYMENT_MODE`. No credentials belong in this repository.
- The old pasted-hash route stays unavailable. Reminder delivery requires separate approval. Any real payment test requires explicit approval for that exact transfer.
