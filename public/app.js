const I18N = {
  en: {
    heroLead: "Search public statements, votes and company records in English, Chinese or Korean. Open a profile to check the source.",
    searchPlaceholder: "Find people, brands or bills",
    secActions: "SHARE & TAKE ACTION",
    filterContext: "Community Context",
    sourceArchive: "Find Wayback captures ↗",
    submitSuccessLocal: "Draft only. No review queue is connected. Copy the draft to keep it.",
    donationsPending: "Donations are not open yet.",
    standard: "01 · SOURCES",
    extension: "02 · OPEN DATA",
    independent: "03 · FUNDING",
    funding: "FUNDING",
    submitFailed: "Could not confirm receipt. Your draft is still here.",
    challengeError: "Complete verification or reopen the form to retry.",
    invalidFields: "Check the date, fields and source URL.",
    factHint: "Include the action, date or vote count",
    interestHint: "Bill, organization or brand",
    correction: "Correction",
    close: "Close",
    clear: "Clear search",
    brandSub: "Public Archive",
    navDonate: "Support",
    navSubmit: "+ Submit Record",
    eyebrow: "INDEPENDENT PUBLIC ARCHIVE · PRIMARY SOURCES ONLY",
    heroTitle: "Remember who stood up.<br />Know where your support goes.",
    filterAll: "All",
    filterSupport: "Standing Up & Allies",
    filterWatch: "Accountability & Bills",
    catAll: "Everything",
    catPerson: "People",
    catPolitician: "Lawmakers & Bills",
    catBrand: "Brands & Orgs",
    emptyTitle: "No matching records yet.",
    emptyDesc: "Public memory grows with community contributions. If you have a primary source, you can submit it for verification.",
    emptySubmit: "+ Submit a Record",
    p1Title: "Facts & Primary Sources Only",
    p1Body: "Every entry links directly to official votes, public statements, court filings, or archived journalism—no sensational labels, just verifiable public record.",
    p2Title: "Open Data for Future Shopping Extension",
    p2Body: "This archive publishes an open, structured JSON feed so a lightweight Chrome extension can quietly surface verified brand & endorsement context while you browse.",
    p3Title: "Community-Sustained Memory",
    p3Body: "An independent archive. You can help by sharing a primary source or requesting a correction.",
    p3Action: "Support the archive →",
    footerNote: "For Asian Memory — Open factual archive. Spot an error? Every profile includes a correction & right-of-reply link.",
    submitTag: "COMMUNITY SUBMISSION",
    submitTitle: "Record Who Spoke Up or Acted",
    submitSub: "All submissions require a primary source URL and go through factual verification before publishing.",
    fieldName: "Person, Lawmaker, or Brand",
    fieldCategory: "Category",
    fieldStance: "Record Type",
    fieldDate: "Date (YYYY-MM-DD or YYYY-MM)",
    fieldFact: "Factual Summary / Exact Quote",
    fieldSource: "Primary Source URL",
    fieldInterest: "Related Brand / Bill / Organization (Optional)",
    submitGuard: "Reviewed before publishing · Primary source required",
    submitAction: "Submit for Verification",
    donateTitle: "Keep Asian Memory Independent",
    donateBody: "This archive is free, ad-free, and open-data. Donations cover AI-assisted fact extraction, web archiving, and domain/infrastructure maintenance.",
    donateCost1: "Cloudflare Pages & Workers",
    donateCost2: "AI Verification & Translation",
    donateCost3: "Domain & Link Archiving",
    recordsCount: (n) => `${n} archived ${n === 1 ? "profile" : "profiles"}`,
    updatedLabel: (d) => `Updated ${d}`,
    secTimeline: "VERIFIED PUBLIC RECORD",
    secInterest: "INTEREST & AFFILIATION LINKS",
    btnShareCard: "Download Fact Card (PNG)",
    btnCopyLink: "Copy Profile Link",
    sourcePrimary: "Primary Source ↗",
    correctionText: "See an inaccuracy or missing context?",
    correctionBtn: "Correction or reply →",
    toastCopied: "Copied to clipboard",
    toastCardSaved: "Archival Fact Card PNG downloaded",
    contributorBrief: "Research brief",
    submitDuplicate: "A matching lead is already in the review queue.",
    leadFact: "Who did what?",
    leadEmail: "Contact email (optional, private)",
    submitSuccessApi: "Submission received for verification. Thank you for contributing to public memory.",
    copyJson: "Copy JSON Draft",
    prompts: ["Jimmy Wong", "BTS", "S.937", "SB 264", "TAAF", "Dolce & Gabbana"],
    stanceLabels: { support: "Standing Up & Ally", context: "Community Context", watch: "Accountability & Watch" },
    catLabels: { person: "PERSON", politician: "LAWMAKER / BILL", brand: "BRAND / ORG" }
  },
  zh: {
    heroLead: "用中、英、韩文检索公开发言、法案表决与企业记录。打开档案即可查阅原始出处。",
    searchPlaceholder: "搜索人物、品牌或法案",
    secActions: "分享与行动",
    filterContext: "社区背景",
    sourceArchive: "查找网页快照 ↗",
    submitSuccessLocal: "仅生成草稿，尚未连接审核队列。请复制草稿保存。",
    donationsPending: "暂未开放捐款。",
    standard: "01 · 出处",
    extension: "02 · 开放数据",
    independent: "03 · 经费",
    funding: "维护经费",
    submitFailed: "无法确认投稿已送达，草稿已保留。",
    challengeError: "请完成验证，或重新打开表单重试。",
    invalidFields: "请检查日期、必填项和出处链接。",
    factHint: "请填写可核实的行动、日期或票数",
    interestHint: "法案、机构或品牌",
    correction: "纠错或回应",
    close: "关闭",
    clear: "清空搜索",
    brandSub: "亚裔公共记忆档案",
    navDonate: "支持维护",
    navSubmit: "+ 记录事实",
    eyebrow: "独立公共档案 · 仅收录一手事实与出处",
    heroTitle: "记住谁曾站出来。<br />看清你的支持流向何方。",
    filterAll: "全部",
    filterSupport: "声援与盟友",
    filterWatch: "事实监督与法案",
    catAll: "全部分类",
    catPerson: "人物",
    catPolitician: "议员与法案",
    catBrand: "品牌与机构",
    emptyTitle: "暂未收录匹配记录。",
    emptyDesc: "公共记忆需要社区共同维护。如果你掌握一手出处，欢迎提交以供核验入库。",
    emptySubmit: "+ 提交一条事实记录",
    p1Title: "只呈现事实与一手出处",
    p1Body: "每条记录均附带官方投票记录、公开声明、法院文件或新闻存档链接——不做情绪化贴标签，只留存可核验的公共事实。",
    p2Title: "为未来 Chrome 购物插件预留开放数据",
    p2Body: "本档案直接发布结构化开放 JSON 接口，未来轻量级 Chrome 插件可在购物或浏览新闻时，安静提示品牌关联与历史记录。",
    p3Title: "独立档案 · 社区共同维护",
    p3Body: "这是一个独立档案。你可以通过提供一手来源或申请更正，帮助维护档案。",
    p3Action: "了解维护成本与捐助 →",
    footerNote: "For Asian Memory — 开放事实档案。发现错漏？每份档案均提供纠错与补充入口。",
    submitTag: "社区共建记录",
    submitTitle: "记录谁发声了，或做了什么",
    submitSub: "所有投稿均需附带一手出处链接，经事实核验后才会公开显示。",
    fieldName: "人物、议员或品牌名称",
    fieldCategory: "所属分类",
    fieldStance: "记录类型",
    fieldDate: "发生日期（YYYY-MM-DD 或 YYYY-MM）",
    fieldFact: "事实摘要 / 原话记录",
    fieldSource: "一手出处链接 (URL)",
    fieldInterest: "关联利益链：品牌 / 法案 / 机构（选填）",
    submitGuard: "先审后发 · 需提供一手信源",
    submitAction: "提交核验",
    donateTitle: "让亚裔公共记忆保持独立",
    donateBody: "本页面免费、无广告、数据开放。自愿捐助仅用于覆盖 AI 辅助核验、三语整理、网页存档与域名维护成本。",
    donateCost1: "Cloudflare Pages & Workers 托管",
    donateCost2: "AI 核验与多语种整理",
    donateCost3: "域名与网页快照存档",
    recordsCount: (n) => `共收录 ${n} 份档案`,
    updatedLabel: (d) => `更新于 ${d}`,
    secTimeline: "可核验公共记录",
    secInterest: "利益链条与关联机构 / 法案",
    btnShareCard: "生成事实分享卡 (PNG)",
    btnCopyLink: "复制档案链接",
    sourcePrimary: "一手出处 ↗",
    correctionText: "发现事实偏差或缺少后续进展？",
    correctionBtn: "纠错或回应 →",
    toastCopied: "已复制到剪贴板",
    toastCardSaved: "已下载高清事实分享卡 PNG",
    contributorBrief: "研究提示词",
    submitDuplicate: "相同的线索已经在核验队列中。",
    leadFact: "谁做了什么？",
    leadEmail: "联系邮箱（选填，不公开）",
    submitSuccessApi: "投稿已收到，将进入核验队列。感谢你共同维护公共记忆。",
    copyJson: "复制 JSON 草稿",
    prompts: ["Jimmy Wong", "BTS", "S.937", "SB 264", "TAAF", "杜嘉班纳"],
    stanceLabels: { support: "声援与盟友", context: "社区语境", watch: "事实监督" },
    catLabels: { person: "人物", politician: "议员 / 法案", brand: "品牌 / 机构" }
  },
  ko: {
    heroLead: "영어, 중국어, 한국어로 공개 발언과 표결, 기업 기록을 검색하세요. 프로필에서 원문을 확인할 수 있습니다.",
    searchPlaceholder: "인물, 브랜드, 법안 검색",
    secActions: "공유 및 참여",
    filterContext: "커뮤니티 맥락",
    sourceArchive: "웹 보관본 찾기 ↗",
    submitSuccessLocal: "검토 대기열이 연결되지 않아 초안만 만들었습니다. 복사해서 보관해 주세요.",
    donationsPending: "아직 후원을 받지 않습니다.",
    standard: "01 · 출처",
    extension: "02 · 공개 데이터",
    independent: "03 · 운영 비용",
    funding: "운영 비용",
    submitFailed: "접수를 확인하지 못했습니다. 초안은 유지됩니다.",
    challengeError: "인증을 완료하거나 양식을 다시 열어 주세요.",
    invalidFields: "날짜, 필수 항목, 출처 주소를 확인하세요.",
    factHint: "확인할 수 있는 행동, 날짜나 표 수를 적어 주세요",
    interestHint: "법안, 기관 또는 브랜드",
    correction: "정정 및 반론",
    close: "닫기",
    clear: "검색어 지우기",
    brandSub: "공공 기억 아카이브",
    navDonate: "후원",
    navSubmit: "+ 기록 제보",
    eyebrow: "독립 공개 아카이브 · 1차 출처 기반",
    heroTitle: "목소리를 낸 이들을 기억하세요.<br />지지가 닿는 곳을 확인하세요.",
    filterAll: "전체",
    filterSupport: "연대와 지지",
    filterWatch: "책임 추적 · 법안",
    catAll: "모든 분류",
    catPerson: "인물",
    catPolitician: "정치인 · 법안",
    catBrand: "브랜드 · 기관",
    emptyTitle: "일치하는 기록이 아직 없습니다.",
    emptyDesc: "공공 아카이브는 커뮤니티의 제보로 성장합니다. 1차 출처가 있다면 검증을 위해 제출해 주세요.",
    emptySubmit: "+ 새 기록 제보하기",
    p1Title: "사실과 1차 출처만 기록합니다",
    p1Body: "모든 항목은 공식 표결 기록, 공개 성명, 법원 문서, 아카이브 보도에 직접 연결됩니다. 감정적 낙인 대신 검증 가능한 사실만 남깁니다.",
    p2Title: "향후 Chrome 확장 프로그램용 오픈 데이터",
    p2Body: "구조화된 공개 JSON 피드를 제공해 향후 쇼핑·뉴스 브라우징 중 브랜드와 인물 연결 정보를 조용히 안내하는 Chrome 확장 프로그램으로 확장할 수 있습니다.",
    p3Title: "독립 아카이브 · 커뮤니티 참여",
    p3Body: "독립 아카이브입니다. 1차 출처를 공유하거나 정정을 요청해 함께할 수 있습니다.",
    p3Action: "운영 비용 및 후원 보기 →",
    footerNote: "For Asian Memory — 개방형 사실 아카이브. 오류가 있나요? 모든 프로필에서 정정 및 반론을 요청할 수 있습니다.",
    submitTag: "커뮤니티 제보",
    submitTitle: "누가 말하고 행동했는지 기록하기",
    submitSub: "모든 제보는 1차 출처 URL이 필요하며, 사실 확인을 거쳐 게시됩니다.",
    fieldName: "인물, 정치인 또는 브랜드명",
    fieldCategory: "분류",
    fieldStance: "기록 유형",
    fieldDate: "날짜 (YYYY-MM-DD 또는 YYYY-MM)",
    fieldFact: "사실 요약 / 원문 인용",
    fieldSource: "1차 출처 URL",
    fieldInterest: "연관 브랜드 / 법안 / 기관 (선택)",
    submitGuard: "검토 후 게시 · 1차 출처 필수",
    submitAction: "검증 요청 제출",
    donateTitle: "아카이브의 독립성을 지켜주세요",
    donateBody: "무료·무광고·오픈 데이터로 운영됩니다. 후원금은 AI 보조 사실 정리, 다국어 번역, 웹 아카이빙 및 인프라 유지에만 쓰입니다.",
    donateCost1: "Cloudflare Pages & Workers",
    donateCost2: "AI 검증 및 다국어 정리",
    donateCost3: "도메인 및 링크 아카이빙",
    recordsCount: (n) => `총 ${n}개 프로필`,
    updatedLabel: (d) => `업데이트 ${d}`,
    secTimeline: "검증된 공공 기록",
    secInterest: "이해관계 및 연관 법안 / 브랜드",
    btnShareCard: "팩트 카드 저장 (PNG)",
    btnCopyLink: "프로필 링크 복사",
    sourcePrimary: "1차 출처 ↗",
    correctionText: "잘못된 정보나 누락된 맥락이 있나요?",
    correctionBtn: "정정 및 반론 →",
    toastCopied: "클립보드에 복사되었습니다",
    toastCardSaved: "팩트 카드 PNG가 저장되었습니다",
    contributorBrief: "자료 조사 안내",
    submitDuplicate: "같은 제보가 이미 검토 대기 중입니다.",
    leadFact: "누가 무엇을 했나요?",
    leadEmail: "이메일 (선택, 비공개)",
    submitSuccessApi: "제보가 접수되었습니다. 사실 검증 후 반영됩니다.",
    copyJson: "JSON 초안 복사",
    prompts: ["Jimmy Wong", "BTS", "S.937", "SB 264", "TAAF", "돌체앤가바나"],
    stanceLabels: { support: "연대와 지지", context: "커뮤니티 맥락", watch: "책임 추적" },
    catLabels: { person: "인물", politician: "정치인 / 법안", brand: "브랜드 / 기관" }
  }
};

