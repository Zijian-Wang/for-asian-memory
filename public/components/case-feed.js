/**
 * Focused Case Dossier + Native X / Instagram Embed Waterfall Feed.
 * Flat, sharp-edged museum/newspaper editorial aesthetic with batched
 * infinite-scroll lazy loading and graceful offline/deleted-post fallback.
 */

const UI_COPY = {
  en: {
    dossierPrefix: "CASE DOSSIER",
    switcherAria: "Select a case dossier",
    supportLabel: "VERIFIED FAMILY SUPPORT",
    supportConfirmed: "✓ Third-Party Confirmed",
    organizerPrefix: "Organizer",
    supportDefaultCta: "Visit Family GoFundMe ↗",
    verifiedVia: (name) => `Verified via ${name} ↗`,
    verifiedLinkFallback: "Third-Party Confirmation ↗",
    timelineHeading: "Verified Case Timeline",
    timelineSub: "Chronological record grounded in primary & news sources",
    feedHeading: "Public Voices & Action Stream",
    feedCount: (shown, total) =>
      shown === total
        ? `${total} verified ${total === 1 ? "record" : "records"}`
        : `${shown} of ${total} verified records`,
    searchPlaceholder: "Search name, @handle, or keyword…",
    searchAria: "Search public responses",
    clearSearchAria: "Clear search",
    verifDual: "✓ 2-Source Verified",
    verifPrimary: "○ Primary Verified",
    viewOnX: "View on X ↗",
    viewOnIg: "View on Instagram ↗",
    officialStatement: "Official Statement ↗",
    primarySource: "Primary Source ↗",
    corroboration: "Third-Party Corroboration ↗",
    corroborationNamed: (name) => `${name} ↗`,
    wayback: "Wayback ↗",
    loadingMore: "Loading more records…",
    loadMoreBtn: "Load more records",
    emptyFilter: "No verified records match your search.",
    resetFilters: "Clear search",
    missingEyebrow: "COMMUNITY & AI AGENT VERIFICATION",
    missingText:
      "Know a public figure, X/Instagram post, brand, or donation our agents missed? Copy our AI Agent verification prompt (Grok / Claude / GPT / Muse) to submit verified evidence.",
    missingBtn: "+ Add a Missing Public Figure",
    emptyCases: "Case dossier data is currently unavailable."
  },
  zh: {
    dossierPrefix: "案件档案",
    switcherAria: "切换案件档案",
    supportLabel: "经核验的家属援助通道",
    supportConfirmed: "✓ 第三方独立核实",
    organizerPrefix: "发起人",
    supportDefaultCta: "前往家属 GoFundMe ↗",
    verifiedVia: (name) => `经 ${name} 独立核实 ↗`,
    verifiedLinkFallback: "第三方核实报道 ↗",
    timelineHeading: "经第三方核验的案件时间线",
    timelineSub: "按时间顺序整理的一手与主流媒体核验记录",
    feedHeading: "各界发声与行动瀑布流",
    feedCount: (shown, total) =>
      shown === total
        ? `共 ${total} 条已核验记录`
        : `匹配 ${shown} / 共 ${total} 条记录`,
    searchPlaceholder: "搜索姓名、@账号或关键词…",
    searchAria: "搜索公众回应记录",
    clearSearchAria: "清除搜索",
    verifDual: "✓ 双源核验",
    verifPrimary: "○ 一手核验",
    viewOnX: "查看 X 原帖 ↗",
    viewOnIg: "查看 Instagram 原帖 ↗",
    officialStatement: "官方声明 ↗",
    primarySource: "一手出处 ↗",
    corroboration: "第三方佐证 ↗",
    corroborationNamed: (name) => `${name} 报道 ↗`,
    wayback: "网页快照 ↗",
    loadingMore: "正在加载更多记录…",
    loadMoreBtn: "加载更多记录",
    emptyFilter: "没有匹配的已核验记录。",
    resetFilters: "清空搜索",
    missingEyebrow: "社区与 AI Agent 协同核验",
    missingText:
      "发现有公众人物、X / Instagram 发声、品牌或捐助记录被遗漏？使用 AI Agent 核验提示词（Grok / Claude / GPT / Muse）提交经核实的一手证据。",
    missingBtn: "+ 补充遗漏的公众人物或记录",
    emptyCases: "暂未加载案件档案数据。"
  },
  ko: {
    dossierPrefix: "사건 기록 파일",
    switcherAria: "사건 파일 선택",
    supportLabel: "검증된 유가족 지원 창구",
    supportConfirmed: "✓ 제3자 교차 확인",
    organizerPrefix: "주최",
    supportDefaultCta: "유가족 GoFundMe 방문 ↗",
    verifiedVia: (name) => `${name} 교차 확인 ↗`,
    verifiedLinkFallback: "제3자 확인 기사 ↗",
    timelineHeading: "제3자 검증 사건 타임라인",
    timelineSub: "1차 자료 및 언론 보도로 검증된 시간순 기록",
    feedHeading: "공개 발언 및 행동 스트림",
    feedCount: (shown, total) =>
      shown === total
        ? `검증된 기록 ${total}건`
        : `전체 ${total}건 중 ${shown}건 일치`,
    searchPlaceholder: "이름, @핸들 또는 키워드 검색…",
    searchAria: "공개 발언 검색",
    clearSearchAria: "검색어 지우기",
    verifDual: "✓ 2중 출처 검증",
    verifPrimary: "○ 1차 출처 확인",
    viewOnX: "X 원문 보기 ↗",
    viewOnIg: "Instagram 원문 보기 ↗",
    officialStatement: "공식 성명 ↗",
    primarySource: "1차 출처 ↗",
    corroboration: "제3자 교차 보도 ↗",
    corroborationNamed: (name) => `${name} ↗`,
    wayback: "웨이백 ↗",
    loadingMore: "기록을 더 불러오는 중…",
    loadMoreBtn: "기록 더 보기",
    emptyFilter: "검색어와 일치하는 검증 기록이 없습니다.",
    resetFilters: "검색 초기화",
    missingEyebrow: "커뮤니티 · AI 에이전트 교차 검증",
    missingText:
      "에이전트가 놓친 공인, X/Instagram 게시물, 브랜드, 기부 기록을 알고 계신가요? AI 에이전트 검증 프롬프트(Grok / Claude / GPT / Muse)로 제보해 주세요.",
    missingBtn: "+ 누락된 인물·기록 추가하기",
    emptyCases: "사건 기록 데이터를 불러올 수 없습니다."
  }
};

