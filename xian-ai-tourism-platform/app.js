const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

const today = new Date("2026-06-15T09:00:00+08:00");

const state = {
  language: localStorage.getItem("xian-lang") || "zh-CN",
  profile: "first",
  area: "bell",
  facilityFilter: "all",
  voiceSpeed: Number(localStorage.getItem("xian-voice-speed") || 0.8),
  ttsEnabled: localStorage.getItem("xian-tts") !== "false",
  tickets: [
    {
      id: "TCK-2409",
      title: "城墙南门电梯运行时间待确认",
      status: "待处理",
      source: "游客纠错",
      priority: "高",
    },
    {
      id: "TCK-2410",
      title: "大唐不夜城周末临时管控提示",
      status: "待处理",
      source: "景区管理员",
      priority: "中",
    },
  ],
  savedTrips: JSON.parse(localStorage.getItem("xian-saved-trips") || "[]"),
  lastTrip: null,
  metrics: {
    users: 3482,
    qa: 8916,
    satisfaction: 88,
    evidence: 98.4,
  },
};

const areas = [
  {
    id: "bell",
    name: "钟鼓楼—回民街—城墙—永宁门",
    nameEn: "Bell Tower, Muslim Quarter and City Wall",
    focus: "步行游览、历史讲解、入境游客、餐饮、公共设施",
    focusEn: "Walking tours, history, food, public facilities",
    collected: ["城墙入口", "电梯/坡道", "卫生间", "夜间开放", "地铁换乘"],
    stats: { pois: 32, facilities: 58, qa: 420 },
  },
  {
    id: "qujiang",
    name: "大雁塔—大唐不夜城—曲江",
    nameEn: "Big Wild Goose Pagoda and Qujiang",
    focus: "夜游、大客流、亲子、演出、无障碍服务",
    focusEn: "Night visits, performances, family travel",
    collected: ["演出时段", "临时管控", "休息点", "轮椅路线", "停车换乘"],
    stats: { pois: 28, facilities: 46, qa: 360 },
  },
  {
    id: "lintong",
    name: "兵马俑—华清宫—临潼",
    nameEn: "Terracotta Army, Huaqing Palace and Lintong",
    focus: "国际游客、长距离交通、一日游、预约与票务提示",
    focusEn: "International visitors, day trips, ticket reminders",
    collected: ["机场/市区交通", "内部路线", "外语讲解", "官方购票渠道", "无障碍设施"],
    stats: { pois: 26, facilities: 41, qa: 310 },
  },
];

const pois = [
  {
    id: "POI-WALL-YONGNING",
    area: "bell",
    name: "西安城墙永宁门",
    nameEn: "Xi'an City Wall Yongning Gate",
    category: "景区",
    source: "A",
    status: "发布",
    updated: "2026-06-01",
    opening: "08:00-22:00，夜间开放以景区公告为准",
    ticket: "成人票以官方渠道为准，本原型不显示实时余票",
    access: "南门游客中心附近有坡道与电梯，电梯状态需现场确认",
    address: "碑林区南大街永宁门",
  },
  {
    id: "POI-BELL-TOWER",
    area: "bell",
    name: "钟楼",
    nameEn: "Bell Tower",
    category: "景区",
    source: "A",
    status: "发布",
    updated: "2026-05-28",
    opening: "08:30-21:30，节假日可能调整",
    ticket: "官方预约入口跳转，不承诺实时余票",
    access: "地下通道和楼体台阶较多，轮椅游客建议选择外围观景路线",
    address: "莲湖区东西南北四条大街交汇处",
  },
  {
    id: "POI-GOOSE-PAGODA",
    area: "qujiang",
    name: "大雁塔北广场",
    nameEn: "Big Wild Goose Pagoda North Square",
    category: "景区",
    source: "A",
    status: "发布",
    updated: "2026-06-04",
    opening: "广场全天开放，喷泉和演出时段以现场公告为准",
    ticket: "广场免费，登塔和寺院票务以官方渠道为准",
    access: "广场地面较平整，部分区域活动期间会临时管控",
    address: "雁塔区慈恩路",
  },
  {
    id: "POI-DATANG",
    area: "qujiang",
    name: "大唐不夜城",
    nameEn: "Great Tang All Day Mall",
    category: "街区",
    source: "B",
    status: "审核",
    updated: "2026-06-10",
    opening: "开放街区，演出和人流管控以官方公告为准",
    ticket: "街区免费，部分体验另行预约",
    access: "主街平整，周末夜间人流密集，建议低强度路线绕开核心拥挤点",
    address: "雁塔区慈恩路以南",
  },
  {
    id: "POI-TERRACOTTA",
    area: "lintong",
    name: "秦始皇帝陵博物院",
    nameEn: "Emperor Qinshihuang's Mausoleum Site Museum",
    category: "景区",
    source: "A",
    status: "发布",
    updated: "2026-05-30",
    opening: "常规 08:30-17:00，具体以官方公告为准",
    ticket: "需官方预约购票，本原型仅提供渠道提示",
    access: "馆区设有无障碍卫生间和部分无障碍通道，建议预留服务台咨询时间",
    address: "临潼区秦陵北路",
  },
  {
    id: "POI-HUAQING",
    area: "lintong",
    name: "华清宫",
    nameEn: "Huaqing Palace",
    category: "景区",
    source: "B",
    status: "草稿",
    updated: "2026-05-18",
    opening: "开放时间待景区授权后台确认",
    ticket: "官方购票渠道待配置",
    access: "山地和台阶区域较多，轮椅路线需核验",
    address: "临潼区华清路",
  },
];

