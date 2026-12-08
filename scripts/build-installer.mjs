// Compiles build/installer.nsi with the NSIS copy electron-builder already
// downloaded, without letting electron-builder run its own installer stub.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, statSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

function findNsis() {
  if (process.env.NSISDIR) return process.env.NSISDIR;
  const cache = path.join(os.homedir(), "AppData", "Local", "electron-builder", "Cache", "nsis");
  const cached = existsSync(cache)
    ? readdirSync(cache)
        .filter((name) => name.startsWith("nsis-"))
        .map((name) => path.join(cache, name))
        .find((candidate) => statSync(candidate).isDirectory())
    : undefined;
  if (cached) return cached;
  // Standalone NSIS install (e.g. `choco install nsis` on CI).
  const standalone = "C:\\Program Files (x86)\\NSIS";
  return existsSync(path.join(standalone, "Bin", "makensis.exe")) ? standalone : null;
}

const nsisDir = findNsis();
if (!nsisDir) {
  console.error("NSIS not found. Build once with electron-builder so it caches NSIS, or set NSISDIR.");
  process.exit(1);
}

const makensis = path.join(nsisDir, "Bin", "makensis.exe");
if (!existsSync(makensis)) {
  console.error(`makensis missing at ${makensis}`);
  process.exit(1);
}

console.log(`Compiling installer with ${makensis}`);
execFileSync(makensis, ["installer-custom.nsi"], {
  cwd: path.join(root, "build"),
  stdio: "inherit",
  env: { ...process.env, NSISDIR: nsisDir },
});
