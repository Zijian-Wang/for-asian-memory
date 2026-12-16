/**
 * Museum / Newspaper Editorial Card component for Archive entities.
 * Renders flat, sharp-edged, hairline-ruled cards (no SaaS pills or shadows)
 * while preserving `.card`, `.card-<stance>`, `tabindex="0"`, `role="button"`,
 * and `data-entity-id` for keyboard navigation, click handlers, and Playwright tests.
 */

function defaultEsc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function defaultLoc(value, lang = "en") {
  if (value == null) return "";
  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }
  if (typeof value === "object") {
    if (value[lang] != null && value[lang] !== "") return String(value[lang]);
    if (value.en != null && value.en !== "") return String(value.en);
    const first = Object.values(value).find(
      (v) => typeof v === "string" && v.trim() !== ""
    );
    return first ? String(first) : "";
  }
  return "";
}

function safeMediaSrc(raw) {
  if (typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("./") || trimmed.startsWith("/")) {
    return trimmed.startsWith("//") ? "" : trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:"
      ? parsed.href
      : "";
  } catch {
    return "";
  }
}

/**
 * Derives a compact archival seal or monogram from an entity record
 * (e.g. "S.937", "TAAF", "AAJC", or two-letter initials).
 */
export function deriveEditorialSeal(entity) {
  const latin = String(entity?.names?.en || entity?.id || "").trim();
  const billMatch = latin.match(
    /\b(S\.\s?\d+|H\.?R\.?\s?\d+|SB\s?\d+|HB\s?\d+|AB\s?\d+|EO\s?\d+)\b/i
  );
  if (billMatch) {
    return {
      text: billMatch[1].replace(/\s+/g, "").toUpperCase(),
      isCode: true
    };
  }
  if (/s\.?937/i.test(String(entity?.id || ""))) {
    return { text: "S.937", isCode: true };
  }
  const acronym = latin.match(/\(([A-Z0-9]{2,5})\)/);
  if (acronym) {
    return { text: acronym[1], isCode: true };
  }
  const words = latin
    .replace(/[()&·,]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 1 && words[0].length <= 4) {
    return {
      text: words[0].toUpperCase(),
      isCode: /^[A-Z0-9]+$/.test(words[0])
    };
  }
  const initials = words
    .slice(0, 2)
    .map((w) => Array.from(w)[0])
    .join("")
    .toUpperCase();
  return { text: initials || "AM", isCode: false };
}

function renderVisual(entity, locFn, escFn) {
  const media =
    entity?.media && typeof entity.media === "object" ? entity.media : null;
  const src = media ? safeMediaSrc(media.src) : "";
  const { text, isCode } = deriveEditorialSeal(entity);

  if (src) {
    const alt = locFn(media.alt) || locFn(entity?.names) || "";
    return `
      <span class="ec-portrait" aria-hidden="true">
        <span class="ec-portrait-fallback">${escFn(text)}</span>
        <img src="${escFn(src)}" alt="${escFn(alt)}" width="52" height="52" loading="lazy" decoding="async" />
      </span>
    `.trim();
  }

  const sealClass = isCode ? "ec-seal ec-seal-code" : "ec-seal";
  return `<span class="${sealClass}" aria-hidden="true">${escFn(text)}</span>`;
}

/**
 * Renders a sharp-edged editorial archive card HTML string for an entity.
 *
 * @param {object} entity
 * @param {object} [opts]
 * @param {string} [opts.lang="en"]
 * @param {string} [opts.stanceLabel]
 * @param {string} [opts.catLabel]
 * @param {(value: any) => string} [opts.loc]
 * @param {(value: any) => string} [opts.esc]
 * @returns {string}
 */
export function renderEditorialCard(
  entity,
  { lang = "en", stanceLabel, catLabel, loc, esc } = {}
) {
  if (!entity || typeof entity !== "object") return "";

  const escFn = typeof esc === "function" ? esc : defaultEsc;
  const locFn =
    typeof loc === "function" ? loc : (val) => defaultLoc(val, lang);

  const id = String(entity.id || "");
  const stance = String(entity.stance || "context");
  const category = String(entity.category || "");

  const resolvedStanceLabel = stanceLabel || stance;
  const resolvedCatLabel = catLabel || category;

  const name = locFn(entity.names) || id;
  const role = locFn(entity.roles);
  const record = Array.isArray(entity.records) ? entity.records[0] : null;
  const factText = record ? locFn(record.fact) : locFn(entity.summary);
  const sourceMeta = record
    ? [record.date, locFn(record.sourceName)].filter(Boolean).join(" · ")
    : "";

  return `
    <article class="card editorial-card card-${escFn(stance)}" tabindex="0" role="button" data-entity-id="${escFn(id)}">
      <div class="ec-body">
        <div class="ec-meta">
          <span class="ec-stance ec-stance-${escFn(stance)}">
            <span class="ec-dot" aria-hidden="true"></span>${escFn(resolvedStanceLabel)}
          </span>
          <span class="ec-cat">${escFn(resolvedCatLabel)}</span>
        </div>
        <div class="ec-head">
          ${renderVisual(entity, locFn, escFn)}
          <div class="ec-identity">
            <h3 class="ec-title">${escFn(name)}</h3>
            ${role ? `<p class="ec-role">${escFn(role)}</p>` : ""}
          </div>
        </div>
        ${factText ? `<p class="ec-fact">${escFn(factText)}</p>` : ""}
      </div>
      <div class="ec-foot">
        <span class="ec-source">${escFn(sourceMeta)}</span>
        <span class="ec-arrow" aria-hidden="true">&rarr;</span>
      </div>
    </article>
  `.trim();
}
