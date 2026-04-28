const today = new Intl.DateTimeFormat("ko-KR", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
}).format(new Date());

const samples = {
  designGuide: `- 화면의 핵심 목적이 먼저 보이도록 정보 위계를 구성한다.
- PC는 넓은 그리드와 명확한 섹션 타이틀을 사용하고, Mobile은 1~2열 중심으로 스크롤 피로도를 줄인다.
- 기능 목록에 없는 세부 입력은 가장 가까운 UX 패턴으로 분류해 노출 조건, 상태값, 예외 케이스를 함께 작성한다.
- 이미지가 필요한 영역은 비율, 대체 이미지, 로딩 상태를 명시한다.`,
  toneGuide: `- 관리 경로 : 콜로소 BO > 페이지 구성 > 멤버십 메인 탭 > 메인배너에 등록된 순서에 따라 슬라이드 형태로 노출
- 노출 조건 : 유형이 '메인배너/멤버십 메인'이고 상태가 '정상'이며, 노출 기간이 유효한 데이터만 노출
- 노출 개수 : 최대 20개까지 노출

정렬
- 반영 시점 : 실시간 (데이터 변경 시 즉시 반영)
- 기본값(Default) : 최신순
- 최신순 : 센터 크리에이터 ID 내림차순
- 인기순 : 좋아요 합산 숫자 내림차순, 동일할 경우 포스트 ID 내림차순

큐레이션 슬라이드
- 루프(Loop) 미적용 : 리스트의 처음과 끝에서 무한 롤링되지 않음
- PC : 우측 상단 화살표 클릭 시 한 번에 4개 아이템 단위로 가로 스크롤 이동
- Mobile : 화살표 컨트롤러 없이 유저 터치 스와이프를 통한 Native 가로 스크롤 동작`,
  pages: [
    {
      title: "멤버십 메인",
      adminPath: "콜로소 BO > 페이지 구성 > 멤버십 메인 탭",
      pcUrl: "https://www.figma.com/pc-frame",
      mobileUrl: "https://www.figma.com/mobile-frame",
      designStructure: `메인배너
크리에이터 큐레이션
크리에이터 리스트
센터 크리에이터 카드`,
      featureList: `메인배너: 멤버십 혜택을 상단에서 슬라이드 형태로 노출
크리에이터 큐레이션: 추천 크리에이터 묶음을 섹션 단위로 노출
크리에이터 리스트: 전체 크리에이터를 카드 그리드로 제공하고 프로필 상세로 이동`,
      extraInput:
        "검색 결과 없음: 크리에이터 검색 결과가 없을 때 추천 크리에이터 3명을 노출하고, 사용자가 필터를 해제할 수 있는 버튼을 제공",
    },
    {
      title: "크리에이터 리스트",
      adminPath: "콜로소 BO > 페이지 구성 > 크리에이터 리스트 탭",
      pcUrl: "https://www.figma.com/creator-list-pc",
      mobileUrl: "https://www.figma.com/creator-list-mobile",
      designStructure: `필터 영역
정렬 드롭다운
크리에이터 카드
빈 결과 안내`,
      featureList: `필터 영역: 카테고리와 정렬 조건을 선택해 리스트를 갱신
크리에이터 카드: 프로필 이미지, 이름, 전문 분야, 태그, 팔로우/찜 상태 표시`,
      extraInput: "",
    },
  ],
};

const state = {
  pages: [],
};

const elements = {
  authoringPanel: document.querySelector(".authoring-panel"),
  designGuide: document.querySelector("#designGuide"),
  toneGuide: document.querySelector("#toneGuide"),
  surfaceType: document.querySelector("#surfaceType"),
  detailDepth: document.querySelector("#detailDepth"),
  pageRows: document.querySelector("#pageRows"),
  cards: document.querySelector("#cards"),
  summaryStrip: document.querySelector("#summaryStrip"),
  toast: document.querySelector("#toast"),
  imageToggle: document.querySelector("#imageToggle"),
  imageDialog: document.querySelector("#imageDialog"),
};

function init() {
  restoreSample(true);
  document.querySelector("#generate").addEventListener("click", generateSpecs);
  document.querySelector("#sample").addEventListener("click", () => restoreSample(false));
  document.querySelector("#resetWork").addEventListener("click", resetWorkspace);
  document.querySelector("#clear").addEventListener("click", clearAll);
  document.querySelector("#addPage").addEventListener("click", () => {
    addPageRow();
    persistDraft();
  });
  elements.cards.addEventListener("input", handleCardEdit);
  elements.cards.addEventListener("click", handleCardClick);
  elements.imageToggle.addEventListener("click", () => elements.imageDialog.showModal());
  elements.authoringPanel.addEventListener("input", () => {
    persistDraft();
  });
  renderCards();
}