const state = {
  lang: detectInitialLang(),
  data: null,
  query: "",
  stance: "all",
  category: "all",
  activeEntityId: null
};

function detectInitialLang() {
  const saved = localStorage.getItem("fam_lang");
  if (saved && I18N[saved]) return saved;
  const nav = (navigator.language || "en").toLowerCase();
  if (nav.startsWith("zh")) return "zh";
  if (nav.startsWith("ko")) return "ko";
  return "en";
}

function t(key) {
  return I18N[state.lang][key] ?? I18N.en[key] ?? key;
}

function loc(obj) {
  if (!obj) return "";
  if (typeof obj === "string") return obj;
  return obj[state.lang] || obj.en || Object.values(obj)[0] || "";
}

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => { el.hidden = true; }, 2600);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(t("toastCopied"));
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
    showToast(t("toastCopied"));
  }
}

function applyTranslations() {
  document.getElementById("toast").hidden = true;
  document.documentElement.lang = state.lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    const val = t(key);
    if (typeof val === "string") {
      if (key === "heroTitle") el.innerHTML = val;
      else el.textContent = val;
    }
  });
  const input = document.getElementById("searchInput");
  input.placeholder = t("searchPlaceholder");
  input.setAttribute("aria-label", input.placeholder);
  document.getElementById("clearSearchBtn").setAttribute("aria-label", t("clear"));
  document.querySelectorAll(".icon-btn").forEach(b => b.setAttribute("aria-label", t("close")));
  const fields = document.getElementById("submitForm").elements;
  fields.fact.placeholder = t("factHint");

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.lang === state.lang);
    btn.setAttribute("aria-pressed", String(btn.dataset.lang === state.lang));
  });

  renderGrid();
  if (state.activeEntityId) {
    const ent = state.data?.entities.find((e) => e.id === state.activeEntityId);
    if (ent) renderDrawer(ent);
  }
}

