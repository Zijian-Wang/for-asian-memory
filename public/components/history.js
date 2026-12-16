/**
 * Modular, data-driven History component (Wikipedia × Museum Editorial).
 * Renders trilingual (en / zh / ko) archival chapters with sticky TOC,
 * inline footnote citations, margin notes, primary source excerpts,
 * contemporary archive cross-links, and a community contribution bar.
 */

const UI_COPY = {
  en: {
    eyebrow: "ARCHIVAL CHRONICLE · PRIMARY SOURCES ONLY",
    title: "Asian American & Pacific Islander History",
    lead: "A calm, source-backed chronicle of landmark laws, court rulings, civil rights organizing, and community milestones—grounded in primary documents.",
    updatedMeta: (d) =>
      d
        ? `Updated ${d} · Primary archival sources`
        : "Primary archival sources",
    tocLabel: "Contents",
    tocAriaLabel: "History chapters table of contents",
    articleAriaLabel: "Historical chapters",
    marginDefaultLabel: "Archival Note",
    excerptLabel: "Primary Document",
    readSource: "Primary Source ↗",
    waybackLink: "Wayback Archive ↗",
    citationsHeading: "Primary Sources & References",
    relatedHeading: "Related Contemporary Records",
    openProfileHint: "Open archive record",
    citeAria: (n) => `Jump to citation ${n}`,
    contributeEyebrow: "COMMUNITY ARCHIVE",
    contributeTitle: "Help expand this historical record",
    contributeBody:
      "Have a primary document, court ruling, or overlooked historical chapter to recommend? Share a verifiable archival source for editorial review.",
    contributeBtn: "+ Suggest a Historical Source",
    emptyMessage: "Historical chronicle data is currently unavailable."
  },
  zh: {
    eyebrow: "公共历史档案 · 仅采信一手文献",
    title: "亚裔与太平洋岛民公共历史",
    lead: "以一手法律文本、司法判例、民权行动与历史文献为依据，克制、系统地记录塑造亚裔社群的重要节点。",
    updatedMeta: (d) =>
      d ? `更新于 ${d} · 一手档案文献` : "一手档案文献",
    tocLabel: "目录",
    tocAriaLabel: "历史章节目录",
    articleAriaLabel: "历史章节正文",
    marginDefaultLabel: "档案注记",
    excerptLabel: "一手文献摘录",
    readSource: "一手出处 ↗",
    waybackLink: "网页快照存档 ↗",
    citationsHeading: "一手文献与参考出处",
    relatedHeading: "关联当代档案",
    openProfileHint: "打开当代档案",
    citeAria: (n) => `跳转至第 ${n} 条注释`,
    contributeEyebrow: "社区共建档案",
    contributeTitle: "协助完善这份历史记录",
    contributeBody:
      "如果您掌握重要的一手历史文献、判例记录，或希望建议补充历史章节，欢迎提交可核验的出处以供核对收录。",
    contributeBtn: "+ 建议补充历史出处",
    emptyMessage: "暂未加载历史档案数据。"
  },
  ko: {
    eyebrow: "공공 역사 아카이브 · 1차 사료 기반",
    title: "아시아계 및 태평양 제도계 공공 역사",
    lead: "주요 법령, 판결문, 시민권 운동과 공동체 이정표를 1차 사료에 근거해 차분하고 정확하게 기록합니다.",
    updatedMeta: (d) =>
      d ? `${d} 업데이트 · 1차 아카이브 사료` : "1차 아카이브 사료",
    tocLabel: "목차",
    tocAriaLabel: "역사 장 목차",
    articleAriaLabel: "역사 본문",
    marginDefaultLabel: "아카이브 노트",
    excerptLabel: "1차 사료 발췌",
    readSource: "1차 출처 ↗",
    waybackLink: "웨이백 아카이브 ↗",
    citationsHeading: "1차 사료 및 참고 문헌",
    relatedHeading: "관련 동시대 아카이브 기록",
    openProfileHint: "기록 열기",
    citeAria: (n) => `각주 ${n}번으로 이동`,
    contributeEyebrow: "커뮤니티 아카이브",
    contributeTitle: "역사 기록 확장에 함께해 주세요",
    contributeBody:
      "추가할 역사적 장이나 검증 가능한 1차 사료·판결문·문서가 있다면 검토를 위해 제안해 주세요.",
    contributeBtn: "+ 역사 사료 제안하기",
    emptyMessage: "역사 아카이브 데이터를 불러올 수 없습니다."
  }
};

