#!/bin/bash
# Publish one DIY post: verify -> deploy -> live 200 check -> IndexNow -> mark published.
# Usage: scripts/diy-publish.sh <slug>
# Exits non-zero and deploys NOTHING if verify fails, deploy fails, or the
# live URL does not return 200. IndexNow is log-only and never blocks.
# NOTE: the queue status is flipped AFTER the deploy succeeds, so the
# deployed bundle still says 'pending' until the next deploy — status is
# pipeline bookkeeping only; the /diy/ index decides liveness from the
# registered routes, not from status.
set -u
SLUG="${1:?usage: diy-publish.sh <slug>}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
LOG="scripts/diy-deploy-log.md"
echo "=== $(date -u +%Y-%m-%dT%H:%M:%SZ) slug=$SLUG ===" | tee -a "$LOG"

node scripts/diy-verify.js "$SLUG" 2>&1 | tee -a "$LOG"
if [ "${PIPESTATUS[0]}" -ne 0 ]; then echo "VERIFY FAILED — deploy aborted." | tee -a "$LOG"; exit 1; fi

python3 ~/workspace/custom-connectors/custom.cloudflare/bin/wrangler_deploy.py deploy 2>&1 | tee -a "$LOG"
if [ "${PIPESTATUS[0]}" -ne 0 ]; then echo "DEPLOY FAILED." | tee -a "$LOG"; exit 1; fi

for URL in "https://paychaserhq.com/diy/$SLUG" "https://paychaserhq.com/diy"; do
  CODE=$(curl -s -o /dev/null -w "%{http_code}" --max-time 30 "$URL")
  echo "LIVE CHECK $URL -> HTTP $CODE" | tee -a "$LOG"
  if [ "$CODE" != "200" ]; then echo "LIVE CHECK FAILED for $URL — not marking published." | tee -a "$LOG"; exit 1; fi
done

# IndexNow (Bing) — log the result, never fail the publish on it.
KEY="45ca874b411d2d66d815e908ec12ef1f"
INDEXNOW_CODE=$(curl -s -o /dev/null -w "%{http_code}" --max-time 20 -X POST -H 'Content-Type: application/json' -d "{\"host\":\"paychaserhq.com\",\"key\":\"$KEY\",\"keyLocation\":\"https://paychaserhq.com/$KEY.txt\",\"urlList\":[\"https://paychaserhq.com/diy/$SLUG\"]}" https://api.indexnow.org/indexnow || echo "000")
echo "INDEXNOW https://paychaserhq.com/diy/$SLUG -> HTTP $INDEXNOW_CODE" | tee -a "$LOG"

node scripts/diy-mark-published.js "$SLUG" | tee -a "$LOG"
echo "PUBLISHED https://paychaserhq.com/diy/$SLUG" | tee -a "$LOG"