function matchesSearch(entity, q) {
  if (!q) return true;
  const needle = q.normalize("NFKC").trim().toLowerCase();
  if (!needle) return true;
  const hay = [
    ...Object.values(entity.names || {}),
    ...Object.values(entity.roles || {}),
    ...Object.values(entity.summary || {}),
    ...(entity.keywords || []),
    ...(entity.interestLinks || []).flatMap((l) => [...(l.domains || []), ...Object.values(l.label || {}), ...Object.values(l.detail || {})]),
    ...(entity.records || []).flatMap((r) => [r.date, r.sourceName, ...Object.values(r.title || {}), ...Object.values(r.fact || {})])
  ].join(" ").normalize("NFKC").toLowerCase();
  return needle.split(/\s+/).every((part) => hay.includes(part));
}

const portraits = {
  "daniel-dae-kim": {
    src: "./media/daniel-dae-kim.jpg",
    source: "https://commons.wikimedia.org/wiki/File:DanielDaeKim-byPhilipRomano.jpg",
    credit: "Philip Romano · CC BY 4.0 · resized and displayed cropped"
  }
};
function personPortrait(e) {
  if (e.category !== "person" && !portraits[e.id]) return "";
  const name = loc(e.names) || "";
  const latin = e.names?.en || name;
  const initials = latin.trim().split(/\s+/).slice(0,2).map(part => Array.from(part)[0]).join("").toUpperCase();
  const portrait = portraits[e.id];
  return `<span class="person-portrait" aria-hidden="true">${esc(initials)}${portrait ? `<img src="${esc(portrait.src)}" alt="" width="64" height="64" loading="lazy">` : ""}</span>`;
}
function portraitCredit(e) {
  const p = portraits[e.id];
  return p ? `<a class="portrait-credit" href="${esc(p.source)}" target="_blank" rel="noopener">${esc(p.credit)}</a> <a class="portrait-credit" href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>` : "";
}