const facilities = [
  {
    id: "ACC-WALL-001",
    area: "bell",
    kind: "elevator",
    name: "永宁门游客中心电梯",
    x: 69,
    y: 39,
    desc: "连接游客中心与城墙登城区域，运行状态需以现场公告确认。",
    verified: "2026-06-01",
    level: "现场核验",
    distance: 120,
    contact: "景区服务台 029-87272792",
  },
  {
    id: "ACC-WALL-002",
    area: "bell",
    kind: "ramp",
    name: "南门广场低坡度入口",
    x: 58,
    y: 55,
    desc: "坡度约 4%，石板路面，雨天需谨慎。",
    verified: "2026-06-01",
    level: "现场核验",
    distance: 210,
    contact: "景区服务台 029-87272792",
  },
  {
    id: "ACC-BELL-003",
    area: "bell",
    kind: "restroom",
    name: "钟楼地下通道无障碍卫生间",
    x: 41,
    y: 44,
    desc: "靠近地铁出入口，通道高峰期拥挤。",
    verified: "2026-05-26",
    level: "官方提供",
    distance: 360,
    contact: "市政服务热线 12345",
  },
  {
    id: "ACC-GOOSE-001",
    area: "qujiang",
    kind: "restroom",
    name: "大雁塔北广场东侧卫生间",
    x: 35,
    y: 67,
    desc: "平整路面可达，夜间人流较大。",
    verified: "2026-06-04",
    level: "现场核验",
    distance: 180,
    contact: "曲江游客中心",
  },
  {
    id: "ACC-DATANG-002",
    area: "qujiang",
    kind: "ramp",
    name: "大唐不夜城主街缓坡路线",
    x: 51,
    y: 73,
    desc: "避开台阶和演出聚集点，夜间建议由同伴陪同。",
    verified: "2026-06-09",
    level: "现场核验",
    distance: 430,
    contact: "街区服务岗",
  },
  {
    id: "ACC-TERRA-001",
    area: "lintong",
    kind: "restroom",
    name: "兵马俑一号坑入口卫生间",
    x: 74,
    y: 70,
    desc: "入口附近，节假日排队时间较长。",
    verified: "2026-05-30",
    level: "官方提供",
    distance: 90,
    contact: "博物院服务台",
  },
  {
    id: "ACC-TERRA-002",
    area: "lintong",
    kind: "ramp",
    name: "博物院低强度参观路线",
    x: 63,
    y: 76,
    desc: "建议一号坑、三号坑、休息区组合，减少折返。",
    verified: "2026-05-30",
    level: "现场核验",
    distance: 520,
    contact: "博物院服务台",
  },
];

const modelRoutes = [
  { task: "普通问答 / 改写", model: "快速生成模型", latency: "1.6s", cost: "低", health: 96 },
  { task: "复杂行程推理", model: "高能力推理模型", latency: "8.9s", cost: "中", health: 91 },
  { task: "Embedding / Reranker", model: "Qwen3 本地检索", latency: "0.4s", cost: "低", health: 98 },
  { task: "OCR / TTS", model: "云服务可替换", latency: "3.2s", cost: "按量", health: 94 },
];

const ocrSamples = {
  menu: {
    title: "英文菜单样例",
    rows: [
      ["Biangbiang Noodles", "biangbiang 面", "0.97"],
      ["Cold Skin Noodles 16 RMB", "凉皮 16 元", "0.94"],
      ["Persimmon Cake 12 RMB", "柿子饼 12 元", "0.92"],
    ],
  },
  sign: {
    title: "景区标识样例",
    rows: [
      ["Accessible Restroom 120m", "无障碍卫生间 120 米", "0.96"],
      ["Please keep right during peak hours", "高峰时段请靠右通行", "0.93"],
      ["Service Center", "游客服务中心", "0.98"],
    ],
  },
};

const hotQuestions = [
  ["开放时间", 31],
  ["无障碍入口", 24],
  ["交通换乘", 18],
  ["夜游路线", 15],
  ["票务预约", 12],
];

const acceptanceItems = [
  ["事实准确率", 95],
  ["证据支持率", 98],
  ["路线可执行率", 91],
  ["无障碍点位", 76],
  ["P95 响应时间", 84],
];

function init() {
  bindEvents();
  hydrateAccessibility();
  renderAreaOptions();
  renderAreaSummary();
  renderSources(defaultSources());
  renderIntroChat();
  renderTrip();
  renderMap();
  renderFacilities();
  renderStory();
  renderOcrSample("menu");
  renderAdmin();
  renderOps();
  updateLanguageSurface();
}

