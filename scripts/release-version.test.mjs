import assert from 'node:assert/strict';
import test from 'node:test';
import {
  bumpSemver,
  computeRelease,
  determineBump,
  isReleaseCommit,
  parseGitLog,
  parseSemver,
  selectLatestReleaseTag,
} from './release-version.mjs';

test('parseSemver parses v-prefixed and plain semver', () => {
  assert.deepEqual(parseSemver('v0.3.0'), { major: 0, minor: 3, patch: 0 });
  assert.deepEqual(parseSemver('1.2.3'), { major: 1, minor: 2, patch: 3 });
  assert.throws(() => parseSemver('invalid'));
});

test('bumpSemver bumps major, minor, and patch', () => {
  assert.equal(bumpSemver('0.3.0', 'patch'), '0.3.1');
  assert.equal(bumpSemver('0.3.0', 'minor'), '0.4.0');
  assert.equal(bumpSemver('0.3.0', 'major'), '1.0.0');
});

test('isReleaseCommit detects chore: release commits', () => {
  assert.equal(isReleaseCommit('chore: release v0.3.0'), true);
  assert.equal(isReleaseCommit('chore: release v1.2.3'), true);
  assert.equal(isReleaseCommit('chore: update deps'), false);
  assert.equal(isReleaseCommit('feat: release notes UI'), false);
});

test('determineBump returns null when no releasable commits exist', () => {
  assert.equal(determineBump([]), null);
  assert.equal(
    determineBump([{ hash: 'a', subject: 'chore: release v0.3.0', body: '' }]),
    null,
  );
});

test('determineBump selects patch for fix/chore/non-conventional commits', () => {
  assert.equal(
    determineBump([
      { hash: 'a', subject: 'fix: button alignment', body: '' },
      { hash: 'b', subject: '[BINI59DESI-15] update storybook', body: '' },
    ]),
    'patch',
  );
});

test('determineBump selects minor for feat and scoped feat commits', () => {
  assert.equal(
    determineBump([
      { hash: 'a', subject: 'fix: minor bug', body: '' },
      { hash: 'b', subject: 'feat(app-shell): add sidebar footer', body: '' },
    ]),
    'minor',
  );
});

test('determineBump selects major for !: header or BREAKING CHANGE footer', () => {
  assert.equal(
    determineBump([
      { hash: 'a', subject: 'feat: new button', body: '' },
      { hash: 'b', subject: 'refactor(tokens)!: rename color variables', body: '' },
    ]),
    'major',
  );
  assert.equal(
    determineBump([
      {
        hash: 'c',
        subject: 'feat: update theme API',
        body: 'Some details\n\nBREAKING CHANGE: removed legacy prop',
      },
    ]),
    'major',
  );
  assert.equal(
    determineBump([
      {
        hash: 'd',
        subject: 'fix: drop old export',
        body: 'BREAKING-CHANGE: removed old export',
      },
    ]),
    'major',
  );
});

test('parseGitLog parses multi-line commit bodies cleanly', () => {
  const raw =
    'abc123\x1ffeat: add dialog\x1fLine 1\n\nBREAKING CHANGE: changed API\x1e' +
    'def456\x1ffix: typo\x1f\x1e';
  assert.deepEqual(parseGitLog(raw), [
    {
      hash: 'abc123',
      subject: 'feat: add dialog',
      body: 'Line 1\n\nBREAKING CHANGE: changed API',
    },
    { hash: 'def456', subject: 'fix: typo', body: '' },
  ]);
});

test('computeRelease skips when no releasable commits and honors manual override', () => {
  const skipped = computeRelease({
    latestTag: 'v0.3.0',
    packageVersion: '0.3.0',
    commits: [],
  });
  assert.equal(skipped.shouldRelease, false);
  assert.equal(skipped.previousTag, 'v0.3.0');

  const manual = computeRelease({
    latestTag: 'v0.3.0',
    packageVersion: '0.3.0',
    commits: [],
    bumpOverride: 'minor',
  });
  assert.deepEqual(manual, {
    shouldRelease: true,
    previousTag: 'v0.3.0',
    bump: 'minor',
    version: '0.4.0',
    tag: 'v0.4.0',
  });
});

test('computeRelease uses higher of latestTag and packageVersion', () => {
  const result = computeRelease({
    latestTag: 'v0.3.0',
    packageVersion: '0.4.0',
    commits: [{ hash: '1', subject: 'fix: spacing', body: '' }],
  });
  assert.equal(result.version, '0.4.1');
  assert.equal(result.tag, 'v0.4.1');
});

test('selectLatestReleaseTag ignores prerelease tags and picks highest semver', () => {
  assert.equal(
    selectLatestReleaseTag([
      'v0.1.0',
      'v0.10.0',
      'v0.2.0',
      'v0.11.0-beta.1',
      'v1.0.0-rc.1',
      'release-foo',
    ]),
    'v0.10.0',
  );
  assert.equal(selectLatestReleaseTag(['v0.1.0-alpha.1', '']), null);
});