function renderGrid() {
  if (!state.data) return;
  const grid = document.getElementById("entityGrid");
  const empty = document.getElementById("emptyState");
  const countEl = document.getElementById("resultCount");
  const updEl = document.getElementById("archiveUpdated");

  document.querySelectorAll("[data-cat], [data-stance]").forEach(b => b.setAttribute("aria-pressed", String(b.classList.contains("active"))));
  const filtered = state.data.entities.filter((e) => {
    if (state.stance !== "all" && e.stance !== state.stance) return false;
    if (state.category !== "all" && e.category !== state.category) return false;
    return matchesSearch(e, state.query);
  });

  countEl.textContent = t("recordsCount")(filtered.length);
  updEl.textContent = t("updatedLabel")(state.data.updatedAt);

  if (filtered.length === 0) {
    grid.innerHTML = "";
    empty.hidden = false;
    return;
  }
  empty.hidden = true;

  const stanceLabels = t("stanceLabels");
  const catLabels = t("catLabels");

  grid.innerHTML = filtered.map((e) => {
    const record = e.records?.[0];
    const linkText = record ? [record.date, record.sourceName].filter(Boolean).join(" · ") : "";
    return `
      <article class="card" tabindex="0" role="button" data-entity-id="${esc(e.id)}">
        <div>
          <div class="card-top">
            <span class="badge badge-${esc(e.stance)}">${esc(stanceLabels[e.stance] || e.stance)}</span>
            <span class="cat-pill">${esc(catLabels[e.category] || e.category)}</span>
          </div>
          <div class="person-heading">${personPortrait(e)}<div><h3 class="card-name">${esc(loc(e.names))}</h3>
          <p class="card-role">${esc(loc(e.roles))}</p></div></div>
          <p class="card-summary">${esc(record ? loc(record.fact) : loc(e.summary))}</p>
        </div>
        <div class="card-footer">
          <span class="link-preview">${esc(linkText)}</span>
          <span class="card-arrow" aria-hidden="true">&rarr;</span>
        </div>
      </article>
    `;
  }).join("");

  grid.querySelectorAll(".card").forEach((card) => {
    const open = () => openEntity(card.dataset.entityId);
    card.addEventListener("click", open);
    card.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); open(); }
    });
  });
}