function restoreSample(useSavedDraft) {
  const saved = useSavedDraft ? loadDraft() : null;
  const data = normalizeDraft(saved || samples);
  elements.designGuide.value = data.designGuide;
  elements.toneGuide.value = data.toneGuide;
  elements.surfaceType.value = data.surfaceType || "responsive";
  elements.detailDepth.value = data.detailDepth || "brief";
  elements.pageRows.innerHTML = "";
  data.pages.forEach((page) => addPageRow(page));
  if (!data.pages.length) addPageRow();
  state.pages = [];
  renderCards();
  persistDraft();
  showToast(saved ? "저장된 페이지별 초안을 불러왔어요." : "샘플을 복원했어요.");
}

function clearAll() {
  elements.designGuide.value = "";
  elements.toneGuide.value = samples.toneGuide;
  elements.pageRows.innerHTML = "";
  addPageRow();
  state.pages = [];
  renderCards();
  persistDraft();
  showToast("작업판을 비웠어요.");
}

function resetWorkspace() {
  localStorage.removeItem("ux-description-builder");
  const data = normalizeDraft(samples);
  elements.designGuide.value = data.designGuide;
  elements.toneGuide.value = data.toneGuide;
  elements.surfaceType.value = "responsive";
  elements.detailDepth.value = "brief";
  elements.pageRows.innerHTML = "";
  data.pages.forEach((page) => addPageRow(page));
  state.pages = [];
  renderCards();
  persistDraft();
  showToast("작업을 기본 상태로 리셋했어요.");
}

function addPageRow(page = {}) {
  const normalizedPage = normalizePage(page);
  const row = document.createElement("article");
  row.className = "page-row";
  row.innerHTML = `
    <div class="page-row-header">
      <div class="page-title-wrap">
        <span class="page-index">1</span>
        <input type="text" class="page-title" placeholder="페이지명" value="${escapeAttr(normalizedPage.title)}" />
      </div>
      <button class="icon-button" type="button" aria-label="페이지 삭제">×</button>
    </div>
    <input type="text" class="page-admin-path" placeholder="관리 경로: 콜로소 BO > 페이지 구성 > ..." value="${escapeAttr(normalizedPage.adminPath)}" />
    <div class="page-link-grid">
      <input type="url" class="page-pc-url" placeholder="PC 기준 링크" value="${escapeAttr(normalizedPage.pcUrl)}" />
      <input type="url" class="page-mobile-url" placeholder="Mobile 기준 링크" value="${escapeAttr(normalizedPage.mobileUrl)}" />
    </div>
    <label class="field-group compact-field">
      디자인 타이틀/구성
      <textarea class="page-design-structure" spellcheck="false" placeholder="디자인 화면의 섹션명, 카드명, 타이틀을 줄 단위로 입력하세요.">${escapeHtml(normalizedPage.designStructure)}</textarea>
    </label>
    <label class="field-group compact-field">
      문서 기반 기능 목록
      <textarea class="page-feature-list" spellcheck="false" placeholder="비워두면 디자인 타이틀/구성 기준으로 생성합니다.">${escapeHtml(normalizedPage.featureList)}</textarea>
    </label>
    <label class="field-group compact-field">
      세부 추가 입력
      <textarea class="page-extra-input" spellcheck="false" placeholder="필요한 경우에만 추가 조건을 입력하세요.">${escapeHtml(normalizedPage.extraInput)}</textarea>
    </label>
  `;

  row.querySelector(".icon-button").addEventListener("click", () => {
    row.remove();
    updatePageIndexes();
    persistDraft();
  });

  elements.pageRows.appendChild(row);
  updatePageIndexes();
}

function updatePageIndexes() {
  [...document.querySelectorAll(".page-row")].forEach((row, index) => {
    row.querySelector(".page-index").textContent = String(index + 1);
  });
}

function getPages() {
  return [...document.querySelectorAll(".page-row")]
    .map((row) =>
      normalizePage({
        title: row.querySelector(".page-title").value,
        adminPath: row.querySelector(".page-admin-path").value,
        pcUrl: row.querySelector(".page-pc-url").value,
        mobileUrl: row.querySelector(".page-mobile-url").value,
        designStructure: row.querySelector(".page-design-structure").value,
        featureList: row.querySelector(".page-feature-list").value,
        extraInput: row.querySelector(".page-extra-input").value,
      }),
    )
    .filter(
      (page) =>
        page.title ||
        page.adminPath ||
        page.pcUrl ||
        page.mobileUrl ||
        page.designStructure ||
        page.featureList ||
        page.extraInput,
    );
}

function generateSpecs(options = {}) {
  const pages = getPages();
  const guide = summarizeGuide(elements.designGuide.value);
  const tone = summarizeGuide(elements.toneGuide.value);

  state.pages = pages
    .map((page, pageIndex) =>
      buildPageSpec({
        page,
        pageIndex,
        guide,
        tone,
        surfaceType: elements.surfaceType.value,
        detailDepth: elements.detailDepth.value,
      }),
    )
    .filter((pageSpec) => pageSpec.items.length);

  renderCards();
  persistDraft();
  if (!options.silent) showToast("페이지별 디스크립션을 생성했어요.");
}

