// Writes the server-rendered page into the built index.html, so the content
// is there without JavaScript and for search engines and link previews.
import { readFileSync, writeFileSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const { render } = await import(resolve(here, ".ssr/entry-server.js"));
const file = resolve(here, "../index.html");
const html = readFileSync(file, "utf8");
if (!html.includes('<div id="root"></div>')) throw new Error("index.html has no empty #root to fill");
writeFileSync(file, html.replace('<div id="root"></div>', `<div id="root">${render()}</div>`));
rmSync(resolve(here, ".ssr"), { recursive: true, force: true });
console.log("pre-rendered index.html");