const cleanupRegistry = new WeakMap();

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

function safeUrl(raw) {
  if (typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed, "https://example.invalid");
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return trimmed;
    }
  } catch {
    return "";
  }
  return "";
}

function safeDomToken(raw, fallback = "item") {
  const cleaned = String(raw ?? "")
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, "-");
  return cleaned || fallback;
}

function renderParagraph(paragraph, chapterToken, lang, copy) {
  const isObject = paragraph && typeof paragraph === "object" && !Array.isArray(paragraph);
  const text = isObject && "text" in paragraph
    ? loc(paragraph.text, lang)
    : loc(paragraph, lang);
  if (!text) return "";

  const citations = isObject && Array.isArray(paragraph.citations)
    ? paragraph.citations
    : [];

  const citeMarkup = citations
    .map((citeId) => {
      const idStr = String(citeId ?? "").trim();
      if (!idStr) return "";
      const targetId = `cite-${chapterToken}-${safeDomToken(idStr, "ref")}`;
      return `<sup class="history-cite-sup"><a href="#${esc(targetId)}" class="history-cite-ref" data-cite-target="${esc(targetId)}" aria-label="${esc(copy.citeAria(idStr))}">[${esc(idStr)}]</a></sup>`;
    })
    .join("");

  return `<p class="history-prose">${esc(text)}${citeMarkup}</p>`;
}

function renderMarginNote(marginNote, lang, copy) {
  if (!marginNote) return "";

  if (typeof marginNote === "string") {
    return `
      <aside class="history-margin" role="note">
        <div class="history-margin-label">${esc(copy.marginDefaultLabel)}</div>
        <p class="history-margin-text">${esc(marginNote)}</p>
      </aside>
    `;
  }

  if (typeof marginNote === "object") {
    const hasStructuredFields =
      "stat" in marginNote ||
      "value" in marginNote ||
      "label" in marginNote ||
      "title" in marginNote ||
      "text" in marginNote ||
      "body" in marginNote ||
      "note" in marginNote;

    if (!hasStructuredFields) {
      const plain = loc(marginNote, lang);
      if (!plain) return "";
      return `
        <aside class="history-margin" role="note">
          <div class="history-margin-label">${esc(copy.marginDefaultLabel)}</div>
          <p class="history-margin-text">${esc(plain)}</p>
        </aside>
      `;
    }

    const label = loc(marginNote.label || marginNote.title, lang) || copy.marginDefaultLabel;
    const stat = loc(marginNote.stat || marginNote.value, lang);
    const body = loc(marginNote.text || marginNote.body || marginNote.note, lang);

    if (!stat && !body) return "";

    return `
      <aside class="history-margin" role="note">
        <div class="history-margin-label">${esc(label)}</div>
        ${stat ? `<div class="history-margin-stat">${esc(stat)}</div>` : ""}
        ${body ? `<p class="history-margin-text">${esc(body)}</p>` : ""}
      </aside>
    `;
  }

  return "";
}

