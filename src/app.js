const catalog = globalThis.ExperimentCatalog;

const elements = {
  search: document.querySelector("#experiment-search"),
  categoryButtons: [...document.querySelectorAll("[data-category]")],
  library: document.querySelector(".library"),
  libraryToggle: document.querySelector("#library-toggle"),
  libraryToggleLabel: document.querySelector("#library-toggle-label"),
  list: document.querySelector("#experiment-list"),
  empty: document.querySelector("#empty-state"),
  count: document.querySelector("#result-count"),
  video: document.querySelector("#experiment-video"),
  placeholder: document.querySelector("#stage-placeholder"),
  videoError: document.querySelector("#video-error"),
  speedButtons: [...document.querySelectorAll("[data-speed]")],
  views: document.querySelector("#experiment-views"),
  evidence: document.querySelector("#experiment-evidence"),
  evidenceLink: document.querySelector("#experiment-evidence-link"),
  links: document.querySelector("#experiment-links"),
  category: document.querySelector("#experiment-category"),
  title: document.querySelector("#experiment-title"),
  verdict: document.querySelector("#experiment-verdict"),
  summary: document.querySelector("#experiment-summary"),
  outcome: document.querySelector("#experiment-outcome"),
  seed: document.querySelector("#experiment-seed"),
  condition: document.querySelector("#experiment-condition"),
  tags: document.querySelector("#experiment-tags"),
  status: document.querySelector("#app-status"),
};

const categoryNames = {
  bedroom: "BEDROOM PROTECTION",
  contact: "CONTACT VALIDATION",
  fly: "FLY BEHAVIOUR",
  room: "6M BEDROOM ENVIRONMENT",
};

const verdictNames = {
  success: "차단 성공",
  evidence: "검증 기록",
  failure: "실패 기록",
};

const state = {
  experiments: [],
  filtered: [],
  query: "",
  category: "all",
  selectedId: new URLSearchParams(window.location.search).get("experiment"),
  playbackRate: 1,
  pendingSeek: null,
};

function createCard(experiment, index) {
  const item = document.createElement("div");
  item.setAttribute("role", "listitem");

  const button = document.createElement("button");
  button.type = "button";
  button.className = "experiment-card";
  button.dataset.experimentId = experiment.id;
  button.setAttribute("aria-current", String(experiment.id === state.selectedId));

  const number = document.createElement("span");
  number.className = "card-index";
  number.textContent = String(index + 1).padStart(2, "0");

  const copy = document.createElement("span");
  copy.className = "card-copy";
  const title = document.createElement("strong");
  title.textContent = experiment.title;
  const meta = document.createElement("span");
  meta.textContent = `SEED ${experiment.meta.seed} · ${experiment.meta.condition}`;
  copy.append(title, meta);

  const verdict = document.createElement("span");
  verdict.className = "card-verdict";
  verdict.dataset.verdict = experiment.archived ? "evidence" : experiment.verdict;
  verdict.setAttribute("aria-label", experiment.archived ? "보관 영상" : (verdictNames[experiment.verdict] ?? experiment.verdict));

  if (experiment.thumbnail) {
    button.className = "experiment-card has-thumbnail";
    const thumbnail = document.createElement("img");
    thumbnail.className = "card-thumbnail";
    thumbnail.src = experiment.thumbnail;
    thumbnail.alt = "";
    thumbnail.loading = "lazy";
    button.append(number, thumbnail, copy, verdict);
  } else {
    button.append(number, copy, verdict);
  }
  item.append(button);
  return item;
}

function renderList() {
  state.filtered = catalog.filterExperiments(state.experiments, state.query, state.category);
  elements.list.replaceChildren(...state.filtered.map(createCard));
  elements.count.textContent = `${state.filtered.length}개 실험`;
  elements.empty.hidden = state.filtered.length !== 0;

  if (!state.filtered.some((experiment) => experiment.id === state.selectedId)) {
    const previousId = state.selectedId;
    state.selectedId = state.filtered[0]?.id ?? null;
    renderSelected(previousId !== state.selectedId);
  }
}

function updateExperimentUrl(selectedId) {
  const url = new URL(window.location.href);
  if (selectedId) {
    url.searchParams.set("experiment", selectedId);
  } else {
    url.searchParams.delete("experiment");
  }
  window.history.replaceState({ experiment: selectedId }, "", url);
}

