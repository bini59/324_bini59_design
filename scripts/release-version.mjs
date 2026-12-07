import { execFileSync } from 'node:child_process';
import { appendFileSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const SEMVER_RE = /^v?(\d+)\.(\d+)\.(\d+)$/;
const RELEASE_COMMIT_RE = /^chore:\s*release\s+v\d+\.\d+\.\d+/i;
const BREAKING_HEADER_RE = /^[a-zA-Z0-9_-]+(?:\([^)]+\))?!:/;
const BREAKING_FOOTER_RE = /^BREAKING[ -]CHANGE:/m;
const FEAT_HEADER_RE = /^feat(?:\([^)]+\))?:/i;
const VALID_BUMPS = new Set(['auto', 'patch', 'minor', 'major']);

export function parseSemver(input) {
  const match = SEMVER_RE.exec(String(input).trim());
  if (!match) {
    throw new Error(`Invalid semver version: "${input}"`);
  }
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
  };
}

export function compareSemver(a, b) {
  if (a.major !== b.major) return a.major - b.major;
  if (a.minor !== b.minor) return a.minor - b.minor;
  return a.patch - b.patch;
}

export function bumpSemver(version, bump) {
  const { major, minor, patch } =
    typeof version === 'string' ? parseSemver(version) : version;
  if (bump === 'major') return `${major + 1}.0.0`;
  if (bump === 'minor') return `${major}.${minor + 1}.0`;
  if (bump === 'patch') return `${major}.${minor}.${patch + 1}`;
  throw new Error(`Invalid bump type: "${bump}"`);
}

export function isReleaseCommit(subject) {
  return RELEASE_COMMIT_RE.test(String(subject ?? '').trim());
}

export function determineBump(commits) {
  const releasable = commits.filter((c) => !isReleaseCommit(c.subject));
  if (releasable.length === 0) {
    return null;
  }

  let bump = 'patch';
  for (const commit of releasable) {
    const subject = String(commit.subject ?? '').trim();
    const body = String(commit.body ?? '');

    if (BREAKING_HEADER_RE.test(subject) || BREAKING_FOOTER_RE.test(body)) {
      return 'major';
    }
    if (FEAT_HEADER_RE.test(subject)) {
      bump = 'minor';
    }
  }
  return bump;
}

export function parseGitLog(raw) {
  if (!raw || !raw.trim()) return [];
  return raw
    .split('\x1e')
    .map((record) => record.trim())
    .filter(Boolean)
    .map((record) => {
      const [hash = '', subject = '', body = ''] = record.split('\x1f');
      return {
        hash: hash.trim(),
        subject: subject.trim(),
        body: body.trim(),
      };
    });
}

export function computeRelease({
  latestTag,
  packageVersion,
  commits,
  bumpOverride = 'auto',
}) {
  if (!VALID_BUMPS.has(bumpOverride)) {
    throw new Error(`Invalid BUMP_OVERRIDE: "${bumpOverride}"`);
  }

  const pkgSemver = parseSemver(packageVersion);
  let baseSemver = pkgSemver;
  if (latestTag) {
    const tagSemver = parseSemver(latestTag);
    if (compareSemver(tagSemver, pkgSemver) > 0) {
      baseSemver = tagSemver;
    }
  }

  const bump = bumpOverride === 'auto' ? determineBump(commits) : bumpOverride;
  if (!bump) {
    return {
      shouldRelease: false,
      previousTag: latestTag ?? '',
      bump: null,
      version: null,
      tag: null,
    };
  }

  const version = bumpSemver(baseSemver, bump);
  return {
    shouldRelease: true,
    previousTag: latestTag ?? '',
    bump,
    version,
    tag: `v${version}`,
  };
}

export function selectLatestReleaseTag(tags) {
  let latest = null;
  let latestSemver = null;
  for (const rawTag of tags) {
    const tag = String(rawTag).trim();
    if (!/^v\d+\.\d+\.\d+$/.test(tag)) continue;
    const parsed = parseSemver(tag);
    if (!latestSemver || compareSemver(parsed, latestSemver) > 0) {
      latest = tag;
      latestSemver = parsed;
    }
  }
  return latest;
}

function getLatestTag() {
  try {
    const raw = execFileSync(
      'git',
      ['tag', '--merged', 'HEAD', '--list', 'v*'],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] },
    );
    return selectLatestReleaseTag(raw.split('\n'));
  } catch {
    return null;
  }
}

function getCommitsSince(tag) {
  const range = tag ? `${tag}..HEAD` : 'HEAD';
  const raw = execFileSync(
    'git',
    ['log', range, '--no-merges', '--format=%H%x1f%s%x1f%b%x1e'],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
  );
  return parseGitLog(raw);
}

function writeGithubOutputs(result) {
  const outputPath = process.env.GITHUB_OUTPUT;
  if (!outputPath) return;
  const lines = [
    `should_release=${result.shouldRelease}`,
    `previous_tag=${result.previousTag}`,
    `bump=${result.bump ?? ''}`,
    `version=${result.version ?? ''}`,
    `tag=${result.tag ?? ''}`,
  ];
  appendFileSync(outputPath, `${lines.join('\n')}\n`);
}

function main() {
  const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
  const latestTag = getLatestTag();
  const commits = getCommitsSince(latestTag);
  const bumpOverride = process.env.BUMP_OVERRIDE || 'auto';

  const result = computeRelease({
    latestTag,
    packageVersion: pkg.version,
    commits,
    bumpOverride,
  });

  writeGithubOutputs(result);

  if (!result.shouldRelease) {
    console.log(
      `No releasable commits since ${result.previousTag || 'initial commit'}. Skipping release.`,
    );
    return;
  }

  console.log(
    `Release planned: ${result.previousTag || `v${pkg.version}`} -> ${result.tag} (${result.bump}, ${commits.length} commit(s))`,
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main();
}