function buildPageSpec({ page, pageIndex, guide, tone, surfaceType, detailDepth }) {
  const featureItems = parseFeatureList(page.featureList);
  const designItems = parseDesignStructure(page.designStructure);
  const designFeatureItems = featureItems.length ? [] : designItems.map(designItemToFeatureItem);
  const extraItems = parseExtraInput(page.extraInput, featureItems);
  const allItems = [...featureItems, ...designFeatureItems, ...extraItems];

  if (!allItems.length && page.extraInput) {
    allItems.push({
      title: inferTitle(page.extraInput),
      body: page.extraInput,
      source: "페이지별 추가 입력",
    });
  }

  if (!allItems.length && page.title) {
    allItems.push({
      title: page.title,
      body: page.title,
      source: "페이지 기본 정보",
    });
  }

  return {
    id: String(pageIndex + 1),
    title: page.title || `페이지 ${pageIndex + 1}`,
    adminPath: page.adminPath,
    createdAt: today,
    items: allItems.map((item, itemIndex) =>
      buildSpec({
        item,
        page,
        pageIndex,
        itemIndex,
        guide,
        tone,
        designItems,
        surfaceType,
        detailDepth,
      }),
    ),
  };
}

function buildSpec({
  item,
  page,
  pageIndex,
  itemIndex,
  guide,
  tone,
  designItems,
  surfaceType,
  detailDepth,
}) {
  const pattern = classifyPattern(`${item.title} ${item.body}`);
  const designMatch = findDesignMatch(item, designItems);
  const id = `${pageIndex + 1}-${itemIndex + 1}`;

  return {
    id,
    pageTitle: page.title,
    title: item.title,
    description: buildItemDescription({
      item,
      page,
      pattern,
      guide,
      tone,
      designMatch,
      surfaceType,
      detailDepth,
    }),
    source: item.source,
    subItems: pattern.subItems.map((subItem, subIndex) => ({
      id: `${id}-${subIndex + 1}`,
      title: subItem.title,
      description: buildSubDescription(subItem.description, {
        item,
        page,
        surfaceType,
        detailDepth,
      }),
    })),
    createdAt: today,
  };
}

function buildItemDescription({ item, page, pattern, guide, tone, designMatch, surfaceType, detailDepth }) {
  const adminPath = [page.adminPath || "관리 경로 미입력", item.title].filter(Boolean).join(" > ");
  const exposureCondition = inferExposureCondition(item, page, pattern);
  const displayCount = inferDisplayCount(item, pattern);
  const surface = surfaceCopy(surfaceType);
  const rows = [
    `- 관리 경로 : ${adminPath}에 등록된 설정 기준으로 노출`,
    `- 노출 조건 : ${exposureCondition}`,
    `- 노출 개수 : ${displayCount}`,
    `- 노출 방식 : ${pattern.displayMethod}`,
  ];

  if (guide) rows.push(`- UX 기준 : ${guide}`);
  if (designMatch) {
    rows.push(`- 디자인 매칭 : '${designMatch.title}' 영역 기준으로 기능 목록과 화면 타이틀/구성을 비교해 반영`);
  } else if (page.designStructure) {
    rows.push("- 디자인 매칭 : 입력된 디자인 구성에서 직접 일치하는 영역이 없어 화면 내 대응 영역 확인 필요");
  }
  if (detailDepth === "brief") return rows.join("\n");

  if (item.body && item.body !== item.title) rows.push(`- 기능 설명 : ${item.body}`);
  if (detailDepth === "deep" && tone) rows.push(`- 작성 톤 참고 : ${tone}`);
  rows.push(`- 구현 기준 : ${surface} 기준의 레이아웃, 상태값, 예외 케이스를 함께 처리`);

  return rows.join("\n");
}

function buildSubDescription(description, { item, page, surfaceType, detailDepth }) {
  if (detailDepth === "brief") return `- 처리 기준 : ${description}`;

  const rows = [
    `- 대상 영역 : ${page.title || "페이지"} > ${item.title}`,
    `- 처리 기준 : ${description}`,
    `- 반응형 기준 : ${surfaceCopy(surfaceType)}에서 동일한 정보 의미를 유지`,
  ];
  rows.push("- 상태 처리 : 기본, 로딩, 빈 상태, 에러, 비활성 상태를 정의");
  if (detailDepth === "deep") {
    rows.push("- 접근성 : 대체 텍스트, 키보드 탐색, 포커스 이동 기준을 포함");
  }
  return rows.join("\n");
}

function parseFeatureList(text) {
  const lines = text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  return lines.map((line) => {
    const clean = line.replace(/^[-*•\d.)\s]+/, "").trim();
    const [title, ...rest] = clean.split(/[:：-]\s*/);
    return {
      title: normalizeTitle(title || clean),
      body: rest.join(": ").trim() || clean,
      source: "페이지 기능 목록",
    };
  });
}