function renderEmptySelection(updateUrl) {
  state.selectedId = null;
  state.pendingSeek = null;
  elements.views.hidden = true;
  elements.evidence.hidden = true;
  elements.links.hidden = true;
  elements.links.replaceChildren();
  elements.video.removeAttribute("src");
  elements.video.removeAttribute("poster");
  elements.video.load();
  elements.placeholder.hidden = false;
  elements.videoError.hidden = true;
  elements.category.textContent = "NO MATCH";
  elements.title.textContent = "조건에 맞는 실험이 없습니다";
  elements.verdict.textContent = "검색 결과 없음";
  elements.verdict.dataset.verdict = "empty";
  elements.summary.textContent = "검색어 또는 실험 분류를 바꾸면 다시 영상을 선택할 수 있습니다.";
  elements.outcome.textContent = "표시할 실험을 선택해 주세요.";
  elements.seed.textContent = "—";
  elements.condition.textContent = "—";
  elements.tags.replaceChildren();
  elements.status.textContent = "검색 결과 없음";
  if (updateUrl) updateExperimentUrl(null);
}

function renderSelected(updateUrl = true) {
  const experiment = catalog.selectExperiment(state.filtered, state.selectedId);
  if (!experiment) {
    renderEmptySelection(updateUrl);
    return;
  }

  state.selectedId = experiment.id;
  elements.category.textContent = experiment.archived ? "ARCHIVED VIDEO" :
    (categoryNames[experiment.category] ?? experiment.category.toUpperCase());
  elements.title.textContent = experiment.title;
  elements.verdict.textContent = experiment.archived ? "보관 영상" : (verdictNames[experiment.verdict] ?? experiment.verdict);
  elements.verdict.dataset.verdict = experiment.archived ? "evidence" : experiment.verdict;
  elements.summary.textContent = experiment.summary;
  elements.outcome.textContent = experiment.archiveNote ?? experiment.outcome;
  elements.seed.textContent = experiment.meta.seed;
  elements.condition.textContent = experiment.meta.condition;
  elements.tags.replaceChildren(...experiment.tags.map((tag) => {
    const item = document.createElement("span");
    item.textContent = tag;
    return item;
  }));

  elements.videoError.hidden = true;
  elements.placeholder.hidden = false;
  state.pendingSeek = null;
  elements.views.hidden = !experiment.views?.length;
  elements.views.replaceChildren(...(experiment.views ?? []).map((view) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = view.label;
    button.dataset.view = view.src;
    button.setAttribute("aria-pressed", String(view.src === experiment.video.src));
    return button;
  }));
  elements.evidence.hidden = !experiment.evidence;
  if (experiment.evidence) {
    elements.evidenceLink.textContent = experiment.evidence.label;
    elements.evidenceLink.href = experiment.evidence.href;
  }
  const links = experiment.links ?? [];
  elements.links.hidden = links.length === 0;
  elements.links.replaceChildren(...links.map((link) => {
    const anchor = document.createElement("a");
    anchor.textContent = link.label;
    anchor.href = link.href;
    return anchor;
  }));
  const poster = experiment.video.poster ?? experiment.thumbnail;
  if (poster) {
    elements.video.poster = poster;
  } else {
    elements.video.removeAttribute("poster");
  }
  elements.video.src = experiment.video.src;
  elements.video.load();
  elements.video.defaultPlaybackRate = state.playbackRate;
  elements.video.playbackRate = state.playbackRate;
  elements.status.textContent = `선택됨 · SEED ${experiment.meta.seed}`;

  for (const card of elements.list.querySelectorAll("[data-experiment-id]")) {
    card.setAttribute("aria-current", String(card.dataset.experimentId === experiment.id));
  }

  if (updateUrl) {
    updateExperimentUrl(experiment.id);
  }
}

function setCategory(category) {
  state.category = category;
  for (const button of elements.categoryButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.category === category));
  }
  renderList();
}

elements.search.addEventListener("input", (event) => {
  state.query = event.target.value;
  renderList();
});

elements.categoryButtons.forEach((button) => {
  button.addEventListener("click", () => setCategory(button.dataset.category));
});