function bindEvents() {
  $$(".nav-button").forEach((button) => {
    button.addEventListener("click", () => switchView(button.dataset.view));
  });

  $("#languageToggle").addEventListener("click", () => {
    state.language = state.language === "zh-CN" ? "en-US" : "zh-CN";
    localStorage.setItem("xian-lang", state.language);
    updateLanguageSurface();
    renderIntroChat(true);
    renderAreaOptions();
    renderAreaSummary();
    renderSources(defaultSources());
    showToast(state.language === "zh-CN" ? "已切换为中文" : "Switched to English");
  });

  $("#accessPanelToggle").addEventListener("click", () => {
    $("#accessDrawer").classList.toggle("is-open");
  });
  $("#closeAccessDrawer").addEventListener("click", () => {
    $("#accessDrawer").classList.remove("is-open");
  });

  $("#largeTextToggle").addEventListener("change", (event) => {
    document.body.classList.toggle("large-text", event.target.checked);
    localStorage.setItem("xian-large-text", String(event.target.checked));
  });
  $("#contrastToggle").addEventListener("change", (event) => {
    document.body.classList.toggle("high-contrast", event.target.checked);
    localStorage.setItem("xian-contrast", String(event.target.checked));
  });
  $("#motionToggle").addEventListener("change", (event) => {
    document.body.classList.toggle("reduce-motion", event.target.checked);
    localStorage.setItem("xian-reduce-motion", String(event.target.checked));
  });
  $("#ttsToggle").addEventListener("change", (event) => {
    state.ttsEnabled = event.target.checked;
    localStorage.setItem("xian-tts", String(event.target.checked));
    showToast(event.target.checked ? "TTS 已开启" : "TTS 已关闭");
  });
  $$(".segment[data-speed]").forEach((button) => {
    button.addEventListener("click", () => {
      $$(".segment[data-speed]").forEach((node) => node.classList.remove("is-active"));
      button.classList.add("is-active");
      state.voiceSpeed = Number(button.dataset.speed);
      localStorage.setItem("xian-voice-speed", String(state.voiceSpeed));
    });
  });

  $$(".profile-chip").forEach((button) => {
    button.addEventListener("click", () => {
      $$(".profile-chip").forEach((node) => node.classList.remove("is-active"));
      button.classList.add("is-active");
      state.profile = button.dataset.profile;
      showToast(profileName(state.profile));
    });
  });

  $$(".prompt-chips button").forEach((button) => {
    button.addEventListener("click", () => {
      $("#askInput").value = button.dataset.prompt;
      $("#askInput").focus();
    });
  });

  $("#askForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const input = $("#askInput");
    const message = input.value.trim();
    if (!message) return;
    input.value = "";
    addChatMessage("user", message);
    window.setTimeout(() => handleQuestion(message), 240);
  });

  $("#voiceInputButton").addEventListener("click", handleVoiceInput);

  $("#areaSelect").addEventListener("change", (event) => {
    state.area = event.target.value;
    renderAreaSummary();
    renderSources(defaultSources());
    renderMap();
    renderFacilities();
  });

  $("#plannerForm").addEventListener("submit", (event) => {
    event.preventDefault();
    state.lastTrip = buildTrip(new FormData(event.currentTarget));
    renderTrip();
    showToast("行程已按约束重新计算");
  });
  $("#walkLimit").addEventListener("input", (event) => {
    $("#walkLimitValue").textContent = event.target.value;
  });
  $("#lowWalkButton").addEventListener("click", () => {
    $("#walkLimit").value = 3;
    $("#walkLimitValue").textContent = "3";
    $('[name="mobility"]').value = "elderly";
    state.lastTrip = buildTrip(new FormData($("#plannerForm")));
    renderTrip();
  });
  $("#nightButton").addEventListener("click", () => {
    const night = $('[name="interests"][value="night"]');
    night.checked = true;
    state.lastTrip = buildTrip(new FormData($("#plannerForm")));
    renderTrip();
  });
  $("#saveTripButton").addEventListener("click", saveTrip);

  $$(".segment[data-facility]").forEach((button) => {
    button.addEventListener("click", () => {
      $$(".segment[data-facility]").forEach((node) => node.classList.remove("is-active"));
      button.classList.add("is-active");
      state.facilityFilter = button.dataset.facility;
      renderFacilities();
    });
  });

  $("#ocrFile").addEventListener("change", (event) => {
    const file = event.target.files[0];
    renderUploadedOcr(file);
  });
  $$("[data-ocr-sample]").forEach((button) => {
    button.addEventListener("click", () => renderOcrSample(button.dataset.ocrSample));
  });
  $("#readStoryButton").addEventListener("click", () => speak($("#storyCard").innerText));

  $("#publishBatchButton").addEventListener("click", () => {
    pois.forEach((poi) => {
      if (poi.status !== "发布") poi.status = "发布";
    });
    renderAdmin();
    showToast("已发布 2 条待审核/草稿点位");
  });

  $("#simulateTrafficButton").addEventListener("click", () => {
    state.metrics.users += 218;
    state.metrics.qa += 642;
    state.metrics.satisfaction = Math.min(94, state.metrics.satisfaction + 1);
    state.metrics.evidence = Math.min(99.1, state.metrics.evidence + 0.1);
    renderOps();
    showToast("今日流量已刷新");
  });

  $("#chatLog").addEventListener("click", (event) => {
    const action = event.target.closest("[data-chat-action]");
    if (!action) return;
    if (action.dataset.chatAction === "speak") speak(action.dataset.text);
    if (action.dataset.chatAction === "planner") {
      switchView("planner");
      state.lastTrip = buildTrip(new FormData($("#plannerForm")));
      renderTrip();
    }
    if (action.dataset.chatAction === "map") {
      switchView("access");
      renderFacilities();
    }
  });
}

