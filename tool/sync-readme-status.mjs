// Sets the README "Status: vX.Y.Z" version to the one in pubspec.yaml. Run by the release workflow.
import { readFileSync, writeFileSync } from 'node:fs';

const version = readFileSync('pubspec.yaml', 'utf8').match(/^version:\s*(\d+\.\d+\.\d+)/m)?.[1];
if (!version) {
  console.error('pubspec.yaml has no "version: X.Y.Z" line.');
  process.exit(1);
}
const readme = readFileSync('README.md', 'utf8');
const pattern = /^(>\s*\*\*Status:\s*v)\d+\.\d+\.\d+/m;
if (!pattern.test(readme)) {
  console.error('README.md has no "> **Status: vX.Y.Z**" line.');
  process.exit(1);
}
const next = readme.replace(pattern, `$1${version}`);
if (next !== readme) {
  writeFileSync('README.md', next);
  console.log(`README Status set to v${version}.`);
} else {
  console.log(`README Status already v${version}.`);
}