function setLibraryOpen(open) {
  elements.library.classList.toggle("is-open", open);
  elements.libraryToggle.setAttribute("aria-expanded", String(open));
  elements.libraryToggleLabel.textContent = open ? "실험 목록·필터 닫기" : "실험 목록·필터 열기";
}

elements.libraryToggle.addEventListener("click", () => {
  setLibraryOpen(!elements.library.classList.contains("is-open"));
});

elements.library.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && elements.library.classList.contains("is-open")) {
    setLibraryOpen(false);
    elements.libraryToggle.focus();
  }
});

elements.list.addEventListener("click", (event) => {
  const card = event.target.closest("[data-experiment-id]");
  if (!card) return;
  state.selectedId = card.dataset.experimentId;
  renderSelected();
  if (window.matchMedia("(max-width: 900px)").matches) {
    setLibraryOpen(false);
    elements.video.scrollIntoView({ block: "start" });
  }
});

elements.speedButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const speed = Number(button.dataset.speed);
    state.playbackRate = speed;
    elements.video.defaultPlaybackRate = speed;
    elements.video.playbackRate = speed;
    elements.speedButtons.forEach((candidate) => {
      candidate.setAttribute("aria-pressed", String(candidate === button));
    });
    elements.status.textContent = `재생 속도 · ${speed}×`;
  });
});

elements.views.addEventListener("click", (event) => {
  const button = event.target.closest("[data-view]");
  if (!button || button.getAttribute("aria-pressed") === "true") return;
  const video = elements.video;
  const previous = state.pendingSeek;
  const time = previous?.time ?? video.currentTime;
  const play = previous?.play ?? !video.paused;
  video.src = button.dataset.view;
  state.pendingSeek = { url: video.src, time, play };
  for (const candidate of elements.views.querySelectorAll("[data-view]")) {
    candidate.setAttribute("aria-pressed", String(candidate === button));
  }
  elements.videoError.hidden = true;
  video.load();
});

elements.video.addEventListener("loadedmetadata", () => {
  const video = elements.video;
  const pending = state.pendingSeek;
  if (!pending || video.currentSrc !== pending.url) return;
  state.pendingSeek = null;
  video.currentTime = Math.min(pending.time, video.duration);
  if (pending.play) video.play().catch(() => {});
});

elements.video.addEventListener("loadeddata", () => {
  elements.video.defaultPlaybackRate = state.playbackRate;
  elements.video.playbackRate = state.playbackRate;
  elements.placeholder.hidden = true;
  elements.videoError.hidden = true;
});

elements.video.addEventListener("error", () => {
  const filename = elements.video.currentSrc.split("/").pop() || "영상";
  elements.videoError.textContent = `${filename} 파일을 재생하지 못했습니다. 배포 자산 경로를 확인해 주세요.`;
  elements.videoError.hidden = false;
  elements.placeholder.hidden = true;
});

window.addEventListener("popstate", () => {
  state.selectedId = new URLSearchParams(window.location.search).get("experiment");
  const page = state.experiments.find((experiment) => experiment.id === state.selectedId);
  if (page?.archived || state.category === "archive") {
    state.query = "";
    elements.search.value = "";
    setCategory(page?.archived ? "archive" : "all");
  }
  renderSelected(false);
});

async function start() {
  try {
    state.experiments = catalog.validateCatalog(globalThis.EXPERIMENTS);
    state.selectedId = catalog.selectExperiment(state.experiments, state.selectedId)?.id ?? null;
    const selected = state.experiments.find((experiment) => experiment.id === state.selectedId);
    const params = new URLSearchParams(window.location.search);
    setCategory(params.has("experiment") && selected?.archived ? "archive" : (params.get("category") === "present" ? "present" : "all"));
    renderSelected();
    elements.status.textContent = `카탈로그 연결됨 · ${state.experiments.length}개 기록`;
  } catch (error) {
    elements.count.textContent = "카탈로그 오류";
    elements.empty.hidden = false;
    elements.empty.querySelector("strong").textContent = "실험 목록을 불러오지 못했습니다.";
    elements.empty.querySelector("span").textContent = "data/experiments.js와 스크립트 파일을 확인해 주세요.";
    elements.status.textContent = `연결 실패 · ${error.message}`;
  }
}

start();