function parseExtraInput(text, featureItems) {
  const raw = text.trim();
  if (!raw) return [];

  const chunks = splitExtraInputBlocks(raw);

  return chunks.map((chunk) => {
    const title = inferTitle(chunk);
    const match = findClosestFeature(title, featureItems);
    return {
      title,
      body: chunk.replace(/^(신규 입력|추가 입력|세부 입력|신규|추가|요청|화면|기능)[:：]\s*/i, ""),
      source: match ? `페이지별 추가 입력 · ${match.title} UX 참조` : "페이지별 추가 입력",
    };
  });
}

function inferTitle(text) {
  const compact = text.replace(/\s+/g, " ").trim();
  const firstLine = text.split(/\n+/)[0]?.trim();
  const headingTitle = normalizeKnownHeading(firstLine);
  if (headingTitle) return headingTitle;

  const beforeColon = compact.split(/[:：]/)[0];
  const genericLabels = ["신규", "추가", "요청", "신규 입력", "추가 입력", "세부 입력", "입력"];
  if (beforeColon.length > 3 && beforeColon.length < 28 && !genericLabels.includes(beforeColon)) {
    return normalizeTitle(beforeColon.replace(/^(신규|추가|요청)\s*/, ""));
  }

  if (/검색\s*결과(가)?\s*없/.test(compact) || /결과\s*없음/.test(compact)) {
    return "검색 결과 없음";
  }

  const keywords = [
    "PC - 페이지네이션",
    "Mobile - 가로 스크롤",
    "큐레이션 슬라이드",
    "노출 정책",
    "정렬",
    "메인배너",
    "검색 결과 없음",
    "추천 크리에이터",
    "크리에이터 검색",
    "크리에이터 카드",
    "크리에이터 리스트",
    "필터",
    "상세",
    "모달",
    "알림",
  ];
  const found = keywords.find((keyword) => compact.includes(keyword));
  if (found) return found;
  return compact.slice(0, 22) || "신규 UX 항목";
}

function splitExtraInputBlocks(text) {
  const lines = text.split(/\n+/);
  const blocks = [];
  let current = [];

  lines.forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    const isHeading = Boolean(normalizeKnownHeading(trimmed));
    if (isHeading && current.length) {
      blocks.push(current.join("\n"));
      current = [trimmed];
      return;
    }
    current.push(trimmed);
  });

  if (current.length) blocks.push(current.join("\n"));
  if (blocks.length > 1 || normalizeKnownHeading(blocks[0]?.split(/\n+/)[0] || "")) return blocks;

  return text
    .split(/\n(?=(?:신규|추가|요청|화면|기능|섹션|배너|리스트|검색|카드|필터|상세|모달|CTA|버튼|폼|알림|에러|빈 상태|empty)[:：])/i)
    .map((item) => item.trim())
    .filter(Boolean);
}

function normalizeKnownHeading(line) {
  const normalized = String(line || "")
    .replace(/\s+/g, " ")
    .trim();
  const headingMap = [
    ["정렬", /^정렬$/],
    ["노출 정책", /^노출 정책$/],
    ["큐레이션 슬라이드", /^큐레이션 슬라이드$/],
    ["PC - 페이지네이션", /^PC\s*-\s*페이지네이션$/i],
    ["Mobile - 가로 스크롤", /^Mobile\s*-\s*가로\s*스크롤$/i],
  ];
  return headingMap.find(([, pattern]) => pattern.test(normalized))?.[0] || "";
}

function findClosestFeature(title, featureItems) {
  const titleTokens = tokenize(title);
  if (!titleTokens.length) return null;

  const best = featureItems
    .map((item) => {
      const tokens = tokenize(`${item.title} ${item.body}`);
      const score = titleTokens.filter((token) => tokens.includes(token)).length;
      return { item, score };
    })
    .sort((a, b) => b.score - a.score)[0];

  return best?.score ? best.item : null;
}

function parseDesignStructure(text) {
  return text
    .split(/\n+/)
    .map((line) => line.replace(/^[-*•\d.)\s]+/, "").trim())
    .filter(Boolean)
    .map((line) => {
      const [title, ...rest] = line.split(/[:：-]\s*/);
      return {
        title: normalizeTitle(title || line),
        body: rest.join(": ").trim() || line,
      };
    });
}

function designItemToFeatureItem(designItem) {
  return {
    title: designItem.title,
    body: designItem.body,
    source: "디자인 타이틀/구성",
  };
}

function findDesignMatch(item, designItems) {
  if (!designItems.length) return null;
  const itemTokens = tokenize(`${item.title} ${item.body}`);
  if (!itemTokens.length) return null;

  const best = designItems
    .map((designItem) => {
      const designTokens = tokenize(`${designItem.title} ${designItem.body}`);
      const titleHit =
        designItem.title.includes(item.title) || item.title.includes(designItem.title) ? 2 : 0;
      const tokenScore = itemTokens.filter((token) => designTokens.includes(token)).length;
      return {
        item: designItem,
        score: titleHit + tokenScore,
      };
    })
    .sort((a, b) => b.score - a.score)[0];

  return best?.score ? best.item : null;
}