function renderPrimaryExcerpt(excerpt, lang, copy) {
  if (!excerpt || typeof excerpt !== "object") return "";
  const quote = loc(excerpt.quote || excerpt.text, lang);
  if (!quote) return "";

  const attribution = loc(
    excerpt.attribution || excerpt.source || excerpt.sourceName || excerpt.author,
    lang
  );
  const date = loc(excerpt.date || excerpt.year, lang);
  const sourceUrl = safeUrl(excerpt.sourceUrl || excerpt.url);
  const archiveUrl = safeUrl(excerpt.archiveUrl);

  const metaParts = [attribution, date].filter(Boolean);

  return `
    <figure class="history-excerpt">
      <div class="history-excerpt-eyebrow">${esc(copy.excerptLabel)}</div>
      <blockquote class="history-excerpt-quote">${esc(quote)}</blockquote>
      ${
        metaParts.length || sourceUrl || archiveUrl
          ? `<figcaption class="history-excerpt-caption">
              ${metaParts.length ? `<span class="history-excerpt-attribution">${esc(metaParts.join(" · "))}</span>` : ""}
              ${
                sourceUrl || archiveUrl
                  ? `<span class="history-excerpt-links">
                      ${sourceUrl ? `<a class="history-excerpt-link" href="${esc(sourceUrl)}" target="_blank" rel="noopener noreferrer">${esc(copy.readSource)}</a>` : ""}
                      ${archiveUrl ? `<a class="history-excerpt-link" href="${esc(archiveUrl)}" target="_blank" rel="noopener noreferrer">${esc(copy.waybackLink)}</a>` : ""}
                    </span>`
                  : ""
              }
            </figcaption>`
          : ""
      }
    </figure>
  `;
}

function renderCitations(chapter, chapterToken, lang, copy) {
  const citations = Array.isArray(chapter.citations) ? chapter.citations : [];
  if (citations.length === 0) return "";

  const headingId = `history-citations-heading-${chapterToken}`;
  const itemsHtml = citations
    .map((c, index) => {
      const idStr = String(c.id ?? index + 1).trim();
      const citeDomId = `cite-${chapterToken}-${safeDomToken(idStr, String(index + 1))}`;
      const label = loc(c.label || c.title, lang);
      const sourceName = loc(c.sourceName || c.publisher, lang);
      const date = loc(c.date || c.year, lang);
      const sourceUrl = safeUrl(c.sourceUrl || c.url);
      const archiveUrl = safeUrl(c.archiveUrl);

      const sourceMeta = [sourceName, date].filter(Boolean).join(" · ");

      return `
        <li class="history-citation-item" id="${esc(citeDomId)}">
          <span class="history-citation-num" aria-hidden="true">[${esc(idStr)}]</span>
          <div class="history-citation-body">
            ${label ? `<span class="history-citation-label">${esc(label)}</span>` : ""}
            ${sourceMeta ? `<span class="history-citation-source">${esc(sourceMeta)}</span>` : ""}
            ${
              sourceUrl || archiveUrl
                ? `<div class="history-citation-links">
                    ${sourceUrl ? `<a class="history-citation-link" href="${esc(sourceUrl)}" target="_blank" rel="noopener noreferrer">${esc(copy.readSource)}</a>` : ""}
                    ${archiveUrl ? `<a class="history-citation-archive" href="${esc(archiveUrl)}" target="_blank" rel="noopener noreferrer">${esc(copy.waybackLink)}</a>` : ""}
                  </div>`
                : ""
            }
          </div>
        </li>
      `;
    })
    .join("");

  return `
    <section class="history-citations" aria-labelledby="${esc(headingId)}">
      <h4 class="history-citations-heading" id="${esc(headingId)}">${esc(copy.citationsHeading)}</h4>
      <ol class="history-citations-list">
        ${itemsHtml}
      </ol>
    </section>
  `;
}

function renderRelatedEntities(chapter, chapterToken, entityMap, lang, copy) {
  const ids = Array.isArray(chapter.relatedArchiveIds)
    ? chapter.relatedArchiveIds
    : [];
  if (ids.length === 0 || entityMap.size === 0) return "";

  const matched = [];
  const seen = new Set();
  for (const rawId of ids) {
    const id = String(rawId ?? "");
    if (!id || seen.has(id)) continue;
    const entity = entityMap.get(id);
    if (entity) {
      seen.add(id);
      matched.push(entity);
    }
  }
  if (matched.length === 0) return "";

  const headingId = `history-related-heading-${chapterToken}`;
  const buttonsHtml = matched
    .map((entity) => {
      const name = loc(entity.names || entity.name, lang) || entity.id;
      const role = loc(entity.roles || entity.role, lang);
      return `
        <button
          type="button"
          class="history-related-btn"
          data-entity-id="${esc(entity.id)}"
          aria-label="${esc(`${copy.openProfileHint}: ${name}`)}"
        >
          <span class="history-related-name">${esc(name)}</span>
          ${role ? `<span class="history-related-role">${esc(role)}</span>` : ""}
          <span class="history-related-arrow" aria-hidden="true">→</span>
        </button>
      `;
    })
    .join("");

  return `
    <section class="history-related" aria-labelledby="${esc(headingId)}">
      <h4 class="history-related-heading" id="${esc(headingId)}">${esc(copy.relatedHeading)}</h4>
      <div class="history-related-list">
        ${buttonsHtml}
      </div>
    </section>
  `;
}

