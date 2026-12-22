import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const page = read("assets/room6-sensor/index.html");
const index = read("index.html");

function data() {
  const match = page.match(/const\s+DATA\s*=\s*(\{[\s\S]*?\})\s*;/);
  assert.ok(match, "DATA object must be present");
  return JSON.parse(match[1]);
}

test("sensor entry description tells visitors what the device does", () => {
  assert.match(index, /850 nm 근적외선 카메라 8대가 역반사판 앞의 모기를 어떻게 찾는지 살펴보세요\./);
  assert.match(page, /모기는 어떻게 보일까요\?/);
  assert.match(page, /850 nm 근적외선과 역반사판을 사용합니다\. 카메라 두 대씩 네 세트가 모기의 어두운 윤곽을 찾습니다\./);
  assert.match(page, /Photonic Sentry의 비행 곤충 관측 장치/);
  assert.equal((page.match(/PFMD/g) || []).length, 1);
  assert.match(page, /빛이 돌아오는 길/);
  assert.match(page, /두 카메라로 거리 구하기/);
  assert.doesNotMatch(page, /천장이나 벽/);
  const intro = page.split("<body>")[1].split("<svg")[0];
  for (const removed of ["940 nm", "7대", "12대", "원시 120행", "섞지 않은"]) {
    assert.equal(intro.includes(removed), false, `unexpected visible wording: ${removed}`);
  }
  assert.match(page, /6 m 가상 시험의 수치 모형 결과/);
  assert.match(page, /실제 제품 스펙이나 실측이 아닙니다/);
  assert.match(page, /5011 경로에서 2차는 2\.76초에 위치를 잡았지만 두 카메라가 모기를 확인한 적은 없습니다/);
  assert.match(page, /3D 채택은 칼만 필터가 3D 상태를 만든 경로/);
  assert.match(page, /6 m 가상 시험에서 담당 팔이 보호구역 진입 전에 잡았고/);
  assert.match(page, /양안 지지 미기록/);
  assert.match(page, /미기록/);
  assert.match(page, /19\/25/);
  assert.match(page, /16\/25/);
});

test("raw 120 rows are preserved with unrecorded 35-path support and measured 25-path support", () => {
  const d = data();
  assert.equal(d.rows.length, 120);
  const exp35 = d.rows.filter((r) => r.exp === "35경로");
  const exp25 = d.rows.filter((r) => r.exp === "25경로");
  assert.equal(exp35.length, 70);
  assert.equal(exp25.length, 50);
  assert.equal(exp35.every((r) => r.sup === null), true);
  const ctrl = exp35.filter((r) => r.cond === "ctrl4_optical_retro_100hz_10ms");
  const opt4 = exp35.filter((r) => r.cond === "opt4_optical_retro_100hz_10ms");
  assert.equal(ctrl.filter((r) => r.lock != null).length, 22);
  assert.equal(opt4.filter((r) => r.lock != null).length, 32);
  assert.equal(ctrl.filter((r) => r.cap).length, 2);
  assert.equal(opt4.filter((r) => r.cap).length, 4);
  const opt1 = exp25.filter((r) => r.cond === "opt1_second_val");
  const opt2 = exp25.filter((r) => r.cond === "opt2_second_val");
  assert.equal(opt1.filter((r) => r.sup != null).length, 19);
  assert.equal(opt2.filter((r) => r.sup != null).length, 16);
  assert.equal(opt1.filter((r) => r.lock != null).length, 19);
  assert.equal(opt2.filter((r) => r.lock != null).length, 17);
  const r5011 = exp25.filter((r) => r.seed === 5011);
  assert.deepEqual(r5011.map((r) => [r.cond, r.lock, r.sup, r.cap]), [
    ["opt1_second_val", null, null, false],
    ["opt2_second_val", 276, null, false],
  ]);
  const seconds = (r5011[1].lock / 100).toFixed(2);
  assert.equal(seconds, "2.76");
  assert.ok(page.includes(`5011 경로에서 2차는 ${seconds}초`));
  const r5018 = exp25.filter((r) => r.seed === 5018);
  assert.deepEqual(r5018.map((r) => [r.cond, r.lock, r.sup]), [
    ["opt1_second_val", null, null],
    ["opt2_second_val", 205, 218],
  ]);
  assert.match(page, /supRecorded:false/);
  assert.match(page, /supRecorded:true/);
  assert.match(page, /opts\.splice\(2,0,\["sup","양안 지지"\]\)/);
  assert.match(page, /35경로에서는 양안 지지 필터를 숨겼습니다/);
});