const BATCH_SIZE = 6;
const cleanupRegistry = new WeakMap();

let twitterWidgetPromise = null;
let instagramEmbedPromise = null;

function loadTwitterWidgets() {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (window.twttr?.widgets?.load) return Promise.resolve(window.twttr);
  if (!twitterWidgetPromise) {
    twitterWidgetPromise = new Promise((resolve) => {
      const existing = document.querySelector(
        'script[src*="platform.twitter.com/widgets.js"]'
      );
      if (existing) {
        existing.addEventListener("load", () => resolve(window.twttr || null), {
          once: true
        });
        existing.addEventListener("error", () => resolve(null), { once: true });
        return;
      }
      const script = document.createElement("script");
      script.src = "https://platform.twitter.com/widgets.js";
      script.async = true;
      script.charset = "utf-8";
      script.onload = () => resolve(window.twttr || null);
      script.onerror = () => resolve(null);
      document.head.appendChild(script);
    });
  }
  return twitterWidgetPromise;
}

function loadInstagramEmbed() {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (window.instgrm?.Embeds?.process) return Promise.resolve(window.instgrm);
  if (!instagramEmbedPromise) {
    instagramEmbedPromise = new Promise((resolve) => {
      const existing = document.querySelector(
        'script[src*="instagram.com/embed.js"]'
      );
      if (existing) {
        existing.addEventListener(
          "load",
          () => resolve(window.instgrm || null),
          { once: true }
        );
        existing.addEventListener("error", () => resolve(null), { once: true });
        return;
      }
      const script = document.createElement("script");
      script.src = "https://www.instagram.com/embed.js";
      script.async = true;
      script.onload = () => resolve(window.instgrm || null);
      script.onerror = () => resolve(null);
      document.head.appendChild(script);
    });
  }
  return instagramEmbedPromise;
}

function normalizeLang(lang) {
  return lang === "zh" || lang === "ko" ? lang : "en";
}