function classifyPattern(text) {
  const normalized = text.toLowerCase();

  const patterns = [
    {
      keys: ["정렬", "최신순", "인기순", "내림차순"],
      kind: "정렬 기능",
      userGoal: "콘텐츠를 기준에 맞게 재배치",
      displayMethod: "데이터 변경 시 실시간으로 정렬 기준을 반영",
      defaultCount: "정렬 대상 전체 데이터 기준으로 노출",
      subItems: [
        {
          title: "정렬 공통 가이드",
          description:
            "반영 시점은 실시간이며 데이터 변경 시 즉시 반영한다. 기본값은 최신순으로 적용한다.",
        },
        {
          title: "최신순",
          description:
            "센터 크리에이터 ID 내림차순을 기준으로 정렬한다.",
        },
        {
          title: "인기순",
          description:
            "1차 기준은 크리에이터와 연결된 포스트의 좋아요 합산 숫자 내림차순이며, 동일할 경우 포스트 ID 내림차순으로 최신 포스트를 우선한다.",
        },
      ],
    },
    {
      keys: ["노출 정책", "노출 단위", "관리 경로", "공개 정보"],
      kind: "노출 정책",
      userGoal: "운영 데이터 중 프론트에 노출 가능한 데이터만 확인",
      displayMethod: "어드민에서 생성한 섹션과 아이템 단위에 따라 노출",
      defaultCount: "섹션 수 및 각 섹션당 등록 가능한 아이템 수에는 제한 없음",
      subItems: [
        {
          title: "관리 경로",
          description:
            "콜로소 BO의 페이지 구성 경로에서 관리되는 데이터를 기준으로 노출한다.",
        },
        {
          title: "노출 단위",
          description:
            "어드민에서 생성한 큐레이션 단위로 섹션이 생성되며, 각 섹션 하단에 등록된 아이템들이 가로 슬라이드 형태로 노출된다.",
        },
        {
          title: "노출 조건",
          description:
            "데이터 상태가 정상이고 공개 정보가 설정된 데이터만 프론트엔드에 노출한다.",
        },
      ],
    },
    {
      keys: ["큐레이션 슬라이드", "페이지네이션", "가로 스크롤", "스와이프", "loop"],
      kind: "큐레이션 슬라이드",
      userGoal: "큐레이션 아이템을 화면 크기에 맞게 탐색",
      displayMethod: "PC는 페이지 단위 이동, Mobile은 Native 가로 스크롤로 노출",
      defaultCount: "등록된 아이템 수만큼 노출",
      subItems: [
        {
          title: "루프 미적용",
          description:
            "리스트의 처음과 끝에서 무한 롤링되지 않으며, 끝 지점 도달 시 이동을 제한한다.",
        },
        {
          title: "PC - 페이지네이션",
          description:
            "등록된 아이템이 4개 이하일 경우 화살표 없이 고정 노출한다. 우측 상단 화살표 클릭 시 한 번에 4개 아이템 단위로 가로 스크롤 이동하며, 더 이상 이동할 데이터가 없으면 화살표는 비활성화 상태로 전환한다.",
          needsLink: true,
        },
        {
          title: "Mobile - 가로 스크롤",
          description:
            "화살표 컨트롤러는 노출하지 않고 유저 터치 스와이프를 통한 Native 가로 스크롤 동작을 제공한다. 등록된 아이템 수만큼 끊김 없이 가로로 나열한다.",
          needsLink: true,
        },
      ],
    },
    {
      keys: ["배너", "hero", "메인", "상단"],
      kind: "시각 강조 영역",
      userGoal: "핵심 메시지와 다음 행동을 빠르게 인지",
      displayMethod: "등록된 순서에 따라 슬라이드 또는 단일 배너 형태로 노출",
      defaultCount: "최대 20개까지 노출",
      subItems: [
        {
          title: "배너 콘텐츠",
          description:
            "타이틀, 보조 문구, CTA, 배경 이미지 또는 썸네일을 분리해 관리하고 클릭 영역은 전체 배너 또는 CTA 중 하나로 명확히 정한다.",
          needsLink: true,
        },
        {
          title: "이미지 처리",
          description:
            "PC/Mobile별 권장 비율, 크롭 기준, 로딩 스켈레톤, 대체 이미지를 지정한다.",
        },
        {
          title: "노출 조건",
          description:
            "상태가 정상이고 노출 기간이 유효한 데이터만 표시하며 비활성 또는 기간 만료 데이터는 제외한다.",
        },
      ],
    },
    {
      keys: ["리스트", "그리드", "목록", "큐레이션", "추천"],
      kind: "반복 콘텐츠 리스트",
      userGoal: "여러 콘텐츠를 비교하고 원하는 항목으로 이동",
      displayMethod: "등록된 정렬 순서 또는 추천 우선순위에 따라 리스트 형태로 노출",
      defaultCount: "페이지 정책에 따른 최대 노출 개수까지 노출",
      subItems: [
        {
          title: "리스트 레이아웃",
          description:
            "PC는 다열 그리드, Mobile은 1~2열 또는 가로 스크롤을 기준으로 카드 간격과 최대 노출 개수를 정한다.",
        },
        {
          title: "콘텐츠 카드",
          description:
            "이미지, 제목, 보조 정보, 태그, 상태값을 우선순위대로 표시하고 카드 클릭 시 상세 경로로 이동한다.",
          needsLink: true,
        },
        {
          title: "빈 목록 상태",
          description:
            "데이터가 없을 때 안내 문구와 대체 행동을 제공하며, 로딩 중에는 레이아웃이 흔들리지 않는 스켈레톤을 사용한다.",
        },
      ],
    },
    {
      keys: ["카드", "프로필", "creator", "크리에이터"],
      kind: "콘텐츠 카드 컴포넌트",
      userGoal: "핵심 정보를 스캔하고 개별 대상의 상세 행동을 선택",
      displayMethod: "페이지 내 카드 영역에 정해진 정보 위계에 따라 노출",
      defaultCount: "상위 리스트 또는 섹션의 노출 정책을 따른다",
      subItems: [
        {
          title: "카드 정보 위계",
          description:
            "이미지, 이름, 전문 분야, 태그, 상태 버튼의 순서를 고정하고 긴 텍스트는 2줄 말줄임 기준을 적용한다.",
        },
        {
          title: "카드 인터랙션",
          description:
            "카드 클릭, 찜/팔로우, 외부 링크 이동처럼 서로 다른 클릭 영역의 우선순위와 이벤트 충돌 방지 규칙을 정의한다.",
          needsLink: true,
        },
        {
          title: "Fallback",
          description:
            "이미지 누락, 이름 과다 길이, 태그 없음, 비공개 상태에서 표시할 기본값을 명시한다.",
        },
      ],
    },
    {
      keys: ["검색", "필터", "정렬", "결과 없음", "empty"],
      kind: "탐색 보조 기능",
      userGoal: "조건을 바꿔 원하는 결과를 빠르게 발견",
      displayMethod: "검색어, 필터, 정렬 상태에 따라 결과 영역을 갱신해 노출",
      defaultCount: "검색 결과 데이터 기준으로 노출하며 결과 없음 상태를 별도 제공",
      subItems: [
        {
          title: "검색/필터 입력",
          description:
            "입력값, 선택된 필터, 정렬 상태를 URL 또는 상태값으로 유지하고 재진입 시 동일 조건을 복원한다.",
        },
        {
          title: "결과 없음 UX",
          description:
            "검색 결과가 없을 때 원인 안내, 필터 해제, 추천 콘텐츠 노출처럼 다음 행동을 제시한다.",
        },
        {
          title: "결과 갱신",
          description:
            "검색어 변경, 필터 적용, 초기화 시 로딩 상태와 결과 카운트를 갱신한다.",
        },
      ],
    },
    {
      keys: ["상세", "모달", "팝업", "드로어"],
      kind: "상세 정보 레이어",
      userGoal: "맥락을 잃지 않고 추가 정보를 확인",
      displayMethod: "사용자 액션 시 레이어 또는 상세 화면으로 노출",
      defaultCount: "사용자 선택 항목 1개를 기준으로 노출",
      subItems: [
        {
          title: "진입/종료 동작",
          description:
            "열림 트리거, 닫기 버튼, 배경 클릭, ESC, 뒤로가기 동작을 화면 유형별로 정의한다.",
        },
        {
          title: "상세 콘텐츠",
          description:
            "제목, 본문, CTA, 보조 링크의 순서와 스크롤 영역을 분리해 긴 콘텐츠에서도 주요 행동이 유지되게 한다.",
          needsLink: true,
        },
        {
          title: "접근성",
          description:
            "포커스 이동, 키보드 탐색, aria-label, 스크린리더용 제목 연결을 명시한다.",
        },
      ],
    },
    {
      keys: ["폼", "입력", "저장", "신청", "문의"],
      kind: "입력 폼",
      userGoal: "필수 정보를 오류 없이 제출",
      displayMethod: "사용자 입력 단계에 따라 필드와 제출 상태를 노출",
      defaultCount: "입력 폼 1세트를 기준으로 노출",
      subItems: [
        {
          title: "입력 필드",
          description:
            "필수/선택, 플레이스홀더, 도움말, 문자 수 제한, 자동완성 여부를 필드별로 정리한다.",
        },
        {
          title: "검증/에러",
          description:
            "실시간 검증과 제출 후 검증을 구분하고 오류 메시지 위치와 포커스 이동을 지정한다.",
        },
        {
          title: "제출 상태",
          description:
            "저장 중, 성공, 실패, 중복 제출 방지, 재시도 기준을 정의한다.",
        },
      ],
    },
  ];

  return (
    patterns.find((pattern) => pattern.keys.some((key) => normalized.includes(key.toLowerCase()))) || {
      kind: "화면 구성 요소",
      userGoal: "정보를 이해하고 다음 행동을 선택",
      displayMethod: "페이지 내 정보 위계에 맞춰 노출",
      defaultCount: "정책에 따른 노출 개수를 따른다",
      subItems: [
        {
          title: "정보 구조",
          description:
            "타이틀, 본문, 보조 정보, CTA의 우선순위를 정하고 동일 화면 내 다른 섹션과의 간격을 맞춘다.",
        },
        {
          title: "상태 처리",
          description:
            "기본, 로딩, 빈 상태, 에러, 비활성 상태를 한 세트로 정의한다.",
        },
        {
          title: "이동 경로",
          description:
            "클릭 가능한 요소의 목적지와 권한 또는 로그인 필요 여부를 명시한다.",
          needsLink: true,
        },
      ],
    }
  );
}