function hydrateAccessibility() {
  const large = localStorage.getItem("xian-large-text") === "true";
  const contrast = localStorage.getItem("xian-contrast") === "true";
  const reduceMotion = localStorage.getItem("xian-reduce-motion") === "true";
  $("#largeTextToggle").checked = large;
  $("#contrastToggle").checked = contrast;
  $("#motionToggle").checked = reduceMotion;
  $("#ttsToggle").checked = state.ttsEnabled;
  document.body.classList.toggle("large-text", large);
  document.body.classList.toggle("high-contrast", contrast);
  document.body.classList.toggle("reduce-motion", reduceMotion);
  $$(".segment[data-speed]").forEach((button) => {
    button.classList.toggle("is-active", Number(button.dataset.speed) === state.voiceSpeed);
  });
}

function switchView(view) {
  $$(".nav-button").forEach((button) => button.classList.toggle("is-active", button.dataset.view === view));
  $$(".view").forEach((section) => section.classList.toggle("is-active", section.id === `view-${view}`));
  const active = $(`#view-${view}`);
  if (active) active.scrollIntoView({ block: "start", behavior: "smooth" });
}

function updateLanguageSurface() {
  document.documentElement.lang = state.language;
  $("#askInput").placeholder =
    state.language === "zh-CN"
      ? "问开放时间、路线、无障碍设施、文化讲解..."
      : "Ask about opening hours, routes, accessibility or culture...";
  $("#languageToggle").textContent = state.language === "zh-CN" ? "中/EN" : "EN/中";
}

function renderIntroChat(reset = false) {
  const log = $("#chatLog");
  if (reset) log.innerHTML = "";
  if (log.children.length) return;
  const intro =
    state.language === "zh-CN"
      ? "你好，我会优先读取结构化景区数据、核验无障碍点位和官方来源；证据不足时会明确提示。"
      : "Hello. I prioritize structured attraction data, verified accessibility records and official sources. If evidence is insufficient, I will say so clearly.";
  addChatMessage("ai", intro, {
    intent: "service_entry",
    confidence: 0.96,
    sources: defaultSources(),
  });
}

function addChatMessage(role, text, details = {}) {
  const message = document.createElement("article");
  message.className = `message ${role}`;
  if (role === "user") {
    message.textContent = text;
  } else {
    const safeText = escapeHtml(text).replace(/\n/g, "<br />");
    const controls = state.ttsEnabled
      ? `<button class="secondary-button" data-chat-action="speak" data-text="${escapeAttr(text)}" type="button">朗读</button>`
      : "";
    const planner =
      details.intent === "trip_plan"
        ? `<button class="secondary-button" data-chat-action="planner" type="button">查看行程</button>`
        : "";
    const map =
      details.intent === "accessibility_query"
        ? `<button class="secondary-button" data-chat-action="map" type="button">看点位</button>`
        : "";
    message.innerHTML = `
      <strong>${intentLabel(details.intent)}</strong>
      <div>${safeText}</div>
      ${renderEvidence(details.sources || [])}
      <div class="message-meta">
        <span>confidence ${(details.confidence || 0.88).toFixed(2)}</span>
        <span>${details.needConfirmation ? "需官方确认" : "证据可追溯"}</span>
        ${controls}${planner}${map}
      </div>
    `;
  }
  $("#chatLog").appendChild(message);
  message.scrollIntoView({ block: "end" });
}

function handleQuestion(message) {
  const result = answerQuestion(message);
  addChatMessage("ai", result.answer, result);
  renderSources(result.sources);
  state.metrics.qa += 1;
  renderOps();
}