function openEntity(id) {
  const ent = state.data?.entities.find((e) => e.id === id);
  if (!ent) return;
  state.activeEntityId = id;
  if (location.hash !== `#entity/${id}`) {
    history.replaceState(null, "", `#entity/${id}`);
  }
  renderDrawer(ent);
  document.getElementById("detailOverlay").hidden = false;
  document.getElementById("drawerBody").scrollTop = 0;
  document.getElementById("closeDetailBtn").focus({ preventScroll:true });
  document.body.style.overflow = "hidden";
}

function closeEntity() {
  const previousId = state.activeEntityId;
  state.activeEntityId = null;
  document.getElementById("detailOverlay").hidden = true;
  document.getElementById("toast").hidden = true;
  document.body.style.overflow = "";
  if (previousId) document.querySelector(`[data-entity-id="${previousId}"]`)?.focus({ preventScroll: true });
  if (location.hash.startsWith("#entity/")) {
    history.replaceState(null, "", location.pathname + location.search);
  }
}

function renderDrawer(e) {
  const stanceLabels = t("stanceLabels");
  const catLabels = t("catLabels");

  document.getElementById("drawerBadges").innerHTML = `
    <span class="badge badge-${esc(e.stance)}">${esc(stanceLabels[e.stance] || e.stance)}</span>
    <span class="cat-pill">${esc(catLabels[e.category] || e.category)}</span>
  `;

  const recordsHtml = (e.records || []).map((r) => `
    <div class="record-item">
      <div class="record-date">${esc(r.date)} · ${esc(r.sourceName)}</div>
      <h5 class="record-title">${esc(loc(r.title))}</h5>
      <p class="record-fact">${esc(loc(r.fact))}</p>
      <div class="record-sources">
        <a class="source-link" href="${esc(r.sourceUrl)}" target="_blank" rel="noopener">${esc(t("sourcePrimary"))}</a>
        ${r.archiveUrl ? `<a class="source-link" href="${esc(r.archiveUrl)}" target="_blank" rel="noopener">${esc(t("sourceArchive"))}</a>` : ""}
      </div>
    </div>
  `).join("");

  const linksHtml = (e.interestLinks || []).map((l) => `
    <a class="interest-card" href="${esc(l.url)}" target="_blank" rel="noopener">
      <div>
        <div class="interest-label">${esc(loc(l.label))}</div>
        <div class="interest-detail">${esc(loc(l.detail))}</div>
      </div>
      <span class="card-arrow">↗</span>
    </a>
  `).join("");

  const actionsHtml = (e.actions || []).map((a, idx) => {
    if (a.kind === "copy_message") {
      return `<button type="button" class="btn btn-primary btn-sm" data-copy-idx="${idx}">${esc(loc(a.label))}</button>`;
    }
    return `<a class="btn btn-ghost btn-sm" href="${esc(a.url)}" target="_blank" rel="noopener">${esc(loc(a.label))} ↗</a>`;
  }).join("");

  const body = document.getElementById("drawerBody");
  body.innerHTML = `
    <div class="person-heading">${personPortrait(e)}<div><h2 id="drawerTitle" class="drawer-title">${esc(loc(e.names))}</h2>
    <p class="drawer-role">${esc(loc(e.roles))}</p></div></div>
    ${portraitCredit(e)}

    <div class="drawer-section">
      <h4>${esc(t("secTimeline"))}</h4>
      ${recordsHtml}
    </div>

    <div class="drawer-section">
      <h4>${esc(t("secInterest"))}</h4>
      <div class="interest-list">${linksHtml}</div>
    </div>

    <div class="drawer-section">
      <h4>${esc(t("secActions"))}</h4>
      <div class="actions-stack">
        ${actionsHtml}
        <button type="button" class="btn btn-ghost btn-sm" id="downloadCardBtn">${esc(t("btnShareCard"))}</button>
        <button type="button" class="btn btn-ghost btn-sm" id="copyProfileLinkBtn">${esc(t("btnCopyLink"))}</button>
      </div>
    </div>

    <div class="correction-bar">
      <span>${esc(t("correctionText"))}</span>
      <button type="button" class="inline-link btn-link" id="requestCorrectionBtn">${esc(t("correctionBtn"))}</button>
    </div>
  `;

  body.querySelectorAll("[data-copy-idx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const act = e.actions[Number(btn.dataset.copyIdx)];
      copyText(loc(act.template));
    });
  });

  document.getElementById("copyProfileLinkBtn").addEventListener("click", () => {
    copyText(`${location.origin}${location.pathname}#entity/${e.id}`);
  });

  document.getElementById("downloadCardBtn").addEventListener("click", () => {
    generateFactCardPng(e);
  });

  document.getElementById("requestCorrectionBtn").addEventListener("click", () => {
    closeEntity();
    openModal("submitOverlay");
    const factInput = document.querySelector('#submitForm textarea[name="fact"]');
    factInput.form.dataset.correctionFor = e.id;
    factInput.value = `[${t("correction")}] ${loc(e.names)}: `;
    factInput.focus();

  });
}