function inferExposureCondition(item, page, pattern) {
  const text = `${item.title} ${item.body}`.toLowerCase();
  if (text.includes("배너")) {
    return `유형이 '${item.title}/${page.title || "페이지"}'이고 상태가 '정상'이며, 노출 기간이 유효한 데이터만 노출`;
  }
  if (text.includes("검색") || text.includes("필터")) {
    return "사용자가 입력한 검색어 또는 선택한 필터 조건에 부합하는 데이터만 노출";
  }
  if (text.includes("결과 없음") || text.includes("empty")) {
    return "검색 또는 필터 적용 결과가 0건일 때만 노출";
  }
  return `${pattern.kind} 데이터가 활성 상태이고 페이지 노출 조건에 부합할 때 노출`;
}

function inferDisplayCount(item, pattern) {
  const text = `${item.title} ${item.body}`;
  if (/제한\s*없|제한$/.test(text) && text.includes("제한")) {
    return "큐레이션 섹션 수 및 각 섹션당 등록 가능한 아이템 수에는 제한 없음";
  }
  if (/4\s*개\s*이하/.test(text)) {
    return "등록된 아이템이 4개 이하일 경우 고정 노출, 5개 이상일 경우 페이지 단위 이동";
  }
  const countMatch = text.match(/최대\s*\d+\s*개|\d+\s*명|\d+\s*개/);
  if (countMatch) return countMatch[0].replace(/\s+/g, " ");
  return pattern.defaultCount;
}

