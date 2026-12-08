// Previously patched a malformed ending of src/App.tsx before builds.
// App.tsx is now valid TSX, so this script only verifies it is not corrupted
// (e.g. padded with thousands of blank lines) and otherwise does nothing.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const source = readFileSync(resolve(process.cwd(), 'src/App.tsx'), 'utf8');
if (/\n{50,}/.test(source)) {
  console.warn('Warning: src/App.tsx contains long runs of blank lines; it may have been corrupted by an editor.');
}