function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function loc(value, lang) {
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

function allLocStrings(value) {
  if (value == null) return [];
  if (typeof value === "string" || typeof value === "number") {
    return [String(value)];
  }
  if (typeof value === "object") {
    return Object.values(value)
      .filter((v) => typeof v === "string" || typeof v === "number")
      .map(String);
  }
  return [];
}

function safeUrl(raw) {
  if (typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:"
      ? parsed.href
      : "";
  } catch {
    return "";
  }
}

function safeMediaSrc(raw) {
  if (typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("./") || trimmed.startsWith("/")) {
    return trimmed.startsWith("//") ? "" : trimmed;
  }
  return safeUrl(trimmed);
}

function deriveMonogram(nameStr, handleStr) {
  const cleanName = String(nameStr || "")
    .replace(/[()&·,@]/g, " ")
    .trim();
  const words = cleanName.split(/\s+/).filter(Boolean);
  if (words.length === 1 && words[0].length <= 4) {
    return words[0].toUpperCase();
  }
  if (words.length >= 2) {
    return words
      .slice(0, 2)
      .map((w) => Array.from(w)[0])
      .join("")
      .toUpperCase();
  }
  const cleanHandle = String(handleStr || "").replace(/^@+/, "").trim();
  if (cleanHandle) {
    return cleanHandle.slice(0, 2).toUpperCase();
  }
  return "AM";
}

function formatHandle(raw) {
  if (!raw || typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";
  return trimmed.startsWith("@") ? trimmed : `@${trimmed}`;
}

/**
 * Extracts canonical embed type and URL for X/Twitter or Instagram posts.
 */
function detectSocialEmbed(url) {
  if (!url) return null;
  try {
    const u = new URL(url);
    const host = u.hostname.toLowerCase().replace(/^www\./, "");
    if (
      (host === "x.com" || host === "twitter.com") &&
      /^\/[^/]+\/status\/\d+/.test(u.pathname)
    ) {
      const canonical = `https://twitter.com${u.pathname}`;
      return { platform: "x", embedUrl: canonical, displayUrl: url };
    }
    if (
      host === "instagram.com" &&
      /^\/(p|reel|tv)\/[A-Za-z0-9_-]+/.test(u.pathname)
    ) {
      const cleanPath = u.pathname.endsWith("/") ? u.pathname : `${u.pathname}/`;
      return {
        platform: "instagram",
        embedUrl: `https://www.instagram.com${cleanPath}`,
        displayUrl: url
      };
    }
  } catch {
    return null;
  }
  return null;
}

function getResponses(caseObj) {
  if (Array.isArray(caseObj?.responses)) return caseObj.responses;
  if (Array.isArray(caseObj?.publicResponses)) return caseObj.publicResponses;
  if (Array.isArray(caseObj?.feed)) return caseObj.feed;
  return [];
}

function getPrimarySource(item) {
  if (item?.primarySource && typeof item.primarySource === "object") {
    return {
      url: safeUrl(item.primarySource.url),
      label: item.primarySource.label || "",
      archiveUrl: safeUrl(item.primarySource.archiveUrl)
    };
  }
  return {
    url: safeUrl(item?.sourceUrl || item?.primarySourceUrl || item?.url),
    label: item?.sourceName || item?.primarySourceName || "",
    archiveUrl: safeUrl(item?.archiveUrl || item?.waybackUrl)
  };
}

function getCorroboration(item) {
  if (item?.corroboration && typeof item.corroboration === "object") {
    return {
      url: safeUrl(item.corroboration.url),
      label: item.corroboration.label || ""
    };
  }
  return {
    url: safeUrl(
      item?.corroborationUrl || item?.thirdPartyUrl || item?.secondarySourceUrl
    ),
    label:
      item?.corroborationName ||
      item?.thirdPartyName ||
      item?.secondarySourceName ||
      ""
  };
}

function isTwoSourceVerified(item) {
  const corr = getCorroboration(item);
  if (corr.url) return true;
  if (item?.twoSourceVerified === true) return true;
  const level = String(
    item?.verification || item?.verificationLevel || item?.verificationTier || ""
  )
    .trim()
    .toLowerCase();
  return (
    level === "two_source" ||
    level === "two-source" ||
    level === "2-source" ||
    level === "2_source" ||
    level === "corroborated" ||
    level === "dual"
  );
}

function matchesFeedQuery(item, query) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const tokens = q.split(/\s+/).filter(Boolean);
  const primary = getPrimarySource(item);
  const corr = getCorroboration(item);
  const haystack = [
    ...allLocStrings(item.name ?? item.names ?? item.author),
    ...allLocStrings(item.role ?? item.roles),
    ...allLocStrings(item.fact ?? item.summary ?? item.excerpt),
    ...allLocStrings(primary.label),
    ...allLocStrings(corr.label),
    String(item.handle || ""),
    String(item.date || ""),
    ...(Array.isArray(item.keywords) ? item.keywords.map(String) : []),
    ...(Array.isArray(item.tags) ? item.tags.map(String) : [])
  ]
    .join(" ")
    .toLowerCase();
  return tokens.every((tok) => haystack.includes(tok));
}

function renderSupportBox(fund, lang, copy) {
  if (!fund || typeof fund !== "object") return "";
  const fundUrl = safeUrl(fund.url || fund.fundUrl);
  const corrUrl = safeUrl(fund.corroborationUrl || fund.verifiedUrl);
  const archiveUrl = safeUrl(fund.archiveUrl || fund.waybackUrl);
  const organizer = loc(fund.organizer, lang);
  const note = loc(fund.note || fund.verificationNote || fund.description, lang);
  const label = loc(fund.label || fund.title, lang) || copy.supportLabel;
  const ctaLabel = loc(fund.ctaLabel, lang) || copy.supportDefaultCta;
  const verifiedByName = loc(
    fund.verifiedBy || fund.corroborationName || fund.corroborationSource,
    lang
  );
  const verifyLinkText = verifiedByName
    ? copy.verifiedVia(verifiedByName)
    : copy.verifiedLinkFallback;

  return `
    <aside class="case-support-box" aria-label="${esc(label)}">
      <div class="case-support-head">
        <span class="case-support-label">${esc(label)}</span>
        <span class="case-support-badge">${esc(copy.supportConfirmed)}</span>
      </div>
      <div class="case-support-body">
        ${
          organizer
            ? `<p class="case-support-organizer"><span class="case-support-org-key">${esc(copy.organizerPrefix)}:</span> ${esc(organizer)}</p>`
            : ""
        }
        ${note ? `<p class="case-support-note">${esc(note)}</p>` : ""}
      </div>
      <div class="case-support-actions">
        ${
          fundUrl
            ? `<a class="case-support-cta" href="${esc(fundUrl)}" target="_blank" rel="noopener noreferrer">${esc(ctaLabel)}</a>`
            : ""
        }
        ${
          corrUrl
            ? `<a class="case-support-verify-link" href="${esc(corrUrl)}" target="_blank" rel="noopener noreferrer">${esc(verifyLinkText)}</a>`
            : ""
        }
        ${
          archiveUrl
            ? `<a class="case-support-wayback" href="${esc(archiveUrl)}" target="_blank" rel="noopener noreferrer">${esc(copy.wayback)}</a>`
            : ""
        }
      </div>
    </aside>
  `.trim();
}

function renderTimeline(timeline, lang, copy) {
  if (!Array.isArray(timeline) || timeline.length === 0) return "";
  const itemsHtml = timeline
    .map((entry) => {
      const date = String(entry?.date || "");
      const title = loc(entry?.title, lang);
      const fact = loc(
        entry?.fact ?? entry?.note ?? entry?.summary ?? entry?.description,
        lang
      );
      const sourceUrl = safeUrl(entry?.sourceUrl || entry?.url);
      const sourceName = loc(entry?.sourceName, lang);
      const archiveUrl = safeUrl(entry?.archiveUrl || entry?.waybackUrl);

      return `
        <li class="case-timeline-item">
          <div class="case-tl-date">${esc(date)}</div>
          <div class="case-tl-body">
            ${title ? `<h3 class="case-tl-title">${esc(title)}</h3>` : ""}
            ${fact ? `<p class="case-tl-fact">${esc(fact)}</p>` : ""}
            ${
              sourceUrl || archiveUrl
                ? `
              <div class="case-tl-links">
                ${
                  sourceUrl
                    ? `<a class="case-tl-link" href="${esc(sourceUrl)}" target="_blank" rel="noopener noreferrer">${esc(sourceName ? `${sourceName} ↗` : copy.primarySource)}</a>`
                    : ""
                }
                ${
                  archiveUrl
                    ? `<a class="case-tl-wayback" href="${esc(archiveUrl)}" target="_blank" rel="noopener noreferrer">${esc(copy.wayback)}</a>`
                    : ""
                }
              </div>
            `
                : ""
            }
          </div>
        </li>
      `.trim();
    })
    .join("");

  return `
    <section class="case-timeline-section" aria-labelledby="case-timeline-heading">
      <div class="case-section-head">
        <h2 id="case-timeline-heading" class="case-section-title">${esc(copy.timelineHeading)}</h2>
        <span class="case-section-sub">${esc(copy.timelineSub)}</span>
      </div>
      <ol class="case-timeline">
        ${itemsHtml}
      </ol>
    </section>
  `.trim();
}

function renderFeedCard(item, lang, copy) {
  const dualVerified = isTwoSourceVerified(item);
  const verifLabel = dualVerified ? copy.verifDual : copy.verifPrimary;
  const verifClass = dualVerified
    ? "feed-verif feed-verif-dual"
    : "feed-verif feed-verif-primary";

  const name = loc(item?.name ?? item?.names ?? item?.author, lang);
  const englishName = loc(item?.name ?? item?.names ?? item?.author, "en");
  const handle = formatHandle(item?.handle);
  const role = loc(item?.role ?? item?.roles, lang);
  const date = String(item?.date || "");
  const fact = loc(item?.fact ?? item?.summary ?? item?.excerpt, lang);

  const primary = getPrimarySource(item);
  const corr = getCorroboration(item);
  const corrName = loc(corr.label, lang);
  const corrLabel = corrName
    ? copy.corroborationNamed(corrName)
    : copy.corroboration;

  const social = detectSocialEmbed(primary.url);

  // Native X / Instagram embed card with editorial verification strip & archival fallback
  if (social) {
    const embedHtml =
      social.platform === "x"
        ? `
          <blockquote class="twitter-tweet" data-dnt="true" data-conversation="none" data-theme="light">
            <div class="feed-embed-fallback">
              <div class="feed-fallback-author">
                <strong>${esc(name)}</strong>${handle ? ` <span>${esc(handle)}</span>` : ""}
              </div>
              ${role ? `<p class="feed-fallback-role">${esc(role)}</p>` : ""}
              ${fact ? `<p class="feed-fallback-fact">${esc(fact)}</p>` : ""}
              <a class="feed-fallback-link" href="${esc(social.embedUrl)}" target="_blank" rel="noopener noreferrer">${esc(copy.viewOnX)}</a>
            </div>
          </blockquote>
        `.trim()
        : `
          <blockquote class="instagram-media" data-instgrm-permalink="${esc(social.embedUrl)}" data-instgrm-version="14">
            <div class="feed-embed-fallback">
              <div class="feed-fallback-author">
                <strong>${esc(name)}</strong>${handle ? ` <span>${esc(handle)}</span>` : ""}
              </div>
              ${role ? `<p class="feed-fallback-role">${esc(role)}</p>` : ""}
              ${fact ? `<p class="feed-fallback-fact">${esc(fact)}</p>` : ""}
              <a class="feed-fallback-link" href="${esc(social.embedUrl)}" target="_blank" rel="noopener noreferrer">${esc(copy.viewOnIg)}</a>
            </div>
          </blockquote>
        `.trim();

    return `
      <article class="feed-card feed-card-embed" data-feed-id="${esc(item?.id || "")}" data-embed-platform="${esc(social.platform)}">
        <div class="feed-embed-bar">
          <div class="feed-embed-bar-left">
            ${date ? `<span class="feed-date">${esc(date)}</span>` : ""}
            <span class="${verifClass}">${esc(verifLabel)}</span>
          </div>
          <div class="feed-embed-bar-links">
            ${
              corr.url
                ? `<a class="feed-link-corroboration" href="${esc(corr.url)}" target="_blank" rel="noopener noreferrer">${esc(corrLabel)}</a>`
                : ""
            }
            ${
              primary.archiveUrl
                ? `<a class="feed-link-wayback" href="${esc(primary.archiveUrl)}" target="_blank" rel="noopener noreferrer">${esc(copy.wayback)}</a>`
                : ""
            }
          </div>
        </div>
        ${
          lang !== "en" && fact
            ? `<p class="feed-embed-note"><strong>${esc(name)}</strong> · ${esc(fact)}</p>`
            : ""
        }
        <div class="feed-embed-slot" data-embed-state="pending">
          ${embedHtml}
        </div>
      </article>
    `.trim();
  }

  // Non-X / Non-IG official statement editorial card
  const mediaSrc = safeMediaSrc(item?.media?.src);
  const mediaAlt = loc(item?.media?.alt, lang) || name;
  const monogram = deriveMonogram(englishName || name, handle);
  const primaryLabel = primary.label
    ? `${loc(primary.label, lang)} ↗`
    : copy.officialStatement;

  const visualHtml = mediaSrc
    ? `<span class="feed-avatar" aria-hidden="true"><span class="feed-avatar-fallback">${esc(monogram)}</span><img src="${esc(mediaSrc)}" alt="${esc(mediaAlt)}" width="44" height="44" loading="lazy" decoding="async" /></span>`
    : `<span class="feed-monogram" aria-hidden="true">${esc(monogram)}</span>`;

  return `
    <article class="feed-card feed-card-editorial" data-feed-id="${esc(item?.id || "")}">
      <div class="feed-card-meta">
        <div class="feed-meta-left">
          ${date ? `<span class="feed-date">${esc(date)}</span>` : ""}
        </div>
        <span class="${verifClass}">${esc(verifLabel)}</span>
      </div>

      <div class="feed-card-author">
        ${visualHtml}
        <div class="feed-author-info">
          <div class="feed-author-line">
            <h3 class="feed-author-name">${esc(name)}</h3>
            ${handle ? `<span class="feed-author-handle">${esc(handle)}</span>` : ""}
          </div>
          ${role ? `<p class="feed-author-role">${esc(role)}</p>` : ""}
        </div>
      </div>

      ${fact ? `<p class="feed-fact">${esc(fact)}</p>` : ""}

      <div class="feed-card-foot">
        <div class="feed-links">
          ${
            primary.url
              ? `<a class="feed-link-primary" href="${esc(primary.url)}" target="_blank" rel="noopener noreferrer">${esc(primaryLabel)}</a>`
              : ""
          }
          ${
            corr.url
              ? `<a class="feed-link-corroboration" href="${esc(corr.url)}" target="_blank" rel="noopener noreferrer">${esc(corrLabel)}</a>`
              : ""
          }
        </div>
        ${
          primary.archiveUrl
            ? `<a class="feed-link-wayback" href="${esc(primary.archiveUrl)}" target="_blank" rel="noopener noreferrer">${esc(copy.wayback)}</a>`
            : ""
        }
      </div>
    </article>
  `.trim();
}

export function renderCaseDossier(container, casesData, options = {}) {
  if (!container) return;

  const prevCleanup = cleanupRegistry.get(container);
  if (typeof prevCleanup === "function") {
    prevCleanup();
    cleanupRegistry.delete(container);
  }

  const lang = normalizeLang(options.lang);
  const copy = UI_COPY[lang];
  const onOpenContribute =
    typeof options.onOpenContribute === "function"
      ? options.onOpenContribute
      : null;
  const onSelectCase =
    typeof options.onSelectCase === "function" ? options.onSelectCase : null;

  const cases = Array.isArray(casesData)
    ? casesData
    : Array.isArray(casesData?.cases)
      ? casesData.cases
      : [];

  if (cases.length === 0) {
    container.innerHTML = `<div class="case-dossier case-dossier-empty"><p>${esc(copy.emptyCases)}</p></div>`;
    return;
  }

  let selectedCase =
    (options.activeCaseId &&
      cases.find((c) => c && c.id === options.activeCaseId)) ||
    cases.find((c) => c && c.id === "jacky-liang") ||
    cases[0];

  const localState = {
    query: "",
    renderedCount: 0,
    filteredItems: []
  };

  const controller = new AbortController();
  const { signal } = controller;

  let sentinelObserver = null;
  let embedObserver = null;

  const disconnectObservers = () => {
    if (sentinelObserver) {
      sentinelObserver.disconnect();
      sentinelObserver = null;
    }
    if (embedObserver) {
      embedObserver.disconnect();
      embedObserver = null;
    }
  };

  const hydrateCardEmbed = (cardEl) => {
    const slot = cardEl.querySelector('.feed-embed-slot[data-embed-state="pending"]');
    if (!slot) return;
    slot.dataset.embedState = "loading";
    const platform = cardEl.dataset.embedPlatform;
    if (platform === "x") {
      loadTwitterWidgets().then((twttr) => {
        if (signal.aborted) return;
        if (twttr?.widgets?.load) {
          twttr.widgets.load(slot);
          slot.dataset.embedState = "hydrated";
        } else {
          slot.dataset.embedState = "fallback";
        }
      });
    } else if (platform === "instagram") {
      loadInstagramEmbed().then((instgrm) => {
        if (signal.aborted) return;
        if (instgrm?.Embeds?.process) {
          instgrm.Embeds.process();
          slot.dataset.embedState = "hydrated";
        } else {
          slot.dataset.embedState = "fallback";
        }
      });
    }
  };

  const ensureEmbedObserver = () => {
    if (embedObserver || typeof IntersectionObserver === "undefined") return;
    embedObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            embedObserver.unobserve(entry.target);
            hydrateCardEmbed(entry.target);
          }
        }
      },
      { rootMargin: "360px 0px" }
    );
  };

  const observeEmbedCards = (nodes) => {
    ensureEmbedObserver();
    for (const node of nodes) {
      if (!(node instanceof HTMLElement)) continue;
      if (!node.dataset.embedPlatform) continue;
      if (embedObserver) {
        embedObserver.observe(node);
      } else {
        hydrateCardEmbed(node);
      }
    }
  };

  const updateSentinel = () => {
    const sentinel = container.querySelector('[data-role="feed-sentinel"]');
    if (!sentinel) return;
    const remaining =
      localState.filteredItems.length - localState.renderedCount;
    if (remaining <= 0) {
      sentinel.hidden = true;
      if (sentinelObserver) {
        sentinelObserver.disconnect();
        sentinelObserver = null;
      }
      return;
    }
    sentinel.hidden = false;
    if (!sentinelObserver && typeof IntersectionObserver !== "undefined") {
      sentinelObserver = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            appendNextBatch();
          }
        },
        { rootMargin: "420px 0px" }
      );
      sentinelObserver.observe(sentinel);
    }
  };

  const appendNextBatch = () => {
    const waterfallEl = container.querySelector('[data-role="feed-waterfall"]');
    if (!waterfallEl) return;
    const start = localState.renderedCount;
    const end = Math.min(start + BATCH_SIZE, localState.filteredItems.length);
    if (start >= end) {
      updateSentinel();
      return;
    }

    const temp = document.createElement("div");
    temp.innerHTML = localState.filteredItems
      .slice(start, end)
      .map((item) => renderFeedCard(item, lang, copy))
      .join("");
    const newCards = Array.from(temp.children);
    const frag = document.createDocumentFragment();
    newCards.forEach((el) => frag.appendChild(el));
    waterfallEl.appendChild(frag);

    localState.renderedCount = end;
    if (start === 0 && newCards.some((el) => el.dataset?.embedPlatform === "x")) {
      loadTwitterWidgets();
    }
    observeEmbedCards(newCards);
    updateSentinel();
  };

  const resetWaterfall = () => {
    disconnectObservers();
    const responses = getResponses(selectedCase);
    const waterfallEl = container.querySelector('[data-role="feed-waterfall"]');
    const countEl = container.querySelector('[data-role="feed-count"]');
    const clearBtn = container.querySelector('[data-role="feed-search-clear"]');
    const sentinel = container.querySelector('[data-role="feed-sentinel"]');

    if (clearBtn) {
      clearBtn.hidden = localState.query.trim().length === 0;
    }

    localState.filteredItems = responses.filter((item) =>
      matchesFeedQuery(item, localState.query)
    );
    localState.renderedCount = 0;

    if (countEl) {
      countEl.textContent = copy.feedCount(
        localState.filteredItems.length,
        responses.length
      );
    }

    if (!waterfallEl) return;
    waterfallEl.innerHTML = "";

    if (localState.filteredItems.length === 0) {
      if (sentinel) sentinel.hidden = true;
      waterfallEl.innerHTML = `
        <div class="case-feed-empty">
          <p>${esc(copy.emptyFilter)}</p>
          <button type="button" class="case-feed-reset-btn" data-role="reset-filters">${esc(copy.resetFilters)}</button>
        </div>
      `.trim();
      return;
    }

    appendNextBatch();
  };

  const buildShell = () => {
    const c = selectedCase;
    const caseIndex = Math.max(0, cases.indexOf(c));
    const caseNum = String(c.caseNumber || caseIndex + 1).padStart(2, "0");
    const location = loc(c.location, lang);
    const dateRange = loc(c.dateRange ?? c.date, lang);
    const title = loc(c.title, lang);
    const subtitle = loc(c.subtitle, lang);
    const overview = loc(c.overview ?? c.summary, lang);

    const eyebrowParts = [copy.dossierPrefix];
    if (cases.length === 1) eyebrowParts.push(caseNum);
    if (location) eyebrowParts.push(location);
    if (dateRange) eyebrowParts.push(dateRange);

    const switcherHtml =
      cases.length > 1
        ? `
        <nav class="case-switcher" aria-label="${esc(copy.switcherAria)}">
          ${cases
            .map((item, idx) => {
              const num = String(item.caseNumber || idx + 1).padStart(2, "0");
              const isActive = item.id === c.id;
              return `
                <button
                  type="button"
                  class="case-switch-btn${isActive ? " is-active" : ""}"
                  data-case-id="${esc(item.id)}"
                  aria-pressed="${isActive ? "true" : "false"}"
                >
                  <span class="case-switch-num">${esc(num)}</span>
                  <span class="case-switch-name">${esc(loc(item.shortTitle ?? item.title, lang))}</span>
                </button>
              `.trim();
            })
            .join("")}
        </nav>
      `.trim()
        : `<div class="case-switcher case-switcher-single"><span class="case-eyebrow-single">${esc(`${copy.dossierPrefix} · ${caseNum}`)}</span></div>`;

    container.innerHTML = `
      <div class="case-dossier" data-case-id="${esc(c.id)}">
        ${switcherHtml}

        <header class="case-hero">
          <p class="case-eyebrow">${esc(eyebrowParts.join(" · "))}</p>
          <h1 class="case-title">${esc(title)}</h1>
          ${subtitle ? `<p class="case-subtitle">${esc(subtitle)}</p>` : ""}
          ${overview ? `<p class="case-overview">${esc(overview)}</p>` : ""}
          ${renderSupportBox(c.supportFund, lang, copy)}
        </header>

        ${renderTimeline(c.timeline, lang, copy)}

        <section class="case-feed-section" aria-labelledby="case-feed-heading">
          <div class="case-feed-header">
            <div class="case-feed-title-wrap">
              <h2 id="case-feed-heading" class="case-section-title">${esc(copy.feedHeading)}</h2>
              <span class="case-feed-count" data-role="feed-count"></span>
            </div>
            <div class="case-feed-search-wrap">
              <input
                type="search"
                class="case-feed-search"
                data-role="feed-search"
                value="${esc(localState.query)}"
                placeholder="${esc(copy.searchPlaceholder)}"
                aria-label="${esc(copy.searchAria)}"
                autocomplete="off"
                spellcheck="false"
              />
              <button
                type="button"
                class="case-feed-search-clear"
                data-role="feed-search-clear"
                aria-label="${esc(copy.clearSearchAria)}"
                hidden
              >&times;</button>
            </div>
          </div>

          <div class="case-waterfall case-waterfall-masonry" data-role="feed-waterfall"></div>

          <div class="case-feed-sentinel" data-role="feed-sentinel" hidden>
            <button type="button" class="case-feed-load-more" data-role="load-more">
              ${esc(copy.loadMoreBtn)}
            </button>
          </div>

          <aside class="case-missing-bar">
            <div class="case-missing-copy">
              <span class="case-missing-eyebrow">${esc(copy.missingEyebrow)}</span>
              <p class="case-missing-text">${esc(copy.missingText)}</p>
            </div>
            <button type="button" class="case-missing-btn" data-role="open-contribute">
              ${esc(copy.missingBtn)}
            </button>
          </aside>
        </section>
      </div>
    `.trim();

    resetWaterfall();
  };

  container.addEventListener(
    "click",
    (ev) => {
      const target = ev.target;
      if (!(target instanceof Element)) return;

      const switchBtn = target.closest(".case-switch-btn");
      if (switchBtn && container.contains(switchBtn)) {
        const nextId = switchBtn.dataset.caseId;
        const nextCase = cases.find((c) => c && c.id === nextId);
        if (nextCase && nextCase.id !== selectedCase.id) {
          selectedCase = nextCase;
          localState.query = "";
          buildShell();
          if (onSelectCase) onSelectCase(nextCase.id);
        }
        return;
      }

      const loadMoreBtn = target.closest('[data-role="load-more"]');
      if (loadMoreBtn && container.contains(loadMoreBtn)) {
        appendNextBatch();
        return;
      }

      const clearBtn = target.closest('[data-role="feed-search-clear"]');
      if (clearBtn && container.contains(clearBtn)) {
        localState.query = "";
        const input = container.querySelector('[data-role="feed-search"]');
        if (input) {
          input.value = "";
          input.focus();
        }
        resetWaterfall();
        return;
      }

      const resetBtn = target.closest('[data-role="reset-filters"]');
      if (resetBtn && container.contains(resetBtn)) {
        localState.query = "";
        const input = container.querySelector('[data-role="feed-search"]');
        if (input) input.value = "";
        resetWaterfall();
        return;
      }

      const contributeBtn = target.closest('[data-role="open-contribute"]');
      if (contributeBtn && container.contains(contributeBtn)) {
        if (onOpenContribute) {
          onOpenContribute({ mode: "new", caseId: selectedCase.id });
        }
      }
    },
    { signal }
  );

  container.addEventListener(
    "input",
    (ev) => {
      const target = ev.target;
      if (
        target instanceof HTMLInputElement &&
        target.dataset.role === "feed-search"
      ) {
        localState.query = target.value;
        resetWaterfall();
      }
    },
    { signal }
  );

  cleanupRegistry.set(container, () => {
    disconnectObservers();
    controller.abort();
  });

  buildShell();
}
