# Directory review and MCP catch-up Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the README and manifests say what the TryPost tools publish, send, delete, pay and change, and bring `SKILL.md` in line with the MCP server of 2026-12-13.

**Architecture:** Documentation-only change to the plugin repo, guarded by `node --test` tests. The server's tool list is pinned in `tests/server-tools.ts` and compared with the skill.

**Tech Stack:** Markdown, JSON manifests, Node 24 `node:test` in TypeScript (type stripping, no dependencies).

**Spec:** `docs/superpowers/specs/2026-12-13-directory-review-design.md`

## Global Constraints

- TypeScript only, erasable syntax, `.ts` imports, arrow functions with explicit return types on exports (AGENTS.md).
- No `package.json` or lockfile.
- Root `SKILL.md` and `skills/trypost/SKILL.md` stay byte-identical.
- Every tool in a skill is written `trypost:<tool>`.
- No dollar amounts in `SKILL.md`, `skills/`, `.codex-plugin`; dollar amounts only in `README.md`.
- Never count networks.
- Version `2.0.4` in every manifest and marketplace at once; one shared description.
- Commits: imperative subject, a body that says why, then `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Not on `main`.

## Review Focus

- A server tool renamed with `#[Name]` (get-tiktok-creator-info-tool): the pinned list uses the served name, not the class kebab case. Pinned in Task 1's list.
- A price leaking into the skill through an example (`$0.20`): Task 1 test `has no dollar amounts`.
- The README section moving below the install instructions where a reviewer stops reading: Task 2 test checks it comes before `## Install`.
- The manifests getting the new description but the marketplace plugin entries not: Task 3 sets every marketplace entry; the existing marketplace test compares them with the plugin manifest.
- The setup skill naming a tool the main skill dropped: existing `setup skill` test.

---

### Task 1: Pin the server's tools and catch the skill up

**Files:**
- Create: `tests/server-tools.ts`
- Modify: `tests/skill.test.ts`
- Modify: `SKILL.md`, `skills/trypost/SKILL.md`

**Interfaces:**
- Produces: `export const serverTools: readonly string[]` in `tests/server-tools.ts`: the 87 tool names served by `app/Mcp/Servers/TryPostServer.php` on 2026-12-13, sorted.

- [ ] **Step 1: Write the failing tests** in `tests/skill.test.ts`, new `describe('skill and the MCP server')`:
  - `documents every tool the server serves, and no other`: `assert.deepEqual([...toolNames(skill)].sort(), [...serverTools])`.
  - `has no dollar amounts`: `assert.doesNotMatch(skill, /\$\d/)`.
  - `knows the server changes since 2026-10-15`: for each of `@[user:id]`, `@[everyone]`, `x_poll`, `mastodon_poll`, `threads_poll`, `supports_video_alt_text`, `supports_custom_video_cover`, `cover_source`, `x_cost`, `analytics_enabled`, `missing_permissions`, `post.deleted_on_network`, `post.restored`: `assert.ok(skill.includes(term))`; and `assert.ok(!skill.includes('defused'))`, `assert.ok(!skill.includes('max 4 `HH:mm`'))`, `assert.ok(!skill.includes('1–28'))`.
- [ ] **Step 2: Run** `node --test tests/skill.test.ts`. Expected: the three new tests FAIL (four tools missing, terms missing, `defused` present).
- [ ] **Step 3: Update `SKILL.md`** per the spec's SKILL.md list (four new tools, notes mentions and emails, threads on Threads / LinkedIn comment / Instagram first comment, polls, video alt text and custom covers, schedule limits 20 per day and goal 1–140, no X link defusing, X cost mechanism without amounts, `analytics_enabled`, `missing_permissions`, analytics report `labels[]` / `untagged`, webhook events). Copy it to `skills/trypost/SKILL.md`.
- [ ] **Step 4: Run** `node --test`. Expected: all PASS.
- [ ] **Step 5: Commit** `Catch the skill up with the MCP server of December`.

### Task 2: README says what the tools do and what X costs

**Files:**
- Modify: `README.md`
- Modify: `tests/repository.test.ts`

- [ ] **Step 1: Write the failing tests** in `tests/repository.test.ts`, `describe('README tool capabilities')`:
  - `describes what the tools publish, send, delete, pay and change`: section `## What the TryPost tools can do` exists, comes before `## Install`, and contains `Publish`, `Send`, `Delete`, `Change access`, `Pay`.
  - `names every tool that publishes, sends, deletes or changes access`: each of `publish-post-tool`, `approve-post-tool`, `create-repurpose-tool`, `create-webhook-tool`, `send-webhook-test-tool`, `replay-webhook-log-tool`, `delete-post-tool`, `delete-ideas-tool`, `delete-idea-stage-tool`, `delete-post-note-tool`, `delete-label-tool`, `delete-signature-tool`, `delete-webhook-tool`, `delete-repurpose-tool`, `create-api-key-tool`, `delete-api-key-tool`, `rotate-webhook-secret-tool` appears in that section.
  - `lists the X prices passed through at cost`: section contains `$0.015`, `$0.20`, `$0.005`, `$0.01`, `x_cost`, `get-balance-tool`.
  - `does not mention a subscription`: `assert.doesNotMatch(readme, /subscription/i)`.
- [ ] **Step 2: Run** `node --test tests/repository.test.ts`. Expected: FAIL.
- [ ] **Step 3: Write the section** right after the intro paragraph, per the spec's README list; remove "Cloud MCP requires an active subscription."
- [ ] **Step 4: Run** `node --test`. Expected: PASS.
- [ ] **Step 5: Commit** `Say in the README what the TryPost tools publish, send, delete and pay`.

### Task 3: Manifests name the consequential actions, version 2.0.4

**Files:**
- Modify: `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`, `.cursor-plugin/plugin.json`, `.cursor-plugin/marketplace.json`, `.grok-plugin/plugin.json`, `.grok-plugin/marketplace.json`, `.codex-plugin/plugin.json`
- Modify: `tests/manifests.test.ts`

- [ ] **Step 1: Write the failing test** in `tests/manifests.test.ts` inside the per-manifest describe: `says it publishes and deletes posts and manages webhooks and API keys`: `assert.match(manifest.description, /publish/i)`, `/delete/i`, `/webhook/i`, `/API key/i`.
- [ ] **Step 2: Run** `node --test tests/manifests.test.ts`. Expected: FAIL.
- [ ] **Step 3: Set** description `Plan, schedule, publish and delete social media posts, manage your queue, approvals, webhooks and API keys, and read post analytics in TryPost.` and version `2.0.4` in every plugin manifest, marketplace plugin entry and marketplace metadata.
- [ ] **Step 4: Run** `node --test` and `npx tsc -p .`. Expected: PASS, no type errors.
- [ ] **Step 5: Commit** `Name what the plugin publishes and deletes in its manifests and release 2.0.4`.

### Task 4: Ship

- [ ] Commit the spec and this plan (`Add the design and plan for the directory review fixes`).
- [ ] `git push -u origin update-skill-for-directory-review`, open the PR with `gh pr create`, body ending with the Claude Code line.
