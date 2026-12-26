import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const lockfile = JSON.parse(readFileSync(new URL('../package-lock.json', import.meta.url), 'utf8'));

// Known patched ranges for the advisories remediated in this application.
const patchedVersions = [
  ['ws', 8, 23, 0, 'GHSA-37g9-w4hg-h9qr'],
  ['cross-spawn', 7, 1, 1, 'GHSA-w3gc-668g-rf8f'],
  ['minimatch', 11, 0, 10, 'GHSA-3924-r96c-gp9w'],
  ['semver', 6, 3, 2, 'GHSA-rfgr-cjwv-66j6'],
  ['semver', 7, 8, 6, 'GHSA-rfgr-cjwv-66j6'],
];

const checkPackages = new Set(patchedVersions.map(([name]) => name));

test('locked dependency versions avoid known vulnerable releases', () => {
  assert.equal(lockfile.lockfileVersion, 3);
  for (const [path, entry] of Object.entries(lockfile.packages)) {
    const name = path.split('node_modules/').at(-1);
    if (!checkPackages.has(name)) continue;
    const version = /^(\d+)\.(\d+)\.(\d+)$/.exec(entry.version);
    assert.ok(version, `${path} must use a stable release`);
    const [major, minor, patch] = version.slice(1).map(Number);
    for (const [packageName, affectedMajor, minimumMinor, minimumPatch, advisory] of patchedVersions) {
      if (packageName !== name || affectedMajor !== major) continue;
      assert.ok(
        minor > minimumMinor || (minor === minimumMinor && patch >= minimumPatch),
        `${path}@${entry.version} has ${advisory}. Use ${major}.${minimumMinor}.${minimumPatch} or later.`,
      );
    }
  }
});
