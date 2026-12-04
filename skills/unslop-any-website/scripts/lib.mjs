// Shared helpers: finding Playwright and a browser, and loading the seller config.
import { createRequire } from "node:module";
import { existsSync, readFileSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
export const skillDir = join(here, "..");
export const userDir = process.env.UNSLOP_HOME || join(homedir(), ".unslop");

// Playwright can live in the skill folder, in ~/.unslop (set up by /unslop-setup)
// or in the project the user runs Claude Code in.
export async function browserKit() {
  for (const name of ["playwright", "playwright-core"]) {
    try { return await import(name); } catch {}
    for (const base of [userDir, process.cwd(), skillDir]) {
      try { return createRequire(join(base, "package.json"))(name); } catch {}
    }
  }
  console.error("Playwright is not installed. Run /unslop-setup, or:\n  mkdir -p ~/.unslop && cd ~/.unslop && npm init -y && npm install playwright && npx playwright install chromium");
  process.exit(1);
}

export async function launch(options = {}) {
  const { chromium } = await browserKit();
  const chrome = [process.env.CHROME_PATH].find((p) => p && existsSync(p) && statSync(p).isFile());
  try {
    return await chromium.launch({ ...(chrome ? { executablePath: chrome } : {}), ...options });
  } catch (error) {
    // A Playwright without its own browser download can still drive an installed Chrome.
    for (const channel of ["chrome", "msedge"]) {
      try { return await chromium.launch({ channel, ...options }); } catch {}
    }
    console.error(String(error.message || error).split("\n")[0]);
    console.error("No browser found. Run `npx playwright install chromium` in ~/.unslop, or set CHROME_PATH.");
    process.exit(1);
  }
}

// ~/.unslop/config.json wins, then a config.json next to the skill, then the example.
export function loadConfig() {
  for (const file of [process.env.UNSLOP_CONFIG, join(userDir, "config.json"), join(skillDir, "config.json"), join(skillDir, "config.example.json")]) {
    if (file && existsSync(file)) {
      try { return JSON.parse(readFileSync(file, "utf8")); } catch {
        console.error(`warning: ${file} is not valid JSON, ignoring it`);
      }
    }
  }
  return {};
}

export const readJson = (file) => (existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null);