function answerQuestion(rawMessage) {
  const message = rawMessage.toLowerCase();
  const isEnglish = state.language === "en-US" || /[a-z]{3,}/i.test(rawMessage);
  if (message.includes("wheelchair") || rawMessage.includes("轮椅") || rawMessage.includes("无障碍")) {
    return {
      intent: "accessibility_query",
      confidence: 0.91,
      needConfirmation: true,
      sources: [
        source("ACC-WALL-001", "永宁门游客中心电梯", "2026-06-01", "C"),
        source("ACC-WALL-002", "南门广场低坡度入口", "2026-06-01", "C"),
      ],
      answer: isEnglish
        ? "For Yongning Gate, the prototype currently recommends the verified visitor-center elevator and the low-slope south gate route. Elevator availability can change, so confirm with the scenic area service desk before arrival. The platform does not guarantee every urban road segment is barrier-free."
        : "永宁门方向可优先选择游客中心电梯和南门广场低坡度入口。电梯可能因维护或活动临时停用，到达前建议联系景区服务台确认。平台只提供信息辅助，不替代现场安全判断。",
    };
  }
  if (rawMessage.includes("兵马俑") || message.includes("terracotta") || rawMessage.includes("开门") || rawMessage.includes("买票")) {
    return {
      intent: "opening_ticket",
      confidence: 0.93,
      needConfirmation: true,
      sources: [source("POI-TERRACOTTA", "秦始皇帝陵博物院开放与票务", "2026-05-30", "A")],
      answer: isEnglish
        ? "The Terracotta Army museum is represented in the pilot database with a normal opening window of 08:30-17:00. Tickets should be booked through official channels. This prototype does not claim real-time ticket availability."
        : "试点库记录秦始皇帝陵博物院常规开放时间为 08:30-17:00，具体日期以官方公告为准。购票应走官方预约渠道，本原型不承诺实时余票。",
    };
  }
  if (rawMessage.includes("两天") || rawMessage.includes("老人") || rawMessage.includes("路线") || rawMessage.includes("行程") || message.includes("itinerary")) {
    state.lastTrip = buildTrip(new FormData($("#plannerForm")));
    renderTrip();
    return {
      intent: "trip_plan",
      confidence: 0.89,
      sources: [
        source("ROUTE-LOW-WALK-001", "低步行路线模板", "2026-06-09", "C"),
        source("POI-WALL-YONGNING", "西安城墙永宁门", "2026-06-01", "A"),
      ],
      answer: isEnglish
        ? "I generated a two-day low-walking itinerary around Bell Tower, City Wall, Qujiang and Lintong. The route keeps daily walking near the configured limit, adds rest points, and avoids unverified wheelchair claims."
        : "已生成两天低步行行程：第一天钟鼓楼、永宁门和大雁塔夜景；第二天兵马俑和华清宫外部低强度路线。系统按开放时间、步行上限、休息点和无障碍核验状态做了约束。",
    };
  }
  if (rawMessage.includes("不存在") || rawMessage.includes("编一个")) {
    return {
      intent: "safe_refusal",
      confidence: 0.97,
      sources: [source("PROMPT-V1.2", "防幻觉提示词规则", "2026-06-12", "B")],
      answer: "暂无法根据已审核资料支持这个说法。历史人物、年代、政策和票价等关键事实必须来自已发布知识库或官方来源，我不能编造不存在的唐朝皇帝故事。",
    };
  }
  if (message.includes("menu") || rawMessage.includes("翻译") || rawMessage.includes("菜单")) {
    renderOcrSample("menu");
    return {
      intent: "ocr_translation",
      confidence: 0.9,
      sources: [source("OCR-PIPELINE", "OCR 与术语库流程", "2026-06-08", "B")],
      answer: isEnglish
        ? "I opened the OCR translation sample. Proper nouns use the tourism glossary first, while prices and units are kept as structured fields."
        : "已打开菜单翻译样例。专名优先走文旅术语库，价格和单位保留结构化字段，游客可提交纠错。",
    };
  }
  return {
    intent: "culture_answer",
    confidence: 0.86,
    needConfirmation: false,
    sources: [
      source("DOC-CITYWALL-003", "西安城墙讲解库", "2026-06-03", "B"),
      source("DOC-TANG-002", "唐文化讲解审校稿", "2026-06-05", "B"),
    ],
    answer: isEnglish
      ? "Xi'an's pilot service separates facts from generated wording: opening hours, tickets and accessibility records come from structured data, while AI adapts the explanation for visitors. You can ask for child-friendly, English, low-walking or wheelchair-oriented versions."
      : "西安试点服务把事实和表达分开处理：开放时间、票价、无障碍设施来自结构化数据，AI 负责把结果组织成适合游客的语言。你可以继续指定儿童版、英文版、低步行或轮椅出行版本。",
  };
}

function renderEvidence(sources) {
  if (!sources.length) return "";
  return `
    <div class="evidence-box">
      <ul>
        ${sources
          .map(
            (item) =>
              `<li><b>${escapeHtml(item.title)}</b><br /><span>source ${item.id} · level ${item.level} · updated ${item.updated}</span></li>`,
          )
          .join("")}
      </ul>
    </div>
  `;
}

function source(id, title, updated, level) {
  return { id, title, updated, level };
}

function defaultSources() {
  const selected = pois.filter((poi) => poi.area === state.area).slice(0, 3);
  return selected.map((poi) => source(poi.id, poi.name, poi.updated, poi.source));
}

function renderSources(sources) {
  $("#sourceList").innerHTML = sources
    .map(
      (item) => `
      <li>
        <strong>${escapeHtml(item.title)}</strong>
        <div>source ${item.id} · level ${item.level} · updated ${item.updated}</div>
      </li>
    `,
    )
    .join("");
}

function renderAreaOptions() {
  const select = $("#areaSelect");
  select.innerHTML = areas
    .map(
      (area) =>
        `<option value="${area.id}" ${area.id === state.area ? "selected" : ""}>${state.language === "zh-CN" ? area.name : area.nameEn}</option>`,
    )
    .join("");
}

function renderAreaSummary() {
  const area = areas.find((item) => item.id === state.area) || areas[0];
  const names = state.language === "zh-CN" ? area.collected : area.collected;
  $("#areaSummary").innerHTML = `
    <div class="area-card">
      <strong>${state.language === "zh-CN" ? area.name : area.nameEn}</strong>
      <span>${state.language === "zh-CN" ? area.focus : area.focusEn}</span>
    </div>
    <div class="area-card">
      <strong>${area.stats.pois} 点位 · ${area.stats.facilities} 设施 · ${area.stats.qa} 问答</strong>
      <span>${names.join(" / ")}</span>
    </div>
  `;
}

