import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { describe, test } from 'node:test';

import { exists, networkCount, read, root, sizeOf } from './helpers.ts';
import { serverTools } from './server-tools.ts';

const git = (...args: string[]): string[] =>
  execFileSync('git', args, { cwd: root, encoding: 'utf8' }).split('\n').filter(Boolean);

const trackedFiles = git('ls-files');
const readme = read('README.md');

describe('README', () => {
  test('has at least 40 words outside code blocks', () => {
    const prose = readme.replace(/```[\s\S]*?```/g, '').replace(/<[^>]+>/g, ' ');

    assert.ok(prose.split(/\s+/).filter(Boolean).length >= 40);
  });

  test('never counts networks', () => {
    assert.doesNotMatch(readme, networkCount);
  });
});

describe('README tool capabilities', () => {
  const heading = '## What the TryPost tools can do';
  const start = readme.indexOf(heading);
  const section = readme.slice(start, readme.indexOf('\n## ', start + heading.length));

  test('describes what the tools publish, send, delete, pay and change, before the install steps', () => {
    assert.ok(start > -1, `${heading} is missing`);
    assert.ok(start < readme.indexOf('## Install'));

    for (const action of ['Publish', 'Send', 'Delete', 'Change access', 'Pay']) {
      assert.ok(section.includes(`**${action}**`), `${action} is missing`);
    }
  });

  test('names every tool that publishes, sends, deletes or changes access', () => {
    const tools = [
      'publish-post-tool',
      'approve-post-tool',
      'create-repurpose-tool',
      'create-webhook-tool',
      'send-webhook-test-tool',
      'replay-webhook-log-tool',
      'delete-post-tool',
      'delete-ideas-tool',
      'delete-idea-stage-tool',
      'delete-post-note-tool',
      'delete-label-tool',
      'delete-signature-tool',
      'delete-webhook-tool',
      'delete-repurpose-tool',
      'create-api-key-tool',
      'delete-api-key-tool',
      'rotate-webhook-secret-tool',
      'create-pinterest-board-tool',
      'create-post-tool',
      'create-posts-tool',
      'update-post-tool',
      'set-post-recurrence-tool',
      'activate-repurpose-tool',
      'resume-repurpose-tool',
      'update-webhook-tool',
      'create-post-note-tool',
      'update-post-note-tool',
      'remove-post-note-reaction-tool',
      'update-posting-schedule-tool',
    ];

    for (const tool of tools) {
      assert.ok(section.includes(`\`${tool}\``), `${tool} is missing`);
    }
  });

  test('lists the X prices passed through at cost', () => {
    for (const term of ['| $0.015 |', '| $0.20 |', '| $0.005 |', '| $0.01 |', 'x_cost', 'get-balance-tool']) {
      assert.ok(section.includes(term), `${term} is missing`);
    }
  });

  test('does not call x_cost exact, since it can count an alt text X will not charge again', () => {
    assert.doesNotMatch(section, /exact cost/);
  });

  test('says which consequential tools are not marked destructive', () => {
    assert.ok(section.includes('not marked destructive'));
    assert.ok(!section.includes('tools that publish, overwrite or delete are marked destructive'));
  });

  test('names only tools the server serves', () => {
    for (const tool of section.match(/\b[a-z]+(?:-[a-z]+)*-tool\b/g) ?? []) {
      assert.ok(serverTools.includes(tool), `${tool} is not served`);
    }
  });

  test('says posts that went out cannot be deleted', () => {
    assert.ok(section.includes('publishing, published or failed cannot be deleted'));
  });

  test('does not mention a subscription', () => {
    assert.doesNotMatch(readme, /subscription/i);
  });
});

describe('repository', () => {
  test('ships a license', () => {
    assert.ok(exists('LICENSE'));
  });

  test('tracks no system files or symbolic links', () => {
    assert.deepEqual(
      trackedFiles.filter((file) => /(^|\/)(\.DS_Store|Thumbs\.db|desktop\.ini|__MACOSX)(\/|$)/.test(file)),
      [],
    );
    assert.deepEqual(
      git('ls-files', '-s').filter((entry) => entry.startsWith('120000')),
      [],
    );
  });

  test('keeps text files under 256 KiB and images under 5 MiB', () => {
    for (const file of trackedFiles) {
      const limit = /\.(png|jpe?g|gif|webp|svg)$/i.test(file) ? 5 * 1024 * 1024 : 256 * 1024;

      assert.ok(sizeOf(file) < limit, `${file} is too large`);
    }
  });

  test('is written in TypeScript only', () => {
    assert.deepEqual(
      trackedFiles.filter((file) => /\.(js|mjs|cjs|jsx)$/.test(file)),
      [],
    );
  });

  test('keeps local agent notes such as Superpowers specs and plans out of git', () => {
    assert.deepEqual(
      trackedFiles.filter((file) => /^(docs\/superpowers|\.superpowers)\//.test(file)),
      [],
    );
  });

  test('has no package manifest or lockfile that would install dependencies', () => {
    for (const file of ['package.json', 'package-lock.json', 'npm-shrinkwrap.json', 'bun.lock', 'bun.lockb', '.npmrc']) {
      assert.ok(!exists(file), `${file} would make the plugin install packages`);
    }
  });

  test('has no .gitattributes rule that rewrites or drops files from archives', () => {
    const attributes = exists('.gitattributes') ? read('.gitattributes') : '';

    assert.doesNotMatch(attributes, /export-ignore|export-subst|filter=/);
  });
});
