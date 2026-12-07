// Fails when the README or the changelog names a different version from pubspec.yaml.
// Run from the repo root: node tool/check-readme.mjs (CI does this on every pull request).
import { readdirSync, readFileSync } from 'node:fs';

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

if (problems.length === 0) {
  // The roadmap must name the version being released.
  const readme = read('README.md');
  const roadmap = readme.slice(readme.indexOf('## Roadmap'));
  const minor = pubspec[1].replace(/\.\d+$/, '');
  const rows = roadmap.split('\n').filter((line) => line.startsWith('|'));
  if (!rows.some((row) => new RegExp(`(^|[^\\d.])${minor.replace('.', '\\.')}(\\.\\d+)?($|[^\\d])`).test(row))) {
    problems.push(`The README roadmap has no row mentioning ${minor} (pubspec.yaml is ${pubspec[1]}). Add what this release did.`);
  }

  // Every page must be listed as shown or deliberately not shown.
  const listed = new Set(
    read('tool/screens/pages.txt')
      .split('\n')
      .map((line) => line.replace(/#.*/, '').trim())
      .filter(Boolean)
      .map((line) => line.split(/\s+/)[1]),
  );
  for (const file of readdirSync('lib/ui/pages').filter((f) => f.endsWith('_page.dart'))) {
    if (!listed.has(file)) {
      problems.push(`lib/ui/pages/${file} is not listed in tool/screens/pages.txt. Add a screenshot case and list it as "shown", or list it as "not-shown" with a reason.`);
    }
  }
}

if (problems.length > 0) {
  for (const problem of problems) console.error(`::error::${problem}`);
  process.exit(1);
}
console.log(`README, CHANGELOG and pubspec.yaml all say ${pubspec[1]}.`);