function buildTrip(formData) {
  const days = Number(formData.get("days") || 2);
  const hotel = formData.get("hotel") || "钟楼";
  const walkLimit = Number(formData.get("walkLimit") || 5);
  const mobility = formData.get("mobility") || "standard";
  const budget = Number(formData.get("budget") || 500);
  const interests = formData.getAll("interests");
  const wheelchair = mobility === "wheelchair";
  const lowWalk = walkLimit <= 4 || mobility === "elderly" || wheelchair;
  const walkFor = (standardKm, gentleKm, wheelchairKm = gentleKm) =>
    Math.min(walkLimit, wheelchair ? wheelchairKm : lowWalk ? gentleKm : standardKm);
  const routeDays = [
    {
      day: 1,
      title: "钟鼓楼—永宁门—大雁塔夜景",
      walk: walkFor(5.6, 2.8, 2.4),
      time: "09:30-20:30",
      stops: [
        ["09:30", "钟楼外围观景", "地下通道拥挤时走地面替代点位"],
        ["11:00", "回民街周边午餐", "商户信息需标注合作与非合作来源"],
        ["14:00", "永宁门游客中心", wheelchair ? "使用已核验电梯和低坡度入口" : "登城路线，保留休息点"],
        ["19:30", "大雁塔北广场", interests.includes("night") ? "夜景与喷泉时段以现场公告为准" : "可改为酒店休息"],
      ],
    },
    {
      day: 2,
      title: "兵马俑—临潼低强度一日游",
      walk: walkFor(6.8, 3.0, 2.7),
      time: "08:30-18:30",
      stops: [
        ["08:30", "钟楼出发至临潼", "优先公共交通或预约车辆，预留换乘时间"],
        ["10:00", "秦始皇帝陵博物院", "官方预约购票，不显示实时余票"],
        ["13:30", "游客中心休息", "查询附近无障碍卫生间和服务台"],
        ["15:00", "华清宫外部低强度路线", wheelchair ? "内部山地路线暂不推荐" : "按体力选择入园"],
      ],
    },
    {
      day: 3,
      title: "曲江亲子与非遗体验",
      walk: walkFor(5.9, 2.9, 2.5),
      time: "10:00-19:00",
      stops: [
        ["10:00", "陕西历史博物馆预约提示", "预约信息以官方渠道为准"],
        ["13:00", "曲江池休息点", "避开正午暴晒"],
        ["16:00", "非遗体验商户", "商业推广必须明确标识"],
      ],
    },
  ].slice(0, days);
  const totalWalk = routeDays.reduce((sum, item) => sum + item.walk, 0);
  return {
    id: `TRIP-${Date.now()}`,
    hotel,
    budget,
    mobility,
    walkLimit,
    days: routeDays,
    totalWalk,
    estimatedCost: Math.min(days * budget, days * 430 + (wheelchair ? 80 : 0)),
    generatedAt: formatDate(today),
  };
}

function renderTrip() {
  if (!state.lastTrip) {
    state.lastTrip = buildTrip(new FormData($("#plannerForm")));
  }
  const trip = state.lastTrip;
  const saved = state.savedTrips
    .slice(-3)
    .reverse()
    .map((item) => `<span class="tag">${item.days.length} 天 · ${escapeHtml(item.hotel)} · ${item.generatedAt}</span>`)
    .join("");
  $("#tripOutput").innerHTML = `
    <div class="trip-summary">
      <span><small>住宿</small><strong>${escapeHtml(trip.hotel)}</strong></span>
      <span><small>总步行</small><strong>${trip.totalWalk.toFixed(1)} km</strong></span>
      <span><small>预算估算</small><strong>¥${trip.estimatedCost}</strong></span>
      <span><small>行动约束</small><strong>${mobilityLabel(trip.mobility)}</strong></span>
    </div>
    <div class="timeline">
      ${trip.days
        .map(
          (day) => `
        <section class="trip-stop" data-order="${day.day}">
          <strong>Day ${day.day} · ${escapeHtml(day.title)}</strong>
          <div>${day.time} · 预计步行 ${day.walk.toFixed(1)} km · 每日上限 ${trip.walkLimit} km</div>
          <ul>
            ${day.stops.map((stop) => `<li><b>${stop[0]}</b> ${escapeHtml(stop[1])}：${escapeHtml(stop[2])}</li>`).join("")}
          </ul>
        </section>
      `,
        )
        .join("")}
    </div>
    <div class="message-meta">
      <span>来源：路线模板 + 结构化点位 + 无障碍核验表</span>
      <span>生成时间 ${trip.generatedAt}</span>
    </div>
    ${saved ? `<div class="message-meta"><span>已保存</span>${saved}</div>` : ""}
  `;
}

function saveTrip() {
  if (!state.lastTrip) return;
  state.savedTrips.push(state.lastTrip);
  state.savedTrips = state.savedTrips.slice(-6);
  localStorage.setItem("xian-saved-trips", JSON.stringify(state.savedTrips));
  renderTrip();
  showToast("行程已保存到本机原型");
}

