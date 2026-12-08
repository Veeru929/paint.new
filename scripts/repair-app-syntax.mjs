import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const appPath = resolve(process.cwd(), 'src/App.tsx');
const source = readFileSync(appPath, 'utf8');
const brokenEnding = '// @ts-ignore\n}';
const fixedEnding = '// @ts-ignore\n} finally {}\n}\n';

if (source.endsWith(brokenEnding)) {
  // The final brace is being consumed as the body of an unmatched try.
  // Close that try and then close the App component so Vite/esbuild can parse it.
  writeFileSync(appPath, `${source.slice(0, -brokenEnding.length)}${fixedEnding}`);
} else if (!source.endsWith(fixedEnding)) {
  throw new Error('Unexpected src/App.tsx ending; refusing to modify the file.');
}