function summarizeGuide(text) {
  const lines = text
    .split(/\n+/)
    .map((line) => line.replace(/^[-*•\d.)\s]+/, "").trim())
    .filter(Boolean);
  return lines.slice(0, 2).join(" ");
}

function surfaceCopy(surfaceType) {
  return {
    responsive: "PC/Mobile 반응형",
    desktop: "PC 레이아웃",
    mobile: "Mobile 레이아웃",
    admin: "운영 어드민",
  }[surfaceType];
}

function renderCards() {
  const itemCount = state.pages.reduce((sum, page) => sum + page.items.length, 0);
  const subCount = state.pages.reduce(
    (sum, page) => sum + page.items.reduce((itemSum, item) => itemSum + item.subItems.length, 0),
    0,
  );
  elements.summaryStrip.innerHTML = `
    <span>페이지 ${state.pages.length}개</span>
    <span>아이템 ${itemCount}개</span>
    <span>서브 아이템 ${subCount}개</span>
  `;

  if (!state.pages.length) {
    elements.cards.innerHTML = `
      <article class="spec-card">
        <div class="card-header">
          <div class="card-title-row">
            <span class="index-badge">0</span>
            <div>
              <h3>생성된 디스크립션이 없습니다</h3>
              <p class="card-description">페이지별 입력을 작성한 뒤 디스크립션을 생성하세요.</p>
            </div>
          </div>
        </div>
      </article>
    `;
    return;
  }

  elements.cards.innerHTML = state.pages.map(renderPageSection).join("");
}

function renderPageSection(pageSpec) {
  return `
    <section class="page-output">
      <header class="page-output-header">
        <div>
          <p class="eyebrow">Page ${pageSpec.id}</p>
          <h3>${escapeHtml(pageSpec.title)}</h3>
          ${pageSpec.adminPath ? `<p>${escapeHtml(pageSpec.adminPath)}</p>` : ""}
        </div>
        <span class="visibility-pill">Visible</span>
      </header>
      <div class="page-cards">
        ${pageSpec.items.map(renderCard).join("")}
      </div>
    </section>
  `;
}

