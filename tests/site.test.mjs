import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { Script, runInNewContext } from "node:vm";
import { test } from "node:test";

test("viewer page exposes searchable experiments and an accessible player", () => {
  const pagePath = new URL("../index.html", import.meta.url);
  assert.equal(existsSync(pagePath), true, "index.html must exist");

  const html = readFileSync(pagePath, "utf8");
  assert.match(html, /<main\b/);
  assert.match(html, /<input[^>]+type="search"[^>]+aria-label=/);
  assert.match(html, /<video[^>]+controls/);
  assert.match(html, /aria-live="polite"/);
  assert.match(html, /<script[^>]+defer[^>]+src="src\/app\.js"/);
  assert.doesNotMatch(html, /class="topbar"/);
  assert.match(html, /<aside[^>]+class="library"[\s\S]+class="sidebar-brand"[\s\S]+class="brand"/);
});

test("viewer stylesheet and application script are present", () => {
  assert.equal(existsSync(new URL("../styles.css", import.meta.url)), true);
  assert.equal(existsSync(new URL("../src/app.js", import.meta.url)), true);
});

test("viewer can start from local files without a Python server", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const app = readFileSync(new URL("../src/app.js", import.meta.url), "utf8");

  assert.doesNotMatch(html, /type="module"/);
  assert.match(html, /src="data\/experiments\.js"/);
  assert.match(html, /src="src\/catalog\.js"/);
  assert.doesNotMatch(app, /fetch\s*\(/);
  assert.equal(existsSync(new URL("../start-viewer.cmd", import.meta.url)), true);
});

test("classic scripts run together without redeclaring catalog globals", () => {
  const elements = new Map();
  const element = (selector) => {
    if (elements.has(selector)) return elements.get(selector);
    const created = {
      dataset: {},
      addEventListener() {},
      append() {},
      load() {},
      removeAttribute() {},
      replaceChildren() {},
      setAttribute() {},
      querySelectorAll() { return []; },
      querySelector() { return { textContent: "" }; },
    };
    elements.set(selector, created);
    return created;
  };
  const context = {
    URL,
    URLSearchParams,
    document: {
      querySelector: element,
      querySelectorAll: () => [],
      createElement: () => element(Symbol()),
    },
    window: {
      addEventListener() {},
      history: { replaceState() {} },
      location: { href: "file:///viewer/index.html", search: "" },
    },
  };
  context.globalThis = context;
  context.EXPERIMENTS = [];

  const scripts = ["../data/experiments.js", "../data/banana-kitchen-five.js", "../src/catalog.js", "../src/app.js"]
    .map((path) => readFileSync(new URL(path, import.meta.url), "utf8"))
    .join("\n");
  new Script(scripts, { filename: "viewer-classic-scripts.js" }).runInNewContext(context);

  const count = context.ExperimentCatalog.validateCatalog(context.EXPERIMENTS).length;
  assert.equal(elements.get("#app-status").textContent, `카탈로그 연결됨 · ${count}개 기록`);
});
