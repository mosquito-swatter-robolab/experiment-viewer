import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";

await import("../data/experiments.js");
await import("../data/banana-kitchen-five.js");
await import("../src/catalog.js");

const { filterExperiments, selectExperiment, validateCatalog } = globalThis.ExperimentCatalog;

const experiments = [
  {
    id: "bedroom-robot-vs-lure",
    title: "침실 보호 비교",
    category: "bedroom",
    summary: "로봇과 중간 세기 유인등의 결과를 같은 화면에서 비교합니다.",
    outcome: "로봇은 보호 구역 진입 전에 차단했습니다.",
    verdict: "success",
    video: { src: "assets/videos/bedroom-paired-replay.mp4", type: "video/mp4" },
    meta: { seed: "410080", condition: "robot / medium lure" },
    tags: ["침실", "유인등", "비교"],
  },
  {
    id: "racket-contact",
    title: "라켓 접촉 확대",
    category: "contact",
    summary: "전도성 라켓 면과의 접촉 위치를 확대합니다.",
    outcome: "접촉 표식을 확인했습니다.",
    verdict: "evidence",
    video: { src: "assets/videos/racket-contact.mp4", type: "video/mp4" },
    meta: { seed: "410002", condition: "conductive face" },
    tags: ["라켓", "접촉"],
  },
];

test("catalog script exists for the viewer", () => {
  assert.equal(existsSync(new URL("../src/catalog.js", import.meta.url)), true);
});

test("catalog script exposes validation, filtering, and selection", () => {
  const catalog = globalThis.ExperimentCatalog;

  assert.equal(typeof catalog.validateCatalog, "function");
  assert.equal(typeof catalog.filterExperiments, "function");
  assert.equal(typeof catalog.selectExperiment, "function");
});

test("validateCatalog accepts complete experiments", () => {
  assert.equal(validateCatalog(experiments), experiments);
});

test("validateCatalog rejects malformed and duplicate experiments", () => {
  assert.throws(() => validateCatalog({}), /배열/);
  assert.throws(() => validateCatalog([{ ...experiments[0], title: "" }]), /title/);
  assert.throws(() => validateCatalog([experiments[0], experiments[0]]), /중복/);
});

test("filterExperiments combines category and case-insensitive search", () => {
  assert.deepEqual(filterExperiments(experiments, "LURE", "bedroom"), [experiments[0]]);
  assert.deepEqual(filterExperiments(experiments, "접촉", "all"), [experiments[1]]);
  assert.deepEqual(filterExperiments(experiments, "없는 실험", "all"), []);
});

test("selectExperiment returns a match, then a safe fallback", () => {
  assert.equal(selectExperiment(experiments, "racket-contact"), experiments[1]);
  assert.equal(selectExperiment(experiments, "missing"), experiments[0]);
  assert.equal(selectExperiment([], "missing"), null);
});

test("published experiment data satisfies the catalog contract", () => {
  assert.equal(validateCatalog(globalThis.EXPERIMENTS).length >= 3, true);
});

test("previous recordings are accessible in the archive and hidden from active lists", () => {
  const all = globalThis.EXPERIMENTS;
  const archive = filterExperiments(all, "", "archive");
  assert.deepEqual(archive.map(({ id }) => id), [
    "bedroom-robot-vs-lure-410080", "racket-contact-410002", "racket-miss-410080",
  ]);
  assert.equal(filterExperiments(all, "", "all").some((entry) => entry.archived), false);
  assert.equal(filterExperiments(all, "410080", "archive").length, 2);
  assert.equal(filterExperiments(all, "", "contact").filter((entry) => entry.views?.length === 4).length, 2);
});

test("every local catalog video, alternate view, and evidence link is present", () => {
  for (const experiment of globalThis.EXPERIMENTS) {
    const paths = [experiment.video.src, ...(experiment.views ?? []).map((view) => view.src)];
    if (experiment.evidence) paths.push(experiment.evidence.href);
    for (const path of paths) {
      if (/^https?:\/\//.test(path)) continue;
      assert.equal(existsSync(new URL(`../${path}`, import.meta.url)), true, `${experiment.id}: missing ${path}`);
    }
  }
});
