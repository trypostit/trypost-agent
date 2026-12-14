# Pass the Claude directory review and catch up with the MCP server

## Why

The Claude directory returned the TryPost listing with "Changes requested":

1. The server brings tools that send, publish, delete, pay or change access, and the README, manifest and component descriptions do not say so in plain words.
2. The reviewer reads the listing as a small plugin: `plugin.json` (name, one-liner, author, links), `README.md` (description) and `.mcp.json` (server address).

While checking, the skill turned out to be two months behind the server (`app/Mcp` in trypostit/trypost changed in 17 commits since 2026-10-15). Resubmitting a stale skill would document tools that behave differently.

## Goals

- README says, in plain words and near the top, what the tools can do: publish, send, delete, change access and pay, naming the tools.
- README lists what X costs on TryPost Cloud: X API prices passed through at cost.
- Manifest descriptions name the consequential actions.
- `SKILL.md` (both copies) matches the server of today.
- Tests fail if any of this regresses.

## Non-goals

- No change to the MCP server.
- No new hosts or manifests.

## Anti-goals

- Dollar amounts in `SKILL.md` or anything packed for OpenAI: the OpenAI directory rejects prices, and `x_cost` from `preview-post-tool` already gives the exact cost.
- Instructions to the assistant about how to behave (both directories reject that).

## Approaches

- **A. Prices in the README only; the skill describes the mechanism without amounts** (picked). Meets the Claude review, keeps the OpenAI package price-free, and the skill does not go stale when X changes prices.
- B. Prices in the README and the skill: puts prices in the OpenAI ZIP and needs the price rule and its test changed.
- C. Two skills (Claude with prices, OpenAI without): breaks the "both SKILL.md identical" rule and doubles the upkeep.

## What changes

### README

- New section "What the TryPost tools can do", right after the intro:
  - Publish: create-post, create-posts and update-post with `status: publishing`, publish-post, approve-post, repurpose (create/activate/resume), set-post-recurrence.
  - Send: webhooks POST signed events to the URL you give (create/update-webhook, send-webhook-test, replay-webhook-log); notes email teammates and mentions.
  - Delete (permanent): delete-post, delete-ideas, delete-idea-stage, delete-post-note, delete-label, delete-signature, delete-webhook, delete-repurpose, delete-api-key, remove-post-note-reaction.
  - Change access: create-api-key and delete-api-key (REST API access to the workspace), rotate-webhook-secret.
  - Pay: on TryPost Cloud, X posts, replies, image descriptions and X analytics reads are paid from the account's prepaid balance, at the X API price passed through at cost: $0.015 per post, $0.20 per post with a link, $0.005 per image description, $0.005 per post metrics read, $0.01 per follower read. `preview-post-tool` returns `x_cost`; `get-balance-tool` shows the balance; no tool adds funds. Self-hosted installs are not charged.
  - Every tool carries MCP annotations (read-only, destructive, open-world).
- Drop "Cloud MCP requires an active subscription".

### Manifests

All manifests share one description (AGENTS.md); it becomes something like: "Plan, schedule, publish and delete social media posts, manage your queue, approvals, webhooks and API keys, and read post analytics in TryPost." Version 2.0.4 everywhere.

### SKILL.md (root and `skills/trypost`)

- Four new tools: list-post-note-mentionables, add-post-note-reaction, remove-post-note-reaction, get-balance.
- Notes: mentions `@[user:id]` / `@[everyone]`, who is emailed, reactions.
- Threads: Threads network joins X, Bluesky, Mastodon (up to 10 media per reply); one comment on LinkedIn (text, 3000) and Instagram feed/reels (first comment, 2,200).
- Polls: `x_poll`, `mastodon_poll`, `threads_poll`, `meta.poll` rules, reply polls.
- Media: video alt text (`supports_video_alt_text`), custom video cover (`meta.cover`, `cover_source`, `supports_custom_video_cover`).
- Posting schedule: 20 times per day, weekly goal 1–140; generate fills nearby hours.
- X links are no longer defused.
- X cost mechanism without amounts: `x_cost`, balance, failed X post retried from the app, `analytics_enabled`.
- `list-social-accounts-tool`: `analytics_enabled`, `missing_permissions`.
- Analytics report: `labels[]`, `untagged`.
- Webhook events: add `post.deleted_on_network`, `post.restored`.

### Tests

- `skill.test.ts`: the documented tool set equals a list of the server's 87 tools kept in `tests/` (updated by hand from `app/Mcp`).
- `skill.test.ts`: skill has no dollar amounts.
- A README test: the capabilities section names publish, send, delete, change access and pay, lists the consequential tools, and has no "subscription".
- `manifests.test.ts`: description mentions delete.

## Left to the builder

Exact wording, section order inside SKILL.md, and where the tool list lives in `tests/`.
