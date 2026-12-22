function validateCatalog(value) {
  if (!Array.isArray(value)) {
    throw new TypeError("실험 카탈로그는 배열이어야 합니다.");
  }

  const ids = new Set();
  const requiredStrings = ["id", "title", "category", "summary", "outcome", "verdict"];

  value.forEach((experiment, index) => {
    if (!experiment || typeof experiment !== "object") {
      throw new TypeError(`experiments[${index}]는 객체여야 합니다.`);
    }

    for (const field of requiredStrings) {
      if (typeof experiment[field] !== "string" || experiment[field].trim() === "") {
        throw new TypeError(`experiments[${index}].${field}는 비어 있지 않은 문자열이어야 합니다.`);
      }
    }

    if (ids.has(experiment.id)) {
      throw new TypeError(`중복 실험 ID: ${experiment.id}`);
    }
    ids.add(experiment.id);

    if (!experiment.video || typeof experiment.video !== "object") {
      throw new TypeError(`experiments[${index}].video가 필요합니다.`);
    }
    for (const field of ["src", "type"]) {
      if (typeof experiment.video[field] !== "string" || experiment.video[field].trim() === "") {
        throw new TypeError(`experiments[${index}].video.${field}가 필요합니다.`);
      }
    }

    if (!experiment.meta || typeof experiment.meta !== "object") {
      throw new TypeError(`experiments[${index}].meta가 필요합니다.`);
    }
    for (const field of ["seed", "condition"]) {
      if (typeof experiment.meta[field] !== "string" || experiment.meta[field].trim() === "") {
        throw new TypeError(`experiments[${index}].meta.${field}가 필요합니다.`);
      }
    }

    if (experiment.thumbnail !== undefined && (typeof experiment.thumbnail !== "string" || experiment.thumbnail.trim() === "")) {
      throw new TypeError(`experiments[${index}].thumbnail은 비어 있지 않은 문자열이어야 합니다.`);
    }
    if (experiment.video.poster !== undefined && (typeof experiment.video.poster !== "string" || experiment.video.poster.trim() === "")) {
      throw new TypeError(`experiments[${index}].video.poster는 비어 있지 않은 문자열이어야 합니다.`);
    }
    if (experiment.links !== undefined) {
      if (!Array.isArray(experiment.links)) {
        throw new TypeError(`experiments[${index}].links는 배열이어야 합니다.`);
      }
      for (const link of experiment.links) {
        if (!link || typeof link.label !== "string" || link.label.trim() === "" || typeof link.href !== "string" || link.href.trim() === "") {
          throw new TypeError(`experiments[${index}].links 항목은 label과 href가 필요합니다.`);
        }
      }
    }

    if (!Array.isArray(experiment.tags) || experiment.tags.some((tag) => typeof tag !== "string")) {
      throw new TypeError(`experiments[${index}].tags는 문자열 배열이어야 합니다.`);
    }
    if (experiment.date !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(experiment.date)) {
      throw new TypeError(`experiments[${index}].date는 YYYY-MM-DD 형식이어야 합니다.`);
    }
  });

  return value;
}

function filterExperiments(items, query = "", category = "all") {
  const normalizedQuery = query.trim().toLocaleLowerCase("ko-KR");

  const matches = items.filter((experiment) => {
    if (category === "present") {
      if (experiment.archived || typeof experiment.presentation !== "number") return false;
    } else if (Boolean(experiment.archived) !== (category === "archive")) {
      return false;
    }
    if (category !== "all" && category !== "archive" && category !== "present" && experiment.category !== category) {
      return false;
    }

    const searchable = [
      experiment.title,
      experiment.summary,
      experiment.outcome,
      experiment.meta.seed,
      experiment.meta.condition,
      ...experiment.tags,
    ].join(" ").toLocaleLowerCase("ko-KR");

    return normalizedQuery === "" || searchable.includes(normalizedQuery);
  });

  if (category === "present") return matches.sort((x, y) => x.presentation - y.presentation);
  if (category === "all") return [...matches].sort((x, y) => String(y.date ?? "").localeCompare(String(x.date ?? "")));
  return matches;
}

function selectExperiment(items, id) {
  return items.find((experiment) => experiment.id === id) ?? items[0] ?? null;
}

globalThis.ExperimentCatalog = {
  validateCatalog,
  filterExperiments,
  selectExperiment,
};