function renderChapter(chapter, index, entityMap, lang, copy) {
  const rawId = String(chapter.id ?? `chapter-${index + 1}`);
  const chapterToken = safeDomToken(rawId, `chapter-${index + 1}`);
  const chapterDomId = `history-chapter-${chapterToken}`;
  const titleDomId = `history-chapter-title-${chapterToken}`;

  const period = loc(chapter.period, lang);
  const title = loc(chapter.title, lang);
  const subtitle = loc(chapter.subtitle, lang);
  const summary = loc(chapter.summary, lang);

  const sections = Array.isArray(chapter.sections) ? chapter.sections : [];
  const sectionsHtml = sections
    .map((section, sIdx) => {
      const heading = loc(section.heading || section.title, lang);
      const sectionDomId = section.id
        ? `history-section-${chapterToken}-${safeDomToken(section.id, String(sIdx + 1))}`
        : "";
      const paragraphs = Array.isArray(section.paragraphs)
        ? section.paragraphs
        : [];
      const paragraphsHtml = paragraphs
        .map((p) => renderParagraph(p, chapterToken, lang, copy))
        .filter(Boolean)
        .join("");

      const marginHtml = renderMarginNote(section.marginNote, lang, copy);
      const excerptHtml = renderPrimaryExcerpt(section.primaryExcerpt, lang, copy);

      return `
        <section class="history-section"${sectionDomId ? ` id="${esc(sectionDomId)}"` : ""}>
          ${heading ? `<h3 class="history-section-heading">${esc(heading)}</h3>` : ""}
          <div class="history-section-body">
            <div class="history-section-prose">
              ${paragraphsHtml}
              ${excerptHtml}
            </div>
            ${marginHtml}
          </div>
        </section>
      `;
    })
    .join("");

  const citationsHtml = renderCitations(chapter, chapterToken, lang, copy);
  const relatedHtml = renderRelatedEntities(
    chapter,
    chapterToken,
    entityMap,
    lang,
    copy
  );

  return `
    <article
      class="history-chapter"
      id="${esc(chapterDomId)}"
      data-chapter-id="${esc(rawId)}"
      aria-labelledby="${esc(titleDomId)}"
    >
      <header class="history-chapter-header">
        ${period ? `<div class="history-period">${esc(period)}</div>` : ""}
        <h2 class="history-chapter-title" id="${esc(titleDomId)}">${esc(title)}</h2>
        ${subtitle ? `<p class="history-chapter-subtitle">${esc(subtitle)}</p>` : ""}
        ${summary ? `<p class="history-chapter-summary">${esc(summary)}</p>` : ""}
      </header>
      <div class="history-chapter-sections">
        ${sectionsHtml}
      </div>
      ${citationsHtml}
      ${relatedHtml}
    </article>
  `;
}

/**
 * Renders the History view into `container`.
 *
 * @param {HTMLElement} container
 * @param {object} historyData
 * @param {object} [options]
 * @param {'en'|'zh'|'ko'} [options.lang='en']
 * @param {Array<object>} [options.entities=[]]
 * @param {(entityId: string) => void} [options.onOpenEntity]
 * @param {() => void} [options.onSuggestHistory]
 * @param {string} [options.activeChapterId]
 * @returns {() => void} cleanup function
 */