function linesFor(ctx, text, width) {
  const tokens = Array.from(new Intl.Segmenter(state.lang, {granularity:"word"}).segment(text), x => x.segment);
  const units = [];
  for (const token of tokens) {
    if (units.length && (/^[，。！？、：；.,!?;:）)」”’》]/u.test(token) || /[（(「“‘《]$/u.test(units.at(-1)))) {
      units[units.length-1] += token;
    } else units.push(token);
  }
  const lines = [];
  let line = "";
  for (const unit of units) {
    if (line && ctx.measureText(line + unit).width > width) {
      lines.push(line.trimEnd());
      line = "";
    }
    line += line ? unit : unit.trimStart();
  }
  if (line) lines.push(line);
  return lines;
}

function generateFactCardPng(e) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 630;
  canvas.lang = state.lang;
  const ctx = canvas.getContext("2d");
  const accent = { support:"#1B634B", context:"#855411", watch:"#96362B" }[e.stance];
  const cjk = state.lang === "ko"
    ? '"Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR"'
    : '"PingFang SC", "Microsoft YaHei", "Noto Sans SC"';
  const sans = 'Arial, ' + cjk + ', sans-serif';
  const serif = 'Georgia, ' + cjk + ', serif';
  const rec = e.records[0];

  function block(text, y, size, height, lines, color, weight=400, family=sans) {
    let rows;
    do {
      ctx.font = `${weight} ${size--}px ${family}`;
      rows = linesFor(ctx, text, 1056);
    } while (rows.length > lines && size >= 18);
    if (rows.length > 1 && rows.length <= lines) {
      const target = ctx.measureText(text).width / rows.length;
      for (let width = target; width < 1056; width += 16) {
        const balanced = linesFor(ctx, text, width);
        if (balanced.length === rows.length) {
          rows = balanced;
          break;
        }
      }
    }
    ctx.fillStyle = color;
    rows.slice(0,lines).forEach((row,i) => {
      if (i === lines - 1 && rows.length > lines) row += "…";
      ctx.fillText(row,72,y+i*height,1056);
    });
  }

  ctx.fillStyle = "#FAF9F6";
  ctx.fillRect(0,0,1200,630);
  ctx.fillStyle = accent;
  ctx.fillRect(0,0,1200,12);
  block("For Asian Memory",84,32,0,1,"#171717",600,serif);
  ctx.textAlign = "right";
  ctx.fillStyle = accent;
  ctx.font = "600 24px " + sans;
  ctx.fillText(t("stanceLabels")[e.stance],1128,84);
  ctx.textAlign = "left";
  block(loc(e.names),170,48,0,1,"#171717",600,serif);
  block(loc(e.roles),216,24,0,1,"#57534E");
  ctx.fillStyle = "#D6D2C9";
  for (const y of [248,490]) ctx.fillRect(72,y,1056,2);
  block(loc(rec.fact),305,32,48,4,"#292524");
  block(rec.date+"   /   "+rec.sourceName,544,24,0,1,accent,600);
  block(new URL(rec.sourceUrl).hostname+"   ·   #entity/"+e.id,586,21,0,1,"#57534E");
  const a = document.createElement("a");
  a.download = `asian-memory-${e.id}-${state.lang}.png`;
  a.href = canvas.toDataURL("image/png");
  a.click();
  showToast(t("toastCardSaved"));
}

