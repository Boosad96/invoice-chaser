# Owner launch checklist and rollback

The review branch is `paychaser-premium-rebuild`. Everything below is an owner action for a future release. This review ran locally. It made no changes to production, DNS, Cloudflare, real D1 data, accounts or payment settings.

## Before merge

- [ ] Confirm the reviewed SHA on GitHub. Read the [audit](README.md), [per-page search review](pages.csv), [payment safeguards](../phase-c/payments.md) and [drafts](launch-drafts.md). Approve the public release separately from any announcement.
- [ ] Check the live Worker version ID and save the production source and binding inventory privately. The owner supplied production source ahead of GitHub at the start of this rebuild. Treat the prior deployed Worker as the reference for production, even if main differs.
- [ ] Inspect the Cloudflare Workers Builds production branch and external deployment hooks **before** merging. There is no GitHub deployment workflow in this checkout. The repository alone cannot show whether a push to main triggers a build or deployment. A merge updates main and may start a connected build. It does not itself apply D1 migrations. Confirm the release can be held until the owner chooses to publish.
- [ ] Compare the live D1 schema and migration history with 0001, 0002 and 0003. Verify a recoverable backup or restore point. Review pending migrations in order and apply only the missing approved ones through the owner's release process. The 0002 column addition is not safe to repeat. The 0003 tables are needed for payment reports even with activation disabled. Retain existing users, invoices and legacy payments.
- [ ] Check the existing DB binding, secret names, mail configuration, challenge token settings, owner ID and owner email without exporting values into Git. Preserve hostname routing. Keep the cron schedule absent. Confirm free-tier upload, startup, CPU and request limits on the owner's build. Stop if capacity is insufficient.
- [ ] Validate any tax-year figures, state late-fee summaries and external source links that will be relied on. The local checks verify the calculations against fixtures and the metadata against the site. They do not establish current statutory or provider rules.
- [ ] Review the layout on an actual mid-range Android device with a narrow viewport and throttled network. Verify asset headers and approved GA4 opt-in scope. Leave sponsor, coffee and card options inactive.

## Go-live checks

- [ ] Merge and deploy only under the owner's release decision. Record the resulting commit, Worker version, migration state and time. Confirm the exact build serves the intended domain. Keep the old version available.
- [ ] Confirm `/` and `/tools/` return 200. Confirm `/tools?ref=test` gives a single 301 to `/tools/?ref=test`. The old slash redirect ran the opposite way. Check both fresh and previously cached sessions for a redirect loop.
- [ ] Fetch [the sitemap](https://paychaserhq.com/sitemap.xml), robots.txt, llms.txt and llms-full.txt. Match 155 canonical pages, eight category hubs and 120 tools. Check the two challenge endpoints against the existing environment without disclosing any token. Check representative 301s, the retired mulch URL and all [recorded responses](urls.csv).
- [ ] Test the tool directory with JavaScript off, then enable it for filters, keyboard controls, invoice calculations, printable results and signature PNG download. Verify no user input appears in the URL or outbound traffic. Inspect the homepage, category and tool PNGs. Social caches may retain the old homepage preview.
- [ ] With an existing authorised test account only, verify dashboard access, invoice display and manual reminder previews. Avoid sending messages or modifying customer data. Check the MCP endpoint with the owner's existing client. Verify locked checkout, disabled automatic reminders and unauthorised admin denial.
- [ ] Review logs privately for routing errors, unexpected D1 writes, quota warnings and JavaScript failures. Approve search submissions and posts separately. No search engine, launch site or community submission is part of this checkpoint.

## Separate payment release decision

The branch has `RELEASED=false`, no active payment schedule and no automatic reminder job. These controls stay in place after a site launch. A payment release needs an independent owner decision and the [Phase C release checks](../phase-c/payments.md). No real funds were tested.

- [ ] Check all eight admin reports and CSV files with an existing owner session. Set the correct owner ID and email privately. Verify no other account can view them. Import amounts and base units as text to preserve precision.
- [ ] Reconfirm the BSC token identity, 18 decimals, code hash, receiving address, independent RPC providers, finality and free-tier capacity. Validate wallet proof, the approved 30-minute full-window wait plus finality and a fresh sender for every order including renewals. Verify underpayments, overpayments, reused or ambiguous senders and late transfers route to review.
- [ ] Resolve operational ownership for review, receipts and reconciliation. Confirm manual refund wording and 30-day pricing. Any real transfer needs explicit approval for that transaction. Do not re-enable the old six-decimal verifier.

## Rollback

1. If routing, sign-in, data access, privacy, payment locks or critical calculations fail, pause launch communications and stop further changes. Preserve the evidence and identify writes since release.
2. Use the recorded previous Worker version only after verifying compatibility with the current D1 schema and that the payment and reminder locks will hold. The original production source included an unsafe legacy verifier. If the previous version can re-enable it, use a reviewed locked recovery build instead. Never assume the old main branch is a safe rollback.
3. Leave additive payment tables and historical rows intact. Do not reverse migrations or restore over new invoices without a separate recovery decision and a reconciliation plan.
4. Repeat the smoke checks, verify logs and scheduled jobs, and record the restored version. Prepare any source revert on a reviewed branch so the next build cannot reintroduce the fault.
