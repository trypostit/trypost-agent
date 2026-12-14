import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { exists, marketplaceManifests, mcpConfigs, networkCount, pluginManifests, read, readJson } from './helpers.ts';
import type { Marketplace, PluginManifest } from './types.ts';

const canonical = readJson<PluginManifest>('.claude-plugin/plugin.json');

describe('JSON files', () => {
  for (const file of [...pluginManifests, ...marketplaceManifests, ...mcpConfigs]) {
    test(`${file} is valid JSON`, () => {
      assert.doesNotThrow(() => JSON.parse(read(file)));
    });
  }
});

describe('plugin manifests', () => {
  for (const file of pluginManifests) {
    const manifest = readJson<PluginManifest>(file);

    describe(file, () => {
      test('is named trypost', () => {
        assert.equal(manifest.name, 'trypost');
      });

      test('shares the version and description of the other manifests', () => {
        assert.match(manifest.version, /^\d+\.\d+\.\d+$/);
        assert.equal(manifest.version, canonical.version);
        assert.equal(manifest.description, canonical.description);
      });

      test('does not count networks', () => {
        assert.doesNotMatch(manifest.description, networkCount);
      });

      test('says it publishes and deletes posts and manages webhooks and API keys', () => {
        for (const action of [/publish/i, /delete/i, /webhook/i, /API key/i]) {
          assert.match(manifest.description, action);
        }
      });

      test('has an author, https links and the AGPL license', () => {
        assert.ok(manifest.author.name);
        assert.match(manifest.author.url ?? '', /^https:\/\//);
        assert.match(manifest.homepage, /^https:\/\//);
        assert.equal(manifest.repository, 'https://github.com/trypostit/trypost-agent');
        assert.equal(manifest.license, 'AGPL-3.0');
      });

      test('points at files that exist', () => {
        const skills = Array.isArray(manifest.skills) ? manifest.skills : [];

        for (const skill of skills) {
          assert.ok(exists(`${skill}/SKILL.md`), `${skill}/SKILL.md is missing`);
        }

        if (manifest.logo) {
          assert.ok(exists(manifest.logo), `${manifest.logo} is missing`);
        }
      });
    });
  }
});

describe('marketplace manifests', () => {
  for (const file of marketplaceManifests) {
    const marketplace = readJson<Marketplace>(file);
    const plugin = marketplace.plugins.find(({ name }) => name === 'trypost');

    describe(file, () => {
      test('lists the trypost plugin', () => {
        assert.equal(marketplace.name, 'trypost-agent');
        assert.ok(plugin, 'the trypost plugin is not listed');
      });

      test('describes and versions the plugin like its manifest', () => {
        assert.equal(plugin?.description, canonical.description);

        for (const version of [marketplace.metadata?.version, plugin?.version]) {
          if (version) {
            assert.equal(version, canonical.version);
          }
        }
      });

      test('describes the marketplace with the shared description', () => {
        for (const description of [marketplace.description, marketplace.metadata?.description]) {
          if (description) {
            assert.equal(description, canonical.description);
          }
        }
      });

      test('does not count networks', () => {
        assert.doesNotMatch(read(file), networkCount);
      });

      test('points at paths that exist', () => {
        const source = typeof plugin?.source === 'string' ? plugin.source : plugin?.source.path;

        for (const entry of [source, ...(plugin?.skills ?? []), plugin?.logo]) {
          if (entry) {
            assert.ok(exists(entry), `${entry} is missing`);
          }
        }
      });
    });
  }
});