let widgetId;
let loadingChallenge;
function loadTurnstile() {
  if (window.turnstile) return Promise.resolve();
  if (!loadingChallenge) loadingChallenge = new Promise((resolve,reject) => {
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.onload = resolve;
    script.onerror = () => { loadingChallenge = null; reject(); };
    document.head.append(script);
  });
  return loadingChallenge;
}

let opening;
let sending = false;
async function prepareChallenge() {
  const ticket = Symbol();
  opening = ticket;
  const button = document.getElementById("submitBtn");
  const result = document.getElementById("submitResult");
  result.hidden = true;
  button.disabled = true;
  try {
    const res = await fetch("/api/submit", { cache: "no-store" });
    if (!res.ok) throw new Error();
    const { siteKey } = await res.json();
    if (opening !== ticket) return;
    if (!siteKey) throw new Error();
    await loadTurnstile();
    if (opening !== ticket) return;
    const disable = () => { button.disabled = true; };
    widgetId = turnstile.render("#challenge", {
      sitekey: siteKey, action: "submit", size: "flexible",
      language: state.lang === "zh" ? "zh-cn" : state.lang,
      callback: () => { button.disabled = sending; },
      "expired-callback": disable, "error-callback": disable
    });
  } catch {
    if (opening !== ticket) return;
    result.hidden = false;
    result.classList.add("error");
    result.textContent = t("challengeError");
  }
}

function openModal(id) {
  document.getElementById("toast").hidden = true;
  if (id === "submitOverlay" && !sending) prepareChallenge();
  document.getElementById(id).hidden = false;
  document.getElementById("openSubmitBtn").hidden = true;
  document.querySelector("#"+id+" .modal").scrollTop = 0;
  document.getElementById(id).querySelector(".icon-btn").focus();
  document.body.style.overflow = "hidden";
}

function closeModal(id) {
  if (id === "submitOverlay") {
    opening = null;
    if (widgetId !== undefined) turnstile.remove(widgetId);
    widgetId = undefined;
  }
  document.getElementById(id).hidden = true;
  document.body.style.overflow = "";
  const floatingSubmit = document.getElementById("openSubmitBtn");
  floatingSubmit.hidden = false;
  if (id === "submitOverlay") floatingSubmit.focus();
}

async function handleSubmitForm(ev) {
  ev.preventDefault();
  const button = document.getElementById("submitBtn");
  if (sending || button.disabled) return;
  sending = button.disabled = true;
  const form = ev.target;
  const fd = new FormData(form);
  const payload = {
    fact: fd.get("fact")?.toString().trim(),
    sourceUrl: fd.get("sourceUrl")?.toString().trim(),
    ...(fd.get("email")?.toString().trim() ? {email: fd.get("email").toString().trim()} : {}),
    ...(form.dataset.correctionFor ? {correctionFor: form.dataset.correctionFor} : {}),
    lang: state.lang,
    submittedAt: new Date().toISOString()
  };

  const resultBox = document.getElementById("submitResult");
  resultBox.hidden = true;
  let message = "submitFailed";
  const token = fd.get("cf-turnstile-response");
  try {
    const res = await fetch("/api/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(token ? {...payload, "cf-turnstile-response": token} : payload),
      signal: AbortSignal.timeout(20000)
    });
    const reply = await res.json();
    if (res.ok && reply.ok && reply.status === "pending_review" && reply.id) {
      message = "submitSuccessApi";
      form.reset();
    } else if (res.status === 409) message = "submitDuplicate";
    else if (res.status === 403) message = "challengeError";
    else if (res.status === 400) message = "invalidFields";
  } catch {
    message = "submitFailed";
  } finally {
    sending = false;
    if (widgetId !== undefined) turnstile.reset(widgetId);
    else button.disabled = false;
  }
  resultBox.classList.toggle("error", !message.startsWith("submitSuccess"));
  const { email: _privateEmail, ...draft } = payload;
  const pretty = JSON.stringify(draft, null, 2);
  resultBox.hidden = false;
  resultBox.innerHTML = `
    <div>${esc(t(message))}</div>
    <pre>${esc(pretty)}</pre>
    <div style="margin-top:10px;">
      <button type="button" class="btn btn-ghost btn-sm" id="copyDraftJsonBtn">${esc(t("copyJson"))}</button>
    </div>
  `;
  document.getElementById("copyDraftJsonBtn").addEventListener("click", () => copyText(pretty));
  resultBox.scrollIntoView({block:"nearest"});
}

