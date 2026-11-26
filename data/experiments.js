globalThis.EXPERIMENTS = [
  {
    id: "bedroom-robot-vs-lure-410080",
    archived: true,
    archiveNote: "이전 영상 보관본. 당시 1.46초 포획이라는 문구가 붙었지만 동결된 실행 기록은 로봇 5.00초 미결, 포충등 2.62초 진입이다.",
    title: "침실 보호 비교",
    category: "bedroom",
    summary: "같은 비행 시드에서 로봇 방어와 중간 세기 유인등을 나란히 재생합니다.",
    outcome: "로봇은 1.46초에 보호 구역 밖에서 차단했고, 유인등 조건은 2.62초에 보호 구역에 도달했습니다.",
    verdict: "success",
    video: {
      src: "assets/videos/bedroom-paired-replay-410080.mp4",
      type: "video/mp4",
    },
    meta: {
      seed: "410080",
      condition: "robot / medium lure",
    },
    tags: ["침실", "보호 구역", "유인등", "비교"],
  },
  {
    id: "racket-contact-410002",
    archived: true,
    title: "라켓 접촉 확대",
    category: "contact",
    summary: "전도성 라켓 면과 표적의 실제 접촉 지점을 확대해서 확인합니다.",
    outcome: "저장된 월드 좌표의 접촉 표식과 MuJoCo 재생 장면이 일치합니다.",
    verdict: "evidence",
    video: {
      src: "assets/videos/racket-contact-410002.mp4",
      type: "video/mp4",
    },
    meta: {
      seed: "410002",
      condition: "conductive-face contact",
    },
    tags: ["라켓", "접촉", "충돌", "확대"],
  },
  {
    id: "racket-miss-410080",
    archived: true,
    title: "라켓 비접촉 근접 통과",
    category: "contact",
    summary: "접촉이 발생하지 않은 조건에서 가장 가까운 샘플 지점을 확인합니다.",
    outcome: "접촉 표식은 없으며, 영상은 측정된 최소 이격 지점을 표시합니다.",
    verdict: "evidence",
    video: {
      src: "assets/videos/racket-miss-410080.mp4",
      type: "video/mp4",
    },
    meta: {
      seed: "410080",
      condition: "no contact",
    },
    tags: ["라켓", "비접촉", "이격 거리", "확대"],
  },
  {
    id: "bedroom-four-arm-410042",
    title: "네 팔 침실 장면 복원",
    category: "bedroom",
    summary: "같은 재생 기록을 조감도·탑뷰·측면도·접촉 확대에서 확인합니다. 붉은 테두리는 로봇 팔 진입 금지구역입니다.",
    outcome: "네 팔은 293틱(2.93초)에 포획했고, 중간 세기 포충등 조건은 350틱(3.50초)에 보호구역에 진입했습니다.",
    verdict: "evidence",
    video: { src: "assets/videos/bedroom-410042-overview.mp4", type: "video/mp4" },
    views: [
      { label: "조감도", src: "assets/videos/bedroom-410042-overview.mp4" },
      { label: "탑뷰", src: "assets/videos/bedroom-410042-top.mp4" },
      { label: "측면도", src: "assets/videos/bedroom-410042-side.mp4" },
      { label: "접촉 확대", src: "assets/videos/bedroom-410042-contact.mp4" },
    ],
    evidence: { label: "초기 장면 캡처 열기", href: "assets/videos/bedroom-410042-initial.png" },
    meta: { seed: "410042", condition: "4 arms / medium lure" },
    tags: ["침실", "4시점", "진입 금지구역"],
  },
  {
    id: "fly-banana-choice-7",
    title: "초파리의 바나나 냄새 접근",
    category: "fly",
    summary: "FlyWire 뇌 모델과 Flybody 비행 정책을 사용한 왼쪽·오른쪽·무취 비교입니다. 별도로 연결된 주방 시연은 정해진 경로로 바나나 다섯 송이를 순회합니다.",
    outcome: "시드 7에서 왼쪽 냄새는 1.220초에 왼쪽으로, 오른쪽 냄새는 1.174초에 오른쪽으로 20 mm 이내 접근했습니다. 무취는 두 곳 모두 미진입입니다.",
    verdict: "evidence",
    video: { src: "assets/videos/banana-choice-orn-s7.mp4", type: "video/mp4" },
    evidence: { label: "주방의 바나나 다섯 송이 순회 시연 열기", href: "assets/fly-kitchen/index.html" },
    meta: { seed: "7", condition: "FlyWire + Flybody / left, right, blank" },
    tags: ["초파리", "FlyWire", "Flybody", "바나나"],
  },
];

function archivedTrialViews(seed) {
  const path = (view) => `assets/videos/bedroom-two-arm-${seed}-${view}.mp4`;
  return [
    { label: "조감도", src: path("overview") },
    { label: "탑뷰", src: path("top") },
    { label: "측면도", src: path("side") },
    { label: seed === 410002 ? "접촉 확대" : "최소 이격 확대", src: path("detail") },
  ];
}

const replayCases = [
  {
    id: "bedroom-two-arm-410080-replay-v2",
    title: "두 팔 침실 보호 비교 재현",
    category: "bedroom",
    summary: "보관된 두 팔 조건과 중간 세기 포충등 조건을 같은 시드로 다시 실행해 네 시점으로 촬영했습니다.",
    outcome: "로봇 조건은 500틱(5.00초) 미결, 포충등 조건은 262틱(2.62초) 보호구역 진입입니다.",
    seed: 410080,
    condition: "2 arms / medium lure",
    detail: false,
  },
  {
    id: "racket-contact-410002-replay-v2",
    title: "라켓 접촉 재현",
    category: "contact",
    summary: "보관된 두 팔 조건의 동결 모델에서 라켓 면에 기록된 접촉 좌표를 다시 확인했습니다.",
    outcome: "왼팔 라켓으로 포획했습니다. 접촉 교차는 0.7632초, 포획 판정은 77틱(0.77초)입니다.",
    seed: 410002,
    condition: "2 arms / conductive-face contact",
    detail: true,
  },
  {
    id: "racket-miss-410080-replay-v2",
    title: "라켓 근접 통과 재현",
    category: "contact",
    summary: "보관된 두 팔 조건의 동결 모델에서 라켓 면과 표적이 가장 가까웠던 표본을 확대합니다.",
    outcome: "라켓 접촉 없이 500틱에 종료했습니다. 왼팔 라켓과 표적의 최소 이격 표본은 1.68초의 약 0.50 mm입니다.",
    seed: 410080,
    condition: "2 arms / no contact",
    detail: true,
  },
];
globalThis.EXPERIMENTS.push(...replayCases.map(({ seed, condition, detail, ...record }) => {
  const views = archivedTrialViews(seed);
  return {
    ...record,
    verdict: "evidence",
    video: { src: views[detail ? 3 : 0].src, type: "video/mp4" },
    views,
    evidence: { label: "복원 판정과 촬영 틱 기록", href: `assets/videos/bedroom-two-arm-${seed}.json` },
    meta: { seed: String(seed), condition },
    tags: ["두 팔", "복원", "4시점"],
  };
}));
