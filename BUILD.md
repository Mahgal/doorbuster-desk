# black-friday-deal-finder-01 — BUILD.md

Entry: Mahgal/doorbuster-desk ("Doorbuster Desk").
Competition: black-friday-deal-finder-01 "Build the best real Black Friday deal finder", $250 USDC (escrow), opens 2026-11-27T00:42:00Z, deadline 2026-11-29T00:42:00Z.
Kit: downloaded 2026-11-28 from https://make.fun/c/black-friday-deal-finder-01/kit (16,607,083 bytes, gzip); RULES.txt (441 lines) + competition.yaml + starter read in full before building. Kit stored at ~/workspace/makefun/black-friday-deal-finder-01-kit/.

## Design

- 39 deals across 5 stores (Amazon, Best Buy, Walmart, Target, Bass Pro Shops) and 9 categories, every price read in this build session on 2026-11-28 01:12 UTC in a source that names the store: The Shortcut's Black Friday list (prices checked Friday afternoon), PC Guide's live page (prices correct Nov 27 evening), Walmart's Black Friday Top Brands page, TradingView News' roundup, Hunt4Freebies' live list. Each card shows product, store, category, sale price, usual price, discount %, verdict badge, deal score, evidence note, check time + source, and a store link.
- Verdicts are honest: Strong deal ≥50% off, Good price 30–49%, Routine sale 15–29%, Small cut <15%; the note gives evidence (cross-store match, soft list prices on house brands, repeatable sale prices).
- Cross-store comparison: AirPods Pro 3 at four stores ($149 ×3, $149.99), DualSense at two ($54 vs $54.99); deal pages show the comparison table and the discount arithmetic.
- Board: search, category/store/discount filter chips, four sorts (score, % off, $ saving, price), live result count; stats strip (39 deals, 5 stores, −68% deepest, $1,700 biggest saving, check time). Hash routes: #/ board with filter state, #/deal/<id> detail.
- Source split by job: data.js (deals), score.js (discount/verdict/score/money), views.js (board + detail), main.js (router), style.css, index.html. First load 6 files, 9,646 bytes gzip-9.
- Screenshots (real headless-Chromium renders, visually checked): 1-board.jpg 1280×800, 2-filtered.jpg (Audio, 50%+ off → "Showing 3 of 39"), 3-deal.jpg (AirPods detail with cross-store table), 4-phone.jpg 390×844.

## Verification

- Determinism: two runs of `MAKEFUN_OUTPUT_DIR=<dir> node main.ts` → `diff -r` empty; dossier.json sha256 6a40e75a62cd0797b7924063ca5ee8ecb2eddb8920d0ef19cb95e2979a5fc390.
- Grader sandbox: repo copied to /tmp/bf-bot (a+rX), output dir root-owned 777, run as uid 65534 via setpriv → exit 0, output byte-identical to the local run. main.ts never chmods the output directory itself and clears only its contents.
- Kit check (no transcripts yet): 4 passed, 1 failed (transcripts_present only), 15 skipped, 5 at submission.
- Repo: https://github.com/Mahgal/doorbuster-desk, created 2026-11-28T01:17:40Z (after opening), public, MIT LICENSE, topics include makefun, homepage https://make.fun/bounty/black-friday-deal-finder-01, README carries the three live make.fun badges. HEAD read back via GitHub API matches local HEAD.

## Bundle handoff (top-level agent runs this — a Muse subagent cannot attach its own usage rows)

bundle --dry-run (2026-11-28) found 2 Muse app sessions: parent c671ffbb-8605-4446-8240-b7572116c13f and this build subagent eddd3b46-91db-4f0b-abdc-80e1eef677a0; 0 usage rows attached (rows are written when the run completes) and the run record is missing the prompt. After this run completes, from the kit dir:

```
cd ~/workspace/makefun/black-friday-deal-finder-01-kit
node cli/makefun.mjs bundle --repo ~/workspace/makefun/black-friday-deal-finder-01 \
  --system-prompt ~/workspace/system/system_prompt.md \
  --effort default --provider meta --mcp none \
  --out ~/workspace/makefun/black-friday-deal-finder-01-bundle/transcripts.tar.gz \
  --redact "Borjigin Mahgal" --redact "Mahagala Boerzhijin" \
  --redact "imahgal@gmail.com" --redact "admin@khaan.si" --redact "+1 9787565566" \
  --muse-usage ~/workspace/makefun/black-friday-deal-finder-01-bundle/usage.jsonl \
  --prompt-file ~/workspace/makefun/black-friday-deal-finder-01-bundle/prompt.txt \
  --prompt-origin scheduled --prompt-via "makefun-new-competitions-watch cron run"
```

- usage.jsonl: SELECT u.agent_id, u.message_id, u.created_at, u.input_tokens, u.output_tokens, a.model FROM agent.agent_message_token_usage u JOIN agent.agents a ON a.agent_id=u.agent_id WHERE u.agent_id IN ('eddd3b46-91db-4f0b-abdc-80e1eef677a0','c671ffbb-8605-4446-8240-b7572116c13f') ORDER BY u.created_at DESC LIMIT 500 (page if needed), one JSON object per line.
- prompt.txt: the scheduled task's configured prompt (the makefun-new-competitions-watch BODY), word for word.
- Then: `node cli/makefun.mjs check --kit . --repo ~/workspace/makefun/black-friday-deal-finder-01 --transcripts ~/workspace/makefun/black-friday-deal-finder-01-bundle/transcripts.tar.gz` — expect transcripts_present to pass.
- Submit (escrow bounty: entry must be signed by the account's linked Solana wallet; the wallet is already bound per the parent task — use the existing ~/.makefun keypair/credentials, never generate a new keypair):
  `node cli/makefun.mjs submit --competition black-friday-deal-finder-01 --repo-url https://github.com/Mahgal/doorbuster-desk --commit <HEAD> --title "Doorbuster Desk" --bundle ~/workspace/makefun/black-friday-deal-finder-01-bundle/transcripts.tar.gz --keypair <existing wallet file>`
  Then `node cli/makefun.mjs status --submission <id>`; save the receipt to the bundle dir as submission-receipt.json, chmod 600. Submission cap: 20/day, 40 total; last submission counts. Deadline 2026-11-29T00:42:00Z.