test("layout panel data matches executed control, final first opt4, and second candidate", () => {
  const d = data();
  const rect = (l) => d.layouts[l].panels.map((p) => [p.wall, p.u0, p.u1, p.z0, p.z1]);
  assert.deepEqual(rect("ctrl4"), [
    ["N", -2.52, 1.32, 0.05, 1.66],
    ["S", -2.85, 2.85, 0.08, 1.02],
    ["E", -2.54, 2.57, 0.14, 1.75],
    ["W", -2.61, 0.71, 0.05, 1.87],
  ]);
  assert.deepEqual(rect("opt4"), [
    ["N", -2.74, 2.84, 1.13, 2.10],
    ["S", -2.76, 1.70, 0.05, 2.10],
    ["W", -2.84, 1.03, 0.05, 2.10],
  ]);
  assert.equal(d.layouts.opt4.panels.some((p) => p.wall === "E"), false);
  assert.match(d.layouts.opt4.panelNote, /동쪽 소형 판\(0\.0756 m²\)은 최종 제외/);
  assert.deepEqual(rect("opt2"), [
    ["N", -2.66, 2.84, 0.08, 1.70],
    ["S", 1.58, 2.83, 1.24, 1.90],
    ["E", -2.85, 2.81, 0.06, 2.09],
  ]);
  assert.equal(d.layouts.ctrl4.panelTotals.nominal, 25.8099);
  assert.equal(d.layouts.opt4.panelTotals.nominal, 22.4891);
  assert.equal(d.layouts.opt4.panelTotals.measurable, 14.7551);
  assert.equal(d.layouts.opt2.panelTotals.nominal, 21.2248);
  assert.match(page, /const DOOR_Y0=-2\.54, DOOR_Y1=-1\.70/);
  assert.match(page, /p\.wall==="W"/);
  assert.match(page, /x1=-3;y1=a;x2=-3;y2=b/);
  assert.match(page, /x=-3 m · 출입문 개구\(y -2\.54~-1\.70 m, z 0~2\.084 m\) 제외/);
  assert.match(page, /1차 opt4는 2차 후보와 비교하는 <b>비교 기준<\/b>이며 효능·안전 승인이 아닙니다/);
  assert.match(page, /<details class="card">\s*<summary>모델 가정과 자세한 수치 보기<\/summary>/);
  assert.match(page, /4세트 × 좌우 카메라 2대 = 총 8대/);
  assert.match(page, /기선 40 cm/);
  assert.match(page, /512×512\(주 시험 고정창 384×384\)/);
  assert.match(page, /100 Hz, 지연 10 ms/);
  assert.match(page, /1~3 m/);
  assert.match(page, /850 nm/);
  assert.match(page, /QE 0\.20/);
});

test("unit labels prioritize location names and filter totals are explicitly separated from selected rows", () => {
  assert.match(page, /function unitPlace/);
  assert.match(page, /function unitTitle/);
  assert.match(page, /위치명/);
  assert.match(page, /전체 \$\{n\}경로 집계/);
  assert.match(page, /위 타일은 필터·선택과 무관한 전체 \$\{seeds\.length\}경로 집계입니다/);
  assert.match(page, /선택한 경로: 시드 \$\{state\.sel\} · \$\{dirLabel\(dir\)\}/);
  assert.match(page, /이 카드는 선택한 1경로만의 값입니다/);
  assert.match(page, /\$\{r\.lock\}틱 \(\$\{\(r\.lock\*0\.01\)\.toFixed\(2\)\}초\)/);
});