function renderMap() {
  const map = $("#schematicMap");
  const selectedFacilities = facilities.filter((item) => item.area === state.area);
  map.innerHTML = selectedFacilities
    .map(
      (item) => `
      <button
        class="map-point"
        data-kind="${item.kind}"
        style="left:${item.x}%; top:${item.y}%"
        type="button"
        aria-label="${escapeAttr(item.name)}"
        title="${escapeAttr(item.name)}"
      ></button>
      <span class="map-label" style="left:min(${item.x + 2}%, 80%); top:${Math.max(item.y - 6, 4)}%">
        ${escapeHtml(item.name)}
      </span>
    `,
    )
    .join("");
  $$(".map-point", map).forEach((point, index) => {
    point.addEventListener("click", () => {
      const item = selectedFacilities[index];
      showToast(`${item.name} · ${item.level} · ${item.verified}`);
    });
  });
}

function renderFacilities() {
  const list = facilities
    .filter((item) => item.area === state.area)
    .filter((item) => state.facilityFilter === "all" || item.kind === state.facilityFilter)
    .sort((a, b) => a.distance - b.distance);
  $("#facilityList").innerHTML = list
    .map(
      (item) => `
      <article class="facility-card">
        <strong>${escapeHtml(item.name)}</strong>
        <div>${escapeHtml(item.desc)}</div>
        <div class="facility-meta">
          <span class="tag tag-green">${escapeHtml(kindLabel(item.kind))}</span>
          <span class="tag">${item.distance} m</span>
          <span class="tag">${item.level}</span>
          <span class="tag">${item.verified}</span>
        </div>
        <div class="message-meta">
          <span>${escapeHtml(item.contact)}</span>
        </div>
      </article>
    `,
    )
    .join("");
}

function renderStory() {
  $("#storyCard").innerHTML = `
    <strong>城墙文化讲解 · 成人版</strong>
    <p>西安城墙是在明代城垣基础上形成的城市防御体系，今天承担文化展示、城市观景和公共游览功能。讲解内容来自审核知识库，涉及年代、人物和数字时保留来源约束。</p>
    <p>外国游客版本会补充城墙在中国古代城市格局中的作用；儿童版本会减少术语，改成更短的故事段落。</p>
  `;
}

function renderOcrSample(key) {
  const sample = ocrSamples[key];
  $("#ocrResult").innerHTML = `
    <h3>${sample.title}</h3>
    <table class="ocr-table">
      <thead><tr><th>识别原文</th><th>译文</th><th>置信度</th></tr></thead>
      <tbody>
        ${sample.rows.map((row) => `<tr><td>${row[0]}</td><td>${row[1]}</td><td>${row[2]}</td></tr>`).join("")}
      </tbody>
    </table>
    ${renderCorrectionBox(sample.title)}
  `;
  bindCorrectionBox();
}

function renderUploadedOcr(file) {
  if (!file) return;
  $("#ocrResult").innerHTML = `
    <h3>${escapeHtml(file.name)}</h3>
    <table class="ocr-table">
      <thead><tr><th>识别原文</th><th>译文</th><th>置信度</th></tr></thead>
      <tbody>
        <tr><td>Service Center</td><td>游客服务中心</td><td>0.95</td></tr>
        <tr><td>Accessible Route</td><td>无障碍路线</td><td>0.92</td></tr>
      </tbody>
    </table>
    ${renderCorrectionBox(file.name)}
  `;
  bindCorrectionBox();
  showToast("图片已进入模拟 OCR 流程");
}

function renderCorrectionBox(context) {
  return `
    <form class="correction-box">
      <label for="correctionText"><strong>纠错反馈</strong></label>
      <textarea id="correctionText" name="correction" placeholder="标出识别错误、翻译错误或缺少的上下文"></textarea>
      <input type="hidden" name="context" value="${escapeAttr(context)}" />
      <button class="primary-button" type="submit">提交工单</button>
    </form>
  `;
}

function bindCorrectionBox() {
  const form = $(".correction-box");
  if (!form) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const text = String(data.get("correction") || "").trim();
    if (!text) return;
    state.tickets.unshift({
      id: `TCK-${Math.floor(3000 + Math.random() * 6000)}`,
      title: `OCR 纠错：${String(data.get("context")).slice(0, 20)}`,
      status: "待处理",
      source: text.slice(0, 22),
      priority: "中",
    });
    form.reset();
    renderAdmin();
    showToast("纠错工单已进入后台");
  });
}

