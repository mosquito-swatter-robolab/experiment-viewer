import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

await import("../data/experiments.js");
await import("../src/catalog.js");

const { filterExperiments, validateCatalog } = globalThis.ExperimentCatalog;
const all = globalThis.EXPERIMENTS;
const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");

const baselineIds = [
  "bedroom-robot-vs-lure-410080",
  "racket-contact-410002",
  "racket-miss-410080",
  "bedroom-four-arm-410042",
  "fly-banana-choice-7",
  "fly-flybody-feeding-seed0",
  "fly-present-radial-s251-miss",
  "fly-present-landed-miss-exp18",
  "bedroom-two-arm-410080-replay-v2",
  "racket-contact-410002-replay-v2",
  "racket-miss-410080-replay-v2",
];

test("existing catalog entries are preserved", () => {
  for (const id of baselineIds) {
    assert.equal(all.some((experiment) => experiment.id === id), true, `missing ${id}`);
  }
});

test("brain-only tests are not player cards; static results links replace them", () => {
  assert.equal(all.some((experiment) => experiment.id === "fly-brain-odor-steering-log"), false);
  assert.equal(all.some((experiment) => experiment.id === "fly-brain-looming-gf-ttmn-log"), false);
  assert.equal(all.some((experiment) => experiment.category === "brain"), false);
  assert.equal(filterExperiments(all, "TTMn", "all").length, 0);
  const html = read("index.html");
  assert.match(html, /class="static-evidence"/);
  assert.match(html, /assets\/fly-brain-only\/index\.html#odor/);
  assert.match(html, /assets\/fly-brain-only\/index\.html#looming/);
  assert.match(html, /assets\/room-3d\/index\.html/);
  assert.doesNotMatch(html, /data-category="brain"/);
});

test("brain evidence page has graphs, numbers, and one real body-movement video", () => {
  const page = read("assets/fly-brain-only/index.html");
  assert.equal((page.match(/<video\b/gi) || []).length, 1);
  assert.match(page, /src="\.\.\/videos\/fly-brain-body-on-off\.mp4"/);
  assert.equal(existsSync(new URL("../assets/videos/fly-brain-body-on-off.mp4", import.meta.url)), true);
  assert.equal(existsSync(new URL("../assets/videos/fly-brain-body-on-off-poster.png", import.meta.url)), true);
  assert.doesNotMatch(page, /fly-brain-(odor|weak|looming).*\.mp4/);
  assert.match(page, /<img[^>]+src="odor-steering\.png"/);
  assert.match(page, /<img[^>]+src="weak-paired-readout\.png"/);
  assert.match(page, /<img[^>]+src="looming-gf-ttmn\.png"/);
  assert.match(page, /원시 조향 미통과/);
  assert.match(page, /15개 블록 모두 중립/);
  assert.match(page, /회피 신경 반응 ≠ 실제 회피 행동/);
  assert.match(page, /신경 반응/);
  assert.match(page, /stage2_15block_reagg\.csv/);
  for (const image of ["odor-steering.png", "weak-paired-readout.png", "looming-gf-ttmn.png"]) {
    assert.equal(existsSync(new URL(`../assets/fly-brain-only/${image}`, import.meta.url)), true, image);
  }
});

test("room G entry plays the actual 40.84 s replay directly with a frame thumbnail", () => {
  const entry = all.find((experiment) => experiment.id === "bedroom-6m-g-environment");
  assert.ok(entry);
  assert.equal(entry.category, "room");
  assert.equal(entry.video.src, "assets/videos/bedroom-6m-g-replay.mp4");
  assert.equal(entry.video.poster, "assets/videos/bedroom-6m-g-replay-thumb.png");
  assert.equal(entry.thumbnail, "assets/videos/bedroom-6m-g-replay-thumb.png");
  assert.equal(entry.views, undefined);
  assert.equal(existsSync(new URL(`../${entry.video.src}`, import.meta.url)), true);
  assert.equal(existsSync(new URL(`../${entry.thumbnail}`, import.meta.url)), true);
  assert.match(entry.summary, /40\.84/);
  assert.match(entry.summary, /G/);
  assert.match(entry.outcome, /G-1x/);
  assert.doesNotMatch(JSON.stringify(entry), /intro/);
  assert.ok(entry.links.some((link) => link.href === "assets/room-3d/index.html"));
});

test("Blender original entry is separate and uses its own rendered video and frame thumbnail", () => {
  const entry = all.find((experiment) => experiment.id === "bedroom-6m-blender-original");
  assert.ok(entry);
  assert.equal(entry.category, "room");
  assert.equal(entry.video.src, "assets/videos/bedroom-6m-blender-original.mp4");
  assert.equal(entry.video.poster, "assets/videos/bedroom-6m-blender-thumb.png");
  assert.equal(entry.thumbnail, "assets/videos/bedroom-6m-blender-thumb.png");
  assert.equal(entry.views, undefined);
  assert.equal(existsSync(new URL(`../${entry.video.src}`, import.meta.url)), true);
  assert.equal(existsSync(new URL(`../${entry.thumbnail}`, import.meta.url)), true);
  assert.equal(existsSync(new URL(`../${entry.evidence.href}`, import.meta.url)), true);
  assert.match(entry.summary, /Blender/);
  assert.match(entry.summary, /이불/);
  assert.doesNotMatch(entry.summary, /슬라이드[^.]*넣었|그래프 영상/);
  assert.ok(entry.links.some((link) => link.href === "assets/room-3d/index.html"));
  assert.ok(entry.links.some((link) => link.href.includes("bedroom-6m-g-environment")));
});

test("room filter lists both room videos and search finds them", () => {
  assert.deepEqual(filterExperiments(all, "", "room").map(({ id }) => id), [
    "bedroom-6m-g-environment",
    "bedroom-6m-blender-original",
  ]);
  assert.equal(filterExperiments(all, "G 배치", "all").some(({ id }) => id === "bedroom-6m-g-environment"), true);
  assert.equal(filterExperiments(all, "이불", "all").some(({ id }) => id === "bedroom-6m-blender-original"), true);
});

test("generated slide, graph, and mixed room intro videos are removed from assets and references", () => {
  const removed = [
    "assets/videos/fly-brain-odor-steering-log.mp4",
    "assets/videos/fly-brain-weak-paired-readout-log.mp4",
    "assets/videos/fly-brain-looming-gf-ttmn-log.mp4",
    "assets/videos/fly-brain-odor-steering-thumb.png",
    "assets/videos/fly-brain-weak-paired-thumb.png",
    "assets/videos/fly-brain-looming-thumb.png",
    "assets/videos/bedroom-6m-g-intro.mp4",
    "assets/videos/bedroom-6m-g-thumb.png",
  ];
  for (const path of removed) {
    assert.equal(existsSync(new URL(`../${path}`, import.meta.url)), false, `${path} should be removed`);
  }
  const catalog = read("data/experiments.js");
  assert.doesNotMatch(catalog, /fly-brain-.*\.mp4/);
  assert.doesNotMatch(catalog, /bedroom-6m-g-intro/);
});

test("Three.js room 3D page is bundled in the viewer repo for static hosting", () => {
  assert.equal(existsSync(new URL("../assets/room-3d/index.html", import.meta.url)), true);
  assert.equal(existsSync(new URL("../assets/room-3d/room-6m.html", import.meta.url)), true);
  const wrapper = read("assets/room-3d/index.html");
  assert.match(wrapper, /<iframe[^>]+src="room-6m\.html"/);
  assert.match(wrapper, /Three\.js/);
  const room = read("assets/room-3d/room-6m.html");
  assert.match(room, /Three\.js|roomPreview/);
  assert.ok(room.length > 500000);
});

test("evidence pages link both room entries and document the Blender vs MuJoCo comparison", () => {
  const g = read("assets/bedroom-6m-g/index.html");
  assert.match(g, /bedroom-6m-g-replay\.mp4/);
  assert.doesNotMatch(g, /bedroom-6m-g-intro\.mp4/);
  assert.doesNotMatch(g, /<video[^>]+fly-brain/);
  assert.match(g, /compare-overview\.png/);
  assert.match(g, /compare-bedding\.png/);
  assert.match(g, /동일하게 이식되지 않았습니다|동일 이식 아님/);
  assert.match(g, /room-3d\/index\.html/);
  const b = read("assets/blender-bedroom/index.html");
  assert.match(b, /bedroom-6m-blender-original\.mp4/);
  assert.match(b, /compare-overview\.png/);
  assert.match(b, /compare-bedding\.png/);
  assert.match(b, /bedroom-6m-astra-integrated\.blend/);
  assert.match(b, /bedroom-ikea-soldier-astra\.blend/);
  assert.match(b, /handoff\.blend/);
  assert.match(b, /방 전체/);
  assert.match(b, /이불 주름/);
  assert.match(b, /동일하게 옮겨지지 않았습니다/);
  for (const image of ["compare-overview.png", "compare-bedding.png", "frame-overview.png", "frame-bedding-closeup.png"]) {
    assert.equal(existsSync(new URL(`../assets/blender-bedroom/${image}`, import.meta.url)), true, image);
  }
});

test("catalog validation accepts optional links but rejects malformed values", () => {
  const base = {
    id: "x",
    title: "x",
    category: "room",
    summary: "x",
    outcome: "x",
    verdict: "evidence",
    video: { src: "assets/videos/x.mp4", type: "video/mp4" },
    meta: { seed: "0", condition: "x" },
    tags: [],
  };
  assert.equal(validateCatalog([{ ...base, links: [{ label: "3D", href: "assets/room-3d/index.html" }] }]).length, 1);
  assert.throws(() => validateCatalog([{ ...base, links: "x" }]), /links/);
  assert.throws(() => validateCatalog([{ ...base, links: [{ label: "", href: "x" }] }]), /links/);
});

test("all category is sorted newest first by date", () => {
  const ids = filterExperiments(all, "", "all").map(({ id }) => id);
  assert.equal(ids[0], "bedroom-6m-g-environment");
  assert.equal(ids[1], "bedroom-6m-blender-original");
  const dates = filterExperiments(all, "", "all").map(({ date }) => date);
  assert.deepEqual(dates, [...dates].sort().reverse());
});

test("interactive room6 sensor page is bundled and linked from static evidence", () => {
  const html = read("index.html");
  assert.match(html, /assets\/room6-sensor\/index\.html/);
  const page = read("assets/room6-sensor/index.html");
  assert.match(page, /6 m 침실 센서/);
  assert.match(page, /data-layout="opt4"/);
  assert.match(page, /ctrl4_optical_retro_100hz_10ms/);
  assert.match(page, /opt2_second_val/);
  assert.match(page, /실제 카메라 제품 성능/);
});