export function renderHistory(container, historyData, options = {}) {
  if (!container) return () => {};

  const prevCleanup = cleanupRegistry.get(container);
  if (typeof prevCleanup === "function") {
    prevCleanup();
    cleanupRegistry.delete(container);
  }

  const lang = normalizeLang(options.lang);
  const copy = UI_COPY[lang];
  const entities = Array.isArray(options.entities) ? options.entities : [];
  const onOpenEntity =
    typeof options.onOpenEntity === "function" ? options.onOpenEntity : null;
  const onSuggestHistory =
    typeof options.onSuggestHistory === "function"
      ? options.onSuggestHistory
      : null;
  const activeChapterId = options.activeChapterId
    ? String(options.activeChapterId)
    : "";

  const entityMap = new Map();
  for (const entity of entities) {
    if (entity && entity.id != null) {
      entityMap.set(String(entity.id), entity);
    }
  }

  const data = historyData && typeof historyData === "object" ? historyData : {};
  const chapters = Array.isArray(data.chapters) ? data.chapters : [];

  const eyebrow = loc(data.eyebrow, lang) || copy.eyebrow;
  const heroTitle = loc(data.title, lang) || copy.title;
  const heroLead = loc(data.lead || data.intro || data.subtitle, lang) || copy.lead;
  const updatedAt = loc(data.updatedAt, lang);
  const metaLine = copy.updatedMeta(updatedAt);

  if (chapters.length === 0) {
    container.innerHTML = `
      <div class="history-view">
        <header class="history-hero">
          <p class="history-eyebrow">${esc(eyebrow)}</p>
          <h1 class="history-title">${esc(heroTitle)}</h1>
          <p class="history-lead">${esc(heroLead)}</p>
        </header>
        <p class="history-empty">${esc(copy.emptyMessage)}</p>
      </div>
    `;
    return () => {};
  }

  const tocItemsHtml = chapters
    .map((chapter, index) => {
      const rawId = String(chapter.id ?? `chapter-${index + 1}`);
      const period = loc(chapter.period, lang);
      const title = loc(chapter.title, lang);
      const href = `#history/${encodeURIComponent(rawId)}`;
      return `
        <li class="history-toc-item">
          <a
            class="history-toc-link"
            href="${esc(href)}"
            data-chapter-id="${esc(rawId)}"
          >
            ${period ? `<span class="history-toc-period">${esc(period)}</span>` : ""}
            <span class="history-toc-title">${esc(title)}</span>
          </a>
        </li>
      `;
    })
    .join("");

  const chaptersHtml = chapters
    .map((chapter, index) =>
      renderChapter(chapter, index, entityMap, lang, copy)
    )
    .join("");

  container.innerHTML = `
    <div class="history-view">
      <header class="history-hero">
        <p class="history-eyebrow">${esc(eyebrow)}</p>
        <h1 class="history-title">${esc(heroTitle)}</h1>
        <p class="history-lead">${esc(heroLead)}</p>
        <div class="history-divider" aria-hidden="true">
          <span class="history-divider-rule"></span>
          <span class="history-divider-seal"></span>
          <span class="history-divider-rule"></span>
        </div>
        <div class="history-meta-line">${esc(metaLine)}</div>
      </header>

      <div class="history-layout">
        <aside class="history-toc" aria-label="${esc(copy.tocAriaLabel)}">
          <div class="history-toc-inner">
            <div class="history-toc-label">${esc(copy.tocLabel)}</div>
            <nav aria-label="${esc(copy.tocAriaLabel)}">
              <ol class="history-toc-list">
                ${tocItemsHtml}
              </ol>
            </nav>
          </div>
        </aside>

        <div class="history-article" role="region" aria-label="${esc(copy.articleAriaLabel)}">
          ${chaptersHtml}
        </div>
      </div>

      <section class="history-contribute-bar" aria-labelledby="history-contribute-title">
        <div class="history-contribute-copy">
          <div class="history-contribute-eyebrow">${esc(copy.contributeEyebrow)}</div>
          <h2 class="history-contribute-title" id="history-contribute-title">${esc(copy.contributeTitle)}</h2>
          <p class="history-contribute-body">${esc(copy.contributeBody)}</p>
        </div>
        <button type="button" class="btn btn-primary btn-sm history-contribute-btn">
          ${esc(copy.contributeBtn)}
        </button>
      </section>
    </div>
  `;

  const tocLinks = Array.from(container.querySelectorAll(".history-toc-link"));
  const chapterEls = Array.from(container.querySelectorAll(".history-chapter"));

  function setActiveChapter(chapterId) {
    if (!chapterId) return;
    for (const link of tocLinks) {
      const isMatch = link.dataset.chapterId === chapterId;
      link.classList.toggle("is-active", isMatch);
      if (isMatch) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    }
  }

  function findChapterEl(chapterId) {
    return chapterEls.find((el) => el.dataset.chapterId === chapterId) || null;
  }

  const initialId =
    (activeChapterId && findChapterEl(activeChapterId)?.dataset.chapterId) ||
    chapterEls[0]?.dataset.chapterId ||
    "";
  setActiveChapter(initialId);

  let highlightTimer = null;

  function handleContainerClick(event) {
    const tocLink = event.target.closest(".history-toc-link");
    if (tocLink && container.contains(tocLink)) {
      const chapterId = tocLink.dataset.chapterId;
      const targetEl = findChapterEl(chapterId);
      if (targetEl) {
        event.preventDefault();
        setActiveChapter(chapterId);
        const nextHash = `#history/${encodeURIComponent(chapterId)}`;
        if (window.location.hash !== nextHash && window.history?.replaceState) {
          window.history.replaceState(null, "", nextHash);
        }
        targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      return;
    }

    const citeRef = event.target.closest(".history-cite-ref");
    if (citeRef && container.contains(citeRef)) {
      const targetId = citeRef.dataset.citeTarget;
      const targetEl = targetId ? document.getElementById(targetId) : null;
      if (targetEl) {
        event.preventDefault();
        targetEl.scrollIntoView({ behavior: "smooth", block: "center" });
        container
          .querySelectorAll(".history-citation-item.is-highlighted")
          .forEach((el) => el.classList.remove("is-highlighted"));
        targetEl.classList.add("is-highlighted");
        clearTimeout(highlightTimer);
        highlightTimer = setTimeout(() => {
          targetEl.classList.remove("is-highlighted");
        }, 2200);
      }
      return;
    }

    const relatedBtn = event.target.closest(".history-related-btn");
    if (relatedBtn && container.contains(relatedBtn)) {
      const entityId = relatedBtn.dataset.entityId;
      if (entityId && onOpenEntity) {
        onOpenEntity(entityId);
      }
      return;
    }

    const contributeBtn = event.target.closest(".history-contribute-btn");
    if (contributeBtn && container.contains(contributeBtn)) {
      if (onSuggestHistory) {
        onSuggestHistory();
      }
    }
  }

  container.addEventListener("click", handleContainerClick);

  let observer = null;
  if (typeof IntersectionObserver === "function" && chapterEls.length > 0) {
    const visibleRatios = new Map();
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.dataset.chapterId;
          if (!id) continue;
          if (entry.isIntersecting) {
            visibleRatios.set(id, entry.intersectionRatio);
          } else {
            visibleRatios.delete(id);
          }
        }
        if (visibleRatios.size > 0) {
          // Pick the first intersecting chapter in document order for natural reading flow
          const firstVisible = chapterEls.find((el) =>
            visibleRatios.has(el.dataset.chapterId)
          );
          if (firstVisible) {
            setActiveChapter(firstVisible.dataset.chapterId);
          }
        }
      },
      {
        rootMargin: "-12% 0px -65% 0px",
        threshold: [0, 0.1, 0.25, 0.5]
      }
    );

    for (const el of chapterEls) {
      observer.observe(el);
    }
  }

  let rafId = null;
  if (activeChapterId) {
    const targetEl = findChapterEl(activeChapterId);
    if (targetEl) {
      rafId = requestAnimationFrame(() => {
        targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }

  const cleanup = () => {
    container.removeEventListener("click", handleContainerClick);
    if (observer) {
      observer.disconnect();
      observer = null;
    }
    if (highlightTimer) {
      clearTimeout(highlightTimer);
      highlightTimer = null;
    }
    if (rafId != null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  cleanupRegistry.set(container, cleanup);
  return cleanup;
}