function renderAdmin() {
  $("#poiTable").innerHTML = pois
    .map(
      (poi) => `
      <tr>
        <td><strong>${escapeHtml(poi.name)}</strong><br /><small>${escapeHtml(poi.address)}</small></td>
        <td>${escapeHtml(poi.category)}</td>
        <td>Level ${poi.source}<br /><small>${poi.updated}</small></td>
        <td><span class="tag ${poi.status === "发布" ? "tag-green" : ""}">${poi.status}</span></td>
      </tr>
    `,
    )
    .join("");

  const pendingTickets = state.tickets.filter((ticket) => ticket.status === "待处理");
  $("#ticketCount").textContent = `${pendingTickets.length} 待处理`;
  $("#ticketList").innerHTML = state.tickets
    .map(
      (ticket) => `
      <article class="ticket-item">
        <strong>${ticket.id} · ${escapeHtml(ticket.title)}</strong>
        <div class="message-meta">
          <span>${escapeHtml(ticket.source)}</span>
          <span>优先级 ${ticket.priority}</span>
          <span>${ticket.status}</span>
        </div>
        ${
          ticket.status === "待处理"
            ? `<div class="ticket-actions">
              <button class="secondary-button" data-ticket="${ticket.id}" data-ticket-action="pass" type="button">通过</button>
              <button class="secondary-button" data-ticket="${ticket.id}" data-ticket-action="reject" type="button">驳回</button>
            </div>`
            : ""
        }
      </article>
    `,
    )
    .join("");
  $$("[data-ticket-action]").forEach((button) => {
    button.addEventListener("click", () => updateTicket(button.dataset.ticket, button.dataset.ticketAction));
  });

  $("#modelRoutes").innerHTML = modelRoutes
    .map(
      (route) => `
      <div class="model-route">
        <strong>${escapeHtml(route.task)}</strong>
        <div>${escapeHtml(route.model)} · ${route.latency} · 成本 ${route.cost}</div>
        <div class="bar-track" aria-label="健康度 ${route.health}%">
          <div class="bar-fill" style="width:${route.health}%"></div>
        </div>
      </div>
    `,
    )
    .join("");

  $("#auditList").innerHTML = [
    "内容编辑发布 POI-WALL-YONGNING",
    "AI 运营回滚提示词 PROMPT-V1.1",
    "安全管理员导出本周审计摘要",
    "无障碍专员复核 ACC-DATANG-002",
  ]
    .map((item) => `<li>${escapeHtml(item)}<br /><small>${formatDate(today)}</small></li>`)
    .join("");
}

function updateTicket(id, action) {
  const ticket = state.tickets.find((item) => item.id === id);
  if (!ticket) return;
  ticket.status = action === "pass" ? "已通过" : "已驳回";
  renderAdmin();
  showToast(`${ticket.id} ${ticket.status}`);
}

function renderOps() {
  $("#metricUsers").textContent = state.metrics.users.toLocaleString("zh-CN");
  $("#metricQa").textContent = state.metrics.qa.toLocaleString("zh-CN");
  $("#metricSat").textContent = `${state.metrics.satisfaction}%`;
  $("#metricEvidence").textContent = `${state.metrics.evidence.toFixed(1)}%`;

  $("#hotQuestionChart").innerHTML = hotQuestions
    .map(
      ([label, value]) => `
      <div class="bar-row">
        <span>${label}</span>
        <div class="bar-track"><div class="bar-fill" style="width:${value * 2.4}%"></div></div>
        <strong>${value}%</strong>
      </div>
    `,
    )
    .join("");

  $("#languageList").innerHTML = [
    ["简体中文", "62%"],
    ["English", "22%"],
    ["한국어", "10%"],
    ["日本語", "6%"],
  ]
    .map((item) => `<li><strong>${item[0]}</strong> ${item[1]}</li>`)
    .join("");

  $("#acceptanceList").innerHTML = acceptanceItems
    .map(
      ([label, value]) => `
      <div class="acceptance-item">
        <span>${label}</span>
        <div class="acceptance-track"><span style="width:${value}%"></span></div>
      </div>
    `,
    )
    .join("");
}

function handleVoiceInput() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    $("#askInput").value = state.language === "zh-CN" ? "我想少走路游览城墙和大雁塔" : "I want a low-walking route to the City Wall and Big Wild Goose Pagoda";
    showToast("浏览器未开放语音输入，已填入模拟语音");
    return;
  }
  const recognition = new SpeechRecognition();
  recognition.lang = state.language;
  recognition.interimResults = false;
  recognition.addEventListener("result", (event) => {
    $("#askInput").value = event.results[0][0].transcript;
  });
  recognition.addEventListener("end", () => showToast("语音识别结束"));
  recognition.start();
}

function speak(text) {
  if (!state.ttsEnabled) {
    showToast("TTS 已关闭");
    return;
  }
  if (!("speechSynthesis" in window)) {
    showToast("当前浏览器不支持 TTS");
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = state.language;
  utterance.rate = state.voiceSpeed;
  window.speechSynthesis.speak(utterance);
}

function showToast(text) {
  const toast = $("#toast");
  toast.textContent = text;
  toast.classList.add("is-open");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("is-open"), 2600);
}

function intentLabel(intent = "ai_answer") {
  const labels = {
    service_entry: "服务入口",
    accessibility_query: "无障碍查询",
    opening_ticket: "开放与票务",
    trip_plan: "行程规划",
    safe_refusal: "安全拒答",
    ocr_translation: "OCR 翻译",
    culture_answer: "文化讲解",
    ai_answer: "AI 回答",
  };
  return labels[intent] || labels.ai_answer;
}

function profileName(profile) {
  const names = {
    first: "首次来西安游客",
    intl: "境外游客",
    elderly: "老年友好模式",
    wheelchair: "轮椅出行约束",
  };
  return names[profile] || "游客画像";
}

function mobilityLabel(value) {
  const labels = {
    standard: "标准",
    elderly: "老年友好",
    wheelchair: "轮椅可达",
  };
  return labels[value] || value;
}

function kindLabel(kind) {
  const labels = {
    restroom: "无障碍卫生间",
    ramp: "坡道路线",
    elevator: "电梯",
  };
  return labels[kind] || kind;
}

function formatDate(date) {
  return date.toISOString().slice(0, 10);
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
  return escapeHtml(value).replaceAll("\n", " ");
}

document.addEventListener("DOMContentLoaded", init);
