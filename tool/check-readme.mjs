// Fails when the README or the changelog names a different version from pubspec.yaml.
// Run from the repo root: node tool/check-readme.mjs (CI does this on every pull request).
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(path, 'utf8');

const pubspec = read('pubspec.yaml').match(/^version:\s*(\d+\.\d+\.\d+)/m);
const status = read('README.md').match(/^>\s*\*\*Status:\s*v(\d+\.\d+\.\d+)/m);
const changelog = read('CHANGELOG.md').match(/^## \[(\d+\.\d+\.\d+)\]/m);

const problems = [];
if (!pubspec) problems.push('pubspec.yaml has no "version: X.Y.Z" line.');
if (!status) problems.push('README.md has no "> **Status: vX.Y.Z**" line.');
if (!changelog) problems.push('CHANGELOG.md has no "## [X.Y.Z]" heading.');

if (problems.length === 0) {
  const want = pubspec[1];
  if (status[1] !== want) {
    problems.push(`README.md says Status v${status[1]} but pubspec.yaml is ${want}. Update the Status line, page table and roadmap.`);
  }
  if (changelog[1] !== want) {
    problems.push(`CHANGELOG.md's newest release is ${changelog[1]} but pubspec.yaml is ${want}. Move the [Unreleased] notes under ${want}.`);
  }
}

if (problems.length > 0) {
  for (const problem of problems) console.error(`::error::${problem}`);
  process.exit(1);
}
console.log(`README, CHANGELOG and pubspec.yaml all say ${pubspec[1]}.`);