function renderCard(spec) {
  const subItems = spec.subItems
    .map(
      (subItem) => `
        <div class="sub-item">
          <div class="sub-header">
            <div class="card-title-row">
              <span class="sub-badge">${subItem.id}</span>
              <h4 contenteditable="true" data-field="subTitle" data-spec-id="${spec.id}" data-sub-id="${subItem.id}">${escapeHtml(subItem.title)}</h4>
            </div>
          </div>
          <p contenteditable="true" data-field="subDescription" data-spec-id="${spec.id}" data-sub-id="${subItem.id}">${escapeHtml(subItem.description)}</p>
        </div>
      `,
    )
    .join("");

  return `
    <article class="spec-card">
      <header class="card-header">
        <div class="card-title-row">
          <span class="index-badge">${spec.id}</span>
          <div>
            <h3 contenteditable="true" data-field="title" data-spec-id="${spec.id}">${escapeHtml(spec.title)}</h3>
            <p class="card-description preserve-lines" contenteditable="true" data-field="description" data-spec-id="${spec.id}">${escapeHtml(spec.description)}</p>
          </div>
        </div>
        <button class="copy-item-button" type="button" data-copy-spec-id="${spec.id}">복사</button>
      </header>
      <div class="card-body">
        <span class="section-label">Sub Items</span>
        <div class="sub-list">${subItems}</div>
      </div>
      <footer class="card-footer">
        <span class="source-pill">${escapeHtml(spec.source)}</span>
        <span>${spec.createdAt}</span>
      </footer>
    </article>
  `;
}

function handleCardClick(event) {
  const copyButton = event.target.closest("[data-copy-spec-id]");
  if (!copyButton) return;

  const spec = findSpecById(copyButton.dataset.copySpecId);
  if (!spec) return;
  copyText(formatItemForText(spec));
  showToast(`${spec.title} 항목을 복사했어요.`);
}

function handleCardEdit(event) {
  const target = event.target.closest("[data-field]");
  if (!target) return;

  const spec = state.pages.flatMap((page) => page.items).find((item) => item.id === target.dataset.specId);
  if (!spec) return;

  const value = target.textContent.trim();
  if (target.dataset.field === "title") spec.title = value;
  if (target.dataset.field === "description") spec.description = value;

  if (target.dataset.field.startsWith("sub")) {
    const subItem = spec.subItems.find((item) => item.id === target.dataset.subId);
    if (!subItem) return;
    if (target.dataset.field === "subTitle") subItem.title = value;
    if (target.dataset.field === "subDescription") subItem.description = value;
  }
}

function formatItemForText(item) {
  const rows = [`${item.id}. ${item.title}`, item.description, "", "서브 아이템"];
  item.subItems.forEach((subItem) => {
    rows.push(`${subItem.id}. ${subItem.title}`);
    rows.push(subItem.description);
  });
  return rows.join("\n");
}

function findSpecById(id) {
  return state.pages.flatMap((page) => page.items).find((item) => item.id === id);
}

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.left = "-9999px";
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  textarea.remove();
}

function persistDraft() {
  const draft = {
    designGuide: elements.designGuide.value,
    toneGuide: elements.toneGuide.value,
    surfaceType: elements.surfaceType.value,
    detailDepth: elements.detailDepth.value,
    pages: getPages(),
  };
  localStorage.setItem("ux-description-builder", JSON.stringify(draft));
}

function normalizeDraft(data) {
  if (data?.pages) {
    return {
      designGuide: data.designGuide || samples.designGuide,
      toneGuide: data.toneGuide || samples.toneGuide,
      surfaceType: data.surfaceType || "responsive",
      detailDepth: data.detailDepth || "brief",
      pages: data.pages.map(normalizePage),
    };
  }

  return {
    designGuide: data?.designGuide || samples.designGuide,
    toneGuide: data?.toneGuide || samples.toneGuide,
    surfaceType: data?.surfaceType || "responsive",
    detailDepth: data?.detailDepth || "brief",
    pages: [
      normalizePage({
        title: "기본 페이지",
        adminPath: "콜로소 BO > 페이지 구성",
        pcUrl: data?.pcUrl || "",
        mobileUrl: data?.mobileUrl || "",
        designStructure: data?.designStructure || "",
        featureList: data?.featureList || samples.pages[0].featureList,
        extraInput: data?.extraInput || samples.pages[0].extraInput,
      }),
    ],
  };
}

function normalizePage(page) {
  return {
    title: String(page.title || "").trim(),
    adminPath: String(page.adminPath || "").trim(),
    pcUrl: String(page.pcUrl || page.url || "").trim(),
    mobileUrl: String(page.mobileUrl || "").trim(),
    designStructure: String(page.designStructure || "").trim(),
    featureList: String(page.featureList || "").trim(),
    extraInput: String(page.extraInput || "").trim(),
  };
}

function loadDraft() {
  try {
    return JSON.parse(localStorage.getItem("ux-description-builder"));
  } catch {
    return null;
  }
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => elements.toast.classList.remove("show"), 1900);
}

function normalizeTitle(title) {
  return title.replace(/^[-*•\d.)\s]+/, "").trim() || "신규 UX 항목";
}

function tokenize(text) {
  return text
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .map((token) => token.trim())
    .filter((token) => token.length > 1);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function escapeAttr(value) {
  return escapeHtml(value);
}

init();
