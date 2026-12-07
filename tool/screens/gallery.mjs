// Builds docs/SCREENSHOTS.md: every version's pictures, newest first. Run by tool/screens/render.sh.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

const root = 'docs/screens/archive';
const semver = (tag) => tag.slice(1).split('.').map(Number);
const byVersionDesc = (a, b) => {
  const [x, y] = [semver(a), semver(b)];
  return y[0] - x[0] || y[1] - x[1] || y[2] - x[2];
};
const tags = readdirSync(root, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && /^v\d+\.\d+\.\d+$/.test(entry.name))
  .map((entry) => entry.name)
  .sort(byVersionDesc);

const changelog = readFileSync('CHANGELOG.md', 'utf8');
const dateOf = (tag) => changelog.match(new RegExp(`^## \\[${tag.slice(1).replace(/\\./g, '\\\\.')}\\] - (\\S+)`, 'm'))?.[1];
const order = (name) => Number(name.match(/^(\d+)-/)?.[1] ?? 999);
const label = (file) => file.replace(/\.jpg$/, '').replace(/^\d+-/, '').replace(/-/g, ' ');

const lines = [
  '# Screenshots, every version',
  '',
  'Pantry as it looked at each release, newest first. Pictures are made by the Release workflow from that version\'s own code (`tool/screens`, made-up demo data) and kept here, so nothing is lost when the app changes. The current set is in the [README](../README.md).',
  '',
];
for (const tag of tags) {
  const files = readdirSync(`${root}/${tag}`).filter((f) => f.endsWith('.jpg')).sort((a, b) => order(a) - order(b) || a.localeCompare(b));
  const date = dateOf(tag);
  lines.push(`## ${tag}${date ? ` (${date})` : ''}`, '', `[Release notes](../../../releases/tag/${tag}) · ${files.length} screens`, '', '<p>');
  for (const file of files) {
    lines.push(`  <img src="screens/archive/${tag}/${file}" width="140" alt="${label(file)}">`);
  }
  lines.push('</p>', '');
}
const missing = `${root}/NOT-RENDERED.txt`;
if (existsSync(missing)) {
  lines.push('## Versions with no pictures', '', 'These versions could not be rendered (no screens tool yet, or an old build that no longer renders):', '');
  for (const line of readFileSync(missing, 'utf8').split('\n').filter(Boolean)) lines.push(`- ${line}`);
  lines.push('');
}
writeFileSync('docs/SCREENSHOTS.md', lines.join('\n'));
console.log(`docs/SCREENSHOTS.md written for ${tags.length} versions.`);