async function init() {
  // Language switcher
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.lang = btn.dataset.lang;
      localStorage.setItem("fam_lang", state.lang);
      applyTranslations();
    });
  });

  // Search
  const searchInput = document.getElementById("searchInput");
  const clearBtn = document.getElementById("clearSearchBtn");
  searchInput.addEventListener("input", () => {
    state.query = searchInput.value;
    clearBtn.hidden = !state.query;
    renderGrid();
  });
  clearBtn.addEventListener("click", () => {
    searchInput.value = "";
    state.query = "";
    clearBtn.hidden = true;
    searchInput.focus();
    renderGrid();
  });

  // Stance & category filters
  document.querySelectorAll("[data-stance]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.stance = btn.dataset.stance;
      document.querySelectorAll("[data-stance]").forEach((b) => b.classList.toggle("active", b === btn));
      renderGrid();
    });
  });
  document.querySelectorAll("[data-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.category = btn.dataset.cat;
      document.querySelectorAll("[data-cat]").forEach((b) => b.classList.toggle("active", b === btn));
      renderGrid();
    });
  });

  // Drawers & Modals
  document.getElementById("closeDetailBtn").addEventListener("click", closeEntity);
  document.getElementById("detailOverlay").addEventListener("click", (e) => {
    if (e.target.id === "detailOverlay") closeEntity();
  });

  document.getElementById("openSubmitBtn").addEventListener("click", () => {
    const form = document.getElementById("submitForm");
    if (form.dataset.correctionFor) form.reset();
    delete form.dataset.correctionFor;
    openModal("submitOverlay");
  });
  document.getElementById("emptySubmitBtn").addEventListener("click", () => openModal("submitOverlay"));
  document.getElementById("closeSubmitBtn").addEventListener("click", () => closeModal("submitOverlay"));
  document.getElementById("submitOverlay").addEventListener("click", (e) => {
    if (e.target.id === "submitOverlay") closeModal("submitOverlay");
  });

  document.getElementById("openDonateBtn").addEventListener("click", () => openModal("donateOverlay"));
  document.getElementById("footerDonateBtn").addEventListener("click", () => openModal("donateOverlay"));
  document.getElementById("closeDonateBtn").addEventListener("click", () => closeModal("donateOverlay"));
  document.getElementById("donateOverlay").addEventListener("click", (e) => {
    if (e.target.id === "donateOverlay") closeModal("donateOverlay");
  });

  document.getElementById("submitForm").addEventListener("submit", handleSubmitForm);

  // Keyboard shortcuts
  document.addEventListener("keydown", (ev) => {
    const active = document.querySelector(".overlay:not([hidden])");
    if (active && ev.key === "Tab") {
      const focusable = active.querySelectorAll("button:not(:disabled), a, input:not([type=hidden]), select, textarea, iframe");
      const first = focusable[0], last = focusable[focusable.length-1];
      if (document.activeElement === (ev.shiftKey ? first : last)) {
        ev.preventDefault();
        (ev.shiftKey ? last : first).focus();
      }
    }
    if (!active && ev.key === "/" && document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "TEXTAREA") {
      ev.preventDefault();
      searchInput.focus();
    } else if (ev.key === "Escape") {
      if (active?.id === "detailOverlay") closeEntity();
      else if (active) closeModal(active.id);
    }
  });

  // Load dataset
  const res = await fetch("./data/memory.json");
  state.data = await res.json();
  applyTranslations();

  window.addEventListener("hashchange", () => {
    if (location.hash.startsWith("#entity/")) openEntity(location.hash.slice(8));
    else if (state.activeEntityId) closeEntity();
  });
  // Deep link check
  if (location.hash.startsWith("#entity/")) {
    const id = location.hash.slice("#entity/".length);
    openEntity(id);
  }
}

init();
