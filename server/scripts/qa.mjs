import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourceRoot = path.join(root, 'src');
const forbidden = [
  /https?:\/\/localhost:\d+/g,
  /JWT_SECRET\s*=\s*['"`][^'"]+['"`]/g,
];

const files = [];
const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.(js|mjs|cjs)$/.test(entry.name)) files.push(full);
  }
};
walk(sourceRoot);

const failures = [];
for (const file of files) {
  const text = fs.readFileSync(file, 'utf8');
  for (const pattern of forbidden) {
    const matches = text.match(pattern) || [];
    if (matches.length && !matches.every((value) => text.slice(Math.max(0, text.indexOf(value) - 90), text.indexOf(value) + value.length + 90).includes('process.env'))) {
      failures.push(`${path.relative(root, file)} contains a forbidden hardcoded value`);
    }
    pattern.lastIndex = 0;
  }
}

const envExample = path.join(root, '.env.example');
if (!fs.existsSync(envExample)) failures.push('server/.env.example is missing');

if (failures.length) {
  console.error('QA FAILED');
  failures.forEach((item) => console.error(`- ${item}`));
  process.exit(1);
}

console.log(`QA PASSED — checked ${files.length} backend source files.`);
