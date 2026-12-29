/* ===== 象义随身 · 手机版 =====
 * 设计原则：
 * 1. 查询：一个词 -> 共象聚合 -> 为什么匹配 -> 详情
 * 2. 学习：按看根性 → 推象 → 情境题的单线流程练习
 * 3. 图鉴：按术数和体系逐层浏览；排盘与象义树降为专项/进阶入口
 * 所有检测口径与 data.js 中的象义条目保持一致（四正破、生穿克穿、三刑分组等）。
 */

const graph = window.BAZI_GRAPH;
const STORAGE_PREFIX = "bazi_xiangyi_mobile_v2__";
const DAY_MS = 24 * 60 * 60 * 1000;

/* ---------- 基础表 ---------- */
const GAN = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
const ZHI = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
const PILLARS = ["年", "月", "日", "时"];
const GAN_WUXING = { 甲: "木", 乙: "木", 丙: "火", 丁: "火", 戊: "土", 己: "土", 庚: "金", 辛: "金", 壬: "水", 癸: "水" };
const ZHI_WUXING = { 子: "水", 丑: "土", 寅: "木", 卯: "木", 辰: "土", 巳: "火", 午: "火", 未: "土", 申: "金", 酉: "金", 戌: "土", 亥: "水" };
const WUXING_SHENG = { 木: "火", 火: "土", 土: "金", 金: "水", 水: "木" };
const WUXING_KE = { 木: "土", 土: "水", 水: "火", 火: "金", 金: "木" };

const GAN_HE = { 甲己: "土", 乙庚: "金", 丙辛: "水", 丁壬: "木", 戊癸: "火" };
const ZHI_CHONG = { 子: "午", 丑: "未", 寅: "申", 卯: "酉", 辰: "戌", 巳: "亥", 午: "子", 未: "丑", 申: "寅", 酉: "卯", 戌: "辰", 亥: "巳" };
const ZHI_LIUHE = { 子丑: "土", 寅亥: "木", 卯戌: "火", 辰酉: "金", 巳申: "水", 午未: "火" };
// 穿（六害）：数据条目分生穿 / 克穿
const CHUAN_SHENG = ["寅巳", "丑午", "申亥", "酉戌"];
const CHUAN_KE = ["卯辰", "子未"];
// 破：按练习体系的四正破口径（详情里附传统六破参考）
const PO_PAIRS = ["子卯", "子酉", "卯午", "午酉"];
const ANHE_PAIRS = ["申卯", "亥午", "丑寅", "子巳"];
const JUE_PAIRS = ["申卯", "亥午", "子巳", "寅酉"];
// 三刑组（子卯归入破口径，自刑走伏吟附注）
const XING_GROUPS = [
  { chars: ["寅", "巳", "申"], name: "无恩刑" },
  { chars: ["丑", "戌", "未"], name: "恃势刑" }
];
const ZI_XING = new Set(["辰", "午", "酉", "亥"]);
// 三合局：[长生, 中神, 墓, 五行]
const SANHE = [
  ["申", "子", "辰", "水"],
  ["亥", "卯", "未", "木"],
  ["寅", "午", "戌", "火"],
  ["巳", "酉", "丑", "金"]
];
const SANHUI = [
  ["寅", "卯", "辰", "木"],
  ["巳", "午", "未", "火"],
  ["申", "酉", "戌", "金"],
  ["亥", "子", "丑", "水"]
];
// 干支自合（与数据条目组合一致）
const ZIHE_PILLARS = new Set(["戊子", "壬午", "甲午", "壬戌", "丙戌", "丁亥", "己亥", "辛巳", "癸巳"]);
const LU_MAP = { 甲: "寅", 乙: "卯", 丙: "巳", 丁: "午", 戊: "巳", 己: "午", 庚: "申", 辛: "酉", 壬: "亥", 癸: "子" };
const GAN_MU = { 甲: "未", 乙: "戌", 丙: "戌", 丁: "丑", 戊: "戌", 己: "丑", 庚: "丑", 辛: "辰", 壬: "辰", 癸: "未" };
const KU_MAP = { 辰: "水库", 戌: "火库", 丑: "金库", 未: "木库" };
// 地支藏干（本气在前）
const CANG_GAN = {
  子: ["癸"], 丑: ["己", "癸", "辛"], 寅: ["甲", "丙", "戊"], 卯: ["乙"],
  辰: ["戊", "乙", "癸"], 巳: ["丙", "庚", "戊"], 午: ["丁", "己"], 未: ["己", "丁", "乙"],
  申: ["庚", "壬", "戊"], 酉: ["辛"], 戌: ["戊", "辛", "丁"], 亥: ["壬", "甲"]
};
// 神煞速查
const TAOHUA = { 申子辰: "酉", 寅午戌: "卯", 巳酉丑: "午", 亥卯未: "子" };
const YIMA = { 申子辰: "寅", 寅午戌: "申", 巳酉丑: "亥", 亥卯未: "巳" };
const HUAGAI = { 申子辰: "辰", 寅午戌: "戌", 巳酉丑: "丑", 亥卯未: "未" };
const JIANGXING = { 申子辰: "子", 寅午戌: "午", 巳酉丑: "酉", 亥卯未: "卯" };
const TIANYI = { 甲: ["丑", "未"], 戊: ["丑", "未"], 庚: ["丑", "未"], 乙: ["子", "申"], 己: ["子", "申"], 丙: ["亥", "酉"], 丁: ["亥", "酉"], 辛: ["午", "寅"], 壬: ["卯", "巳"], 癸: ["卯", "巳"] };
const WENCHANG = { 甲: "巳", 乙: "午", 丙: "申", 戊: "申", 丁: "酉", 己: "酉", 庚: "亥", 辛: "子", 壬: "寅", 癸: "卯" };
const YANGREN = { 甲: "卯", 丙: "午", 戊: "午", 庚: "酉", 壬: "子" };
const GUCHEN = { 亥子丑: ["寅", "戌"], 寅卯辰: ["巳", "丑"], 巳午未: ["申", "辰"], 申酉戌: ["亥", "未"] };
// 纳音三十名（与六十甲子顺序对应，每两组一名）
const NAYIN_NAMES = [
  "海中金", "炉中火", "大林木", "路旁土", "剑锋金", "山头火", "涧下水", "城头土", "白蜡金", "杨柳木",
  "泉中水", "屋上土", "霹雳火", "松柏木", "长流水", "沙中金", "山下火", "平地木", "壁上土", "金箔金",
  "覆灯火", "天河水", "大驿土", "钗钏金", "桑柘木", "大溪水", "沙中土", "天上火", "石榴木", "大海水"
];

/* ---------- 数据索引 ---------- */
const TRADITION_META = graph.traditions || [
  { id: "all", title: "全部" },
  { id: "bazi", title: "八字" }
];
/* ---------- 「我在学」：一个主修范围，全站统一 ----------
 * 之前查/学/库三处各存各的范围、默认还不一样（all / all / bazi），
 * 每切一个页签面对的内容集合就变一次；今日一组更是在 20 个体系里按天轮，
 * 20 天里有 9 天推的是用不上的术——这就是"庞大杂乱"的主要来源。
 *
 * 现在把"我在学哪几术"抽成一个设置，三处默认都用它，今日一组也只从它里面出。
 * 其余术随时能手动切去看，只是不再默认混进来。
 */
const MAJOR_ID = "major";
const DEFAULT_MAJOR = ["bazi", "liuren"];
TRADITION_META.unshift({ id: MAJOR_ID, title: "我在学", short: "学" });
const traditionById = new Map(TRADITION_META.map(item => [item.id, item]));
const REAL_TRADITIONS = TRADITION_META.filter(t => t.id !== "all" && t.id !== MAJOR_ID);

function majorList() {
  const saved = storageGet("majorTraditions", null);
  const valid = Array.isArray(saved)
    ? saved.filter(id => REAL_TRADITIONS.some(t => t.id === id))
    : [];
  return valid.length ? valid : DEFAULT_MAJOR.slice();
}
function majorTitle() {
  const ids = majorList();
  return ids.map(id => traditionById.get(id)?.title || id).join(" + ");
}
/* 范围 → 具体术数 id 列表；null 表示不限 */
function traditionIds(t) {
  if (!t || t === "all") return null;
  if (t === MAJOR_ID) return majorList();
  return [t];
}
function inTradition(node, t) {
  const ids = traditionIds(t);
  if (!ids) return true;
  return ids.some(id => node.tradition === id || node.sharedWith.includes(id));
}
const nodes = graph.systems.flatMap(sys => sys.nodes.map(n => ({
  ...n,
  systemId: sys.id,
  systemTitle: sys.title,
  tradition: sys.tradition || "bazi",
  traditionTitle: traditionById.get(sys.tradition || "bazi")?.title || "八字",
  sharedWith: n.sharedWith || []
})));
const nodeById = new Map(nodes.map(n => [n.id, n]));
const nodeByTitle = new Map(nodes.map(n => [n.title, n]));

function nodeForChar(ch) {
  if (GAN_WUXING[ch]) return nodeByTitle.get(ch + GAN_WUXING[ch]);
  if (ZHI_WUXING[ch]) return nodeByTitle.get(ch + ZHI_WUXING[ch]);
  return null;
}

function nodePlain(node) {
  if (!node) return "";
  const keys = ["大白话", "像什么", "取象", "判断"];
  for (const key of keys) {
    const v = node.branches?.[key];
    if (v?.length) return v[0];
  }
  return node.rules?.[0] || (node.core || []).slice(0, 4).join("、");
}

function nodeWhy(node) {
  return node?.branches?.["为什么"]?.[0] || "";
}

// 宫位口径来自数据里的宫位条目
function palaceGloss(title) {
  const n = nodeByTitle.get(title);
  return n ? n.core.slice(0, 3).join("、") : "";
}

/* ---------- 十神 ---------- */
const GAN_IDX = Object.fromEntries(GAN.map((g, i) => [g, i]));
const ZHI_IDX = Object.fromEntries(ZHI.map((z, i) => [z, i]));

function ganYinYang(g) { return GAN_IDX[g] % 2 === 0 ? "阳" : "阴"; }

function tenGod(dayGan, otherGan) {
  if (!dayGan || !otherGan) return "";
  const dw = GAN_WUXING[dayGan], ow = GAN_WUXING[otherGan];
  const same = ganYinYang(dayGan) === ganYinYang(otherGan);
  if (dw === ow) return same ? "比肩" : "劫财";
  if (WUXING_SHENG[dw] === ow) return same ? "食神" : "伤官";
  if (WUXING_SHENG[ow] === dw) return same ? "偏印" : "正印";
  if (WUXING_KE[dw] === ow) return same ? "偏财" : "正财";
  return same ? "七杀" : "正官";
}

/* ---------- 排盘：全盘扫描引擎 ---------- */
// bazi: 8 个字，0-3 为年月日时天干，4-7 为年月日时地支

// 8-11 为叠加的岁运槽位：大运干/大运支/流年干/流年支
const LUCK_SLOT_LABELS = ["大运干", "大运支", "流年干", "流年支"];

function slotLabel(i) {
  if (i >= 8) return LUCK_SLOT_LABELS[i - 8] || "";
  return PILLARS[i % 4] + (i < 4 ? "干" : "支");
}

function palaceOfSlot(i) {
  if (i >= 8) return i < 10 ? "大运" : "流年";
  const p = i % 4;
  if (p === 2) return i < 4 ? "日主" : "日支";
  return PILLARS[p] + "柱";
}

function posText(cells) {
  return cells.map(c => slotLabel(c.i) + c.ch).join(" ↔ ");
}

function palaceLine(cells) {
  const seen = new Set();
  const parts = [];
  cells.forEach(c => {
    const t = palaceOfSlot(c.i);
    if (seen.has(t)) return;
    seen.add(t);
    const gloss = palaceGloss(t);
    parts.push(gloss ? `${t}（${gloss}）` : t);
  });
  return "落宫：" + parts.join(" × ");
}

const SEASON_BY_MONTH = {
  寅: { name: "孟春", season: "春木初生", wang: "木旺、火相、水休、金囚、土死", hint: "像启动、萌发、计划成形；木气刚起，宜看生发和方向，不宜直接断结果已稳。" },
  卯: { name: "仲春", season: "春木最旺", wang: "木旺、火相、水休、金囚、土死", hint: "像生长、人际、门户、审美最明显；木太旺也有枝蔓、纠缠、规矩松散。" },
  辰: { name: "季春", season: "春末湿土", wang: "土渐起、木有余气、水入库", hint: "像收束、库、湿土、旧事沉淀；辰带水库，常把流动之事收进手续或库存。" },
  巳: { name: "孟夏", season: "夏火初旺", wang: "火旺、土相、木休、水囚、金死", hint: "像热度、曝光、行动、技术启动；火起但未极，先看传播、动力和外显。" },
  午: { name: "仲夏", season: "夏火最旺", wang: "火旺、土相、木休、水囚、金死", hint: "像名气、速度、热闹、情绪最强；火太旺也取急躁、炎症、口舌、过度曝光。" },
  未: { name: "季夏", season: "夏末燥土", wang: "土旺、火有余气、木入库", hint: "像承载、田宅、库、成果收纳；未为木库，常把生发之物收成资源或负担。" },
  申: { name: "孟秋", season: "秋金初旺", wang: "金旺、水相、土休、火囚、木死", hint: "像规则、切割、工具、执行开始；金气起，先看制度、技术、边界。" },
  酉: { name: "仲秋", season: "秋金最旺", wang: "金旺、水相、土休、火囚、木死", hint: "像精细、口舌、审美、金属、兑象最明显；金太旺也取挑剔、分离、伤口。" },
  戌: { name: "季秋", season: "秋末燥土", wang: "土旺、金有余气、火入库", hint: "像收尾、库、规章沉淀、旧火收藏；戌为火库，常把名气、热度、心气收住。" },
  亥: { name: "孟冬", season: "冬水初旺", wang: "水旺、木相、金休、土囚、火死", hint: "像流动、信息、远方、暗处启动；水起，宜看迁移、想法、资源流。" },
  子: { name: "仲冬", season: "冬水最旺", wang: "水旺、木相、金休、土囚、火死", hint: "像智慧、隐秘、流动、寒冷最强；水太旺也取拖延、寒湿、情绪暗涌。" },
  丑: { name: "季冬", season: "冬末湿土", wang: "土渐起、水有余气、金入库", hint: "像低温收藏、账本、库存、旧资产；丑为金库，常把规则、钱物、器具收住。" }
};

function monthSeasonInfo(bazi) {
  const month = bazi[5];
  const info = SEASON_BY_MONTH[month];
  if (!info) return null;
  const monthNode = nodeForChar(month);
  return {
    month,
    ...info,
    nodeId: monthNode?.id || "",
    plain: nodePlain(monthNode)
  };
}

function nayinPillarUse(pillar) {
  return {
    年柱: "年柱纳音偏看根源、祖上、早年环境和外界给你的底色。",
    月柱: "月柱纳音偏看父母、单位平台、职业环境和当令气候。",
    日柱: "日柱纳音偏看自己、配偶宫附近的气质、居住与亲密关系底色。",
    时柱: "时柱纳音偏看子女、作品、晚年结果和事情落点。"
  }[pillar] || "";
}

function relItem(name, kindLabel, kindClass, cells, nodeTitle, note) {
  const node = nodeByTitle.get(nodeTitle);
  return {
    name, kindLabel, kindClass, nodeTitle,
    nodeId: node?.id || "",
    pos: posText(cells),
    palace: palaceLine(cells),
    brief: nodePlain(node),
    scanWhy: `盘中同时见 ${posText(cells)}，按检测口径归入「${kindLabel}」象。`,
    note: note || ""
  };
}

function pairKey(a, b) { return a + b; }

function scanRelations(bazi) {
  const found = [];
  const gans = [0, 1, 2, 3].map(i => ({ i, ch: bazi[i] }));
  const zhis = [4, 5, 6, 7].map(i => ({ i, ch: bazi[i] }));

  // 天干：五合 / 伏吟 / 天克地冲(反吟)
  for (let a = 0; a < 4; a++) {
    for (let b = a + 1; b < 4; b++) {
      const g1 = gans[a], g2 = gans[b];
      const heEl = GAN_HE[pairKey(g1.ch, g2.ch)] || GAN_HE[pairKey(g2.ch, g1.ch)];
      if (heEl) found.push(relItem(`${g1.ch}${g2.ch}五合`, "合", "k-合", [g1, g2], "天干五合", `合而欲化${heEl}，能不能化要看月令与通根。`));
      if (g1.ch === g2.ch) found.push(relItem(`${g1.ch}${g2.ch}天干伏吟`, "伏吟", "k-吟", [g1, g2], "伏吟"));
      const ke12 = WUXING_KE[GAN_WUXING[g1.ch]] === GAN_WUXING[g2.ch];
      const ke21 = WUXING_KE[GAN_WUXING[g2.ch]] === GAN_WUXING[g1.ch];
      const z1 = zhis[a], z2 = zhis[b];
      if ((ke12 || ke21) && ZHI_CHONG[z1.ch] === z2.ch) {
        found.push(relItem(`${PILLARS[a]}柱${PILLARS[b]}柱天克地冲`, "反吟", "k-吟",
          [g1, z1, g2, z2], "反吟", "干克干、支冲支，整柱被撼动，变化比单冲更大。"));
      }
    }
  }

  // 地支两两关系
  for (let a = 0; a < 4; a++) {
    for (let b = a + 1; b < 4; b++) {
      const z1 = zhis[a], z2 = zhis[b];
      const p12 = pairKey(z1.ch, z2.ch), p21 = pairKey(z2.ch, z1.ch);
      if (ZHI_CHONG[z1.ch] === z2.ch) found.push(relItem(`${z1.ch}${z2.ch}六冲`, "冲", "k-冲", [z1, z2], "六冲"));
      if (CHUAN_SHENG.includes(p12) || CHUAN_SHENG.includes(p21)) found.push(relItem(`${z1.ch}${z2.ch}相穿`, "穿", "k-穿", [z1, z2], "穿", "属生穿：一边给一边伤，多看心性、模式、关系方式转换。"));
      if (CHUAN_KE.includes(p12) || CHUAN_KE.includes(p21)) found.push(relItem(`${z1.ch}${z2.ch}相穿`, "穿", "k-穿", [z1, z2], "穿", "属克穿：直接卡住生路，实质损伤、穿跑穿走的力道更硬。"));
      const liuheEl = ZHI_LIUHE[p12] || ZHI_LIUHE[p21];
      if (liuheEl) found.push(relItem(`${z1.ch}${z2.ch}六合`, "合", "k-合", [z1, z2], "地支六合", `对应合化五行为${liuheEl}，但先按合留、合绊、牵连取象。`));
      if (ANHE_PAIRS.includes(p12) || ANHE_PAIRS.includes(p21)) found.push(relItem(`${z1.ch}${z2.ch}暗合`, "暗合", "k-合", [z1, z2], "暗合"));
      if (JUE_PAIRS.includes(p12) || JUE_PAIRS.includes(p21)) {
        const hasAnhe = ANHE_PAIRS.includes(p12) || ANHE_PAIRS.includes(p21);
        const note = hasAnhe ? "此组也入暗合：绝看明气不通，暗合看暗线牵连。" : "绝主气机不接、缘分变薄，喜忌决定是摆脱还是损失。";
        found.push(relItem(`${z1.ch}${z2.ch}相绝`, "绝", "k-破", [z1, z2], "绝", note));
      }
      if (PO_PAIRS.includes(p12) || PO_PAIRS.includes(p21)) {
        const note = (p12 === "子卯" || p21 === "子卯") ? "四正破口径；部分体系把子卯归无礼刑。" : "四正破口径，传统六破另有组合，见详情。";
        found.push(relItem(`${z1.ch}${z2.ch}相破`, "破", "k-破", [z1, z2], "六破", note));
      }
      if (z1.ch === z2.ch) {
        const note = ZI_XING.has(z1.ch) ? `${z1.ch}${z1.ch}同时构成自刑，反复纠缠更明显。` : "";
        found.push(relItem(`${z1.ch}${z2.ch}地支伏吟`, "伏吟", "k-吟", [z1, z2], "伏吟", note));
      }
    }
  }

  // 三刑（寅巳申 / 丑戌未；两字为半刑）
  XING_GROUPS.forEach(group => {
    const hits = zhis.filter(z => group.chars.includes(z.ch));
    const distinct = [...new Set(hits.map(z => z.ch))];
    if (distinct.length === 3) {
      found.push(relItem(`${group.chars.join("")}三刑`, "刑", "k-刑", hits, "三刑", `${group.name}全刑，三字齐动，压力与纠缠都重。`));
    } else if (distinct.length === 2) {
      const missing = group.chars.find(c => !distinct.includes(c));
      found.push(relItem(`${distinct.join("")}相刑`, "刑", "k-刑", hits, "三刑", `${group.name}组半刑（缺${missing}），岁运补齐时刑象更明显。`));
    }
  });

  // 三合 / 半合 / 拱合
  const pairHas = (chars, a, b) => chars.includes(a) && chars.includes(b);
  const zhongBrokenBy = (zhong, chars) => {
    const blockers = [];
    chars.forEach(ch => {
      if (ch === zhong) return;
      const p = zhong + ch, q = ch + zhong;
      if (ZHI_CHONG[zhong] === ch) blockers.push(`${zhong}${ch}冲`);
      if (CHUAN_SHENG.includes(p) || CHUAN_SHENG.includes(q) || CHUAN_KE.includes(p) || CHUAN_KE.includes(q)) blockers.push(`${zhong}${ch}穿`);
      if (PO_PAIRS.includes(p) || PO_PAIRS.includes(q)) blockers.push(`${zhong}${ch}破`);
      if (JUE_PAIRS.includes(p) || JUE_PAIRS.includes(q)) blockers.push(`${zhong}${ch}绝`);
    });
    return blockers;
  };
  SANHE.forEach(([sheng, zhong, mu, el]) => {
    const hits = zhis.filter(z => [sheng, zhong, mu].includes(z.ch));
    const distinct = [...new Set(hits.map(z => z.ch))];
    if (distinct.length === 3) {
      const broken = zhongBrokenBy(zhong, zhis.map(z => z.ch));
      const note = broken.length
        ? `三字齐全，但中神${zhong}见${broken.join("、")}，按本体系要先验破局。`
        : `三字齐全且未见中神${zhong}被冲穿绝破，三合${el}局较稳。`;
      found.push(relItem(`${sheng}${zhong}${mu}三合${el}局`, "三合", "k-合", hits, "地支三合", note));
    } else if (distinct.length === 2) {
      if (distinct.includes(zhong)) {
        const hasSheng = pairHas(distinct, sheng, zhong);
        const pairName = hasSheng ? `${sheng}${zhong}` : `${zhong}${mu}`;
        found.push(relItem(`${distinct.join("")}半合${el}`, "半合", "k-合", hits, "地支三合", `${pairName}半合，含中神${zhong}，方向已定但不按完整成局。`));
      } else {
        found.push(relItem(`${distinct.join("")}拱${zhong}`, "拱合", "k-合", hits, "地支三合", `两头拱中神${zhong}，${zhong}未到，多看意向、虚位，等岁运填实。`));
      }
    }
  });

  // 三会（三字齐才算）
  SANHUI.forEach(([a, b, c, el]) => {
    const hits = zhis.filter(z => [a, b, c].includes(z.ch));
    const distinct = [...new Set(hits.map(z => z.ch))];
    if (distinct.length === 3) found.push(relItem(`${a}${b}${c}三会${el}方`, "三会", "k-合", hits, "地支三会"));
  });

  // 干支自合（同柱）
  for (let p = 0; p < 4; p++) {
    const pz = bazi[p] + bazi[p + 4];
    if (ZIHE_PILLARS.has(pz)) {
      found.push(relItem(`${PILLARS[p]}柱${pz}自合`, "自合", "k-合", [gans[p], zhis[p]], "干支自合"));
    }
  }

  // 坐禄（同柱干支互通禄位）
  for (let p = 0; p < 4; p++) {
    if (LU_MAP[bazi[p]] === bazi[p + 4]) {
      found.push(relItem(`${PILLARS[p]}干${bazi[p]}坐禄（${bazi[p + 4]}）`, "禄", "k-库", [gans[p], zhis[p]], "干支互通禄位"));
    }
  }

  // 墓库
  zhis.forEach(z => {
    const ku = KU_MAP[z.ch];
    if (!ku) return;
    const inMu = [0, 1, 2, 3].filter(p => GAN_MU[bazi[p]] === z.ch).map(p => `${PILLARS[p]}干${bazi[p]}`);
    const note = inMu.length ? `${inMu.join("、")}的墓在${z.ch}，注意入墓与开库。` : "";
    found.push(relItem(`${slotLabel(z.i)}${z.ch}为${ku}`, "库", "k-库", [z], "墓库", note));
  });

  const order = { 冲: 1, 刑: 2, 穿: 3, 破: 4, 绝: 5, 反吟: 6, 合: 7, 三合: 8, 半合: 8, 拱合: 8, 三会: 8, 暗合: 9, 自合: 9, 伏吟: 10, 禄: 11, 库: 12 };
  return found.sort((x, y) => (order[x.kindLabel] || 99) - (order[y.kindLabel] || 99));
}

/* ---------- 神煞 ---------- */
function sanheGroupOf(zhi) {
  const g = SANHE.find(group => group.slice(0, 3).includes(zhi));
  return g ? g.slice(0, 3).join("") : "";
}

function scanShensha(bazi) {
  const items = [];
  const zhis = [4, 5, 6, 7].map(i => ({ i, ch: bazi[i] }));
  const dayGan = bazi[2];
  const bases = [{ i: 4, name: "年支" }, { i: 6, name: "日支" }];
  const merged = new Map(); // name+目标格 去重合并

  function hit(name, nodeTitle, cell, baseDesc) {
    const key = name + "@" + cell.i;
    if (merged.has(key)) {
      merged.get(key).baseDescs.push(baseDesc);
      return;
    }
    const item = { name, nodeTitle, nodeId: nodeByTitle.get(nodeTitle)?.id || "", cell, baseDescs: [baseDesc] };
    item.scanWhy = `${baseDesc}，目标字落在${slotLabel(cell.i)}${cell.ch}，所以扫到${name}。`;
    merged.set(key, item);
    items.push(item);
  }

  // 以年支、日支起的神煞
  bases.forEach(base => {
    const group = sanheGroupOf(bazi[base.i]);
    if (!group) return;
    const tables = [["桃花", TAOHUA], ["驿马", YIMA], ["华盖", HUAGAI], ["将星", JIANGXING]];
    tables.forEach(([name, table]) => {
      const target = table[group];
      zhis.forEach(z => {
        if (z.i !== base.i && z.ch === target) hit(name, name, z, `以${base.name}${bazi[base.i]}起`);
      });
    });
  });

  // 以日干起的神煞
  (TIANYI[dayGan] || []).forEach(t => {
    zhis.forEach(z => { if (z.ch === t) hit("天乙贵人", "天乙贵人", z, `日干${dayGan}的贵人`); });
  });
  zhis.forEach(z => { if (z.ch === WENCHANG[dayGan]) hit("文昌", "文昌", z, `日干${dayGan}的文昌`); });
  zhis.forEach(z => { if (z.ch === YANGREN[dayGan]) hit("羊刃", "羊刃", z, `日干${dayGan}的刃`); });
  zhis.forEach(z => { if (z.ch === LU_MAP[dayGan]) hit("禄神", "禄神", z, `日干${dayGan}的禄`); });

  // 孤辰寡宿（以年支起）
  const yearZhi = bazi[4];
  const guKey = Object.keys(GUCHEN).find(k => k.includes(yearZhi));
  if (guKey) {
    const [gu, gua] = GUCHEN[guKey];
    zhis.forEach(z => {
      if (z.i === 4) return;
      if (z.ch === gu) hit("孤辰", "孤辰寡宿", z, `年支${yearZhi}起孤辰`);
      if (z.ch === gua) hit("寡宿", "孤辰寡宿", z, `年支${yearZhi}起寡宿`);
    });
  }

  // 空亡（以日柱旬起）
  const g = GAN_IDX[bazi[2]], z = ZHI_IDX[bazi[6]];
  if ((g % 2) === (z % 2)) {
    const k1 = ZHI[(z - g + 10 + 12) % 12], k2 = ZHI[(z - g + 11 + 12) % 12];
    zhis.forEach(cell => {
      if (cell.i !== 6 && (cell.ch === k1 || cell.ch === k2)) {
        hit("空亡", "空亡", cell, `日柱${bazi[2]}${bazi[6]}旬空${k1}${k2}`);
      }
    });
  }

  return items;
}

/* ---------- 纳音 ---------- */
function nayinOf(gan, zhi) {
  const g = GAN_IDX[gan], z = ZHI_IDX[zhi];
  if (g === undefined || z === undefined || (g % 2) !== (z % 2)) return null;
  for (let i = g; i < 60; i += 10) {
    if (i % 12 === z) return NAYIN_NAMES[i >> 1];
  }
  return null;
}

function scanNayin(bazi) {
  return PILLARS.map((p, idx) => {
    const gz = bazi[idx] + bazi[idx + 4];
    const name = nayinOf(bazi[idx], bazi[idx + 4]);
    const node = name ? nodeByTitle.get(name) : null;
    return { pillar: p + "柱", ganzhi: gz, name, nodeId: node?.id || "", brief: nodePlain(node), scanWhy: name ? `${p}柱为${gz}，六十甲子纳音表对应「${name}」。` : `${p}柱${gz}干支阴阳不匹配，所以不取纳音。` };
  });
}

/* ---------- 组合象识别（盘里出现的十神组合，连到组合卡） ---------- */
const CAI_MU_OF_WX = { 木: "未", 火: "戌", 土: "戌", 金: "丑", 水: "辰" };

// 统计盘里出现的十神组（含地支藏干），返回 { 组名: [{god, where}] }
function chartGodGroups(bazi) {
  const dg = bazi[2];
  const groups = {};
  const push = (grp, god, where) => { if (!grp) return; (groups[grp] = groups[grp] || []).push({ god, where }); };
  [0, 1, 3].forEach(p => push(GOD_GROUP[tenGod(dg, bazi[p])], tenGod(dg, bazi[p]), `${PILLARS[p]}干${bazi[p]}`));
  [4, 5, 6, 7].forEach(i => (CANG_GAN[bazi[i]] || []).forEach(hg => {
    const g = tenGod(dg, hg);
    push(GOD_GROUP[g], g, `${PILLARS[i % 4]}支${bazi[i]}藏${hg}`);
  }));
  return groups;
}

// 识别盘中成立的组合卡
function detectCombos(bazi) {
  const g = chartGodGroups(bazi);
  const godsOf = grp => (g[grp] ? [...new Set(g[grp].map(x => x.god))].join("、") : "");
  const has = grp => !!(g[grp] && g[grp].length);
  const rels = scanRelations(bazi);
  const hasChong = rels.some(r => r.kindLabel === "冲");
  const hasHe = rels.some(r => ["合", "三合", "半合", "拱合", "暗合"].includes(r.kindLabel));
  const dayZhi = bazi[6];
  const spouseChuan = [4, 5, 7].some(i => {
    const p = dayZhi + bazi[i], q = bazi[i] + dayZhi;
    return CHUAN_SHENG.includes(p) || CHUAN_SHENG.includes(q) || CHUAN_KE.includes(p) || CHUAN_KE.includes(q);
  });
  const caiWx = WUXING_KE[GAN_WUXING[bazi[2]]];
  const caiMu = CAI_MU_OF_WX[caiWx];
  const caiMuHit = has("财星") && [4, 5, 6, 7].some(i => bazi[i] === caiMu);

  const out = [];
  const add = (title, why) => { const n = nodeByTitle.get(title); if (n) out.push({ nodeTitle: title, nodeId: n.id, why }); };

  // 顺序：具体/少见的组合在前，最宽泛的（冲+宫位、印+文书）在后
  if (has("食伤") && has("官杀")) add("食伤 + 官杀", `盘中${godsOf("食伤")}遇${godsOf("官杀")}：看是食神制杀（吉），还是伤官见官（要小心）。`);
  if (has("印星") && has("财星")) add("印 + 财", `盘中${godsOf("印星")}遇${godsOf("财星")}：先分清是财破印，还是有印护身、财生官护印。`);
  if (has("比劫") && has("财星")) add("比劫 + 财", `盘中${godsOf("比劫")}遇${godsOf("财星")}：留意比劫夺财、合伙分账。`);
  if (caiMuHit) add("墓库 + 财", `财星属${caiWx}，其墓库「${caiMu}」在盘中：财易入库，是财库也可能被关住。`);
  if (spouseChuan) add("穿 + 夫妻宫", `日支（夫妻宫）${dayZhi}被穿：婚姻感情宫位有暗损、难言的别扭。`);
  if (has("财星") && hasHe) add("合 + 财", `盘中有${godsOf("财星")}又有合：财被合住，看是合来（得财）还是合去（失财）。`);
  if (hasChong) add("冲 + 宫位", "盘中有六冲：重点看冲动了哪个宫位、可能应什么变动。");
  if (has("印星")) add("印 + 文书", `盘中有${godsOf("印星")}：印主文书、证件、学历与庇护，办证签约类事看印。`);
  return out;
}

/* ---------- 岁运叠加（大运/流年与原局的作用与应期） ---------- */
// luck: [大运干, 大运支, 流年干, 流年支]，未选为空串
function luckUnits(luck) {
  const arr = Array.isArray(luck) ? luck : ["", "", "", ""];
  const units = [];
  if (arr[0] || arr[1]) units.push({ name: "大运", gi: 8, zi: 9, gan: arr[0], zhi: arr[1] });
  if (arr[2] || arr[3]) units.push({ name: "流年", gi: 10, zi: 11, gan: arr[2], zhi: arr[3] });
  return units;
}

// 岁运干对日主的十神＝这步运/这年的主题
function luckGodThemes(bazi, luck) {
  const dayGan = bazi[2];
  return luckUnits(luck).filter(u => u.gan).map(u => {
    const god = tenGod(dayGan, u.gan);
    const node = nodeByTitle.get(god);
    return { name: u.name, gan: u.gan, god, nodeId: node?.id || "", brief: nodePlain(node) };
  });
}

function scanLuck(bazi, luck) {
  const found = [];
  const units = luckUnits(luck);
  if (!units.length) return found;
  const dayGan = bazi[2];
  const natalGans = [0, 1, 2, 3].map(i => ({ i, ch: bazi[i] }));
  const natalZhis = [4, 5, 6, 7].map(i => ({ i, ch: bazi[i] }));
  const chongPalaceNote = z => ({
    4: "冲年支：根基、祖上、早年环境之事被引动。",
    5: "冲提纲（月令）：全局气候被撼动，应期分量最重。",
    6: "冲夫妻宫（日支）：婚恋与贴身环境先动。",
    7: "冲时支：子女、下属、成果落点之事被引动。"
  }[z.i] || "");

  for (const u of units) {
    if (u.gan) {
      const gc = { i: u.gi, ch: u.gan };
      for (const g of natalGans) {
        const heEl = GAN_HE[pairKey(u.gan, g.ch)] || GAN_HE[pairKey(g.ch, u.gan)];
        if (heEl) found.push(relItem(`${u.name}${u.gan}合${slotLabel(g.i)}${g.ch}`, "合", "k-合", [gc, g], "天干五合",
          `岁运合原局天干，先看合动、合绊${g.i === 2 ? "；合到日主，这步的主题直接找上门" : ""}；欲化${heEl}仍要看月令与通根。`));
        if (u.gan === g.ch) found.push(relItem(`${u.name}${u.gan}与${slotLabel(g.i)}伏吟`, "伏吟", "k-吟", [gc, g], "伏吟", "岁运见同字：旧事重提，这个字管的事加倍显象。"));
      }
    }
    if (u.zhi) {
      const zc = { i: u.zi, ch: u.zhi };
      for (const z of natalZhis) {
        const p12 = pairKey(u.zhi, z.ch), p21 = pairKey(z.ch, u.zhi);
        if (ZHI_CHONG[u.zhi] === z.ch) {
          const kuNote = (KU_MAP[u.zhi] || KU_MAP[z.ch]) ? "又属辰戌丑未之冲，先分开库还是破库。" : "";
          found.push(relItem(`${u.name}${u.zhi}冲${slotLabel(z.i)}${z.ch}`, "冲", "k-冲", [zc, z], "六冲", `${chongPalaceNote(z)}${kuNote}`));
        }
        if (CHUAN_SHENG.includes(p12) || CHUAN_SHENG.includes(p21)) found.push(relItem(`${u.name}${u.zhi}穿${slotLabel(z.i)}${z.ch}`, "穿", "k-穿", [zc, z], "穿", `生穿：${z.i === 6 ? "穿到夫妻宫，" : ""}岁运引动心性与相处模式的转换。`));
        if (CHUAN_KE.includes(p12) || CHUAN_KE.includes(p21)) found.push(relItem(`${u.name}${u.zhi}穿${slotLabel(z.i)}${z.ch}`, "穿", "k-穿", [zc, z], "穿", `克穿：${z.i === 6 ? "穿到夫妻宫，" : ""}实质损伤更硬，穿跑穿走看这步。`));
        const liuheEl = ZHI_LIUHE[p12] || ZHI_LIUHE[p21];
        if (liuheEl) found.push(relItem(`${u.name}${u.zhi}合${slotLabel(z.i)}${z.ch}`, "合", "k-合", [zc, z], "地支六合", `岁运合动原局${z.ch}：${z.i === 6 ? "夫妻宫被合，婚恋之事被引动；" : ""}看是合来、合留还是合绊。`));
        if (ANHE_PAIRS.includes(p12) || ANHE_PAIRS.includes(p21)) found.push(relItem(`${u.name}${u.zhi}暗合${slotLabel(z.i)}${z.ch}`, "暗合", "k-合", [zc, z], "暗合", "岁运暗合：暗线牵连的人事这段时间浮出来。"));
        if (JUE_PAIRS.includes(p12) || JUE_PAIRS.includes(p21)) found.push(relItem(`${u.name}${u.zhi}绝${slotLabel(z.i)}${z.ch}`, "绝", "k-破", [zc, z], "绝", "岁运逢绝：气机不接，看是摆脱旧事还是缘分变薄。"));
        if (PO_PAIRS.includes(p12) || PO_PAIRS.includes(p21)) found.push(relItem(`${u.name}${u.zhi}破${slotLabel(z.i)}${z.ch}`, "破", "k-破", [zc, z], "六破", "四正破口径：岁运来破，旧格局被敲掉一角。"));
        if (u.zhi === z.ch) {
          const note = ZI_XING.has(u.zhi) ? `${u.zhi}${u.zhi}并见也构成自刑，反复纠缠更明显。` : "岁运填实伏吟：原局这个字管的事被点名，虚象转实。";
          found.push(relItem(`${u.name}${u.zhi}与${slotLabel(z.i)}伏吟`, "伏吟", "k-吟", [zc, z], "伏吟", note));
        }
      }
      // 三刑：岁运补字成刑
      XING_GROUPS.forEach(group => {
        if (!group.chars.includes(u.zhi)) return;
        const hits = natalZhis.filter(z => group.chars.includes(z.ch) && z.ch !== u.zhi);
        const distinct = [...new Set(hits.map(z => z.ch))];
        if (distinct.length === 2) {
          found.push(relItem(`${u.name}${u.zhi}补齐${group.chars.join("")}三刑`, "刑", "k-刑", [zc, ...hits], "三刑", `${group.name}：原局半刑被岁运补齐，三字齐动，刑象应期到。`));
        } else if (distinct.length === 1) {
          found.push(relItem(`${u.name}${u.zhi}刑${slotLabel(hits[0].i)}${distinct[0]}`, "刑", "k-刑", [zc, ...hits], "三刑", `${group.name}组半刑，由岁运引动，岁运再补${group.chars.find(c => c !== u.zhi && c !== distinct[0])}则全刑。`));
        }
      });
      // 三合：岁运凑齐成局 / 填实拱位
      SANHE.forEach(([sheng, zhong, mu, el]) => {
        const trio = [sheng, zhong, mu];
        if (!trio.includes(u.zhi)) return;
        const hits = natalZhis.filter(z => trio.includes(z.ch) && z.ch !== u.zhi);
        const distinct = [...new Set(hits.map(z => z.ch))];
        if (distinct.length === 2) {
          found.push(relItem(`${u.name}${u.zhi}凑齐${trio.join("")}三合${el}局`, "三合", "k-合", [zc, ...hits], "地支三合",
            u.zhi === zhong ? `原局两头拱${zhong}，岁运填实中神：虚位成真，${el}局之事应期最明显。` : `岁运补上${u.zhi}，按三合${el}局成局看（仍要验中神${zhong}是否被冲穿绝破）。`));
        }
      });
      // 三会：岁运会齐
      SANHUI.forEach(([a, b, c, el]) => {
        const trio = [a, b, c];
        if (!trio.includes(u.zhi)) return;
        const hits = natalZhis.filter(z => trio.includes(z.ch) && z.ch !== u.zhi);
        const distinct = [...new Set(hits.map(z => z.ch))];
        if (distinct.length === 2) found.push(relItem(`${u.name}${u.zhi}会齐${trio.join("")}三会${el}方`, "三会", "k-合", [zc, ...hits], "地支三会", `岁运到位会成${el}方，一方之气最旺，${el}所主之事集中应。`));
      });
      // 墓库引动
      if (KU_MAP[u.zhi]) {
        const caiWx = WUXING_KE[GAN_WUXING[dayGan]];
        const bits = [];
        if (CAI_MU_OF_WX[caiWx] === u.zhi) bits.push(`正是日主${dayGan}的财库（财属${caiWx}）`);
        const inMu = [0, 1, 2, 3].filter(p => GAN_MU[bazi[p]] === u.zhi).map(p => `${PILLARS[p]}干${bazi[p]}`);
        if (inMu.length) bits.push(`${inMu.join("、")}逢之入墓`);
        if (bits.length) found.push(relItem(`${u.name}${u.zhi}带${KU_MAP[u.zhi]}`, "库", "k-库", [zc], "墓库", `岁运带库：${bits.join("；")}。库要冲开、刑开才用得上，只入不开反而闭气。`));
      }
    }
    // 岁运柱自合
    if (u.gan && u.zhi && ZIHE_PILLARS.has(u.gan + u.zhi)) {
      found.push(relItem(`${u.name}${u.gan}${u.zhi}自合`, "自合", "k-合", [{ i: u.gi, ch: u.gan }, { i: u.zi, ch: u.zhi }], "干支自合", "岁运柱自合：这段时间的事自我纠缠、自己内部消化。"));
    }
  }

  // 大运 × 流年
  const dy = units.find(u => u.name === "大运");
  const ln = units.find(u => u.name === "流年");
  if (dy && ln) {
    if (dy.gan && dy.zhi && dy.gan === ln.gan && dy.zhi === ln.zhi) {
      found.push(relItem(`岁运并临（${dy.gan}${dy.zhi}）`, "伏吟", "k-吟", [{ i: 8, ch: dy.gan }, { i: 9, ch: dy.zhi }, { i: 10, ch: ln.gan }, { i: 11, ch: ln.zhi }], "伏吟", "大运流年同干支：同一股气双倍压过来，这一年最容易见大事。"));
    } else {
      if (dy.gan && ln.gan) {
        const heEl = GAN_HE[pairKey(dy.gan, ln.gan)] || GAN_HE[pairKey(ln.gan, dy.gan)];
        if (heEl) found.push(relItem(`大运${dy.gan}合流年${ln.gan}`, "合", "k-合", [{ i: 8, ch: dy.gan }, { i: 10, ch: ln.gan }], "天干五合", "运与年相合：两股外来之气纠在一起，事情多有牵扯。"));
      }
      if (dy.zhi && ln.zhi) {
        if (ZHI_CHONG[dy.zhi] === ln.zhi) found.push(relItem(`大运${dy.zhi}冲流年${ln.zhi}`, "冲", "k-冲", [{ i: 9, ch: dy.zhi }, { i: 11, ch: ln.zhi }], "六冲", "运与太岁相冲：外环境本身动荡，再看各自牵动原局哪个宫位。"));
        const pk = pairKey(dy.zhi, ln.zhi), qk = pairKey(ln.zhi, dy.zhi);
        if (ZHI_LIUHE[pk] || ZHI_LIUHE[qk]) found.push(relItem(`大运${dy.zhi}合流年${ln.zhi}`, "合", "k-合", [{ i: 9, ch: dy.zhi }, { i: 11, ch: ln.zhi }], "地支六合", "运与太岁相合：外环境合成一股劲，顺逆都被放大。"));
      }
    }
  }

  const order = { 冲: 1, 刑: 2, 穿: 3, 破: 4, 绝: 5, 合: 6, 三合: 7, 三会: 7, 暗合: 8, 自合: 8, 伏吟: 9, 库: 10 };
  return found.sort((x, y) => (order[x.kindLabel] || 99) - (order[y.kindLabel] || 99));
}

/* ---------- 搜索与共象聚合 ---------- */
function escapeHtml(v) {
  return String(v ?? "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function escapeReg(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

function highlight(text, terms) {
  let out = escapeHtml(text);
  terms.forEach(t => {
    if (!t) return;
    out = out.replace(new RegExp(escapeReg(escapeHtml(t)), "g"), m => `<mark>${m}</mark>`);
  });
  return out;
}

function matchNode(node, terms) {
  let score = 0;
  let matchedTerms = 0;
  const evidence = [];
  terms.forEach(term => {
    let termScore = 0;
    const add = (s, label, text) => {
      if (s > termScore) termScore = s;
      if (text && evidence.length < 6) evidence.push({ label, text, s });
    };
    if (node.title.includes(term)) add(100, "词条名", node.title);
    if ((node.aliases || []).some(alias => String(alias).includes(term))) add(82, "别名", (node.aliases || []).join("、"));
    if (node.systemTitle.includes(term) || node.traditionTitle.includes(term)) add(55, "术数来源", `${node.traditionTitle} · ${node.systemTitle}`);
    (node.core || []).forEach(c => { if (c.includes(term)) add(46, "核心象", node.core.join("、")); });
    Object.entries(node.branches || {}).forEach(([key, values]) => {
      if (key.includes(term)) add(26, "分类", key + "：" + values.slice(0, 6).join("、"));
      values.forEach(v => {
        if (String(v).includes(term)) {
          add(key === "大白话" || key === "为什么" ? 22 : 15, key, String(v));
        }
      });
    });
    (node.rules || []).forEach(r => { if (r.includes(term)) add(12, "判断提醒", r); });
    (node.relations || []).forEach(r => { if (r.includes(term)) add(14, "关联", r); });
    if (termScore > 0) matchedTerms++;
    score += termScore;
  });
  if (matchedTerms === 0) return null;
  if (terms.length > 1) score += (matchedTerms - 1) * 60;
  evidence.sort((a, b) => b.s - a.s);
  const seen = new Set();
  const lines = [];
  for (const e of evidence) {
    if (seen.has(e.text)) continue;
    seen.add(e.text);
    lines.push(e);
    if (lines.length >= 2) break;
  }
  return { node, score, evidence: lines };
}

function searchNodes(query, limit = 40, tradition = "all") {
  const terms = query.trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const pool = nodes.filter(node => inTradition(node, tradition));
  return pool
    .map(n => matchNode(n, terms))
    .filter(Boolean)
    .sort((a, b) => b.score - a.score || a.node.title.localeCompare(b.node.title, "zh-CN"))
    .slice(0, limit);
}

/* 搜不到时的近似兜底：按「字」重合度找最接近的词条（只在整词零命中时用） */
function fuzzyNodes(query, tradition = "all", limit = 6) {
  const chars = [...new Set([...query.replace(/\s+/g, "")])];
  if (chars.length < 2) return [];
  const pool = nodes.filter(node => inTradition(node, tradition));
  const scored = [];
  pool.forEach(node => {
    const head = [node.title, ...(node.aliases || []), ...(node.core || [])].join("、");
    const body = Object.values(node.branches || {}).flat().join("、");
    let sc = 0;
    chars.forEach(c => { if (head.includes(c)) sc += 3; else if (body.includes(c)) sc += 1; });
    if (sc >= Math.max(3, chars.length)) scored.push({ node, sc });
  });
  return scored.sort((a, b) => b.sc - a.sc).slice(0, limit).map(x => x.node);
}

const ANTI_KEYS = ["不能这样断", "反例", "不成立条件"];

function antiEvidenceOf(node, terms = []) {
  const out = [];
  Object.entries(node.branches || {}).forEach(([key, values]) => {
    const isAnti = ANTI_KEYS.some(k => key.includes(k)) || key === "小案例";
    if (!isAnti) return;
    values.forEach(v => {
      const text = String(v);
      const isCaseAnti = key === "小案例" && !text.includes("反例");
      if (isCaseAnti) return;
      if (terms.length && !terms.some(t => text.includes(t) || node.title.includes(t) || (node.core || []).some(c => c.includes(t)))) return;
      out.push({ label: key, text });
    });
  });
  return out.slice(0, 3);
}

/* ---------- 根性与推象模型 ---------- */
const ROOT_OVERRIDES = {
  "阴阳": ["显隐", "动静", "内外", "开合"],
  "木": ["生发", "向上", "条达", "伸展"],
  "火": ["发热", "发光", "上炎", "显现"],
  "土": ["承载", "包容", "稳定", "转化"],
  "金": ["坚硬", "收敛", "裁断", "规则"],
  "水": ["流动", "向下", "渗透", "智慧"],
  "正印": ["生我", "庇护", "吸收", "承载"],
  "偏印": ["生我", "偏门", "灵感", "孤独"],
  "比肩": ["同我", "并列", "自主", "分担"],
  "劫财": ["同我", "争夺", "行动", "分流"],
  "食神": ["我生", "温和输出", "享受", "滋养"],
  "伤官": ["我生", "锋利表达", "突破", "反规则"],
  "正财": ["我克", "稳定占有", "经营", "现实"],
  "偏财": ["我克", "流动资源", "机会", "交际"],
  "正官": ["克我", "规则", "名分", "自律"],
  "七杀": ["克我", "压力", "竞争", "决断"],
  "甲木": ["向上", "挺直", "开拓", "担当"],
  "乙木": ["柔韧", "攀附", "曲折", "适应"],
  "丙火": ["太阳", "外放", "照见", "传播"],
  "丁火": ["灯火", "专注", "文明", "持续"],
  "戊土": ["高厚", "承载", "守中", "稳定"],
  "己土": ["田园", "包容", "培育", "转化"],
  "庚金": ["刚硬", "改革", "执行", "裁断"],
  "辛金": ["精致", "锋利", "规则", "价值"],
  "壬水": ["江海", "流动", "汇聚", "变化"],
  "癸水": ["雨露", "渗透", "细密", "滋润"],
  "天干五合": ["牵引", "绑定", "合作", "牵制"],
  "地支六合": ["吸引", "连接", "合留", "合绊"],
  "地支三合": ["汇聚", "成局", "同气", "集团"],
  "六冲": ["对立", "位移", "打散", "变化"],
  "穿": ["暗伤", "破坏连接", "不协调", "深入"],
  "六破": ["破损", "松动", "失约", "不完整"],
  "三刑": ["纠结", "反复", "压力", "失衡"],
  "墓库": ["收藏", "封闭", "积蓄", "开合"],
  "乾兑 -> 金象辅助": ["刚健居上", "圆满坚硬", "贵重光泽", "裁断规则"],
  "震巽 -> 木象辅助": ["发动生长", "风行渗入", "细长伸展", "传播变化"],
  "离 -> 火象辅助": ["明亮显现", "附着传播", "文明礼仪", "外热内虚"],
  "坎 -> 水象辅助": ["流动下陷", "幽深危险", "智慧渗透", "劳苦变化"],
  "坤艮 -> 土象辅助": ["承载包容", "停止界限", "厚重稳定", "孕育收藏"]
};

const DIMENSIONS = [
  { id: "shape", title: "形", hint: "外形、质地、颜色和身体形态", keys: /物象|事物|身体|颜色|形态|外形|材质|器物|自然/ },
  { id: "nature", title: "性", hint: "性情、气质、感受和吉凶倾向", keys: /心理|性情|气质|优点|风险|吉凶|特征|特点/ },
  { id: "position", title: "位", hint: "人物角色、宫位、空间位置和社会层级", keys: /人物|六亲|宫位|方位|场所|位置|家庭|八字落点/ },
  { id: "motion", title: "动", hint: "动作、关系、变化方式和事件性质", keys: /事件|事项|动作|关系|组合|判断|分辨|作用|表现/ },
  { id: "use", title: "用", hint: "功能、职业、用途和现实落点", keys: /职业|功能|用途|行业|工作|应用|文书|财富|疾病/ }
];

const SEARCH_CONTEXTS = [
  { id: "all", title: "不限主题", words: [] },
  { id: "career", title: "事业", words: ["职业", "工作", "事业", "单位", "领导", "规则", "名誉", "权力", "技能"] },
  { id: "love", title: "感情", words: ["婚恋", "夫妻", "配偶", "感情", "桃花", "关系", "吸引", "家庭"] },
  { id: "wealth", title: "财运", words: ["财富", "钱财", "财物", "经营", "客户", "资源", "交易", "收入"] },
  { id: "health", title: "健康", words: ["身体", "疾病", "疼痛", "脏腑", "气血", "药物", "健康", "精神"] },
  { id: "family", title: "家庭", words: ["父母", "子女", "长辈", "家庭", "房屋", "祖辈", "兄弟", "六亲"] },
  { id: "environment", title: "环境", words: ["场所", "地点", "方位", "环境", "建筑", "道路", "房屋", "自然"] }
];

const SEARCH_LENSES = [
  { id: "all", title: "全部落点", keys: null },
  { id: "person", title: "人物", keys: /人物|六亲|家庭|角色/ },
  { id: "event", title: "事件", keys: /事件|事项|判断|表现|关系|组合/ },
  { id: "object", title: "物品", keys: /物象|事物|器物|文书|财富/ },
  { id: "body", title: "身体", keys: /身体|疾病|健康/ },
  { id: "place", title: "地点", keys: /场所|方位|环境|位置/ }
];

function rootEssences(node) {
  return (ROOT_OVERRIDES[node.title] || node.core || []).slice(0, 4);
}

function dimensionForKey(key) {
  return DIMENSIONS.find(d => d.keys.test(key)) || { id: "use", title: "用", hint: "把根性落到现实用途和具体事物" };
}

function dimensionGroups(node) {
  const groups = new Map(DIMENSIONS.map(d => [d.id, { ...d, values: [] }]));
  Object.entries(node.branches || {}).forEach(([key, values]) => {
    if (ANTI_KEYS.some(k => key.includes(k)) || /提醒|口径|反例|为什么|大白话|像什么/.test(key)) return;
    const dim = dimensionForKey(key);
    const group = groups.get(dim.id);
    values.forEach(v => {
      const text = String(v);
      if (text.length <= 12 && group.values.length < 8 && !group.values.includes(text)) group.values.push(text);
    });
  });
  return [...groups.values()].filter(g => g.values.length);
}

function derivationBridge(key, dim) {
  if (/人物|六亲/.test(key)) return "落到人事角色";
  if (/身体|疾病/.test(key)) return "落到身体形位";
  if (/场所|方位|环境/.test(key)) return "落到空间位置";
  if (/职业|行业|工作/.test(key)) return "落到社会功能";
  if (/事件|事项|关系|组合/.test(key)) return "落到行为与关系";
  if (/物象|事物|器物/.test(key)) return "取其形态与质地";
  if (/心理|性情|气质/.test(key)) return "内化为性情感受";
  return `沿“${dim.title}”维度展开`;
}

function contextProfile(contextId) {
  return SEARCH_CONTEXTS.find(c => c.id === contextId) || SEARCH_CONTEXTS[0];
}

function lensProfile(lensId) {
  return SEARCH_LENSES.find(c => c.id === lensId) || SEARCH_LENSES[0];
}

function nodeText(node) {
  return [
    node.title, node.systemTitle, node.traditionTitle, ...(node.aliases || []), ...(node.core || []),
    ...Object.entries(node.branches || {}).flatMap(([k, vs]) => [k, ...vs]),
    ...(node.rules || [])
  ].join(" ");
}

function contextBoost(node, contextId, lensId) {
  const context = contextProfile(contextId);
  const lens = lensProfile(lensId);
  const text = nodeText(node);
  let score = context.words.reduce((sum, w) => sum + (text.includes(w) ? 9 : 0), 0);
  if (lens.keys) {
    Object.entries(node.branches || {}).forEach(([key, values]) => {
      if (lens.keys.test(key)) score += 16 + Math.min(values.length, 6);
    });
  }
  return score;
}

function derivationExamples(node, options = {}) {
  const roots = rootEssences(node);
  if (!roots.length) return [];
  const context = contextProfile(options.context || "all");
  const lens = lensProfile(options.lens || "all");
  const rows = [];
  Object.entries(node.branches || {}).forEach(([key, values]) => {
    if (/大白话|为什么|像什么|提醒|风险|不能这样断|反例|口径|使用提醒/.test(key)) return;
    if (lens.keys && !lens.keys.test(key)) return;
    const dim = dimensionForKey(key);
    values.forEach((value, i) => {
      const term = String(value);
      if (term.length > 12) return;
      const contextScore = context.words.reduce((sum, w) => sum + (term.includes(w) || key.includes(w) ? 2 : 0), 0);
      rows.push({
        term,
        key,
        dim,
        root: roots[(i + key.length) % roots.length],
        bridge: derivationBridge(key, dim),
        score: contextScore
      });
    });
  });
  return rows
    .sort((a, b) => b.score - a.score || a.key.localeCompare(b.key, "zh-CN"))
    .filter((x, i, arr) => arr.findIndex(y => y.term === x.term) === i)
    .slice(0, options.limit || 10);
}

function derivationPathText(row) {
  return `${row.root} → ${row.bridge} → ${row.term}`;
}

function rankResultsByContext(results, contextId, lensId) {
  return results.map((r, index) => ({ ...r, contextScore: contextBoost(r.node, contextId, lensId), originalIndex: index }))
    .sort((a, b) => (b.contextScore - a.contextScore) || (b.score - a.score) || (a.originalIndex - b.originalIndex));
}

/* ---------- 象义树：图数据 ---------- */
const SYS_COLORS = {
  "five-elements": "#ffd54f",
  "source-mapping": "#90a4ae",
  "xiangfa-rules": "#ff8a65",
  "combo-cards": "#f06292",
  "ten-gods": "#ef5350",
  "stems": "#4fc3f7",
  "branches": "#66bb6a",
  "relations": "#26c6da",
  "shen-sha": "#c158dc",
  "nayin": "#d4e157",
  "palace-luck": "#9575cd",
  "liuren-generals": "#ffb74d",
  "liuren-spirits": "#8d6e63",
  "qimen-trigrams": "#80cbc4",
  "qimen-doors": "#ff8a80",
  "qimen-stars": "#90caf9",
  "qimen-deities": "#ce93d8",
  "liuyao-kin": "#a5d6a7",
  "liuyao-spirits": "#ffcc80",
  "liuyao-positions": "#b39ddb"
};

/* relations 里写的词不一定就是库里的条目名：有的是简称（三合＝地支三合），
 * 有的是统称（岁运＝大运+流年）。不给别名它们就被静默丢掉——
 * 改前全库 68 种关联词写了却连不上，「共象」「三元类象」因此成了孤岛。 */
const GRAPH_ALIAS = {
  // 统称 / 类别：连上是为了不丢关系，但信息量低，按归类边降权
  "五行": ["木", "火", "土", "金", "水"],
  "财星": ["正财", "偏财"], "印星": ["正印", "偏印"], "官杀": ["正官", "七杀"],
  "比劫": ["比肩", "劫财"], "食伤": ["食神", "伤官"],
  "官星": ["正官", "七杀"], "文书": ["正印", "偏印"],
  "财富": ["正财", "偏财"], "竞争": ["比肩", "劫财"],
  "合": ["天干五合", "地支六合"], "岁运": ["大运", "流年"],
  "宫位": ["年柱", "月柱", "日支", "时柱"], "贵人": ["天乙贵人", "贵人类"],
  // 简称 / 子目 / 象义对位：都是实打实的关系，不降权
  "冲": ["六冲"], "破": ["六破"], "夫妻宫": ["日支"],
  "三合": ["地支三合"], "六合": ["地支六合"], "三会": ["地支三会"],
  "刑": ["三刑"], "自刑": ["三刑"], "害": ["六害"],
  "生穿": ["穿"], "克穿": ["穿"],
  "入墓": ["墓库"], "开库": ["墓库"],
  "月令": ["月柱"], "日柱": ["日主", "日支"], "太岁": ["流年"],
  "藏干": ["三元类象"], "通根": ["干支互通禄位"],
  "配偶": ["日支"], "子女": ["时柱"], "祖上": ["年柱"], "晚年": ["时柱"]
};
// 上面哪些属于"统称"，其展开出来的边按归类边算代价
const CATEGORY_ALIAS = new Set([
  "五行", "财星", "印星", "官杀", "比劫", "食伤", "官星", "文书",
  "财富", "竞争", "合", "岁运", "宫位", "贵人"
]);

/* 边分两档权重。
 * 归类边＝靠"属于哪个大类"连上的：任一端是五行/阴阳，或经统称别名展开（财星→正财偏财）。
 * 全库 30 个纳音节点内部零连线、全部只挂在五行上，六壬天将奇门八门也各挂一条，
 * 于是最短路径 64% 从五行穿过——取象路径给出的是"都属木"这种废话链。
 * 给归类边更高的代价，让路径优先走冲合刑穿、同名跨术这类真关系边，走不通才回落到五行。 */
const W_REL = 1;
const W_CAT = 3;
const CATEGORY_SYSTEMS = new Set(["five-elements"]);

function buildGraphData(scope) {
  const list = scope ? nodes.filter(n => inTradition(n, scope)) : nodes;
  const gnodes = list.map((n, i) => ({ i, id: n.id, title: n.title, sysId: n.systemId, deg: 0 }));
  const idxByTitle = new Map(gnodes.map(g => [g.title, g.i]));
  const idxById = new Map(gnodes.map(g => [g.id, g.i]));
  const edgeAt = new Map();
  const edges = [];
  list.forEach((n, i) => {
    const fromCat = CATEGORY_SYSTEMS.has(n.systemId);
    (n.relations || []).forEach(r => {
      const direct = idxByTitle.has(r);
      const targets = direct ? [r] : (GRAPH_ALIAS[r] || []);
      targets.forEach(t => {
        const j = idxByTitle.get(t);
        if (j === undefined || j === i) return;
        const w = (CATEGORY_ALIAS.has(r) || fromCat || CATEGORY_SYSTEMS.has(list[j].systemId)) ? W_CAT : W_REL;
        const key = Math.min(i, j) + "-" + Math.max(i, j);
        const at = edgeAt.get(key);
        if (at !== undefined) {
          if (w < edges[at][2]) edges[at][2] = w;
          return;
        }
        edgeAt.set(key, edges.length);
        // 第 4 项记下这条边是不是别名展开来的，树里好把来龙去脉说清楚
        edges.push([i, j, w, direct ? null : { from: i, word: r }]);
      });
    });
  });
  edges.forEach(([a, b]) => { gnodes[a].deg++; gnodes[b].deg++; });
  return { gnodes, edges, idxById };
}

/* ---------- 象义树：连线理由（为什么这两个词连着） ---------- */
// 纳音名 -> 两组干支，如 杨柳木 -> [壬午, 癸未]
const NAYIN_GANZHI = {};
NAYIN_NAMES.forEach((name, k) => {
  NAYIN_GANZHI[name] = [2 * k, 2 * k + 1].map(i => GAN[i % 10] + ZHI[i % 12]);
});

const GOD_GROUP = { 正印: "印星", 偏印: "印星", 比肩: "比劫", 劫财: "比劫", 食神: "食伤", 伤官: "食伤", 正财: "财星", 偏财: "财星", 正官: "官杀", 七杀: "官杀" };
const GROUP_SHENG = { 印星: "比劫", 比劫: "食伤", 食伤: "财星", 财星: "官杀", 官杀: "印星" };
const GROUP_KE = { 印星: "食伤", 比劫: "财星", 食伤: "官杀", 财星: "印星", 官杀: "比劫" };
const GROUP_COMBO_NAME = {
  "官杀印星": "官印相生", "印星比劫": "印生身", "比劫食伤": "身生食伤", "食伤财星": "食伤生财", "财星官杀": "财生官",
  "财星印星": "财破印", "比劫财星": "比劫夺财", "食伤官杀": "食神制杀、伤官见官", "印星食伤": "印制食伤", "官杀比劫": "官杀克身"
};
const SHENSHA_SPOTS = {
  桃花: { spots: "子午卯酉", why: "桃花按三合局起，永远落在子午卯酉四正（沐浴）之位" },
  将星: { spots: "子午卯酉", why: "将星是三合局的中神，只会是子午卯酉" },
  驿马: { spots: "寅申巳亥", why: "驿马按三合局起，永远落在寅申巳亥四驿（长生冲位）" },
  华盖: { spots: "辰戌丑未", why: "华盖是三合局的墓神，只会是辰戌丑未四库" }
};

/* ---------- 跨术符号：标题带「·六壬 /·奇门 /·六爻」后缀 ---------- */
const ART_SUFFIX = /·(六壬|奇门|六爻)$/;
const ART_LABEL = { 六壬: "六壬", 奇门: "奇门", 六爻: "六爻" };
function artOfNode(n) {
  const m = ART_SUFFIX.exec(n?.title || "");
  return m ? m[1] : "";
}
function bareName(n) {
  return (n?.title || "").replace(ART_SUFFIX, "");
}
// 异体字：六壬写「螣蛇」、六爻奇门写「腾蛇」，是同一个
function normalizeArtName(s) {
  return String(s).replace(/螣/g, "腾").replace(/鈎/g, "勾");
}
// type 形如「十二天将 · 土」，拆出类别与五行
function artKind(n) {
  return String(n?.type || "").split("·")[0].trim();
}
function artElement(n) {
  const m = /·\s*([木火土金水])\s*$/.exec(n?.type || "");
  return m ? m[1] : "";
}
function sharedCore(a, b, limit = 3) {
  const set = new Set((b?.core || []).map(String));
  return (a?.core || []).map(String).filter(c => set.has(c)).slice(0, limit);
}

// 取节点代表的单字（甲木->甲、未土->未、五行节点->本字）
function charOfNode(n) {
  if (n.systemId === "stems" || n.systemId === "branches") return n.title[0];
  if (n.systemId === "five-elements" && n.title.length === 1) return n.title;
  return "";
}

const HARM_RELS = new Set(["六冲", "三刑", "六害", "六破", "穿", "反吟", "绝", "患"]);
const HE_RELS = new Set(["天干五合", "地支六合", "暗合", "干支自合", "地支三合", "地支三会"]);

// 需要命理常识才能讲清的连线，逐对手写大白话
const PAIR_NOTES = {
  "财富载体|正财": "财富载体的第一入口就是正财：工资、正业、稳定进项，直接是钱。",
  "财富载体|偏财": "偏财是流动之财：生意、机会财、大众之财，最典型的财富载体。",
  "财富载体|食神": "没有财星也能富：食神是技术、手艺、产品，靠食神生财输出变现。",
  "财富载体|伤官": "伤官是才华、名气、表现力，靠曝光和作品变现，也是财富载体。",
  "财富载体|正印": "印是资质、证书、房产、牌照——凭证类资产同样承载财富。",
  "财富载体|偏印": "偏印是冷门技术、独门手艺、特殊资质，照样能作为变现载体。",
  "财富载体|正官": "官是职位、名分、平台，位置本身带来资源，也是财富的承载方式。",
  "财富载体|七杀": "七杀是权力、掌控、竞争性行业，掌控力可以直接换成资源。",
  "财富载体|比肩": "比劫是人群、人脉、渠道：靠人多成事也能变现，但同时主分财。",
  "财富载体|劫财": "劫财能借人群和胆量成财，也最容易夺财——载体与漏口是同一个字。",
  "干支虚实|干支互通禄位": "坐禄就是天干在地支的本气强根，是“实”的最典型形态。",
  "干支虚实|墓库": "库中余气也是根，但闭在库里透不出来，介于虚实之间，开库才用得上。",
  "干支虚实|生克关系": "定虚实除了看根，还要看全局生扶克泄：被生则实一分，被克泄则虚一分。",
  "干支虚实|日主": "断盘第一步就是定日主的虚实状态，状态定了才谈喜忌和意向。",
  "患|比肩": "患就是同五行不同心的竞争象，比肩正是同类并立，喜则帮身、忌则添堵。",
  "患|劫财": "劫财是患最尖锐的一面：同类抢同一份资源，内耗和夺财都从这里出。",
  "禄神|正财": "禄即俸禄饭碗，与正财的稳定进项同路；身有禄根，财才担得住。",
  "禄神|偏财": "进阶口径把禄也算财富载体：食禄、可享用资源，与偏财的机会财互参。",
  "时柱|食神": "时柱是子女宫，食神是生养输出之星，宫星互参；两者也都主作品和成果。",
  "时柱|日支": "日支时支贴身相邻：日支看自己和配偶，时柱看子女晚年，常一起断家庭内部。",
  "时柱|大运": "时柱管晚年与结果，大运定人生阶段；看晚景要把时柱之象叠在晚年那几步大运上。",
  "华盖|偏印": "华盖与偏印气质同类：孤高、玄学、冷门学问，常互相印证。",
  "羊刃|劫财": "羊刃就是阳干的劫财旺地，刃是劫财的极端形态。",
  "羊刃|七杀": "羊刃驾杀是经典格局：刃的狠劲要靠七杀来统领使用。",
  "禄神|比肩": "禄是日主同气之根，禄位藏干正是比肩。",
  "天乙贵人|正印": "贵人主庇护提携，与正印的庇护、资格之象相合。",
  "天乙贵人|正官": "贵人常应在名分、体制内的提携上，与正官同路。",
  "文昌|正印": "文昌主文书考试，正印主文凭证书，文事相通。",
  "文昌|食神": "文昌主聪明才思，食神主才华输出，都是吐秀之象。",
  "文昌|伤官": "文昌的聪明外露一面，与伤官的表达才华同路。",
  "将星|七杀": "将星主掌权统兵，配七杀（权力威严）最典型。",
  "将星|正官": "将星主掌权，正官主职位名分，合看权位。",
  "将星|正印": "将星配印，权力有靠山有印信，主掌实权。",
  "贵人类|天乙贵人": "天乙贵人是贵人类神煞里的头牌。",
  "贵人类|正印": "贵人类神煞多应庇护提携，与正印同气。",
  "贵人类|正官": "贵人类常应体制内的提携，与正官名分同路。",
  "煞类|七杀": "七杀本身就是十神里的『煞』，凶煞类的核心字。",
  "煞类|三刑": "三刑是煞类总纲下常用的凶象之一。",
  "煞类|羊刃": "羊刃属凶煞类，气烈而狠。",
  "华盖|墓库": "华盖本身就落在辰戌丑未四墓库支上，天生带收藏孤静之气。",
  "孤辰寡宿|华盖": "都偏孤：华盖孤高自处，孤寡孤冷少伴，常合看六亲缘分。",
  "孤辰寡宿|日支": "孤寡落在日支（夫妻宫）才最应婚姻孤象。",
  "干支互通禄位|禄神": "同一个『禄』：禄位讲天干在地支的根，禄神把它当神煞看饭碗根基。",
  "空亡|伏吟": "空亡主虚、伏吟主原地反复，都常表现为使不上劲、没结果。",
  "驿马|六冲": "驿马逢冲则动——马要冲才跑，冲是驿马应事的扳机。",
  "六冲|墓库": "四库逢冲论开库破库，冲是墓库最重要的动象。",
  "地支六合|六冲": "合与冲互为反象：合主绑定、冲主打开；冲可解合，合可绊冲。",
  "海中金|水": "海中金生于甲子乙丑（水旺之地），金沉海底，与水气相依。",
  "三元类象|共象": "都是取象方法论：三元类象提供来源维度，共象取重叠交集。",
  "大运|月柱": "大运从月柱顺逆排出，是月令气数的延伸。",
  "年柱|月柱": "年管祖上早年、月管父母青年，是前后相续的两个宫位。",
  "年柱|大运": "大运一步步走过的气数与年柱根基相应，早年运先看家底。",
  "日主|日支": "日主坐日支：自己与配偶、身与家同在一柱。",
  "日支|流年": "流年冲合日支时，婚姻、家庭、身体的事最容易应验。",
  "日支|六冲": "日支被冲是夫妻宫动的第一信号，主家宅婚姻变动。",
  "官鬼爻 -> 官杀|六冲": "官鬼爻主克身之事，冲同属克动之象，可互相印证。",
  "官鬼爻 -> 官杀|三刑": "官鬼爻主克身之事，刑同属克伤纠缠之象，可互相印证。",
  "地支三合|土": "三合局的收尾（墓神）都是土支——辰戌丑未随局收藏。",
  "地支三会|土": "三会每一方都以土支收尾（春辰夏未秋戌冬丑），土是聚气的收藏端。"
};

function pairNote(a, b) {
  return PAIR_NOTES[a.title + "|" + b.title] || PAIR_NOTES[b.title + "|" + a.title] || null;
}

const FALLBACK_WHY = "两个条目在资料里互相标注为关联词，取象时常放在一起看。";

function explainPair(a, b) {
  // 手写精注 > 结构规则 > 原文摘句 > 兜底
  return pairNote(a, b)
    || explainDirected(a, b) || explainDirected(b, a)
    || explainByQuote(a, b) || explainByQuote(b, a)
    || FALLBACK_WHY;
}

/* 这条边是别名展开出来的（a 的关联词写的是「宫位」，落到 b＝年柱）：
   兜底话在这种边上尤其没意义，直接把来龙去脉说出来。 */
function explainEdge(a, b, via) {
  const why = explainPair(a, b);
  if (via && why === FALLBACK_WHY) {
    return `「${a.title}」的关联词写的是「${via}」，库里对应到「${b.title}」这类条目。`;
  }
  return why;
}

function explainDirected(a, b) {
  const ca = charOfNode(a), cb = charOfNode(b);

  // 纳音 -> 干支 / 五行
  if (a.systemId === "nayin") {
    const pair = NAYIN_GANZHI[a.title] || [];
    if (cb) {
      const hitGz = pair.find(gz => gz.includes(cb));
      if (hitGz && b.systemId === "stems") return `「${a.title}」由${pair.join("、")}两柱组成，${cb}是其中${hitGz}柱的天干。`;
      if (hitGz && b.systemId === "branches") return `「${a.title}」由${pair.join("、")}两柱组成，${cb}是其中${hitGz}柱的地支。`;
      if (b.systemId === "five-elements" && a.title.endsWith(cb)) return `「${a.title}」的纳音五行就是${cb}。`;
    }
    return null;
  }

  // 跨术符号（贵人·六壬 / 值符·奇门 / 腾蛇·六爻）——这正是本站"四术共象"的落点，
  // 原来这 90 条边全落到"互相标注为关联词"的兜底话上，等于什么也没说
  const artA = artOfNode(a);
  if (artA) {
    const kindA = artKind(a), elA = artElement(a);
    if (b.systemId === "five-elements" && elA && b.title === elA) {
      return `「${bareName(a)}」在${ART_LABEL[artA]}的${kindA || "本类"}里属${elA}，取象的五行本气从这里来。`;
    }
    const artB = artOfNode(b);
    const shared = sharedCore(a, b);
    const tail = shared.length ? `两边共有的根性是${shared.join("、")}。` : "两术的资料把它们列为对应位，取象时可以互相印证。";
    if (artB) {
      const same = normalizeArtName(bareName(a)) === normalizeArtName(bareName(b));
      return same
        ? `「${bareName(a)}」在${ART_LABEL[artA]}是${kindA || "一类符号"}、在${ART_LABEL[artB]}是${artKind(b) || "一类符号"}，同一路象换了个盘面。${tail}`
        : `${ART_LABEL[artA]}的${bareName(a)}与${ART_LABEL[artB]}的${bareName(b)}是对应位。${tail}`;
    }
    return `${ART_LABEL[artA]}的${bareName(a)}，对到八字这边就是「${b.title}」。${tail}`;
  }

  // 五行 <- 天干/地支
  if (b.systemId === "five-elements" && cb) {
    if (a.systemId === "stems" && GAN_WUXING[ca] === cb) return `天干${ca}五行属${cb}，是${cb}的${ganYinYang(ca)}性形态。`;
    if (a.systemId === "branches" && ZHI_WUXING[ca] === cb) return `地支${ca}五行属${cb}。`;
    if (a.systemId === "branches" && KU_MAP[ca] === cb + "库") return `${ca}是${cb}库，${cb}的气收藏在${ca}里。`;
  }

  // 五行 <-> 五行
  if (a.systemId === "five-elements" && b.systemId === "five-elements" && ca && cb) {
    if (WUXING_SHENG[ca] === cb) return `五行相生：${ca}生${cb}。`;
    if (WUXING_SHENG[cb] === ca) return `五行相生：${cb}生${ca}。`;
    if (WUXING_KE[ca] === cb) return `五行相克：${ca}克${cb}。`;
    if (WUXING_KE[cb] === ca) return `五行相克：${cb}克${ca}。`;
  }

  if (ca && cb) {
    // 地支 <-> 地支
    if (ZHI_IDX[ca] !== undefined && ZHI_IDX[cb] !== undefined) {
      if (ZHI_CHONG[ca] === cb) return `${ca}${cb}相冲（六冲），一动一开，是最直接的作用关系。`;
      if (ZHI_LIUHE[ca + cb] || ZHI_LIUHE[cb + ca]) return `${ca}${cb}六合，气相亲、能绑在一起。`;
      if (CHUAN_SHENG.includes(ca + cb) || CHUAN_SHENG.includes(cb + ca)) return `${ca}${cb}相穿（生穿），暗中损耗。`;
      if (CHUAN_KE.includes(ca + cb) || CHUAN_KE.includes(cb + ca)) return `${ca}${cb}相穿（克穿），直接卡住生路。`;
      if (PO_PAIRS.includes(ca + cb) || PO_PAIRS.includes(cb + ca)) return `${ca}${cb}相破，完整性受损。`;
      const isAnhePair = ANHE_PAIRS.includes(ca + cb) || ANHE_PAIRS.includes(cb + ca);
      const isJuePair = JUE_PAIRS.includes(ca + cb) || JUE_PAIRS.includes(cb + ca);
      if (isAnhePair && isJuePair) return `${ca}${cb}兼具暗合与绝的口径：暗合看暗线牵连，绝看明气不通。`;
      if (isAnhePair) return `${ca}${cb}暗合，藏干私下勾连。`;
      if (isJuePair) return `${ca}${cb}相绝，气机不接、缘分变薄。`;
      const sh = SANHE.find(g => g.slice(0, 3).includes(ca) && g.slice(0, 3).includes(cb));
      if (sh) return `${ca}${cb}同属${sh.slice(0, 3).join("")}三合${sh[3]}体系，气脉相近；是否成局仍看三字齐全和中神是否被坏。`;
      const hui = SANHUI.find(g => g.slice(0, 3).includes(ca) && g.slice(0, 3).includes(cb));
      if (hui) return `${ca}${cb}同属${hui.slice(0, 3).join("")}三会${hui[3]}方，季节同气。`;
      const xing = XING_GROUPS.find(g => g.chars.includes(ca) && g.chars.includes(cb));
      if (xing) return `${ca}${cb}同在${xing.chars.join("")}${xing.name}组里，相刑纠缠。`;
    }
    // 天干 <-> 地支
    if (GAN_IDX[ca] !== undefined && ZHI_IDX[cb] !== undefined) {
      const parts = [];
      if (LU_MAP[ca] === cb) parts.push(`${ca}的禄在${cb}，${ca}在${cb}最有根气`);
      if ((CANG_GAN[cb] || []).includes(ca)) parts.push(`${cb}的藏干里有${ca}（${(CANG_GAN[cb] || []).join("")}），${ca}在${cb}中通根`);
      if (GAN_MU[ca] === cb) parts.push(`${ca}的墓库在${cb}，气归藏于此`);
      if (YANGREN[ca] === cb) parts.push(`${cb}是${ca}的羊刃（帝旺之地），气最旺最烈`);
      if (parts.length) return parts.join("；") + "。";
      if (GAN_WUXING[ca] === ZHI_WUXING[cb]) return `${ca}与${cb}同属${GAN_WUXING[ca]}，干支同气。`;
    }
    // 天干 <-> 天干
    if (GAN_IDX[ca] !== undefined && GAN_IDX[cb] !== undefined) {
      if (GAN_HE[ca + cb] || GAN_HE[cb + ca]) return `${ca}${cb}天干五合，欲化${GAN_HE[ca + cb] || GAN_HE[cb + ca]}。`;
      if (GAN_WUXING[ca] === GAN_WUXING[cb]) return `${ca}${cb}同属${GAN_WUXING[ca]}，一阳一阴，是同一种气的两副面孔。`;
      if (WUXING_SHENG[GAN_WUXING[ca]] === GAN_WUXING[cb]) return `${GAN_WUXING[ca]}生${GAN_WUXING[cb]}，${ca}能生${cb}。`;
      if (WUXING_KE[GAN_WUXING[ca]] === GAN_WUXING[cb]) return `${GAN_WUXING[ca]}克${GAN_WUXING[cb]}，${ca}能克${cb}。`;
    }
  }

  // 十神 <-> 十神
  if (GOD_GROUP[a.title] && GOD_GROUP[b.title]) {
    const ga = GOD_GROUP[a.title], gb = GOD_GROUP[b.title];
    if (ga === gb) return `${a.title}和${b.title}同属${ga}，一正一偏，象义同源、用法有别。`;
    if (GROUP_SHENG[ga] === gb) return `${ga}生${gb}${GROUP_COMBO_NAME[ga + gb] ? `（${GROUP_COMBO_NAME[ga + gb]}）` : ""}，两者常连着看。`;
    if (GROUP_SHENG[gb] === ga) return `${gb}生${ga}${GROUP_COMBO_NAME[gb + ga] ? `（${GROUP_COMBO_NAME[gb + ga]}）` : ""}，两者常连着看。`;
    if (GROUP_KE[ga] === gb) return `${ga}克${gb}${GROUP_COMBO_NAME[ga + gb] ? `（${GROUP_COMBO_NAME[ga + gb]}）` : ""}，是一对典型的作用关系。`;
    if (GROUP_KE[gb] === ga) return `${gb}克${ga}${GROUP_COMBO_NAME[gb + ga] ? `（${GROUP_COMBO_NAME[gb + ga]}）` : ""}，是一对典型的作用关系。`;
  }

  // 组合卡 -> 组成元素
  if (a.systemId === "combo-cards") {
    const short = b.title[0];
    if (a.title.includes(b.title) || (GOD_GROUP[b.title] && a.title.includes(GOD_GROUP[b.title][0]))) {
      return `「${a.title}」这张组合卡就是由${b.title}这类字参与构成的。`;
    }
    if (a.title.includes(short)) return `「${a.title}」组合里包含「${short}」，${b.title}是它的组成元素之一。`;
  }

  // 神煞 -> 地支落点
  if (a.systemId === "shen-sha" && SHENSHA_SPOTS[a.title] && cb && SHENSHA_SPOTS[a.title].spots.includes(cb)) {
    return `${SHENSHA_SPOTS[a.title].why}，${cb}是其中之一。`;
  }

  // 羊刃 -> 天干
  if (a.title === "羊刃" && b.systemId === "stems" && YANGREN[cb]) {
    return `${cb}的羊刃在${YANGREN[cb]}——阳干才有刃，${b.title}是典型的带刃之干。`;
  }

  // 阴阳 -> 五行
  if (a.title === "阴阳" && b.systemId === "five-elements" && cb) {
    return `每一行都分阴阳两面（如甲为阳${cb}、乙为阴${cb}这样成对），阴阳是五行的底层属性。`;
  }

  // 墓库条目 -> 四库支
  if (a.title === "墓库" && cb && KU_MAP[cb]) {
    return `${cb}就是四墓库之一（${KU_MAP[cb]}），墓库讲的正是这四个字。`;
  }

  // 损伤类关系互连
  if (HARM_RELS.has(a.title) && HARM_RELS.has(b.title)) {
    return "同属损伤动荡类关系，只是方式不同：冲明撞、刑纠缠、穿暗损、破裂缝、害阻隔。";
  }

  // 合类关系互连
  if (HE_RELS.has(a.title) && HE_RELS.has(b.title)) {
    return "同属合类关系：都是把字绑在一起，只是明暗、深浅、成局与否不同。";
  }

  // 象法方法 -> 关系素材
  if (a.systemId === "xiangfa-rules" && b.systemId === "relations") {
    if (a.title === "合象" && (HE_RELS.has(b.title) || b.title.includes("合"))) return `「合象」是统一解读各种合的取象方法，${b.title}是它的素材之一。`;
    if ((a.title === "字象" || a.title === "倒象") && HARM_RELS.has(b.title)) return `「${a.title}」断字时常借冲破来拆解变形，${b.title}是常用的作用方式。`;
    return `「${a.title}」是取象方法，${b.title}是它常用的作用素材。`;
  }

  // 组合卡 -> 关系类型
  if (a.systemId === "combo-cards" && b.systemId === "relations") {
    if ((HE_RELS.has(b.title) || b.title.includes("合")) && a.title.includes("合")) return `「${a.title}」组合里的『合』可以是${b.title}这一类。`;
    if (b.title === "六冲" && a.title.includes("冲")) return `「${a.title}」组合里的『冲』就是六冲。`;
    if (b.title === "墓库" && (a.title.includes("库") || a.title.includes("墓"))) return `「${a.title}」组合里的『库』就是墓库。`;
  }

  // 资料映射条目（六爻/卦象 -> 八字）
  if (a.systemId === "source-mapping" && a.title.includes(" -> ")) {
    const [src, dst] = a.title.split(" -> ");
    if (GOD_GROUP[b.title] && dst.includes(GOD_GROUP[b.title])) {
      return `六爻资料里的${src}对应八字的${GOD_GROUP[b.title]}，${b.title}属${GOD_GROUP[b.title]}，象义可直接迁移借用。`;
    }
    const el = dst[0];
    if (cb && "木火土金水".includes(el) && (GAN_WUXING[cb] === el || ZHI_WUXING[cb] === el)) {
      return `卦象${src}五行属${el}，与${b.title}同气，可借卦象补充${el}类取象。`;
    }
    return `这是${src}到八字体系的映射条目，与「${b.title}」同走一路象义。`;
  }

  return null;
}

// 从条目原文里摘一句提到对方的话作为证据
function explainByQuote(a, b) {
  const needle = b.title;
  for (const [key, values] of Object.entries(a.branches || {})) {
    if (key.includes(needle)) return `「${a.title}」条目专门有一栏「${key}」讲它。`;
    for (const v of values) {
      const s = String(v);
      if (s.includes(needle) && s !== needle) return `「${a.title}」条目里提到：${s.length > 42 ? s.slice(0, 42) + "…" : s}`;
    }
  }
  for (const r of a.rules || []) {
    if (r.includes(needle)) return `「${a.title}」的判断提醒里提到：${r.length > 42 ? r.slice(0, 42) + "…" : r}`;
  }
  return null;
}

/* ---------- 本地存储 ---------- */
function storageGet(key, fallback) {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch { return fallback; }
}

function storageSet(key, value) {
  try { localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value)); } catch { /* 忽略 */ }
}

let chartStudyPart = "all";
let chartBookTagFilter = "";

function baziTitle(arr) {
  if (!Array.isArray(arr) || arr.length !== 8) return "未命名命例";
  return PILLARS.map((p, i) => `${p}:${arr[i]}${arr[i + 4]}`).join(" ");
}

function baziKey(arr) {
  return Array.isArray(arr) ? arr.join("") : "";
}

function uid(prefix = "id") {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function normalizeChartBook(value) {
  if (!Array.isArray(value)) return [];
  return value
    .filter(item => Array.isArray(item?.bazi) && item.bazi.length === 8)
    .map(item => ({
      id: item.id || uid("chart"),
      title: String(item.title || baziTitle(item.bazi)),
      bazi: item.bazi.slice(0, 8),
      note: String(item.note || ""),
      noteSections: normalizeChartNoteSections(item.noteSections, item.note),
      tags: normalizeTags(item.tags),
      createdAt: Number(item.createdAt || Date.now()),
      updatedAt: Number(item.updatedAt || item.createdAt || Date.now())
    }));
}

function chartBookAll() {
  return normalizeChartBook(storageGet("chartBook", []));
}

const CHART_NOTE_FIELDS = [
  { id: "firstLook", title: "初看共象", hint: "先写最显眼的重复象：财、文书、冲动、桃花、库、关系等。" },
  { id: "evidence", title: "盘中证据", hint: "写证据链：哪个字、哪个宫位、哪个关系/十神支持这个象。" },
  { id: "anti", title: "不能这样断", hint: "写反例和边界：哪些结论现在还不能下。" },
  { id: "trigger", title: "岁运触发", hint: "写可能被岁运补齐、冲开、合动、引动的位置。" },
  { id: "review", title: "复盘结论", hint: "事后补：哪些象应了，哪些误取，为什么。" }
];

function normalizeChartNoteSections(value, legacyNote = "") {
  const out = Object.fromEntries(CHART_NOTE_FIELDS.map(f => [f.id, ""]));
  if (value && typeof value === "object") {
    CHART_NOTE_FIELDS.forEach(f => { out[f.id] = String(value[f.id] || ""); });
  } else if (legacyNote) {
    out.firstLook = String(legacyNote);
  }
  return out;
}

function chartNotePlain(sections) {
  const s = normalizeChartNoteSections(sections);
  return CHART_NOTE_FIELDS
    .map(f => s[f.id] ? `${f.title}：${s[f.id]}` : "")
    .filter(Boolean)
    .join("\n");
}

// 复盘笔记草稿：输入即存，防止排盘页任何重渲染吃掉未保存的内容
function chartNoteDraft() {
  const d = storageGet("chartNoteDraft", null);
  return d && d.chartId ? d : null;
}

function clearChartNoteDraft() {
  storageSet("chartNoteDraft", null);
}

function normalizeTags(tags) {
  if (!Array.isArray(tags)) return [];
  return [...new Set(tags.map(t => String(t).trim()).filter(Boolean))].slice(0, 12);
}

function parseTags(text) {
  return normalizeTags(String(text || "").split(/[、,，\s]+/));
}

function suggestedChartTags(arr) {
  const tags = new Set();
  const rels = scanRelations(arr);
  const combos = detectCombos(arr);
  const shensha = scanShensha(arr);
  const add = t => { if (t) tags.add(t); };
  combos.forEach(c => {
    if (c.nodeTitle.includes("夫妻宫")) add("感情");
    if (c.nodeTitle.includes("财")) add("财运");
    if (c.nodeTitle.includes("食伤") || c.nodeTitle.includes("印")) add("学业/技能");
    add(c.nodeTitle);
  });
  rels.forEach(r => {
    if (r.palace.includes("日支")) add("夫妻宫");
    if (r.kindLabel === "冲") add("冲");
    if (r.kindLabel === "穿") add("穿");
    if (r.kindLabel === "库") add("库");
  });
  shensha.forEach(s => {
    if (s.name.includes("桃花")) add("桃花");
    if (s.name.includes("驿马")) add("迁移");
    if (s.name.includes("文昌")) add("学业/文书");
    if (s.name.includes("孤") || s.name.includes("寡")) add("感情");
  });
  if (tags.size === 0) add("待复盘");
  return [...tags].slice(0, 8);
}

function currentChartEntry(book, arr) {
  const key = baziKey(arr);
  return book.find(item => baziKey(item.bazi) === key) || null;
}

function chartStudyDeck() {
  const deck = storageGet("chartStudyDeck", null);
  if (!deck || !Array.isArray(deck.ids)) return { ids: [], items: [], title: "", bazi: [], savedAt: 0 };
  const ids = [...new Set(deck.ids)].filter(id => nodeById.has(id));
  const items = Array.isArray(deck.items)
    ? deck.items.filter(x => x && ids.includes(x.id)).map(x => ({ id: x.id, why: String(x.why || ""), source: String(x.source || "") }))
    : ids.map(id => ({ id, why: "", source: "" }));
  return {
    ids,
    items,
    title: String(deck.title || ""),
    bazi: Array.isArray(deck.bazi) ? deck.bazi.slice(0, 8) : [],
    savedAt: Number(deck.savedAt || 0)
  };
}

function chartStudyNodes() {
  const deck = chartStudyDeck();
  return deck.ids.map(id => nodeById.get(id)).filter(Boolean);
}

const CHART_STUDY_PARTS = [
  { id: "all", title: "全部", sources: [] },
  { id: "chars", title: "字本身", sources: ["年干", "月干", "日干", "时干", "年支", "月支", "日支", "时支"] },
  { id: "gods", title: "十神藏干", sources: ["十神", "藏干十神"] },
  { id: "rels", title: "关系组合", sources: ["干支关系", "组合提示"] },
  { id: "marks", title: "神煞纳音", sources: ["神煞", "纳音"] }
];

function chartStudyPartCounts() {
  const deck = chartStudyDeck();
  const counts = Object.fromEntries(CHART_STUDY_PARTS.map(p => [p.id, 0]));
  counts.all = deck.ids.length;
  deck.items.forEach(item => {
    CHART_STUDY_PARTS.slice(1).forEach(part => {
      if (part.sources.some(src => item.source.includes(src))) counts[part.id]++;
    });
  });
  return counts;
}

function chartStudyNodesByPart(partId) {
  const deck = chartStudyDeck();
  if (partId === "all") return chartStudyNodes();
  const part = CHART_STUDY_PARTS.find(p => p.id === partId) || CHART_STUDY_PARTS[0];
  const ids = deck.items
    .filter(item => part.sources.some(src => item.source.includes(src)))
    .map(item => item.id);
  return [...new Set(ids)].map(id => nodeById.get(id)).filter(Boolean);
}

function collectChartStudyItems(bazi) {
  const map = new Map();
  const add = (nodeId, source, why) => {
    if (!nodeId || !nodeById.has(nodeId)) return;
    if (map.has(nodeId)) {
      const old = map.get(nodeId);
      if (source && !old.source.includes(source)) old.source += `、${source}`;
      return;
    }
    map.set(nodeId, { id: nodeId, source, why });
  };

  bazi.forEach((ch, i) => {
    const n = nodeForChar(ch);
    add(n?.id, slotLabel(i), `${slotLabel(i)}见${ch}，先把这个字本身的五行、性情、像法记住。`);
  });

  detectCombos(bazi).forEach(c => add(c.nodeId, "组合提示", c.why));
  scanRelations(bazi).forEach(r => add(r.nodeId, "干支关系", `${r.name}落在${r.pos}：${r.note || r.brief}`));
  scanShensha(bazi).forEach(s => add(s.nodeId, "神煞", `${s.name}落${slotLabel(s.cell.i)}${s.cell.ch}，${s.baseDescs.join("；")}。`));
  scanNayin(bazi).forEach(n => add(n.nodeId, "纳音", `${n.pillar}${n.ganzhi}为${n.name}，先记它的大象。`));

  const dayGan = bazi[2];
  [0, 1, 3].forEach(p => {
    const god = tenGod(dayGan, bazi[p]);
    const n = nodeByTitle.get(god);
    add(n?.id, "十神", `${PILLARS[p]}干${bazi[p]}对日主${dayGan}为${god}。`);
  });
  [4, 5, 6, 7].forEach(i => (CANG_GAN[bazi[i]] || []).forEach(hg => {
    const god = tenGod(dayGan, hg);
    const n = nodeByTitle.get(god);
    add(n?.id, "藏干十神", `${slotLabel(i)}${bazi[i]}藏${hg}，对日主${dayGan}为${god}。`);
  }));

  return [...map.values()];
}

function chartExportSnapshot(arr) {
  const items = collectChartStudyItems(arr);
  return {
    title: baziTitle(arr),
    studyItems: items.map(item => {
      const n = nodeById.get(item.id);
      return {
        id: item.id,
        title: n?.title || item.id,
        system: n?.systemTitle || "",
        source: item.source,
        why: item.why
      };
    })
  };
}

function chartPathSteps(bazi, season, combos, rels, shensha, nayin, luckInfo) {
  const dayGan = bazi[2], dayZhi = bazi[6], monthZhi = bazi[5];
  const day = `${dayGan}${dayZhi}`;
  const dayRoot = (CANG_GAN[dayZhi] || []).includes(dayGan);
  const sameWxZhi = [4, 5, 6, 7].filter(i => ZHI_WUXING[bazi[i]] === GAN_WUXING[dayGan]).map(i => `${slotLabel(i)}${bazi[i]}`);
  const ganHeTargets = [0, 1, 3].map(i => {
    const heEl = GAN_HE[dayGan + bazi[i]] || GAN_HE[bazi[i] + dayGan];
    return heEl ? `${PILLARS[i]}干${bazi[i]}五合${heEl}` : "";
  }).filter(Boolean);
  const dayProduces = [0, 1, 3].map(i => {
    const god = tenGod(dayGan, bazi[i]);
    return ["食神", "伤官", "正财", "偏财", "正官", "七杀", "正印", "偏印"].includes(god) ? `${PILLARS[i]}干${bazi[i]}为${god}` : "";
  }).filter(Boolean);
  const relTxt = rels.slice(0, 4).map(r => r.name).join("、") || "未扫到明显合冲刑穿破绝";
  const comboTxt = combos.slice(0, 3).map(c => c.nodeTitle).join("、") || "暂未扫到高频组合卡";
  const ssTxt = shensha.slice(0, 3).map(s => `${s.name}在${slotLabel(s.cell.i)}`).join("、");
  const nyTxt = nayin.filter(n => n.name).slice(0, 2).map(n => `${n.pillar}${n.name}`).join("、");
  const supplement = [ssTxt && `神煞：${ssTxt}`, nyTxt && `纳音：${nyTxt}`].filter(Boolean).join("；") || "神煞、纳音可作为补像，不单独定吉凶";
  return [
    {
      title: "1. 日柱入手：先合、再生、再看势",
      body: `先看日干${dayGan}有没有合（合官或合财=所求）：${ganHeTargets.length ? `见${ganHeTargets.join("、")}` : "未见明显天干五合"}；无合再看贴身食伤与十神牵引：${dayProduces.length ? dayProduces.join("、") : "暂不明显"}；若日干无合无生又不在势中，则弃日干，专看日支${dayZhi}与禄比做功。`
    },
    {
      title: "2. 定宾主与体用",
      body: `日时（${day}、${bazi[3] || "?"}${bazi[7] || "?"}）为主位，年月为宾位。印比禄食属“体”，财官杀伤属“用”。主位之体必须有用；理想模式是以主位之体制宾位之用，体不可被无情穿刑冲坏。`
    },
    {
      title: "3. 辨虚实与成势",
      body: `${dayGan}坐${dayZhi}${dayRoot ? "，日支藏干见日干，按有根坐实看" : "，日支不藏日干，须留意透干虚实"}；同五行地支${sameWxZhi.length ? `见${sameWxZhi.join("、")}` : "暂未明显出现"}。盲派口诀：实合固定为制，虚合走脱坏功；分木火阳党与金水阴党看势差。${season ? `月令${monthZhi}（${season.season}）为全局最大环境。` : ""}`
    },
    {
      title: "4. 作用方式与做功效率",
      body: `作用关系：${relTxt}。盲派做功效率以库冲库刑、巳申合最高，纯克制最低；分清制用、化用、生用、合用、墓用，以及正局（制得干净）与反局（反被制）。`
    },
    {
      title: "5. 组合取象与七原则定事",
      body: `组合提示：${comboTxt}。先功后象，用盲派取象七原则（共象、合象、化象、墓象、制象、带象、借象）抓住功神，落到职业、层次、性格与六亲。`
    },
    {
      title: "6. 宫位落点定人事",
      body: "按盲派四柱宫位落地：年柱主祖上、远方、腿足；月柱主父母、单位、躯干；日支主配偶、住宅、五脏；时柱为门户，主子女、车、头面与对外交际。"
    },
    {
      title: "7. 大运流年定应期（原局优先）",
      body: (() => {
        const units = luckInfo?.units || [];
        const items = luckInfo?.items || [];
        if (!units.length) return `原局为车、大运为路，先论原局应期再论大运应期。原局功神清楚后，在下方「岁运应象」叠上大运/流年干支，看哪条做功被引动或破功。${supplement}。`;
        const desc = units.map(u => `${u.name}${u.gan}${u.zhi}`).join("、");
        if (!items.length) return `当前叠加${desc}：与原局暂未扫到明显合冲刑穿破绝，先看运干支是否到位补势或引动十神。${supplement}。`;
        return `当前叠加${desc}：引动 ${items.slice(0, 3).map(x => x.name).join("、")}${items.length > 3 ? ` 等 ${items.length} 条` : ""}。结合原局正反局看是成事应期还是破功应期，详见「岁运应象」。${supplement}。`;
      })()
    }
  ];
}

function chartDerivationRows(items, contextId) {
  const rows = [];
  items.forEach(item => {
    const node = nodeById.get(item.id);
    if (!node) return;
    derivationExamples(node, { context: contextId, limit: 3 }).forEach(path => {
      rows.push({ ...path, node, source: item.source, why: item.why });
    });
  });
  const termSources = new Map();
  rows.forEach(row => {
    if (!termSources.has(row.term)) termSources.set(row.term, new Set());
    termSources.get(row.term).add(row.node.id);
  });
  return rows
    .map(row => ({ ...row, evidenceCount: termSources.get(row.term)?.size || 1 }))
    .sort((a, b) => (b.evidenceCount - a.evidenceCount) || (b.score - a.score))
    .filter((row, i, arr) => arr.findIndex(x => x.node.id === row.node.id && x.term === row.term) === i)
    .slice(0, 8);
}

/* ---------- 学习（间隔复习） ---------- */
const SRS_IVL_DAYS = [0.5, 1, 3, 7, 15, 30];

function srsAll() { return storageGet("srs", {}); }

function scopeNodes(scope) {
  if (scope === "chart-current") return chartStudyNodesByPart(chartStudyPart);
  if (scope.startsWith("tradition:")) {
    return nodes.filter(node => inTradition(node, scope.split(":")[1]));
  }
  // 学习路线的一阶可能跨几个体系（如「关系与神煞」＝干支关系+常用神煞）
  if (scope.startsWith("systems:")) {
    const ids = scope.slice(8).split(",").filter(Boolean);
    return nodes.filter(node => ids.includes(node.systemId));
  }
  return scope === "all" ? nodes : nodes.filter(n => n.systemId === scope);
}

function srsStats(scope) {
  const srs = srsAll();
  let ok = 0, doing = 0, fresh = 0;
  scopeNodes(scope).forEach(n => {
    const e = srs[n.id];
    if (!e || !e.seen) fresh++;
    else if (e.lv >= 3) ok++;
    else doing++;
  });
  return { ok, doing, fresh };
}

function pickStudyNode(scope, excludeId) {
  const srs = srsAll();
  const pool = scopeNodes(scope);
  if (!pool.length) return null;
  const now = Date.now();
  const due = pool.filter(n => n.id !== excludeId && srs[n.id]?.seen && srs[n.id].due <= now)
    .sort((a, b) => (srs[a.id].lv - srs[b.id].lv) || (srs[a.id].due - srs[b.id].due));
  if (due.length) return due[0];
  const fresh = pool.filter(n => n.id !== excludeId && !srs[n.id]?.seen);
  if (fresh.length) return fresh[Math.floor(Math.random() * fresh.length)];
  const rest = pool.filter(n => n.id !== excludeId);
  return rest.length ? rest[Math.floor(Math.random() * rest.length)] : pool[0];
}

function gradeStudy(nodeId, grade) {
  const srs = srsAll();
  const e = srs[nodeId] || { lv: 0, due: 0, seen: 0 };
  e.seen = (e.seen || 0) + 1;
  if (grade === "bad") {
    e.lv = 0;
    e.due = Date.now() + 10 * 60 * 1000;
  } else if (grade === "mid") {
    e.lv = Math.max(1, e.lv);
    e.due = Date.now() + SRS_IVL_DAYS[Math.min(e.lv, 1)] * DAY_MS * 0.5;
  } else {
    e.lv = Math.min((e.lv || 0) + 1, 5);
    e.due = Date.now() + SRS_IVL_DAYS[e.lv] * DAY_MS;
  }
  srs[nodeId] = e;
  storageSet("srs", srs);
}

/* ---------- 学习出题（选择题，全部由 data.js 生成） ---------- */
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function sample(arr, n, exclude = new Set()) {
  const pool = [...new Set(arr)].filter(x => !exclude.has(x));
  return shuffle(pool).slice(0, n);
}

// 一个节点里出现过的所有词，用来排除“其实也对”的干扰项
function nodeWordSet(node) {
  const set = new Set([node.title, node.type]);
  (node.core || []).forEach(w => set.add(w));
  Object.values(node.branches || {}).forEach(vs => vs.forEach(v => set.add(String(v))));
  (node.rules || []).forEach(r => set.add(r));
  (node.relations || []).forEach(r => set.add(r));
  return set;
}

// 地支关系题库：从关系表生成 (甲,乙,关系名,对应词条)
function relQuizPool() {
  const pool = [];
  const chongSeen = new Set();
  Object.entries(ZHI_CHONG).forEach(([a, b]) => {
    const key = [a, b].sort().join("");
    if (chongSeen.has(key)) return;
    chongSeen.add(key);
    pool.push({ a, b, label: "六冲", node: "六冲" });
  });
  Object.keys(ZHI_LIUHE).forEach(k => pool.push({ a: k[0], b: k[1], label: "六合", node: "地支六合" }));
  CHUAN_SHENG.concat(CHUAN_KE).forEach(k => pool.push({ a: k[0], b: k[1], label: "相穿", node: "穿" }));
  PO_PAIRS.forEach(k => pool.push({ a: k[0], b: k[1], label: "相破", node: "六破" }));
  ANHE_PAIRS.forEach(k => pool.push({ a: k[0], b: k[1], label: "暗合", node: "暗合" }));
  JUE_PAIRS.forEach(k => pool.push({ a: k[0], b: k[1], label: "相绝", node: "绝" }));
  SANHE.forEach(([s, z, m]) => pool.push({ a: s, b: m, label: "拱合", node: "地支三合" }));
  return pool;
}
const REL_LABELS = ["六冲", "六合", "拱合", "相穿", "相破", "暗合", "相绝"];

function makePathQuestion(node, pool) {
  const row = derivationExamples(node, { limit: 12 })[0];
  if (!row) return null;
  const correct = derivationPathText(row);
  const otherTerms = pool.filter(n => n.id !== node.id).flatMap(n => derivationExamples(n, { limit: 2 }));
  const distract = shuffle(otherTerms).slice(0, 3).map((x, i) => {
    if (i === 0) return `${row.root} → ${x.bridge} → ${x.term}`;
    if (i === 1) return `${x.root} → ${row.bridge} → ${row.term}`;
    return derivationPathText(x);
  });
  if (distract.length < 3) return null;
  return {
    kind: "path",
    nodeId: node.id,
    prompt: `「${node.title}」推出“${row.term}”，哪条路径最合理？`,
    options: shuffle([{ text: correct, correct: true }, ...distract.map(text => ({ text, correct: false }))]),
    why: `先抓根性“${row.root}”，再${row.bridge}，所以可落到“${row.term}”。`
  };
}

function makeContextQuestion(node, pool) {
  const groups = Object.entries(node.branches || {}).filter(([key, values]) =>
    values.some(v => String(v).length <= 10) && !/大白话|为什么|像什么|提醒|风险|不能这样断|反例|口径/.test(key)
  );
  if (!groups.length) return null;
  const [key, values] = shuffle(groups)[0];
  const correct = values.find(v => String(v).length <= 10);
  // 干扰项必须排除本栏的全部取值：像「地支六合·组合」是「生合+克合」的合集、
  // 「火·物象」与「火·职业」也有天然重词，若只排除 correct 这一个字符串，
  // 抽到同栏的另一个值就会出现「两个选项都对」的坏题。
  const ownSet = new Set(values.map(String));
  const usable = v => String(v).length <= 10 && !ownSet.has(String(v));
  const otherValues = groups.filter(([k]) => k !== key).flatMap(([, vs]) => vs.filter(usable));
  const fallback = pool.filter(n => n.id !== node.id).flatMap(n => Object.values(n.branches || {}).flat()).filter(usable);
  const distract = sample(otherValues.length >= 3 ? otherValues : fallback, 3, new Set([correct]));
  if (!correct || distract.length < 3) return null;
  const dim = dimensionForKey(key);
  return {
    kind: "context",
    nodeId: node.id,
    prompt: `现在重点看“${key}”，「${node.title}」应优先取哪个象？`,
    options: shuffle([{ text: String(correct), correct: true }, ...distract.map(text => ({ text: String(text), correct: false }))]),
    why: `问题限定在“${key}”，要先沿“${dim.title}”维筛选；“${correct}”属于这一层，其他象不是永远错误，只是当前不优先。`
  };
}

function makeQuizQuestion(scope, forcedNode = null, forcedKind = "") {
  const pool = scopeNodes(scope);
  if (!pool.length) return null;
  const relOk = scope === "all" || scope === "relations" || scope === "branches";

  // 约 1/3 概率出地支关系题
  if (!forcedNode && !forcedKind && relOk && Math.random() < 0.2) {
    const q = relQuizPool()[Math.floor(Math.random() * relQuizPool().length)];
    const node = nodeByTitle.get(q.node);
    const distract = sample(REL_LABELS, 3, new Set([q.label]));
    const options = shuffle([{ text: q.label, correct: true }, ...distract.map(t => ({ text: t, correct: false }))]);
    return {
      kind: "rel",
      nodeId: node?.id || null,
      prompt: `地支「${q.a}」和「${q.b}」之间是什么关系？`,
      options,
      why: `${q.a}${q.b}${q.label}。${node ? nodePlain(node) : ""}`
    };
  }

  const node = forcedNode || pickStudyNode(scope, null);
  if (!node) return null;
  const roll = Math.random();
  if (forcedKind === "path" || (!forcedKind && roll < 0.34)) {
    const q = makePathQuestion(node, pool);
    if (q) return q;
  }
  if (forcedKind === "context" || (!forcedKind && roll < 0.62)) {
    const q = makeContextQuestion(node, pool);
    if (q) return q;
  }
  const cores = (node.core || []).filter(Boolean);
  const canReverse = cores.length >= 3;

  // 象→词：给核心象，猜词条名
  if (canReverse && Math.random() < 0.5) {
    const sig = shuffle(cores).slice(0, 4);
    const sameSys = pool.filter(n => n.id !== node.id).map(n => n.title);
    const others = sample(sameSys.length >= 3 ? sameSys : nodes.map(n => n.title), 3, new Set([node.title]));
    const options = shuffle([{ text: node.title, correct: true }, ...others.map(t => ({ text: t, correct: false }))]);
    return {
      kind: "toTitle",
      nodeId: node.id,
      prompt: `“${sig.join("、")}” 说的是哪个词条？`,
      options,
      why: `${node.title}（${node.systemTitle}）：${nodePlain(node)}`
    };
  }

  // 词→象：给词条名，选正确的核心象义
  const correct = cores.length ? cores[Math.floor(Math.random() * Math.min(cores.length, 4))] : node.title;
  const own = nodeWordSet(node);
  const distractPool = [];
  (pool.length >= 8 ? pool : nodes).forEach(n => {
    if (n.id === node.id) return;
    (n.core || []).forEach(c => { if (c.length <= 5 && !own.has(c)) distractPool.push(c); });
  });
  const distract = sample(distractPool, 3, new Set([correct]));
  if (distract.length < 3) return forcedNode ? null : makeQuizQuestion(scope, null, forcedKind); // 干扰项不足，换一题
  const options = shuffle([{ text: correct, correct: true }, ...distract.map(t => ({ text: t, correct: false }))]);
  return {
    kind: "toCore",
    nodeId: node.id,
    prompt: `「${node.title}」最核心的象义，下面哪个对？`,
    options,
    why: `${node.title}：${nodePlain(node)}`
  };
}

/* ================= DOM 层 ================= */
if (typeof document !== "undefined") {

  const el = {
    topHint: document.querySelector("#topHint"),
    globalSearch: document.querySelector("#globalSearch"),
    clearSearch: document.querySelector("#clearSearch"),
    traditionRow: document.querySelector("#traditionRow"),
    quickRow: document.querySelector("#quickRow"),
    searchBody: document.querySelector("#searchBody"),
    baziGrid: document.querySelector("#baziGrid"),
    luckGrid: document.querySelector("#luckGrid"),
    charPicker: document.querySelector("#charPicker"),
    quizMode: document.querySelector("#quizMode"),
    resetBazi: document.querySelector("#resetBazi"),
    chartBook: document.querySelector("#chartBook"),
    chartAnalysis: document.querySelector("#chartAnalysis"),
    studyMode: document.querySelector("#studyMode"),
    dailyStudy: document.querySelector("#dailyStudy"),
    studyScope: document.querySelector("#studyScope"),
    chartStudyFilter: document.querySelector("#chartStudyFilter"),
    studyStats: document.querySelector("#studyStats"),
    studyRoute: document.querySelector("#studyRoute"),
    studyCard: document.querySelector("#studyCard"),
    libraryTraditions: document.querySelector("#libraryTraditions"),
    systemTabs: document.querySelector("#systemTabs"),
    systemDesc: document.querySelector("#systemDesc"),
    libraryNodes: document.querySelector("#libraryNodes"),
    guideBack: document.querySelector("#guideBack"),
    guideBody: document.querySelector("#guideBody"),
    detailBack: document.querySelector("#detailBack"),
    detailCard: document.querySelector("#detailCard")
  };

  const QUICK_TERMS = ["领导", "文书", "财富", "口舌", "婚姻", "疾病", "盗失", "道路", "房产", "隐秘", "合作"];
  const CHANGELOG = [
    ["26.12.29", "🧭 八字全站切换盲派体系——象义库、排盘断命步骤（日柱入手→体用宾主→虚实成势→做功效率→取象七原则→原局应期）及全部 35 篇断事图与题库八字内容全面替换为盲派八字教材与真实命例"],
    ["26.8.14", "🕸️ 象义树大修——默认只铺「我在学」的术（201→155，图例从20个体系收到13个）；取象路径改走带权最短路，绕开「都属木」这类空话（经五行的路径从64%降到16%），全是同类的链会明说「这还不是取象链」；68个写了却连不上的关联词接回51个，跨术对位（六壬贵人↔奇门值符）终于有了真理由；布局存起来不再每次重算"],
    ["26.8.9", "🎯 定「我在学」——查/学/库三处默认范围统一，今日一组只从主修的术里出题（原来在20个体系里轮，一年有126天推的是用不上的术）；学习页新增分阶路线；详情页135种栏位收成四组"],
    ["26.7.24", "🧭 第三阶段四术共库上线——接入六壬神课24、奇门33、六爻13个核心节点，与八字共用根性、五维、双证和学习训练"],
    ["26.7.24", "📘 共通根性教程上线——系统讲解根性、五维、三筛、双证，配乾、冲、正印示例和每日练习模板"],
    ["26.7.23", "🧠 象义学习改为根性推导——详情显示一核五维与生成路径，新增推导练习、情境测验、搜索筛选、排盘证据链和象义树生成链"],
    ["26.7.11", "🗓️ 大运流年叠加上线——排盘页选岁运干支，自动扫引动：冲提纲、穿夫妻宫、补齐三刑、填实拱位、开财库、岁运并临，八步第8步直接报应期入口"],
    ["26.7.11", "🕸️ 象义树孤岛清零——财富载体、干支虚实、时柱接入关系网，新增26条连线全部配好理由"],
    ["26.7.11", "🛟 复盘笔记防丢——输入即存草稿，点盘、选字、切模式都不会吃掉没保存的笔记"],
    ["26.7.9", "📖 进阶资料补充——吸收财运、合象三分、干支互通带象、墓库、空亡神煞等边界口径"],
    ["26.7.9", "🎯 学习页去主观自评——默认客观测验，掌握度只按答题对错更新；解析模式不再出现自评按钮"],
    ["26.7.9", "🧭 排盘取象路径改按八步入命法——日干天元、虚实状态、十干喜忌、意向、格局、作用、宫位大运、岁运应期"],
    ["26.7.9", "🧹 全站口径审校——统一六合/暗合、子卯破刑、六害穿、三合成局与绝暗合重叠说明"],
    ["26.7.9", "📚 PDF 笔记口径校准——以八初中/八高/八公材料为主，补三合破局、生克穿、墓库大限和反例提醒"],
    ["26.7.9", "⚑ 搜索加反例优先——先看不能这样断、反例、不成立条件，再看常规象义"],
    ["26.7.9", "🏷️ 命例本加标签筛选——自动建议感情、财运、冲、穿、桃花等标签，导入导出保留"],
    ["26.7.9", "📌 高频词条补小案例——财库、伤官见官、桃花、夫妻宫等加正例、反例、变体"],
    ["26.7.9", "🔎 搜索加同象不同源——把十神、组合、关系、神煞、纳音、宫位来源分开解释"],
    ["26.7.9", "🧾 命例笔记模板化——按初看共象、盘中证据、不能这样断、岁运触发、复盘结论记录"],
    ["26.7.9", "🧭 排盘加取象路径和学习路线——后续已按八步入命法重排，不再用泛化断盘顺序"],
    ["26.7.9", "🕸️ 共象搜索联动象义树——搜到一批词条后可直接在树上高亮命中，看它们分布和连线"],
    ["26.7.9", "📴 PWA 离线缓存——手机添加到主屏幕后可离线打开，联网时仍优先拉新版本"],
    ["26.7.9", "🌿 排盘补月令提纲与纳音逐柱——先看季节气候，再分年/月/日/时纳音各应什么位置"],
    ["26.7.9", "🔍 排盘结果补“为什么扫到”——关系、神煞、纳音、十神藏干都加检测理由，不只给结论"],
    ["26.7.9", "📦 命例本导出带盘中象快照——每个命例导出时附学习点、来源和入组理由"],
    ["26.7.9", "🧩 十神组合细化成立/不成立条件——官印相生、伤官见官、食神制杀、财破印、比劫夺财更好分辨"],
    ["26.7.9", "🧭 盘中象可分组复习——按字本身、十神藏干、关系组合、神煞纳音拆开刷，先抓一类象再扩展"],
    ["26.7.9", "📝 命例本升级研究笔记——每个已保存八字盘可记录自断、重点共象和复盘结论，导入导出会一起保留"],
    ["26.7.9", "⚠️ 补「不能这样断」反例——伤官见官、财库、桃花、夫妻宫等高频误断点加新手防误用提醒"],
    ["26.7.9", "📚 排盘和学习打通——盘里扫到的天干地支、十神、关系、神煞、纳音可一键加入「盘中象」卡组"],
    ["26.7.9", "🗂️ 命例本上线——可保存多个八字盘，随时载入复盘，并支持 JSON 导入导出"],
    ["26.7.8", "🌳 象义树取象路径——点两个词看最短取象链，逐跳说清为什么这么串；关掉路径回到起点那个字的连线态"],
    ["26.7.8", "🎯 学习加「答题」模式——由词选象 / 由象猜词 / 地支关系判断三种题，答对答错自动喂间隔复习"],
    ["26.7.8", "🧩 排盘加「组合提示」——自动识别印+财、伤官见官、食神制杀、财入库、穿夫妻宫等组合，点进组合卡"],
    ["26.7.8", "🔤 排盘天干候选改每行5个（甲乙丙丁戊 / 己庚辛壬癸），排版更齐"],
    ["26.7.8", "🐛 修复戊土/午火 id 撞车——以前点戊土会误开午火、共享复习记录"],
    ["26.7.8", "🔗 象义树352条连线全部标注理由——为什么杨柳木连着午火、未土，一看就懂"],
    ["26.7.8", "🌌 象义树上线——131个词条织成发光关系网，点谁亮谁、双指缩放、按体系聚焦"],
    ["26.7.7", "📱 手机版整体重做——共象聚合查询 / 点选八字自动解盘 / 学习复习 / 体系图鉴"]
  ];
  const HINTS = {
    search: "先定情境，再从根性推出可用象",
    chart: "看根性、盘中来源与现实落点怎样连起来",
    study: "少背清单，多练从根性现场推象",
    tree: "看根性怎样长成现实象，再看跨词关联",
    library: "按体系慢慢翻",
    guide: "从根性出发，练习推象、筛象和验证",
    detail: "完整象义"
  };
  // 录入顺序：年干→年支→月干→月支→日干→日支→时干→时支
  const ENTRY_ORDER = [0, 4, 1, 5, 2, 6, 3, 7];

  let activeTab = "search";
  let bazi = storageGet("bazi", ["甲", "乙", "丙", "丁", "子", "丑", "午", "酉"]);
  if (!Array.isArray(bazi) || bazi.length !== 8) bazi = ["甲", "乙", "丙", "丁", "子", "丑", "午", "酉"];
  let luck = storageGet("luck", ["", "", "", ""]);
  if (!Array.isArray(luck) || luck.length !== 4) luck = ["", "", "", ""];
  let selectedSlot = 0;
  let quizOn = storageGet("quiz", false);
  let quizRevealed = { rel: false, ss: false };
  let searchContext = storageGet("searchContext", "all");
  if (!SEARCH_CONTEXTS.some(x => x.id === searchContext)) searchContext = "all";
  let searchLens = storageGet("searchLens", "all");
  if (!SEARCH_LENSES.some(x => x.id === searchLens)) searchLens = "all";
  let chartContext = storageGet("chartContext", "all");
  if (!SEARCH_CONTEXTS.some(x => x.id === chartContext)) chartContext = "all";
  let studyScope = storageGet("studyScope", `tradition:${MAJOR_ID}`);
  // 2026-10-22 奇门已删：以前存的「tradition:qimen」这类失效范围退回「我在学」
  if (/^tradition:/.test(studyScope) && !TRADITION_META.some(t => `tradition:${t.id}` === studyScope)) studyScope = `tradition:${MAJOR_ID}`;
  if (studyScope === "chart-current" && !chartStudyDeck().ids.length) studyScope = "all";
  chartStudyPart = storageGet("chartStudyPart", "all");
  if (!CHART_STUDY_PARTS.some(p => p.id === chartStudyPart)) chartStudyPart = "all";
  let studyNodeId = null;
  let studyMode = storageGet("studyMode", "quiz"); // quiz | derive | explain
  if (studyMode === "flip" || !["quiz", "derive", "explain"].includes(studyMode)) {
    studyMode = "quiz";
    storageSet("studyMode", studyMode);
  }
  let currentQuiz = null;
  let quizChosen = -1;
  let dailyQuizKind = "";
  let deriveNodeId = null;
  let deriveDraft = "";
  let deriveRevealed = false;
  let activeTradition = storageGet("activeTradition", MAJOR_ID);
  if (!TRADITION_META.some(item => item.id === activeTradition)) activeTradition = "all";
  let libraryTradition = storageGet("libraryTradition", MAJOR_ID);
  if (!TRADITION_META.some(item => item.id === libraryTradition && item.id !== "all")) libraryTradition = MAJOR_ID;
  let activeSystemId = graph.systems[0]?.id;
  let detailStack = [];
  const viewScroll = {};
  let currentViewKey = null;
  try { history.scrollRestoration = "manual"; } catch { /* 忽略 */ }

  function getViewKey(view) {
    return view === "detail" ? `detail:${detailStack[detailStack.length - 1] || ""}` : `tab:${view}`;
  }

  function restoreViewScroll(key) {
    const top = viewScroll[key] || 0;
    const restore = () => window.scrollTo({ top, left: 0, behavior: "auto" });
    restore();
    requestAnimationFrame(() => { restore(); requestAnimationFrame(restore); });
  }

  /* ---- 视图切换 ---- */
  function showView(view) {
    if (currentViewKey) viewScroll[currentViewKey] = window.scrollY;
    document.querySelectorAll(".view").forEach(v => v.classList.toggle("active", v.id === `view-${view}`));
    document.querySelectorAll(".bottom-nav button").forEach(b => b.classList.toggle("active", b.dataset.view === (view === "detail" || view === "guide" ? activeTab : view)));
    el.topHint.textContent = HINTS[view] || "";
    currentViewKey = getViewKey(view);
    restoreViewScroll(currentViewKey);
    if (view === "tree") treeStart(); else treeStop();
  }

  /* 笔记位置钩子（易术堂共用 notes.js）：记下「哪个标签页＋哪个象义节点」，笔记本里点「回到出处」据此翻回 */
  window.YGN_HOOK = {
    loc: function () { return { tab: activeTab, node: detailStack.length ? detailStack[detailStack.length - 1] : "" }; },
    go: function (l) {
      if (!l) return;
      if (l.tab) switchTab(l.tab);
      if (l.node && nodeById.get(l.node)) openDetail(l.node);
    },
    label: function () {
      var n = detailStack.length ? nodeById.get(detailStack[detailStack.length - 1]) : null;
      return n ? String(n.name || n.title || n.label || n.id || "") : "";
    }
  };

  function switchTab(tab, pushHistory = true) {
    activeTab = tab;
    detailStack = [];
    showView(tab);
    if (pushHistory) history.replaceState({ tab }, "");
  }

  function openDetail(nodeId, pushHistory = true) {
    const node = nodeById.get(nodeId);
    if (!node) return;
    detailStack.push(nodeId);
    renderDetail(node);
    showView("detail");
    if (pushHistory) history.pushState({ tab: activeTab, detail: detailStack.slice() }, "");
  }

  function goBack() {
    if (!detailStack.length) { switchTab(activeTab); return; }
    detailStack.pop();
    if (detailStack.length) {
      const node = nodeById.get(detailStack[detailStack.length - 1]);
      if (node) renderDetail(node);
      showView("detail");
    } else {
      showView(activeTab);
    }
    // 与浏览器历史保持同步；popstate 会重渲染同一状态，属幂等操作
    try { history.back(); } catch { /* 忽略 */ }
  }

  window.addEventListener("popstate", event => {
    const st = event.state || {};
    if (st.guide) {
      detailStack = [];
      activeTab = st.tab || activeTab;
      renderGuide();
      showView("guide");
      return;
    }
    if (st.detail?.length) {
      detailStack = st.detail.slice();
      const node = nodeById.get(detailStack[detailStack.length - 1]);
      if (node) {
        renderDetail(node);
        showView("detail");
        return;
      }
    }
    detailStack = [];
    activeTab = st.tab || activeTab;
    showView(activeTab);
  });

  /* ---- 查询页 ---- */
  /* 横向条：把选中项滚进可视范围。
     只改容器自身的 scrollLeft，不用 scrollIntoView——后者会连带滚动整个页面。 */
  function scrollActiveIntoView(row) {
    if (!row) return;
    const act = row.querySelector("button.active");
    if (!act) return;
    if (row.scrollWidth <= row.clientWidth) return;      // 没溢出就不用动
    const target = act.offsetLeft - (row.clientWidth - act.offsetWidth) / 2;
    const max = row.scrollWidth - row.clientWidth;
    row.scrollLeft = Math.max(0, Math.min(target, max));
  }

  function renderQuickRow(query) {
    el.quickRow.innerHTML = QUICK_TERMS.map(t =>
      `<button type="button" class="${query === t ? "active" : ""}" data-quick="${escapeHtml(t)}">${escapeHtml(t)}</button>`
    ).join("");
    // QUICK_TERMS 有 11 项，靠后的（隐秘/合作等）选中后会落在可视区外、
    // 只在右边缘露出一角，看着像"显示不全"。渲染后归位。
    scrollActiveIntoView(el.quickRow);
  }

  /* 查询范围的唯一入口：范围条和象义树的范围按钮都走这里，
     免得又出现"每切一个页签面对的内容集合就变一次"。 */
  function setActiveTradition(id) {
    if (!TRADITION_META.some(item => item.id === id)) return;
    activeTradition = id;
    storageSet("activeTradition", activeTradition);
    const systems = activeTradition === "all"
      ? graph.systems
      : graph.systems.filter(system => inTradition({ tradition: system.tradition || "bazi", sharedWith: [] }, activeTradition));
    if (!systems.some(system => system.id === activeSystemId)) activeSystemId = systems[0]?.id || graph.systems[0]?.id;
    renderSearch();
    renderLibrary();
  }

  function renderTraditionRows() {
    const searchHtml = TRADITION_META.map(item =>
      `<button type="button" class="${activeTradition === item.id ? "active" : ""}" data-tradition="${escapeHtml(item.id)}">${escapeHtml(item.title)}</button>`
    ).join("");
    const libraryHtml = TRADITION_META.filter(item => item.id !== "all").map(item =>
      `<button type="button" class="${libraryTradition === item.id ? "active" : ""}" data-library-tradition="${escapeHtml(item.id)}">${escapeHtml(item.title)}</button>`
    ).join("");
    el.traditionRow.innerHTML = searchHtml;
    el.libraryTraditions.innerHTML = libraryHtml;
    scrollActiveIntoView(el.traditionRow);
    scrollActiveIntoView(el.libraryTraditions);
  }

  function searchFilterHtml() {
    const context = contextProfile(searchContext);
    const lens = lensProfile(searchLens);
    const active = searchContext !== "all" || searchLens !== "all";
    return `
      <details class="context-filter" ${active ? "open" : ""}>
        <summary><strong>高级筛选</strong><span>${active ? `${escapeHtml(context.title)} · ${escapeHtml(lens.title)}` : "按情境与落点缩小范围"}</span></summary>
        <div class="context-filter-body">
          <div class="context-filter-row">
            ${SEARCH_CONTEXTS.map(c => `<button type="button" class="${searchContext === c.id ? "active" : ""}" data-search-context="${c.id}">${escapeHtml(c.title)}</button>`).join("")}
          </div>
          <div class="context-filter-row lens-row">
            ${SEARCH_LENSES.map(c => `<button type="button" class="${searchLens === c.id ? "active" : ""}" data-search-lens="${c.id}">${escapeHtml(c.title)}</button>`).join("")}
          </div>
        </div>
      </details>`;
  }

  function nodeCardHtml(result, terms) {
    const { node } = result;
    const path = derivationExamples(node, { context: searchContext, lens: searchLens, limit: 1 })[0];
    const boundary = antiEvidenceOf(node, terms || [])[0]?.text
      || node.rules?.[0]
      || node.branches?.["使用提醒"]?.[0]
      || "具体结论需结合位置、状态，并再找一条独立证据。";
    return `
      <button class="node-card" type="button" data-open-node="${escapeHtml(node.id)}">
        <div class="node-title-row">
          <strong>${terms ? highlight(node.title, terms) : escapeHtml(node.title)}</strong>
          <span class="sys-pill">${escapeHtml(node.traditionTitle)} · ${escapeHtml(node.systemTitle)}</span>
        </div>
        <div class="core-row">${rootEssences(node).slice(0, 4).map(c => `<span>${terms ? highlight(c, terms) : escapeHtml(c)}</span>`).join("")}</div>
        ${path ? `<p class="card-derive"><b>推导</b>${escapeHtml(derivationPathText(path))}</p>` : ""}
        <p class="card-boundary"><b>边界</b>${escapeHtml(boundary)}</p>
      </button>`;
  }

  function renderSearch() {
    const query = el.globalSearch.value.trim();
    renderTraditionRows();
    renderQuickRow(query);
    if (!query) {
      const activeTitle = traditionById.get(activeTradition)?.title || "两术共查";
      const activeCount = nodes.filter(node => inTradition(node, activeTradition)).length;
      el.searchBody.innerHTML = `
        <div class="start-card">
          <strong>${escapeHtml(activeTitle)} · ${activeCount} 个象义节点</strong>
          <p>搜现实词，看八字、六壬神课分别从哪里取象。</p>
          <p><b>先看根性</b> → 推出具体象 → 用位置、状态与第二条证据验证。</p>
          <small>不确定搜什么？点上方“文书、财富、口舌”等快捷词。</small>
        </div>`;
      return;
    }
    const terms = query.split(/\s+/).filter(Boolean);
    let results = searchNodes(query, 40, activeTradition);
    if (!results.length) {
      const range = traditionById.get(activeTradition)?.title || "当前范围";
      const near = fuzzyNodes(query, activeTradition);
      el.searchBody.innerHTML = searchFilterHtml() + `<div class="empty-card">${escapeHtml(range)}没有找到「${escapeHtml(query)}」。可切到“两术共查”，或换个说法试试，比如“文书”“领导”“口舌”。</div>` + (near.length ? `<div class="empty-card">你可能想找：${near.map(n => `<a href="#" class="near-link" data-near="${escapeHtml(n.title)}">${escapeHtml(n.title)}</a>`).join("　")}</div>` : "");
      el.searchBody.querySelectorAll(".near-link").forEach(a => a.addEventListener("click", ev => {
        ev.preventDefault();
        const input = document.querySelector("#globalSearch");
        if (input) { input.value = a.dataset.near; input.dispatchEvent(new Event("input", { bubbles: true })); }
      }));
      return;
    }
    results = rankResultsByContext(results, searchContext, searchLens);
    const context = contextProfile(searchContext);
    const lens = lensProfile(searchLens);
    const contextNote = searchContext !== "all" || searchLens !== "all"
      ? `<div class="context-result-note">正在按“${escapeHtml(context.title)} · ${escapeHtml(lens.title)}”优先排序；这是筛选方向，不代表其他象不存在。</div>`
      : "";
    el.searchBody.innerHTML = searchFilterHtml()
      + contextNote
      + `<p class="result-count">找到 ${results.length} 条 · 点开看完整象义与来源</p>`
      + results.map(r => nodeCardHtml(r, terms)).join("");
  }

  /* ---- 共通根性教程 ---- */
  function renderGuide() {
    el.guideBody.innerHTML = `
      <header class="guide-hero">
        <span>取象基本功</span>
        <h2>共通根性：不背一百个象，也能现场推出可用象</h2>
        <p>具体象义是树叶，根性是树根。学习目标不是记住每片树叶，而是知道它为什么从这条根上长出来。</p>
        <div><b>根性</b><i>→</i><b>五维展开</b><i>→</i><b>情境筛选</b><i>→</i><b>双证验证</b></div>
      </header>

      <nav class="guide-toc" aria-label="教程目录">
        <button type="button" data-guide-anchor="guide-what">什么是根性</button>
        <button type="button" data-guide-anchor="guide-use">五步使用法</button>
        <button type="button" data-guide-anchor="guide-cases">三个示例</button>
        <button type="button" data-guide-anchor="guide-common">为什么共通</button>
        <button type="button" data-guide-anchor="guide-practice">每日练习</button>
        <button type="button" data-guide-anchor="guide-level">能力进阶</button>
      </nav>

      <section class="guide-section" id="guide-what">
        <span class="guide-kicker">第一章</span>
        <h3>共通根性到底是什么</h3>
        <p>共通根性是一个符号最稳定的底层动作、性质、位置和关系。它不是最终断语，更不是另一份要背的新清单。</p>
        <div class="guide-callout">
          <b>先记住这句话</b>
          <p>根性负责产生候选象；问题、位置和状态负责删除不相关的象。</p>
        </div>
        <div class="guide-compare">
          <div><small>不推荐</small><strong>乾＝父亲、领导、头、政府、珠宝、圆形……</strong><p>把所有结果平铺出来，只能靠死记。</p></div>
          <div><small>推荐</small><strong>乾＝居上、统领、刚健、圆满、尊贵</strong><p>从少数根性分别推到人物、身体、空间和物品。</p></div>
        </div>
      </section>

      <section class="guide-section" id="guide-use">
        <span class="guide-kicker">第二章</span>
        <h3>实际使用的五个步骤</h3>
        <ol class="guide-steps">
          <li><b>提取根性</b><p>它是什么性质？怎样运动？处在什么位置？与别人怎样发生关系？</p></li>
          <li><b>沿五维展开</b><p><em>形</em>看外形质地，<em>性</em>看性情感受，<em>位</em>看人物空间，<em>动</em>看变化关系，<em>用</em>看职业功能。</p></li>
          <li><b>根据问题筛选</b><p>问事业、感情、财运、健康时，同一个符号的优先象完全不同。</p></li>
          <li><b>回到位置和状态</b><p>看它落在哪里，是旺、弱、受生、受克、被合、被冲、入墓还是空亡。</p></li>
          <li><b>寻找第二条证据</b><p>只有单线索时保留为候选；两个以上独立来源共同指向，才提高判断优先级。</p></li>
        </ol>
        <div class="guide-formula">
          <span>完整取象公式</span>
          <strong>根性 → 五维候选 → 问题筛选 → 位置状态 → 双证验证 → 现实判断</strong>
        </div>
      </section>

      <section class="guide-section" id="guide-cases">
        <span class="guide-kicker">第三章</span>
        <h3>三个完整示例</h3>
        <details class="guide-case" open>
          <summary><b>乾</b><span>从“居上、统领”推出领导、头部和高处</span></summary>
          <div class="guide-case-body">
            <p class="guide-roots"><b>根性</b><span>居上</span><span>统领</span><span>刚健</span><span>圆满</span><span>尊贵</span></p>
            <div class="guide-tree-text">
              <p><b>居上</b> → 身体最高处 → <strong>头部</strong></p>
              <p><b>居上</b> → 组织最高层 → <strong>领导</strong></p>
              <p><b>统领</b> → 社会管理机构 → <strong>政府机关</strong></p>
              <p><b>刚健</b> → 坚硬的物质形态 → <strong>金属、机器</strong></p>
              <p><b>圆满尊贵</b> → 形状与价值 → <strong>圆形器物、珠宝</strong></p>
            </div>
            <p class="guide-filter"><b>怎样筛：</b>问事业优先看领导和管理；问健康优先看头部；问环境优先看高处；问物品再看金属、圆形和贵重。</p>
          </div>
        </details>

        <details class="guide-case">
          <summary><b>冲</b><span>从“对立、位移、打散”推出不同领域的变化</span></summary>
          <div class="guide-case-body">
            <p class="guide-roots"><b>根性</b><span>对立</span><span>位移</span><span>打散</span><span>快速变化</span></p>
            <div class="guide-tree-text">
              <p><b>位移</b> → 工作领域 → <strong>岗位、地点变化</strong></p>
              <p><b>对立打散</b> → 感情领域 → <strong>争执、分开</strong></p>
              <p><b>冲击破开</b> → 健康领域 → <strong>急性问题、碰撞、手术候选</strong></p>
            </div>
            <p class="guide-filter"><b>怎样筛：</b>冲月柱多看平台和父母环境，冲日支多看贴身状态和夫妻关系，冲时柱多看结果、晚年和子女。只有一冲，不应把搬家、离婚、手术全部说一遍。</p>
          </div>
        </details>

        <details class="guide-case">
          <summary><b>正印</b><span>从“生我、庇护、吸收、承载”推出人事与物象</span></summary>
          <div class="guide-case-body">
            <p class="guide-roots"><b>根性</b><span>生我</span><span>庇护</span><span>吸收</span><span>承载</span></p>
            <div class="guide-tree-text">
              <p><b>庇护</b> → 人物角色 → <strong>母亲、长辈、保护者</strong></p>
              <p><b>吸收</b> → 学习能力 → <strong>知识、学历、教育</strong></p>
              <p><b>承载</b> → 现实凭证 → <strong>文书、证件、房屋</strong></p>
              <p><b>单位背书</b> → 社会功能 → <strong>资格、编制、福利</strong></p>
            </div>
            <p class="guide-filter"><b>怎样筛：</b>问事业优先看学历、资质和单位保护；问家庭再看母亲长辈；问房产文书才看房屋、合同和证件。</p>
          </div>
        </details>
      </section>

      <section class="guide-section" id="guide-common">
        <span class="guide-kicker">第四章</span>
        <h3>为什么叫“共通”根性</h3>
        <p>不同术数、不同符号，可能通过不同机制指向同一个现实事物。例如“领导”：</p>
        <div class="guide-source-list">
          <p><b>乾</b><span>居上、统领 → 领导</span></p>
          <p><b>八字官杀</b><span>规则、约束、管理 → 领导</span></p>
        </div>
        <div class="guide-warning">
          <b>共通不等于混用</b>
          <p>共同的是底层逻辑，具体成立仍服从各自术数规则。八字见官杀，不能因此照搬乾卦所有类象；神煞、纳音和其他术数资料也不能脱离本体系独断。</p>
        </div>
      </section>

      <section class="guide-section" id="guide-practice">
        <span class="guide-kicker">第五章</span>
        <h3>每天5～10分钟怎样练</h3>
        <div class="guide-template">
          <p><b>今日符号：</b>________</p>
          <p><b>一、根性：</b>写3～4个底层性质</p>
          <p><b>二、自己推三个象：</b>根性 → 维度 → 现实象</p>
          <p><b>三、限定一个问题：</b>事业 / 感情 / 财运 / 健康 / 家庭</p>
          <p><b>四、主动排除：</b>哪些象虽然成立，但本次不优先</p>
          <p><b>五、第二证据：</b>盘里还有什么独立线索也指向它</p>
        </div>
        <div class="guide-callout">
          <b>练习重点</b>
          <p>只要推导路径合理，不必和资料库一字不差。真正的进步不仅是能推出更多象，更是能删掉与当前问题无关的象。</p>
        </div>
        <button type="button" class="guide-practice-btn" data-guide-practice>进入开放推象练习 →</button>
      </section>

      <section class="guide-section" id="guide-level">
        <span class="guide-kicker">第六章</span>
        <h3>能力提高的四个层级</h3>
        <div class="guide-levels">
          <div><b>1</b><span><strong>认象</strong><small>知道一个符号常见的意思</small></span></div>
          <div><b>2</b><span><strong>推象</strong><small>能说明它为什么可以代表这个</small></span></div>
          <div><b>3</b><span><strong>筛象</strong><small>能根据问题、位置和状态留下少数候选</small></span></div>
          <div><b>4</b><span><strong>验象</strong><small>能用多线索和现实反馈修正自己的路径</small></span></div>
        </div>
        <blockquote>初学者问“它代表什么”；进阶者问“为什么能代表”；熟练者问“当前条件下，哪个象最应该留下”。</blockquote>
      </section>
      <details class="about-panel">
        <summary>关于与近期更新</summary>
        <p>象义随身用于八字、六壬神课两术共通象义的查询、推导和复习；八字排盘已独立到专项工具，关联网络作为详情页的进阶工具保留。</p>
        <div class="dev-log-list">
          ${CHANGELOG.slice(0, 6).map(([d, t]) => `<div class="dev-log-row"><span class="dev-log-date">${escapeHtml(d)}</span><span class="dev-log-text">${escapeHtml(t)}</span></div>`).join("")}
        </div>
      </details>`;
  }

  function openGuide() {
    renderGuide();
    showView("guide");
    history.pushState({ tab: activeTab, guide: true }, "");
  }

  /* ---- 「我在学哪几术」设置 ----
   * 全站默认范围与今日一组都跟着它走。改完立刻重渲染三个页签。 */
  function openMajorPicker() {
    const cur = majorList();
    const body = REAL_TRADITIONS.map(t => `
      <label class="major-opt${cur.includes(t.id) ? " on" : ""}">
        <input type="checkbox" data-major-opt="${escapeHtml(t.id)}" ${cur.includes(t.id) ? "checked" : ""} />
        <b>${escapeHtml(t.title)}</b>
        <span>${nodes.filter(n => inTradition(n, t.id)).length} 个象义节点</span>
      </label>`).join("");
    el.guideBody.innerHTML = `
      <h2>我在学哪几术</h2>
      <p class="major-lead">勾上的会成为「我在学」这个范围：查询、学习、图鉴三处默认都用它，
      今日一组也只从这里出题。<b>没勾的随时还能手动切过去看</b>，只是不再默认混进来。</p>
      <div class="major-list">${body}</div>
      <p class="major-tip">现在是 <b>${escapeHtml(majorTitle())}</b>，共
      ${nodes.filter(n => inTradition(n, MAJOR_ID)).length} 个节点（全部 ${nodes.length} 个）。</p>`;
    showView("guide");
    history.pushState({ tab: activeTab, guide: true }, "");
  }
  function toggleMajor(id, on) {
    const set = new Set(majorList());
    if (on) set.add(id); else set.delete(id);
    // 一个都不留会让全站空掉，至少保住一个
    const next = REAL_TRADITIONS.map(t => t.id).filter(x => set.has(x));
    storageSet("majorTraditions", next.length ? next : [id]);
    openMajorPicker();
    renderTraditionRows();
    renderSearch();
    renderStudy(true);
    renderLibrary();
  }

  /* ---- 排盘页 ---- */
  function renderChart() {
    renderChartBook();
    // 上排天干、下排地支
    const cellsHtml = [];
    for (const row of [0, 4]) {
      for (let p = 0; p < 4; p++) {
        const i = row + p;
        const ch = bazi[i];
        const wx = row === 0 ? GAN_WUXING[ch] : ZHI_WUXING[ch];
        let sub;
        if (row === 0) {
          sub = p === 2 ? "日主" : tenGod(bazi[2], ch);
        } else {
          sub = (CANG_GAN[ch] || []).join(" ");
        }
        cellsHtml.push(`
          <button type="button" class="bazi-cell ${selectedSlot === i ? "active" : ""} ${i === 2 ? "day-master" : ""}" data-slot="${i}">
            <span class="slot">${slotLabel(i)}</span>
            <span class="char wx-${wx}">${escapeHtml(ch)}</span>
            <span class="god">${escapeHtml(sub)}</span>
          </button>`);
      }
    }
    el.baziGrid.innerHTML = cellsHtml.join("");

    // 岁运叠加格（槽位 8-11）
    const luckCells = LUCK_SLOT_LABELS.map((lab, k) => {
      const i = 8 + k;
      const ch = luck[k];
      const wx = ch ? (k % 2 === 0 ? GAN_WUXING[ch] : ZHI_WUXING[ch]) : "";
      const sub = !ch ? "" : (k % 2 === 0 ? tenGod(bazi[2], ch) : (CANG_GAN[ch] || []).join(" "));
      return `
        <button type="button" class="bazi-cell luck-cell ${selectedSlot === i ? "active" : ""} ${ch ? "" : "empty"}" data-slot="${i}">
          <span class="slot">${lab}</span>
          <span class="char ${ch ? "wx-" + wx : ""}">${escapeHtml(ch || "＋")}</span>
          <span class="god">${escapeHtml(sub)}</span>
        </button>`;
    }).join("");
    el.luckGrid.innerHTML = `
      <div class="luck-head">
        <strong>岁运叠加</strong>
        <span>选大运/流年，看引动与应期</span>
        ${luck.some(Boolean) ? `<button type="button" class="ghost-btn" data-luck-clear>清空</button>` : ""}
      </div>
      <div class="luck-cells">${luckCells}</div>`;

    const isLuck = selectedSlot >= 8;
    const isGan = isLuck ? selectedSlot % 2 === 0 : selectedSlot < 4;
    const pool = isGan ? GAN : ZHI;
    const pillarGan = isLuck ? luck[selectedSlot - 9] : bazi[selectedSlot % 4];
    const curChar = isLuck ? luck[selectedSlot - 8] : bazi[selectedSlot];
    let hint = "";
    if (!isGan && pillarGan) {
      hint = `<p class="picker-hint">正选 ${slotLabel(selectedSlot)}。提示：真实${isLuck ? "干支" : "八字"}里阳干配阳支、阴干配阴支（本柱天干为${escapeHtml(pillarGan)}）。</p>`;
    } else {
      hint = `<p class="picker-hint">正选 ${slotLabel(selectedSlot)}。</p>`;
    }
    // 天干10字每行5个（甲乙丙丁戊 / 己庚辛壬癸），地支12字每行6个
    el.charPicker.className = "char-picker " + (isGan ? "cols-5" : "cols-6");
    const clearBtn = isLuck ? `<button type="button" class="picker-none ${curChar ? "" : "active"}" data-char="">不选</button>` : "";
    el.charPicker.innerHTML = hint + clearBtn + pool.map(ch => {
      const dim = !isGan && pillarGan && (GAN_IDX[pillarGan] % 2) !== (ZHI_IDX[ch] % 2);
      return `<button type="button" class="${curChar === ch ? "active" : ""} ${dim ? "dim" : ""}" data-char="${ch}">${ch}</button>`;
    }).join("");

    el.quizMode.checked = !!quizOn;
    renderAnalysis();
  }

  function renderChartBook() {
    const book = chartBookAll();
    const currentKey = baziKey(bazi);
    const current = currentChartEntry(book, bazi);
    const allTags = [...new Set(book.flatMap(item => item.tags || []))].slice(0, 18);
    if (chartBookTagFilter && !allTags.includes(chartBookTagFilter)) chartBookTagFilter = "";
    const visibleBook = chartBookTagFilter ? book.filter(item => (item.tags || []).includes(chartBookTagFilter)) : book;
    const rows = visibleBook.slice().sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 10).map(item => `
      <div class="chart-book-row ${baziKey(item.bazi) === currentKey ? "active" : ""}">
        <button type="button" data-load-chart="${escapeHtml(item.id)}">
          <strong>${escapeHtml(item.title)}</strong>
          <span>${escapeHtml(baziTitle(item.bazi))}</span>
          ${(item.tags || []).length ? `<em>${item.tags.map(t => `#${escapeHtml(t)}`).join(" ")}</em>` : ""}
        </button>
        <button type="button" class="chart-book-del" data-delete-chart="${escapeHtml(item.id)}" aria-label="删除命例">删</button>
      </div>`).join("");
    el.chartBook.innerHTML = `
      <div class="chart-book-head">
        <strong>命例本</strong>
        <span>${book.length ? `${book.length} 个命例` : "先保存当前盘，之后可反复载入"}</span>
      </div>
      <div class="chart-book-actions">
        <button type="button" data-save-chart>保存当前盘</button>
        <button type="button" data-export-charts ${book.length ? "" : "disabled"}>导出</button>
        <button type="button" data-import-charts>导入</button>
      </div>
      ${allTags.length ? `
        <div class="chart-tag-filter">
          <button type="button" class="${chartBookTagFilter ? "" : "active"}" data-chart-tag-filter="">全部</button>
          ${allTags.map(tag => `<button type="button" class="${chartBookTagFilter === tag ? "active" : ""}" data-chart-tag-filter="${escapeHtml(tag)}">#${escapeHtml(tag)}</button>`).join("")}
        </div>` : ""}
      ${current ? (() => {
        const draft = chartNoteDraft();
        const useDraft = draft && draft.chartId === current.id;
        const tagsValue = useDraft ? String(draft.tags || "") : (current.tags || []).join("、");
        return `
        <div class="chart-note-box" data-chart-note-draft-for="${escapeHtml(current.id)}">
          <div class="chart-note-title">命例复盘模板</div>
          <label for="chartTags">标签</label>
          <input id="chartTags" class="chart-tags-input" data-chart-tags-input value="${escapeHtml(tagsValue)}" placeholder="感情、财运、冲、桃花；用顿号或逗号分隔" />
          <div class="chart-tag-suggest">
            <span>建议</span>
            ${suggestedChartTags(bazi).map(tag => `<button type="button" data-add-chart-tag="${escapeHtml(tag)}">#${escapeHtml(tag)}</button>`).join("")}
          </div>
          ${CHART_NOTE_FIELDS.map(field => `
            <label for="chartNote_${escapeHtml(field.id)}">${escapeHtml(field.title)}</label>
            <textarea id="chartNote_${escapeHtml(field.id)}" data-chart-note-field="${escapeHtml(field.id)}" rows="2" placeholder="${escapeHtml(field.hint)}">${escapeHtml(useDraft ? String(draft.sections?.[field.id] || "") : (current.noteSections?.[field.id] || ""))}</textarea>
          `).join("")}
          <div class="chart-note-save-row">
            <button type="button" data-save-chart-note="${escapeHtml(current.id)}">保存笔记</button>
            ${useDraft ? `<span class="chart-note-draft-hint">草稿已自动保留，点保存才写进命例</span>` : ""}
          </div>
        </div>`;
      })() : ""}
      ${rows ? `<div class="chart-book-list">${rows}</div>` : ""}`;
  }

  function relCardHtml(item) {
    return `
      <button class="rel-card ${item.kindClass}" type="button" ${item.nodeId ? `data-open-node="${escapeHtml(item.nodeId)}"` : ""}>
        <div class="rel-title"><strong>${escapeHtml(item.name)}</strong><span class="rel-kind">${escapeHtml(item.kindLabel)}</span></div>
        <p class="rel-pos">${escapeHtml(item.pos)}</p>
        <p class="rel-brief">${escapeHtml(item.brief)}</p>
        ${item.scanWhy ? `<p class="scan-why">为什么扫到：${escapeHtml(item.scanWhy)}</p>` : ""}
        ${item.note ? `<p class="rel-brief">${escapeHtml(item.note)}</p>` : ""}
        <p class="rel-palace">${escapeHtml(item.palace)}</p>
        ${item.nodeId ? `<p class="rel-more">点开看「${escapeHtml(item.nodeTitle)}」完整象义 →</p>` : ""}
      </button>`;
  }

  function renderAnalysis() {
    const rels = scanRelations(bazi);
    const shensha = scanShensha(bazi);
    const nayin = scanNayin(bazi);
    const combos = detectCombos(bazi);
    const season = monthSeasonInfo(bazi);
    const chartStudyItems = collectChartStudyItems(bazi);
    const luckItems = scanLuck(bazi, luck);
    const luckThemes = luckGodThemes(bazi, luck);
    const luckUnitsArr = luckUnits(luck);
    const pathSteps = chartPathSteps(bazi, season, combos, rels, shensha, nayin, { units: luckUnitsArr, items: luckItems });
    const deriveRows = chartDerivationRows(chartStudyItems, chartContext);
    const savedDeck = chartStudyDeck();
    const currentDeckKey = chartStudyItems.map(x => x.id).sort().join("|");
    const savedDeckKey = savedDeck.ids.slice().sort().join("|");
    const isSavedDeck = baziKey(savedDeck.bazi) === baziKey(bazi) && savedDeckKey === currentDeckKey;
    const sourceSummary = [...new Set(chartStudyItems.map(x => x.source).filter(Boolean))].slice(0, 6).join("、");

    const relBody = quizOn && !quizRevealed.rel
      ? `<button class="reveal-btn" type="button" data-reveal="rel">先自己找：盘里哪些字在冲、合、穿、破、刑？想好了点这里揭晓 ${rels.length} 条</button>`
      : (rels.length ? rels.map(relCardHtml).join("") : `<div class="empty-card">这个盘里暂时没扫到干支关系。</div>`);

    const ssCards = shensha.map(s => `
      <button class="info-row" type="button" ${s.nodeId ? `data-open-node="${escapeHtml(s.nodeId)}"` : ""}>
        <div class="row-line"><strong>${escapeHtml(s.name)}</strong><span class="where">${escapeHtml(slotLabel(s.cell.i))}${escapeHtml(s.cell.ch)} · ${escapeHtml(s.baseDescs.join("；"))}</span></div>
        <p class="brief">${escapeHtml(nodePlain(nodeByTitle.get(s.nodeTitle)))}</p>
        <p class="scan-why">为什么扫到：${escapeHtml(s.scanWhy || s.baseDescs.join("；"))}</p>
      </button>`).join("");
    const ssBody = quizOn && !quizRevealed.ss
      ? `<button class="reveal-btn" type="button" data-reveal="ss">先自己找：桃花、驿马、贵人、空亡都落在哪？点这里揭晓 ${shensha.length} 个</button>`
      : (ssCards || `<div class="empty-card">这个盘里没扫到常用神煞。</div>`);

    const nayinBody = nayin.map(n => `
      <button class="info-row" type="button" ${n.nodeId ? `data-open-node="${escapeHtml(n.nodeId)}"` : ""}>
        <div class="row-line"><strong>${escapeHtml(n.pillar)} ${escapeHtml(n.ganzhi)}</strong><span class="where">${n.name ? escapeHtml(n.name) : "干支阴阳不匹配，无纳音"}</span></div>
        ${n.name ? `<p class="brief">${escapeHtml(n.brief)}</p>` : ""}
        <p class="scan-why">为什么扫到：${escapeHtml(n.scanWhy)}</p>
        <p class="scan-why">逐柱取象：${escapeHtml(nayinPillarUse(n.pillar))}</p>
      </button>`).join("");

    const godRows = [0, 1, 3].map(p => {
      const god = tenGod(bazi[2], bazi[p]);
      const gNode = nodeByTitle.get(god);
      return `
        <div class="god-row">
          <span class="pos-label">${PILLARS[p]}干</span>
          <span class="big-char wx-${GAN_WUXING[bazi[p]]}">${escapeHtml(bazi[p])}</span>
          <button type="button" class="god-link" ${gNode ? `data-open-node="${escapeHtml(gNode.id)}"` : ""}>${escapeHtml(god)}</button>
          <span class="god-why">日主${escapeHtml(bazi[2])}看${escapeHtml(bazi[p])}为${escapeHtml(god)}</span>
        </div>`;
    }).join("");
    const hiddenRows = [4, 5, 6, 7].map(i => {
      const ch = bazi[i];
      const parts = (CANG_GAN[ch] || []).map(hg => {
        const god = tenGod(bazi[2], hg);
        const gNode = nodeByTitle.get(god);
        return `<span>${escapeHtml(hg)}</span><button type="button" class="god-link" ${gNode ? `data-open-node="${escapeHtml(gNode.id)}"` : ""}>${escapeHtml(god)}</button>`;
      }).join("");
      const whyParts = (CANG_GAN[ch] || []).map(hg => `${hg}为${tenGod(bazi[2], hg)}`).join("、");
      return `
        <div class="god-row">
          <span class="pos-label">${slotLabel(i)}</span>
          <span class="big-char wx-${ZHI_WUXING[ch]}">${escapeHtml(ch)}</span>
          <span class="hidden-gods">藏 ${parts}</span>
          <span class="god-why">${escapeHtml(ch)}藏干：${escapeHtml(whyParts)}</span>
        </div>`;
    }).join("");

    const comboBody = combos.map(c => `
      <button class="combo-row" type="button" data-open-node="${escapeHtml(c.nodeId)}">
        <div class="row-line"><strong>${escapeHtml(c.nodeTitle)}</strong><span class="combo-go">看组合卡 →</span></div>
        <p class="brief">${escapeHtml(c.why)}</p>
      </button>`).join("");
    const comboSection = combos.length ? `
      <section class="ana-section">
        <div class="ana-head"><h3>组合提示</h3><span class="ana-count">${combos.length} 组</span></div>
        ${comboBody}
      </section>` : "";
    const luckSection = luckUnitsArr.length ? `
      <section class="ana-section luck-section">
        <div class="ana-head"><h3>岁运应象</h3><span class="ana-count">${luckUnitsArr.map(u => u.name + u.gan + u.zhi).join(" ")} · ${luckItems.length} 条</span></div>
        ${luckThemes.map(t => `
          <button class="info-row" type="button" ${t.nodeId ? `data-open-node="${escapeHtml(t.nodeId)}"` : ""}>
            <div class="row-line"><strong>${escapeHtml(t.name)}干${escapeHtml(t.gan)}为${escapeHtml(t.god)}</strong><span class="where">这${t.name === "大运" ? "步运" : "一年"}的主题字</span></div>
            <p class="brief">${escapeHtml(t.brief)}</p>
          </button>`).join("")}
        ${luckItems.length ? luckItems.map(relCardHtml).join("") : `<div class="empty-card">岁运与原局没有扫到明显冲合刑穿破绝，先按平运平年看，主题回到岁运干的十神。</div>`}
      </section>` : "";
    const studyDeckSection = `
      <div class="chart-study-box">
        <div>
          <strong>盘中象学习卡组</strong>
          <p>本盘扫到 ${chartStudyItems.length} 个可复习词条：${escapeHtml(sourceSummary || "天干地支、十神、关系、神煞、纳音")}</p>
        </div>
        <div class="chart-study-actions">
          <button type="button" data-add-chart-study>${isSavedDeck ? "更新卡组" : "加入学"}</button>
          <button type="button" data-go-chart-study ${isSavedDeck ? "" : "disabled"}>去复习</button>
        </div>
        <div class="study-route-actions">
          <span>建议路线</span>
          <button type="button" data-go-chart-study-part="chars" ${isSavedDeck ? "" : "disabled"}>字本身</button>
          <button type="button" data-go-chart-study-part="gods" ${isSavedDeck ? "" : "disabled"}>十神藏干</button>
          <button type="button" data-go-chart-study-part="rels" ${isSavedDeck ? "" : "disabled"}>关系组合</button>
          <button type="button" data-go-chart-study-part="marks" ${isSavedDeck ? "" : "disabled"}>神煞纳音</button>
        </div>
      </div>`;
    const deriveSection = `
      <section class="ana-section chart-derive-section">
        <div class="ana-head"><h3>本盘取象推导链</h3><span class="ana-count">先定主题，再看证据</span></div>
        <div class="chart-context-row">
          ${SEARCH_CONTEXTS.map(c => `<button type="button" class="${chartContext === c.id ? "active" : ""}" data-chart-context="${c.id}">${escapeHtml(c.title)}</button>`).join("")}
        </div>
        <p class="chart-derive-note">这里展示的是候选方向：根性 → 盘中来源 → 现实落点。出现两个以上独立来源，才值得优先验证。</p>
        <div class="chart-derive-list">
          ${deriveRows.map(row => `
            <button type="button" class="chart-derive-row" data-open-node="${escapeHtml(row.node.id)}">
              <div><strong>${escapeHtml(row.node.title)}</strong><span>${escapeHtml(row.source || row.node.systemTitle)}</span><em class="${row.evidenceCount >= 2 ? "multi" : ""}">${row.evidenceCount >= 2 ? `多线索 ×${row.evidenceCount}` : "单线索候选"}</em></div>
              <p><b>${escapeHtml(row.root)}</b><i>→</i><span>${escapeHtml(row.bridge)}</span><i>→</i><b>${escapeHtml(row.term)}</b></p>
              <small>盘中依据：${escapeHtml(row.why || "由当前干支、十神或关系扫描进入")}</small>
            </button>`).join("")}
        </div>
      </section>`;
    const pathSection = `
      <section class="ana-section">
        <div class="ana-head"><h3>盲派断命步骤</h3><span class="ana-count">先功后象 · 日柱入手 · 原局优先</span></div>
        <div class="chart-path-list">
          ${pathSteps.map(step => `
            <div class="chart-path-step">
              <strong>${escapeHtml(step.title)}</strong>
              <p>${escapeHtml(step.body)}</p>
            </div>`).join("")}
        </div>
      </section>`;
    const seasonSection = season ? `
      <section class="ana-section">
        <div class="ana-head"><h3>月令提纲</h3><span class="ana-count">${escapeHtml(season.month)}月 · ${escapeHtml(season.name)}</span></div>
        <button class="info-row season-row" type="button" ${season.nodeId ? `data-open-node="${escapeHtml(season.nodeId)}"` : ""}>
          <div class="row-line"><strong>${escapeHtml(season.season)}</strong><span class="where">${escapeHtml(season.wang)}</span></div>
          <p class="brief">${escapeHtml(season.hint)}</p>
          <p class="scan-why">为什么先看月令：月支是全局气候，决定五行得令与否；同一个字在不同季节，力量和应象会变。</p>
          ${season.plain ? `<p class="scan-why">本月支字象：${escapeHtml(season.plain)}</p>` : ""}
        </button>
      </section>` : "";

    el.chartAnalysis.innerHTML = `
      ${studyDeckSection}
      ${deriveSection}
      ${pathSection}
      ${seasonSection}
      ${comboSection}
      ${luckSection}
      <section class="ana-section">
        <div class="ana-head"><h3>干支关系</h3><span class="ana-count">${rels.length} 条</span></div>
        ${relBody}
      </section>
      <section class="ana-section">
        <div class="ana-head"><h3>神煞</h3><span class="ana-count">${shensha.length} 个</span></div>
        ${ssBody}
      </section>
      <section class="ana-section">
        <div class="ana-head"><h3>四柱纳音</h3></div>
        ${nayinBody}
      </section>
      <section class="ana-section">
        <div class="ana-head"><h3>十神与藏干</h3><span class="ana-count">以日干${escapeHtml(bazi[2])}为主</span></div>
        <div class="god-table">${godRows}${hiddenRows}</div>
      </section>`;
  }

  /* ---- 学习页 ---- */
  function renderDailyStudy() {
    const day = Math.floor(Date.now() / DAY_MS);
    // ⚠️ 原来是 graph.systems[day % 20]——20 个体系按天轮，
    //    其中 9 个属于用不上的术，等于近半数日子推的内容用户根本不学。
    //    现在只在「我在学」的体系里轮。
    const pool = graph.systems.filter(sys => majorList().includes(sys.tradition || "bazi"));
    const ring = pool.length ? pool : graph.systems;
    const sys = ring[day % ring.length];
    // ⚠️ 范围仍用 tradition: 前缀——scopeNodes 只认 "all"/"tradition:x"/systemId，
    //    传 "system:x" 会被当成 systemId 匹配不上，再被 renderStudyScope 回退掉。
    const dailyScope = `tradition:${sys.tradition || "bazi"}`;
    const date = new Date(), dateKey = `${date.getFullYear()}-${date.getMonth()+1}-${date.getDate()}`;
    const done = storageGet(`daily-${dateKey}`, {});
    const steps = [
      { id: "root", label: "看根性", action: "explain" },
      { id: "derive", label: "推三象", action: "derive" },
      { id: "context", label: "做一题", action: "context" }
    ];
    const next = steps.find(step => !done[step.id]);
    el.dailyStudy.innerHTML = `
      <div class="daily-study-head"><strong>今日一组</strong><span>约 5 分钟</span></div>
      <div class="daily-study-topic">${escapeHtml(sys.title)}</div>
      <div class="daily-flow">
        ${steps.map((step, index) => `<span class="${done[step.id] ? "done" : next?.id === step.id ? "current" : ""}"><b>${done[step.id] ? "✓" : index + 1}</b>${step.label}</span>`).join("<i>→</i>")}
        <i>→</i><span class="${next ? "" : "done"}"><b>${next ? "4" : "✓"}</b>完成</span>
      </div>
      <button type="button" class="daily-primary" ${next ? `data-daily-study="${next.action}" data-daily-scope="${escapeHtml(dailyScope)}"` : "disabled"}>
        ${next ? `继续：${next.label} →` : "今日已完成"}
      </button>`;
  }
  function markDailyAuto(id) {
    const date = new Date(), dateKey = `${date.getFullYear()}-${date.getMonth()+1}-${date.getDate()}`;
    const key = `daily-${dateKey}`, done = storageGet(key, {});
    done[id] = true;
    storageSet(key, done); renderDailyStudy();
  }
  let dailyReadToken = 0;
  function trackDailyReading(scope) {
    const token = ++dailyReadToken;
    setTimeout(() => {
      if (token === dailyReadToken && activeTab === "study" && studyMode === "explain" && studyScope === scope) markDailyAuto("root");
    }, 8000);
  }

  function renderStudyMode() {
    el.studyMode.innerHTML = `
      <details>
        <summary>自由练习 <span>${studyMode === "quiz" ? "测验" : studyMode === "derive" ? "推导" : "看解析"}</span></summary>
        <div>
          <button type="button" class="${studyMode === "quiz" ? "active" : ""}" data-study-mode="quiz">测验</button>
          <button type="button" class="${studyMode === "derive" ? "active" : ""}" data-study-mode="derive">推导</button>
          <button type="button" class="${studyMode === "explain" ? "active" : ""}" data-study-mode="explain">看解析</button>
          <button type="button" class="study-guide-btn" data-open-guide>方法</button>
        </div>
      </details>`;
  }

  function renderStudyScope() {
    const scopes = [
      { id: "all", title: "全部" },
      ...TRADITION_META.filter(item => item.id !== "all").map(item => ({
        id: `tradition:${item.id}`,
        title: item.title
      }))
    ];
    // ⚠️ 阶段范围(systems:) 要放行，否则一点学习路线就被回退成整个术
    if (studyScope.startsWith("systems:")) {
      const ids = studyScope.slice(8).split(",");
      const stage = STAGES.find(st => st.systems.join(",") === ids.join(","));
      scopes.push({ id: studyScope, title: stage ? stage.title : "本阶" });
    } else if (!scopes.some(s => s.id === studyScope)) {
      const oldSystem = graph.systems.find(system => system.id === studyScope);
      studyScope = oldSystem ? `tradition:${oldSystem.tradition || "bazi"}` : "all";
      storageSet("studyScope", studyScope);
    }
    el.studyScope.innerHTML = scopes.map(s =>
      `<button type="button" class="${studyScope === s.id ? "active" : ""}" data-scope="${escapeHtml(s.id)}">${escapeHtml(s.title)}</button>`
    ).join("");
  }

  function renderChartStudyFilter() {
    if (studyScope !== "chart-current") {
      el.chartStudyFilter.innerHTML = "";
      return;
    }
    const counts = chartStudyPartCounts();
    if (!counts.all) {
      el.chartStudyFilter.innerHTML = `<div class="empty-card">还没有盘中象卡组。回到「盘」页点“加入学”。</div>`;
      return;
    }
    if (!counts[chartStudyPart]) chartStudyPart = "all";
    el.chartStudyFilter.innerHTML = `
      <div class="chart-study-filter-head">按取象来源复习</div>
      <div class="chart-study-filter-row">
        ${CHART_STUDY_PARTS.map(part => `
          <button type="button" class="${chartStudyPart === part.id ? "active" : ""}" data-chart-study-part="${escapeHtml(part.id)}" ${counts[part.id] ? "" : "disabled"}>
            ${escapeHtml(part.title)}<small>${counts[part.id] || 0}</small>
          </button>`).join("")}
      </div>`;
  }

  function renderStudyStats() {
    const { ok, doing, fresh } = srsStats(studyScope);
    el.studyStats.innerHTML = `
      <div class="stat-box s-ok"><b>${ok}</b><span>测过关</span></div>
      <div class="stat-box s-doing"><b>${doing}</b><span>待巩固</span></div>
      <div class="stat-box s-new"><b>${fresh}</b><span>未测</span></div>`;
    // ⚠️ 路线要单独一个容器——.study-stats 是 flex，塞进去会变成第4项
    //    把三个统计格挤成竖排窄条（踩过）。
    if (el.studyRoute) el.studyRoute.innerHTML = stageRouteHtml();
  }

  /* ---------- 学习路线：把"未测 155"换成看得见的台阶 ----------
   * 象义不是 155 个平级条目，是有先后的：五行是所有词根的源头，
   * 天干地支是载体，十神是关系，关系/神煞是叠加，纳音宫位是补充，
   * 组合取象是综合运用。没有这条顺序，面对一个大列表只会无从下手。
   *
   * ⚠️ 刻意不做锁——不挡着你先看后面的，只是明确"建议下一个学这个"。
   *    与本站一贯取向一致：给方向，不给分数、不设关卡。
   */
  const STAGES = [
    { t: "bazi", title: "底层根性", systems: ["five-elements"],
      hint: "所有象义的词根都从这里长出来，先把六个字吃透" },
    { t: "bazi", title: "干支本象", systems: ["stems", "branches"],
      hint: "十天干十二地支是象的载体，认清各自的性情与形态" },
    { t: "bazi", title: "十神关系", systems: ["ten-gods"],
      hint: "同一个字对不同日主是不同的十神——象由关系决定" },
    { t: "bazi", title: "关系与神煞", systems: ["relations", "shen-sha"],
      hint: "冲合刑穿破让象发生变化，神煞是叠加上去的特定味道" },
    { t: "bazi", title: "纳音与宫位", systems: ["nayin", "palace-luck"],
      hint: "纳音给一柱定调，宫位岁运决定象落在谁身上、什么时候应" },
    { t: "bazi", title: "组合取象", systems: ["combo-cards", "xiangfa-rules", "source-mapping"],
      hint: "把前面几层叠起来读盘——这一阶才是真正的取象" },
    { t: "liuren", title: "六壬根性", systems: ["liuren-generals", "liuren-spirits"],
      hint: "十二天将与十二支神，与八字共用根性、各有本门语境" },
  ];

  /* 当前范围涉及哪几术 → 只显示这几术的阶段 */
  function stagesInScope() {
    if (studyScope === "chart-current") return [];
    let ids;
    if (studyScope.startsWith("tradition:")) ids = traditionIds(studyScope.split(":")[1]);
    else if (studyScope === "all") ids = null;
    else {
      const sys = graph.systems.find(s => s.id === studyScope);
      ids = sys ? [sys.tradition || "bazi"] : null;
    }
    if (!ids) ids = REAL_TRADITIONS.map(t => t.id);
    return STAGES.filter(st => ids.includes(st.t));
  }

  function stageProgress(stage) {
    const srs = srsAll();
    const list = nodes.filter(n => stage.systems.includes(n.systemId));
    const done = list.filter(n => (srs[n.id]?.lv || 0) >= 3).length;
    const next = list.find(n => (srs[n.id]?.lv || 0) < 3);
    return { total: list.length, done, next };
  }

  function stageRouteHtml() {
    const list = stagesInScope();
    if (!list.length) return "";
    // ⚠️ 只让「第一个没走完的」那一阶突出。全都标成当前＝全都不突出，
    //    视线没有落点，又回到"庞大杂乱"的感觉。
    const first = list.find(st => { const p = stageProgress(st); return p.total && p.done < p.total; });
    const rows = list.map(stage => {
      const { total, done, next } = stageProgress(stage);
      if (!total) return "";
      const cur = stage === first;
      const finished = done >= total;
      const dots = total <= 12
        ? `<span class="stage-dots">${"●".repeat(done)}${"○".repeat(total - done)}</span>`
        : `<span class="stage-dots wide"><i style="width:${Math.round(done / total * 100)}%"></i></span>`;
      return `
        <button type="button" class="stage-row${cur ? " current" : finished ? " done" : " todo"}"
                data-stage-systems="${escapeHtml(stage.systems.join(","))}">
          <span class="stage-name">${escapeHtml(stage.title)}</span>
          <span class="stage-count">${done}/${total}</span>
          ${dots}
          ${cur && next ? `<span class="stage-next">从这里开始 · ${escapeHtml(next.title)}</span>` : ""}
          ${cur ? `<span class="stage-hint">${escapeHtml(stage.hint)}</span>` : ""}
          ${finished ? `<span class="stage-hint done">这一阶已经走完</span>` : ""}
        </button>`;
    }).join("");
    return `
      <details class="stage-route" ${first ? "open" : ""}>
        <summary>学习路线 · ${first ? escapeHtml(first.title) : "全部走完"}</summary>
        <div class="stage-list">${rows}</div>
      </details>`;
  }

  function chartStudyReason(nodeId) {
    if (studyScope !== "chart-current") return "";
    const hit = chartStudyDeck().items.find(x => x.id === nodeId);
    return hit?.why || "";
  }

  function renderQuiz(pickNew = false) {
    if (pickNew || !currentQuiz) {
      currentQuiz = makeQuizQuestion(studyScope, null, dailyQuizKind);
      if (currentQuiz && dailyQuizKind === "context") currentQuiz.dailyContext = true;
      dailyQuizKind = "";
      quizChosen = -1;
    }
    if (!currentQuiz) {
      el.studyCard.innerHTML = `<div class="empty-card">这个范围里的词条不够出题。可以换个范围，或切到“解析”看词条。</div>`;
      return;
    }
    const q = currentQuiz;
    const answered = quizChosen >= 0;
    const chosenCorrect = answered && q.options[quizChosen].correct;
    const kindLabel = { rel: "地支关系", path: "推导路径", context: "情境筛选", toTitle: "由象猜词", toCore: "由词选象" }[q.kind] || "";
    const opts = q.options.map((o, i) => {
      let cls = "quiz-opt";
      if (answered) {
        if (o.correct) cls += " correct";
        else if (i === quizChosen) cls += " wrong";
        else cls += " faded";
      }
      return `<button type="button" class="${cls}" data-quiz-opt="${i}" ${answered ? "disabled" : ""}>${escapeHtml(o.text)}</button>`;
    }).join("");
    el.studyCard.innerHTML = `
      <div class="quiz-card">
        <p class="quiz-kind">${escapeHtml(kindLabel)}</p>
        <h3 class="quiz-prompt">${escapeHtml(q.prompt)}</h3>
        <div class="quiz-opts">${opts}</div>
        ${answered ? `
          <div class="quiz-feedback ${chosenCorrect ? "ok" : "no"}">
            <strong>${chosenCorrect ? "答对了 ✓" : "再记一下 ✗"}</strong>
            <p>${escapeHtml(q.why)}</p>
          </div>
          <div class="quiz-after">
            ${q.nodeId ? `<button class="flash-detail-link" type="button" data-open-node="${escapeHtml(q.nodeId)}">看完整象义</button>` : "<span></span>"}
            <button class="quiz-next" type="button" data-quiz-next>下一题 →</button>
          </div>` : ""}
      </div>`;
  }

  function renderDerivePractice(pickNew = false) {
    if (pickNew || !deriveNodeId || !scopeNodes(studyScope).some(n => n.id === deriveNodeId)) {
      deriveNodeId = pickStudyNode(studyScope, deriveNodeId)?.id || null;
      deriveDraft = "";
      deriveRevealed = false;
    }
    const node = nodeById.get(deriveNodeId);
    if (!node) {
      el.studyCard.innerHTML = `<div class="empty-card">这个范围里暂时没有可做推导练习的词条。</div>`;
      return;
    }
    const roots = rootEssences(node);
    const paths = derivationExamples(node, { limit: 6 });
    el.studyCard.innerHTML = `
      <div class="derive-practice">
        <p class="quiz-kind">开放推象 · 不要求和资料库一字不差</p>
        <h3>从「${escapeHtml(node.title)}」推出 3 个现实象</h3>
        <p class="derive-root-prompt">只给根性：${roots.map(r => `<b>${escapeHtml(r)}</b>`).join(" ")}</p>
        <p class="derive-help">试着分别从形、性、位、动、用里选三个方向。重点是说得出“为什么”，不是背标准答案。</p>
        <textarea data-derive-input rows="4" placeholder="例如：根性 → 经过什么维度 → 推出什么象">${escapeHtml(deriveDraft)}</textarea>
        <button type="button" class="derive-reveal" data-derive-reveal ${deriveDraft.trim() ? "" : "disabled"}>${deriveRevealed ? "参考路径已展开" : "写完后看参考路径"}</button>
        ${deriveRevealed ? `
          <div class="derive-reference">
            <strong>参考，不是唯一答案</strong>
            ${paths.map(row => `<p>${escapeHtml(derivationPathText(row))}<small>${escapeHtml(row.dim.title)} · ${escapeHtml(row.key)}</small></p>`).join("")}
            <button type="button" data-derive-next>换一个词继续推 →</button>
          </div>` : ""}
      </div>`;
  }

  function renderStudy(pickNew = false) {
    renderDailyStudy();
    renderStudyMode();
    renderStudyScope();
    renderChartStudyFilter();
    renderStudyStats();
    if (studyMode === "quiz") { renderQuiz(pickNew); return; }
    if (studyMode === "derive") { renderDerivePractice(pickNew); return; }
    if (pickNew || !studyNodeId || !scopeNodes(studyScope).some(n => n.id === studyNodeId)) {
      const next = pickStudyNode(studyScope, studyNodeId);
      studyNodeId = next?.id || null;
    }
    const node = nodeById.get(studyNodeId);
    if (!node) {
      el.studyCard.innerHTML = `<div class="empty-card">这个范围里没有词条。</div>`;
      return;
    }
    const srs = srsAll()[node.id];
    const status = !srs?.seen ? "未测过" : (srs.lv >= 3 ? "测验通过 · 复习" : `测验进度 ${srs.lv}/5`);
    const chartWhy = chartStudyReason(node.id);
    const like = node.branches?.["像什么"];
    const why = node.branches?.["为什么"];
    const anti = node.branches?.["不能这样断"];
    const roots = rootEssences(node);
    const paths = derivationExamples(node, { limit: 3 });
    el.studyCard.innerHTML = `
      <div class="flash-card">
        <p class="flash-meta">${escapeHtml(node.systemTitle)} · ${escapeHtml(node.type)} · ${escapeHtml(status)}</p>
        <h2 class="flash-title" style="font-size:28px">${escapeHtml(node.title)}</h2>
        <p class="flash-root-label">今天只记根性</p>
        <div class="flash-core">${roots.map(c => `<span>${escapeHtml(c)}</span>`).join("")}</div>
        ${chartWhy ? `<p class="flash-chart-why">${escapeHtml(chartWhy)}</p>` : ""}
        <p class="flash-plain">${escapeHtml(nodePlain(node))}</p>
        ${paths.length ? `<div class="flash-paths">${paths.map(row => `<p>${escapeHtml(derivationPathText(row))}</p>`).join("")}</div>` : ""}
        ${like?.length ? `<p class="flash-like">像什么：${escapeHtml(like.slice(0, 4).join("、"))}</p>` : ""}
        ${why?.length ? `<p class="flash-like">为什么：${escapeHtml(why.slice(0, 2).join("；"))}</p>` : ""}
        ${anti?.length ? `<p class="flash-like">防误断：${escapeHtml(anti[0])}</p>` : ""}
      </div>
      <div class="quiz-after">
        <button class="flash-detail-link" type="button" data-open-node="${escapeHtml(node.id)}">看完整象义</button>
        <button class="quiz-next" type="button" data-study-next>换一个解析 →</button>
      </div>`;
  }

  /* ---- 图鉴页 ---- */
  function renderLibrary() {
    renderTraditionRows();
    const systems = graph.systems.filter(system => (system.tradition || "bazi") === libraryTradition);
    if (!systems.some(system => system.id === activeSystemId)) activeSystemId = systems[0]?.id || graph.systems[0]?.id;
    el.systemTabs.innerHTML = systems.map(s =>
      `<button type="button" class="${s.id === activeSystemId ? "active" : ""}" data-system="${escapeHtml(s.id)}">${escapeHtml(s.title)}</button>`
    ).join("");
    const sys = systems.find(s => s.id === activeSystemId) || systems[0] || graph.systems[0];
    el.systemDesc.textContent = `${sys.desc || ""}（${sys.nodes.length} 条 · ${traditionById.get(sys.tradition || "bazi")?.title || "八字"}）`;
    el.libraryNodes.innerHTML = sys.nodes.map(n => {
      const full = nodeById.get(n.id) || n;
      return `
        <button class="library-node" type="button" data-open-node="${escapeHtml(full.id)}">
          <strong>${escapeHtml(full.title)}</strong>
          <span>${rootEssences(full).slice(0, 4).map(escapeHtml).join(" · ")}</span>
          <i>›</i>
        </button>`;
    }).join("");
  }

  /* ---- 详情页 ---- */
  const PLAIN_KEYS = ["大白话", "为什么", "像什么"];

  /* ==== 分支栏位归组 ====
   * 全库有 135 种栏位名，「人物/事物/心理」这种通用维度和「甲子乙丑」「乾象」
   * 「传统六破口径参考」混在一起平铺，一个节点能铺出十几块，是"杂乱"的来源之一。
   * 归成四组：取象和判断默认展开（最常翻的），本门语境与口径参考默认收起。
   * ⚠️ 不改 data.js——只是展示时分组，内容一个字不动。
   */
  const BRANCH_GROUPS = [
    { id: "xiang", title: "取象", open: true },
    { id: "panduan", title: "怎么判断", open: true },
    { id: "context", title: "本门语境", open: false },
    { id: "detail", title: "细目对照", open: false },
    { id: "ref", title: "口径与参考", open: false }
  ];
  const G_XIANG = new Set(["人物", "事物", "物象", "心理", "身体", "职业", "场所", "文书",
    "事项", "常见象", "常见取象", "类象", "人物事物", "身体心理", "方位", "颜色", "物品",
    "故乡", "气质", "方向", "阶段", "取象", "带象", "学识", "关系", "表达", "财富",
    "权责", "权力", "性情", "组合", "事件", "时空", "宫位"]);
  const G_PANDUAN = new Set(["吉凶", "优点", "风险", "判断", "提醒", "使用提醒",
    "不能这样断", "成立条件", "不成立条件", "分辨", "怎么用", "应期", "合中看克",
    "合象三分", "宫位提示"]);

  function branchGroupOf(key) {
    if (G_XIANG.has(key)) return "xiang";
    if (G_PANDUAN.has(key)) return "panduan";
    // 本门语境：奇门/六爻等专属，以及八卦八象、阴阳象
    if (/^奇门|^六爻|^[乾兑震巽离坎坤艮]象$|^[阴阳]象$|^八字落点$|^本体系口径$|^盲派口径$|^盲派断命步骤$|^盲派合象口径$|^盲派财富载体$|^八步入命法$/.test(key)) return "context";
    // 细目对照：纳音的甲子乙丑…、四柱、十神五组、干支藏干、生克配对
    if (/^[甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥]/.test(key)) return "detail";
    if (/柱$/.test(key)) return "detail";
    if (/^(天干|地支|藏干|财星|食伤|印星|官杀|比劫|四库|实支|虚支)$/.test(key)) return "detail";
    if (/相[生克]$/.test(key)) return "detail";
    if (/^(生合|克合|拱合|生穿|克穿|天干墓库|五行墓库)$/.test(key)) return "detail";
    // 口径与参考
    if (/口径|参考|资料|例子|案例|检索词|补充/.test(key)) return "ref";
    return "xiang";   // 认不出的当取象，不吞内容
  }

  function renderDetail(node) {
    const branches = Object.entries(node.branches || {});
    const roots = rootEssences(node);
    const dimensions = dimensionGroups(node);
    const paths = derivationExamples(node, { limit: 8 });
    const plainBlocks = PLAIN_KEYS
      .filter(k => node.branches?.[k]?.length)
      .map(k => {
        const values = node.branches[k];
        const body = values.length === 1
          ? `<p>${escapeHtml(values[0])}</p>`
          : `<ul>${values.map(v => `<li>${escapeHtml(v)}</li>`).join("")}</ul>`;
        const label = k === "为什么" ? "为什么这样取象" : k;
        return `<div class="plain-box"><h4>${escapeHtml(label)}</h4>${body}</div>`;
      }).join("");

    const mustHtml = node.must && node.must.items && node.must.items.length
      ? `<div class="must-box"><h4>★ 老师强调·必记 <small>${escapeHtml(node.must.src || "")}</small></h4>${node.must.items.map(t => `<p><mark class="must">${escapeHtml(t)}</mark></p>`).join("")}</div>`
      : "";

    const blockHtml = ([k, values]) => {
      const short = values.every(v => String(v).length <= 8);
      const body = short
        ? `<div class="chip-row">${values.map(v => `<span class="chip">${escapeHtml(v)}</span>`).join("")}</div>`
        : `<ul>${values.map(v => `<li>${escapeHtml(v)}</li>`).join("")}</ul>`;
      return `<div class="branch-block"><h4>${escapeHtml(k)}</h4>${body}</div>`;
    };
    // 按四组收起来，而不是十几块平铺
    const rest = branches.filter(([k]) => !PLAIN_KEYS.includes(k));
    const otherBlocks = BRANCH_GROUPS.map(group => {
      const mine = rest.filter(([k]) => branchGroupOf(k) === group.id);
      if (!mine.length) return "";
      const n = mine.reduce((sum, [, v]) => sum + v.length, 0);
      return `
        <details class="branch-group" ${group.open ? "open" : ""}>
          <summary>${escapeHtml(group.title)}<span>${mine.length} 栏 · ${n} 条</span></summary>
          <div class="branch-group-body">${mine.map(blockHtml).join("")}</div>
        </details>`;
    }).join("");

    const relChips = (node.relations || []).map(r => {
      const target = nodeByTitle.get(r);
      if (target) {
        return `
          <div class="rel-link-row">
            <button type="button" data-open-node="${escapeHtml(target.id)}">${escapeHtml(r)}</button>
            <span>${escapeHtml(explainPair(node, target))}</span>
          </div>`;
      }
      // 统称/简称（宫位、岁运、三合…）：库里没有同名条目，但对得上具体几条，别再说"暂无"
      const aliased = (GRAPH_ALIAS[r] || []).map(t => nodeByTitle.get(t)).filter(Boolean);
      if (aliased.length) {
        return `
          <div class="rel-link-row">
            <button type="button" data-quick="${escapeHtml(r)}">${escapeHtml(r)}</button>
            <span>库里对应：${aliased.map(t => `<button type="button" class="rel-alias" data-open-node="${escapeHtml(t.id)}">${escapeHtml(t.title)}</button>`).join("")}</span>
          </div>`;
      }
      return `
        <div class="rel-link-row">
          <button type="button" data-quick="${escapeHtml(r)}">${escapeHtml(r)}</button>
          <span>库里暂无同名词条，点击按词搜索相关象义。</span>
        </div>`;
    }).join("");

    el.detailCard.innerHTML = `
      <div class="detail-title-row">
        <h2>${escapeHtml(node.title)}</h2>
        <span class="type-pill">${escapeHtml(node.type)}</span>
      </div>
      <p class="detail-sys">${escapeHtml(node.traditionTitle)} · ${escapeHtml(node.systemTitle)}</p>
      <section class="root-model-card">
        <div class="root-model-head"><span>一核</span><strong>先理解根性，不背完整清单</strong></div>
        <div class="detail-core">${roots.map(c => `<span class="detail-core-tag">${escapeHtml(c)}</span>`).join("")}</div>
        <p>这些是「${escapeHtml(node.title)}」最稳定的底层性质；其余人物、物品和事件象，都应从这里推出。</p>
      </section>
      ${dimensions.length ? `
        <section class="dimension-card">
          <div class="root-model-head"><span>五维</span><strong>沿形、性、位、动、用展开</strong></div>
          <div class="dimension-grid">
            ${dimensions.map(dim => `
              <div class="dimension-cell">
                <b>${escapeHtml(dim.title)}</b>
                <small>${escapeHtml(dim.hint)}</small>
                <p>${escapeHtml(dim.values.slice(0, 4).join("、"))}</p>
              </div>`).join("")}
          </div>
        </section>` : ""}
      ${paths.length ? `
        <section class="derive-path-card">
          <div class="root-model-head"><span>推导</span><strong>具体象是怎样长出来的</strong></div>
          <div class="derive-path-list">
            ${paths.map(row => `
              <div class="derive-path-row">
                <span>${escapeHtml(row.root)}</span><i>→</i><em>${escapeHtml(row.bridge)}</em><i>→</i><b>${escapeHtml(row.term)}</b>
                <small>${escapeHtml(row.dim.title)} · ${escapeHtml(row.key)}</small>
              </div>`).join("")}
          </div>
        </section>` : ""}
      <section class="filter-proof-card">
        <div><span>三筛</span><p><b>问什么</b> · <b>落哪里</b> · <b>处于什么状态/关系</b></p></div>
        <div><span>双证</span><p>具体结论至少再找一个独立线索支持；只有单线索时，先保留为候选象。</p></div>
      </section>
      ${node.source ? `
        <section class="source-card">
          <div class="root-model-head"><span>来源</span><strong>本条象义从哪里整理</strong></div>
          <p>${escapeHtml(node.source)}</p>
        </section>` : ""}
      ${mustHtml}
      ${plainBlocks}
      ${node.rules?.length ? `<div class="branch-block condition-block"><h4>三筛 · 什么时候才能这样取</h4><ul>${node.rules.map(r => `<li>${escapeHtml(r)}</li>`).join("")}</ul></div>` : ""}
      <button type="button" class="detail-tree-entry" data-tree-node="${escapeHtml(node.id)}">查看关联网络 <span>进阶</span> →</button>
      <details class="meaning-library">
        <summary>展开现实类象资料库 <small>需要时查，不要求背</small></summary>
        <div class="meaning-library-body">${otherBlocks}</div>
      </details>
      ${relChips ? `<div class="branch-block"><h4>关联词条</h4><div class="relation-links">${relChips}</div></div>` : ""}`;
  }

  /* ---- 象义树 ---- */
  const tree = {
    inited: false, running: false, raf: 0, physics: false, dirty: true,
    scope: "", n: [], e: [], adj: [], idxById: null, anchors: [],
    labelDeg: 7, labelDegFocus: 5,
    cam: { x: 0, y: 0, s: 0.8 },
    alpha: 0, selected: -1, neighbors: new Set(), focusSys: "",
    searchSet: new Set(), searchQuery: "",
    pathStart: -1, pathOrigin: -1, pathNodes: [], pathNodeSet: new Set(), pathEdgeSet: new Set(),
    W: 320, H: 480, dpr: 1,
    pointers: new Map(), pinch0: null, dragNode: -1, panStart: null, moved: 0, downAt: 0
  };
  const treeCanvas = document.querySelector("#treeCanvas");
  const treeCtx = treeCanvas.getContext("2d");
  const treeWrap = document.querySelector("#treeWrap");
  const treeInfo = document.querySelector("#treeInfo");
  const treeLegend = document.querySelector("#treeLegend");
  const treeScopeBtn = document.querySelector("#treeScope");

  // 布局缓存的指纹：节点/边数量变了、或 data.js 里的词条换了，缓存自动失效
  function layoutStamp(gnodes, edges) {
    let h = 0;
    for (const g of gnodes) {
      for (let k = 0; k < g.id.length; k++) h = (h * 31 + g.id.charCodeAt(k)) | 0;
    }
    // 前缀＝布局算法版本，调了力学参数就让旧缓存自然失效
    return `v2-${gnodes.length}-${edges.length}-${(h >>> 0).toString(36)}`;
  }

  function treeInit(scope) {
    const { gnodes, edges, idxById } = buildGraphData(scope);
    tree.scope = scope;
    tree.idxById = idxById;
    tree.e = edges;
    // 邻接表带权重，供取象路径 Dijkstra 用
    tree.adj = gnodes.map(() => []);
    tree.viaOf = new Map();
    edges.forEach(([a, b, w, via]) => {
      tree.adj[a].push([b, w]);
      tree.adj[b].push([a, w]);
      if (via) tree.viaOf.set(Math.min(a, b) + "-" + Math.max(a, b), via);
    });
    // 只给范围内真的有节点的体系留锚点位；角度按 sqrt(节点数) 加权——
    // 20 个体系均分 360° 时，30 个纳音和 2 个六爻世应占一样宽，纳音永远糊成一坨
    const present = graph.systems
      .map(s => ({ id: s.id, title: s.title, count: gnodes.filter(g => g.sysId === s.id).length }))
      .filter(s => s.count > 0);
    const weights = present.map(s => Math.sqrt(s.count));
    const wSum = weights.reduce((a, b) => a + b, 0) || 1;
    const RX = 360, RY = 700;
    let acc = 0;
    tree.anchors = present.map((s, k) => {
      const share = weights[k] / wSum;
      const a = (acc + share / 2) * Math.PI * 2 - Math.PI / 2;
      acc += share;
      return { id: s.id, x: Math.cos(a) * RX, y: Math.sin(a) * RY, spread: 90 + Math.sqrt(s.count) * 26 };
    });
    const anchorOf = Object.fromEntries(tree.anchors.map(a => [a.id, a]));
    tree.n = gnodes.map(g => {
      const a = anchorOf[g.sysId];
      return {
        ...g,
        x: a.x + (Math.random() - 0.5) * a.spread,
        y: a.y + (Math.random() - 0.5) * a.spread,
        vx: 0, vy: 0,
        ax: a.x, ay: a.y,
        q: 1 + Math.min(g.deg, 24) * 0.1,
        r: 4 + Math.min(g.deg, 12) * 0.65,
        color: SYS_COLORS[g.sysId] || "#ffffff"
      };
    });
    // 缩到全图时恒显名字的门槛：按范围内度数取前 14 名，别写死 deg>=7
    // （写死时全图只剩五行和十神露名，更坐实"五行是主角"的错觉）
    const degSorted = gnodes.map(g => g.deg).sort((a, b) => b - a);
    tree.labelDeg = degSorted.length > 14 ? Math.max(4, degSorted[13]) : 1;
    tree.labelDegFocus = Math.max(3, Math.round(tree.labelDeg * 0.7));
    // 首次布局要跑 240 次 O(N²) 迭代，手机上是同步阻塞的那一下卡顿。算完存起来，之后秒开。
    const stamp = layoutStamp(gnodes, edges);
    const cacheKey = `treeLayout__${scope || "all"}`;
    const cached = storageGet(cacheKey, null);
    if (cached && cached.stamp === stamp && cached.xy && cached.xy.length === gnodes.length * 2) {
      tree.n.forEach((ni, k) => { ni.x = cached.xy[k * 2]; ni.y = cached.xy[k * 2 + 1]; });
      tree.alpha = 0;
      tree.physics = false;
    } else {
      tree.alpha = 1;
      for (let i = 0; i < 240; i++) treeTick();
      tree.alpha = 0.12;
      const xy = [];
      tree.n.forEach(ni => { xy.push(Math.round(ni.x), Math.round(ni.y)); });
      storageSet(cacheKey, { stamp, xy });
    }
    treeLegend.innerHTML = present.map(s =>
      `<button type="button" data-tree-sys="${escapeHtml(s.id)}"><span class="dot" style="color:${SYS_COLORS[s.id]};background:${SYS_COLORS[s.id]}"></span>${escapeHtml(s.title)}</button>`
    ).join("");
    renderTreeScope();
    renderTreeInfo();
    tree.inited = true;
  }

  // 范围变了（我在学 ↔ 全部 ↔ 单术）就整张图重建
  function treeRebuild(scope) {
    clearPath();
    clearTreeSearch();
    tree.selected = -1;
    tree.neighbors = new Set();
    tree.focusSys = "";
    treeInit(scope);
    treeResize();
    treeFitTo(tree.n);
    tree.fitted = true;
    if (tree.alpha > 0.02) tree.physics = true;
    tree.dirty = true;
  }

  function renderTreeScope() {
    if (!treeScopeBtn) return;
    const title = traditionById.get(tree.scope)?.title || "全部";
    treeScopeBtn.textContent = `${title} · ${tree.n.length}`;
  }

  function treeTick() {
    const N = tree.n, E = tree.e, a = tree.alpha;
    // 斥力（全对）。连得越多的词斥力越大，否则木火土金水这五个 hub
    // 既同属一个体系锚点、又被四面八方拉向中心，最后叠成一坨、标签互相压
    for (let i = 0; i < N.length; i++) {
      const ni = N[i];
      for (let j = i + 1; j < N.length; j++) {
        const nj = N[j];
        let dx = ni.x - nj.x, dy = ni.y - nj.y;
        let d2 = dx * dx + dy * dy;
        if (d2 < 1) { dx = Math.random() - 0.5; dy = Math.random() - 0.5; d2 = 1; }
        if (d2 > 300000) continue;
        const q = ni.q * nj.q;
        const f = Math.min(1750 * q / d2, 4 * q) * a;
        const d = Math.sqrt(d2);
        const fx = (dx / d) * f, fy = (dy / d) * f;
        ni.vx += fx; ni.vy += fy;
        nj.vx -= fx; nj.vy -= fy;
      }
    }
    // 边弹簧（跨体系的连线放松，让集群分得开）
    for (const [i, j] of E) {
      const ni = N[i], nj = N[j];
      const dx = nj.x - ni.x, dy = nj.y - ni.y;
      const d = Math.sqrt(dx * dx + dy * dy) || 1;
      const cross = ni.sysId !== nj.sysId;
      const f = (d - (cross ? 130 : 80)) * (cross ? 0.008 : 0.02) * a;
      const fx = (dx / d) * f, fy = (dy / d) * f;
      ni.vx += fx; ni.vy += fy;
      nj.vx -= fx; nj.vy -= fy;
    }
    // 体系锚点引力 + 全局向心。枢纽词的锚点引力放松，让它落到自己那群邻居中间去，
    // 而不是死死钉在体系锚点上
    for (const ni of N) {
      const pull = 0.014 / (1 + ni.deg * 0.06);
      ni.vx += (ni.ax - ni.x) * pull * a + (0 - ni.x) * 0.0012 * a;
      ni.vy += (ni.ay - ni.y) * pull * a + (0 - ni.y) * 0.0012 * a;
      ni.vx *= 0.85; ni.vy *= 0.85;
      if (tree.dragNode !== ni.i) { ni.x += ni.vx; ni.y += ni.vy; }
    }
    tree.alpha *= 0.995;
    if (tree.alpha < 0.02) { tree.alpha = 0; tree.physics = false; }
    tree.dirty = true;
  }

  function w2s(x, y) {
    return [(x - tree.cam.x) * tree.cam.s + tree.W / 2, (y - tree.cam.y) * tree.cam.s + tree.H / 2];
  }

  function s2w(sx, sy) {
    return [(sx - tree.W / 2) / tree.cam.s + tree.cam.x, (sy - tree.H / 2) / tree.cam.s + tree.cam.y];
  }

  function treeRender() {
    if (!treeCtx) return;
    const ctx = treeCtx, s = tree.cam.s;
    ctx.setTransform(tree.dpr, 0, 0, tree.dpr, 0, 0);
    ctx.fillStyle = "#0d0b14";
    ctx.fillRect(0, 0, tree.W, tree.H);
    const hasSel = tree.selected >= 0;
    const focus = tree.focusSys;
    const hasPath = tree.pathNodes.length >= 2;
    const hasSearch = tree.searchSet.size > 0;

    // 边：同色同宽的线段先攒起来，最后每种样式一次 stroke。
    // 513 条边逐条 beginPath/stroke，其中九成是选中态下 alpha 0.03 的背景线，纯属浪费。
    const batches = new Map();
    const pushSeg = (color, alpha, width, dash, x1, y1, x2, y2) => {
      const key = `${color}|${alpha}|${width}|${dash}`;
      let b = batches.get(key);
      if (!b) { b = { color, alpha, width, dash, pts: [] }; batches.set(key, b); }
      b.pts.push(x1, y1, x2, y2);
    };
    for (const [i, j, w] of tree.e) {
      const ni = tree.n[i], nj = tree.n[j];
      const [x1, y1] = w2s(ni.x, ni.y);
      const [x2, y2] = w2s(nj.x, nj.y);
      // 两端同在屏外一侧就整条跳过
      if ((x1 < 0 && x2 < 0) || (y1 < 0 && y2 < 0) || (x1 > tree.W && x2 > tree.W) || (y1 > tree.H && y2 > tree.H)) continue;
      const cat = w === W_CAT;
      let alpha = cat ? 0.10 : 0.18, width = 1, color = ni.color, on = false;
      if (hasPath) {
        on = tree.pathEdgeSet.has(Math.min(i, j) + "-" + Math.max(i, j));
        alpha = on ? 1 : 0.03;
        width = on ? 2.6 : 1;
        if (on) color = "#ffe08a";
      } else if (hasSearch) {
        on = tree.searchSet.has(i) || tree.searchSet.has(j);
        alpha = on ? 0.5 : 0.035;
        width = on ? 1.5 : 1;
        if (on) color = "#ffe08a";
      } else if (hasSel) {
        on = (i === tree.selected || j === tree.selected);
        alpha = on ? 0.9 : 0.04;
        width = on ? 1.8 : 1;
        if (on) color = tree.n[tree.selected].color;
      } else if (focus) {
        on = ni.sysId === focus || nj.sysId === focus;
        alpha = on ? (cat ? 0.2 : 0.34) : 0.04;
      }
      // 高亮出来的归类边画成虚线：一眼看出这条只是"同属一类"，不是真关系
      pushSeg(color, alpha.toFixed(3), width, on && cat ? 1 : 0, x1, y1, x2, y2);
    }
    for (const b of batches.values()) {
      ctx.strokeStyle = b.color;
      ctx.globalAlpha = Number(b.alpha);
      ctx.lineWidth = b.width;
      ctx.setLineDash(b.dash ? [3, 4] : []);
      ctx.beginPath();
      for (let k = 0; k < b.pts.length; k += 4) {
        ctx.moveTo(b.pts[k], b.pts[k + 1]);
        ctx.lineTo(b.pts[k + 2], b.pts[k + 3]);
      }
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // 节点（光晕 + 实心核）
    for (const ni of tree.n) {
      const [sx, sy] = w2s(ni.x, ni.y);
      if (sx < -40 || sy < -40 || sx > tree.W + 40 || sy > tree.H + 40) continue;
      let dimmed = false;
      const onPath = hasPath && tree.pathNodeSet.has(ni.i);
      if (hasPath) dimmed = !onPath;
      else if (hasSearch) dimmed = !tree.searchSet.has(ni.i);
      else if (hasSel) dimmed = !(ni.i === tree.selected || tree.neighbors.has(ni.i));
      else if (focus) dimmed = ni.sysId !== focus;
      const r = ni.r * s;
      ctx.globalAlpha = dimmed ? 0.10 : 0.22;
      ctx.fillStyle = ni.color;
      ctx.beginPath();
      ctx.arc(sx, sy, r * 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = dimmed ? 0.25 : 1;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
      const isEnd = hasPath && (ni.i === tree.pathNodes[0] || ni.i === tree.pathNodes[tree.pathNodes.length - 1]);
      if (ni.i === tree.selected || onPath) {
        ctx.globalAlpha = 1;
        ctx.strokeStyle = isEnd ? "#ffe08a" : "#ffffff";
        ctx.lineWidth = isEnd ? 3 : 2;
        ctx.beginPath();
        ctx.arc(sx, sy, r + 3, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // 文字（屏幕空间，恒定字号）
    ctx.globalAlpha = 1;
    ctx.font = "11px -apple-system, 'PingFang SC', sans-serif";
    ctx.textAlign = "center";
    // 先挑出要写字的，重要的排前面：选中/路径 > 度数高。
    // 后面的词若跟已经写下的字压在一起就让位——挤成一坨谁也读不出来
    const wanted = [];
    for (const ni of tree.n) {
      let show;
      if (hasPath) show = tree.pathNodeSet.has(ni.i);
      else if (hasSearch) show = tree.searchSet.has(ni.i);
      else if (hasSel) show = ni.i === tree.selected || tree.neighbors.has(ni.i);
      else if (focus) show = ni.sysId === focus ? (s > 0.4 || ni.deg >= tree.labelDegFocus) : false;
      else show = s >= 0.62 || ni.deg >= tree.labelDeg;
      if (!show) continue;
      const [sx, sy] = w2s(ni.x, ni.y);
      if (sx < -20 || sy < -20 || sx > tree.W + 20 || sy > tree.H + 20) continue;
      const key = ni.i === tree.selected || (hasPath && tree.pathNodeSet.has(ni.i));
      wanted.push({ ni, sx, sy, key });
    }
    wanted.sort((a, b) => (b.key ? 1 : 0) - (a.key ? 1 : 0) || b.ni.deg - a.ni.deg);
    const taken = [];
    for (const it of wanted) {
      const bold = it.key;
      const fs = bold ? 13 : 11;
      const w = it.ni.title.length * fs + 4, h = fs + 3;
      const x = it.sx - w / 2, y = it.sy + it.ni.r * s + 12 - fs;
      if (!bold && taken.some(t => x < t.x + t.w && x + w > t.x && y < t.y + t.h && y + h > t.y)) continue;
      taken.push({ x, y, w, h });
      ctx.font = (bold ? "600 13px" : "11px") + " -apple-system, 'PingFang SC', sans-serif";
      ctx.fillStyle = "rgba(0,0,0,0.65)";
      ctx.fillText(it.ni.title, it.sx + 1, it.sy + it.ni.r * s + 13);
      ctx.fillStyle = bold ? "#ffffff" : "rgba(255,255,255,0.85)";
      ctx.fillText(it.ni.title, it.sx, it.sy + it.ni.r * s + 12);
    }
  }

  function treeLoop() {
    if (!tree.running) return;
    if (tree.physics) { treeTick(); treeTick(); }
    if (tree.dirty) { treeRender(); tree.dirty = false; }
    tree.raf = requestAnimationFrame(treeLoop);
  }

  function treeResize() {
    const navH = document.querySelector(".bottom-nav")?.offsetHeight || 64;
    const top = treeWrap.getBoundingClientRect().top;
    const h = Math.max(420, window.innerHeight - top - navH - 4);
    const w = treeWrap.clientWidth || window.innerWidth;
    tree.dpr = Math.min(window.devicePixelRatio || 1, 2);
    tree.W = w; tree.H = h;
    treeCanvas.style.height = h + "px";
    treeCanvas.width = Math.round(w * tree.dpr);
    treeCanvas.height = Math.round(h * tree.dpr);
    tree.dirty = true;
  }

  function treeFitTo(list) {
    if (!list.length) return;
    // 用分位数裁剪，外围孤点不把视野拉偏
    const xs = list.map(n => n.x).sort((p, q) => p - q);
    const ys = list.map(n => n.y).sort((p, q) => p - q);
    const lo = Math.floor(xs.length * 0.03), hi = Math.ceil(xs.length * 0.97) - 1;
    const x1 = xs[lo], x2 = xs[hi], y1 = ys[lo], y2 = ys[hi];
    const bw = Math.max(x2 - x1, 60), bh = Math.max(y2 - y1, 60);
    tree.cam.s = Math.min(Math.min(tree.W / bw, tree.H / bh) * 0.9, 2.2);
    tree.cam.x = (x1 + x2) / 2;
    tree.cam.y = (y1 + y2) / 2;
    tree.dirty = true;
  }

  /* 找两节点间的取象路径（返回节点下标数组，含首尾）。
   * 不是最短跳数，是最小代价：归类边（→五行、→统称）代价 3，真关系边代价 1。
   * 同样连得通的两条链，宁可多绕一跳走冲合刑穿，也不要一步跨过"都属木"。
   * 节点两百上下，朴素 O(N²) Dijkstra 足够。 */
  function findPath(a, b) {
    if (a === b) return [a];
    const N = tree.n.length;
    const dist = new Float64Array(N).fill(Infinity);
    const prev = new Int32Array(N).fill(-1);
    const done = new Uint8Array(N);
    dist[a] = 0;
    for (;;) {
      let cur = -1, best = Infinity;
      for (let i = 0; i < N; i++) if (!done[i] && dist[i] < best) { best = dist[i]; cur = i; }
      if (cur < 0) break;
      if (cur === b) {
        const path = [];
        for (let p = b; p !== -1; p = prev[p]) path.push(p);
        return path.reverse();
      }
      done[cur] = 1;
      for (const [nx, w] of tree.adj[cur]) {
        const nd = best + w;
        if (nd < dist[nx]) { dist[nx] = nd; prev[nx] = cur; }
      }
    }
    return null;
  }

  // 整条链全是归类边＝这两个词只在"同属某五行"上碰头，别装成推导链
  function pathIsCategoryOnly(nodesIdx) {
    if (nodesIdx.length < 2) return false;
    const wOf = new Map();
    for (const [i, j, w] of tree.e) wOf.set(Math.min(i, j) + "-" + Math.max(i, j), w);
    for (let k = 0; k + 1 < nodesIdx.length; k++) {
      const a = nodesIdx[k], b = nodesIdx[k + 1];
      if (wOf.get(Math.min(a, b) + "-" + Math.max(a, b)) !== W_CAT) return false;
    }
    return true;
  }

  function clearPath() {
    tree.pathStart = -1;
    tree.pathOrigin = -1;
    tree.pathNodes = [];
    tree.pathNodeSet = new Set();
    tree.pathEdgeSet = new Set();
  }

  function clearTreeSearch() {
    tree.searchSet = new Set();
    tree.searchQuery = "";
  }

  // 退出路径，回到起点那个字的单选（相关字连线）状态
  function exitPathToOrigin() {
    const origin = tree.pathOrigin;
    clearPath();
    selectTreeNode(origin, false);
  }

  function setPath(nodesIdx) {
    tree.pathNodes = nodesIdx;
    tree.pathNodeSet = new Set(nodesIdx);
    tree.pathEdgeSet = new Set();
    for (let k = 0; k + 1 < nodesIdx.length; k++) {
      const a = nodesIdx[k], b = nodesIdx[k + 1];
      tree.pathEdgeSet.add(Math.min(a, b) + "-" + Math.max(a, b));
    }
    tree.selected = -1;
    tree.neighbors = new Set();
    tree.pathStart = -1;
    treeFitTo(nodesIdx.map(i => tree.n[i]));
    renderTreeInfo();
    tree.dirty = true;
  }

  function armPathStart(i) {
    tree.pathStart = i;
    tree.pathOrigin = i;
    renderTreeInfo();
    tree.dirty = true;
  }

  /* 信息卡内容长的时候会盖住大半张图（点开一个词就是根性＋生成树＋十二条邻居）。
     给它一个收起把手，收起后只留标题那一行，图看得见；选择记住。 */
  let treeInfoFolded = storageGet("treeInfoFolded", false);

  function setTreeInfo(html, foldable = true) {
    treeInfo.innerHTML = html + (foldable
      ? `<button type="button" class="tc-fold" data-tree-fold>${treeInfoFolded ? "展开 ∧" : "收起 ∨"}</button>`
      : "");
    treeInfo.classList.toggle("folded", foldable && treeInfoFolded);
  }

  // 两个下标之间这条边为什么连着（别名边会带上"关联词写的是哪个统称"）
  function whyEdge(i, j) {
    const a = nodeById.get(tree.n[i].id), b = nodeById.get(tree.n[j].id);
    const via = tree.viaOf?.get(Math.min(i, j) + "-" + Math.max(i, j));
    if (!via) return explainPair(a, b);
    return via.from === i ? explainEdge(a, b, via.word) : explainEdge(b, a, via.word);
  }

  function renderTreeInfo() {
    // 状态零：搜索高亮
    if (tree.searchSet.size) {
      const hits = [...tree.searchSet].map(i => tree.n[i]).slice(0, 18);
      setTreeInfo(`
        <div class="tree-card">
          <div class="tc-path-head">
            <strong>搜索命中</strong>
            <span>「${escapeHtml(tree.searchQuery)}」· ${tree.searchSet.size} 个词条</span>
            <button type="button" data-tree-search-clear>✕</button>
          </div>
          <div class="tree-hit-list">
            ${hits.map(gn => `<button type="button" data-tree-select="${gn.i}" style="border-color:${gn.color};color:${gn.color}">${escapeHtml(gn.title)}</button>`).join("")}
          </div>
        </div>`);
      return;
    }
    // 状态一：路径已生成，渲染为竖向链：词 →理由→ 词
    if (tree.pathNodes.length >= 2) {
      const parts = [];
      tree.pathNodes.forEach((idx, k) => {
        const gnk = tree.n[idx];
        parts.push(`<button type="button" class="tc-chain-node" data-open-node="${escapeHtml(gnk.id)}" style="color:${gnk.color}">${escapeHtml(gnk.title)}</button>`);
        if (k + 1 < tree.pathNodes.length) {
          const reason = whyEdge(idx, tree.pathNodes[k + 1]);
          parts.push(`<div class="tc-chain-why"><span class="tc-arrow">↓</span><span>${escapeHtml(reason)}</span></div>`);
        }
      });
      const a = tree.n[tree.pathNodes[0]], z = tree.n[tree.pathNodes[tree.pathNodes.length - 1]];
      // 全程只有归类边，说明两者的唯一交点就是五行本身，明说，别让人以为是一条推导链
      const thin = pathIsCategoryOnly(tree.pathNodes)
        ? `<p class="tc-chain-note">这两个词之间目前只有"同属一类"这一层交点，还不是一条真正的取象链——具体断法要另找冲合刑穿、宫位或神煞的线索。</p>`
        : "";
      setTreeInfo(`
        <div class="tree-card">
          <div class="tc-path-head">
            <strong>取象路径</strong>
            <span>${escapeHtml(a.title)} → ${escapeHtml(z.title)} · ${tree.pathNodes.length - 1} 步</span>
            <button type="button" data-path-clear>✕</button>
          </div>
          ${thin}
          <div class="tc-chain">${parts.join("")}</div>
        </div>`);
      return;
    }
    // 状态二：已选起点，等终点
    if (tree.pathStart >= 0) {
      const gn = tree.n[tree.pathStart];
      setTreeInfo(`
        <div class="tree-card tc-arm">
          <span class="tc-arm-line">起点 <b style="color:${gn.color}">${escapeHtml(gn.title)}</b> · 再点一个词，看它俩怎么串起来</span>
          <button type="button" data-path-clear>取消</button>
        </div>`, false);
      return;
    }
    // 状态三：无选中
    if (tree.selected < 0) {
      setTreeInfo(`<span class="hint">点一个词先看根性怎样长成现实象 · 再连跨词条取象路径 · 双指缩放</span>`, false);
      return;
    }
    // 状态四：单点选中
    const gn = tree.n[tree.selected];
    const node = nodeById.get(gn.id);
    const roots = rootEssences(node);
    const generated = derivationExamples(node, { limit: 5 });
    const nbs = [...tree.neighbors].map(i => tree.n[i]).slice(0, 12);
    const nbRows = nbs.map(nb => {
      const reason = whyEdge(tree.selected, nb.i);
      return `
        <div class="tc-nb-row">
          <button type="button" data-tree-select="${nb.i}" style="color:${nb.color};border-color:${nb.color}">${escapeHtml(nb.title)}</button>
          <span>${escapeHtml(reason)}</span>
        </div>`;
    }).join("");
    setTreeInfo(`
      <div class="tree-card">
        <div class="tc-title">
          <strong>${escapeHtml(gn.title)}</strong>
          <span class="tc-sys" style="color:${gn.color}">${escapeHtml(node.systemTitle)}</span>
        </div>
        <div class="tc-root">
          <span>根性</span>
          <p>${escapeHtml(roots.join(" · "))}</p>
        </div>
        ${generated.length ? `
          <div class="tc-generate">
            <strong>根性生成树</strong>
            ${generated.map(row => `<p><b>${escapeHtml(row.root)}</b><i>→</i><span>${escapeHtml(row.bridge)}</span><i>→</i><em>${escapeHtml(row.term)}</em></p>`).join("")}
          </div>` : ""}
        ${nbRows ? `<div class="tc-related-title">跨词条关联</div>` : ""}
        ${nbRows ? `<div class="tc-nb-list">${nbRows}</div>` : ""}
        <div class="tc-actions">
          <button class="tc-path-btn" type="button" data-path-start="${gn.i}">从这里连一条取象路径 →</button>
          <button class="tc-open" type="button" data-open-node="${escapeHtml(gn.id)}">看完整象义 →</button>
        </div>
      </div>`);
  }

  function selectTreeNode(i, center = true) {
    clearPath();
    clearTreeSearch();
    tree.selected = i;
    tree.neighbors = new Set();
    if (i >= 0) {
      for (const [nx] of tree.adj[i]) tree.neighbors.add(nx);
      if (center) {
        tree.cam.x = tree.n[i].x;
        tree.cam.y = tree.n[i].y;
        if (tree.cam.s < 0.75) tree.cam.s = 1.1;
      }
    }
    renderTreeInfo();
    tree.dirty = true;
  }

  // 点击某节点，根据当前是否在"选路径"状态决定行为
  function treeTapNode(hit) {
    if (hit < 0) {
      if (tree.pathStart >= 0 || tree.pathNodes.length) { clearPath(); selectTreeNode(-1, false); }
      else selectTreeNode(-1, false);
      return;
    }
    if (tree.pathStart >= 0 && hit !== tree.pathStart) {
      const path = findPath(tree.pathStart, hit);
      if (path && path.length >= 2) { setPath(path); return; }
      // 不连通：保留起点，叉号/好 仍能回到起点单选态
      const a = tree.n[tree.pathStart], b = tree.n[hit];
      tree.pathStart = -1;
      tree.pathNodes = [];
      tree.pathNodeSet = new Set();
      tree.pathEdgeSet = new Set();
      setTreeInfo(`
        <div class="tree-card tc-arm">
          <span class="tc-arm-line">「${escapeHtml(a.title)}」和「${escapeHtml(b.title)}」在图里暂时没有连通路径（这个词关联还少）。</span>
          <button type="button" data-path-clear>好</button>
        </div>`, false);
      tree.dirty = true;
      return;
    }
    selectTreeNode(hit);
  }

  function showSearchInTree(query) {
    const results = searchNodes(query, 80, activeTradition);
    if (!results.length) return;
    switchTab("tree");
    treeStart();
    clearPath();
    tree.selected = -1;
    tree.neighbors = new Set();
    tree.focusSys = "";
    tree.searchQuery = query;
    tree.searchSet = new Set(results.map(r => tree.idxById.get(r.node.id)).filter(i => i !== undefined));
    if (tree.searchSet.size) treeFitTo([...tree.searchSet].map(i => tree.n[i]));
    renderTreeInfo();
    tree.dirty = true;
  }

  function treeStart() {
    // 树跟查/学/图鉴共用一个范围：默认「我在学」，不再把没在学的术铺满整张图
    if (!tree.inited) treeInit(activeTradition);
    else if (tree.scope !== activeTradition) treeRebuild(activeTradition);
    treeResize();
    if (!tree.fitted) { treeFitTo(tree.n); tree.fitted = true; }
    if (!tree.running) {
      tree.running = true;
      if (tree.alpha > 0.02) tree.physics = true;
      tree.dirty = true;
      tree.raf = requestAnimationFrame(treeLoop);
    }
  }

  function treeStop() {
    tree.running = false;
    if (tree.raf) cancelAnimationFrame(tree.raf);
    tree.raf = 0;
  }

  function treeHit(sx, sy) {
    const [wx, wy] = s2w(sx, sy);
    let best = -1, bestD = Infinity;
    for (const ni of tree.n) {
      const dx = ni.x - wx, dy = ni.y - wy;
      const d = Math.sqrt(dx * dx + dy * dy);
      const hitR = ni.r + 12 / tree.cam.s;
      if (d < hitR && d < bestD) { best = ni.i; bestD = d; }
    }
    return best;
  }

  function canvasPos(ev) {
    const rect = treeCanvas.getBoundingClientRect();
    return [ev.clientX - rect.left, ev.clientY - rect.top];
  }

  treeCanvas.addEventListener("pointerdown", ev => {
    treeCanvas.setPointerCapture(ev.pointerId);
    const [sx, sy] = canvasPos(ev);
    tree.pointers.set(ev.pointerId, { sx, sy });
    tree.moved = 0;
    tree.downAt = Date.now();
    if (tree.pointers.size === 1) {
      const hit = treeHit(sx, sy);
      if (hit >= 0) {
        tree.dragNode = hit;
        tree.alpha = Math.max(tree.alpha, 0.25);
        tree.physics = true;
      } else {
        tree.panStart = { camx: tree.cam.x, camy: tree.cam.y, sx, sy };
      }
    } else if (tree.pointers.size === 2) {
      tree.dragNode = -1;
      tree.panStart = null;
      const pts = [...tree.pointers.values()];
      tree.pinch0 = {
        d: Math.hypot(pts[0].sx - pts[1].sx, pts[0].sy - pts[1].sy),
        s: tree.cam.s,
        mid: [(pts[0].sx + pts[1].sx) / 2, (pts[0].sy + pts[1].sy) / 2]
      };
      tree.pinch0.world = s2w(tree.pinch0.mid[0], tree.pinch0.mid[1]);
    }
  });

  treeCanvas.addEventListener("pointermove", ev => {
    if (!tree.pointers.has(ev.pointerId)) return;
    const [sx, sy] = canvasPos(ev);
    const prev = tree.pointers.get(ev.pointerId);
    tree.moved += Math.abs(sx - prev.sx) + Math.abs(sy - prev.sy);
    tree.pointers.set(ev.pointerId, { sx, sy });

    if (tree.pointers.size === 2 && tree.pinch0) {
      const pts = [...tree.pointers.values()];
      const d = Math.hypot(pts[0].sx - pts[1].sx, pts[0].sy - pts[1].sy) || 1;
      tree.cam.s = Math.min(4, Math.max(0.15, tree.pinch0.s * (d / tree.pinch0.d)));
      const mid = [(pts[0].sx + pts[1].sx) / 2, (pts[0].sy + pts[1].sy) / 2];
      tree.cam.x = tree.pinch0.world[0] - (mid[0] - tree.W / 2) / tree.cam.s;
      tree.cam.y = tree.pinch0.world[1] - (mid[1] - tree.H / 2) / tree.cam.s;
      tree.dirty = true;
      return;
    }
    if (tree.dragNode >= 0) {
      const [wx, wy] = s2w(sx, sy);
      const ni = tree.n[tree.dragNode];
      ni.x = wx; ni.y = wy; ni.vx = 0; ni.vy = 0;
      tree.alpha = Math.max(tree.alpha, 0.2);
      tree.physics = true;
      tree.dirty = true;
      return;
    }
    if (tree.panStart) {
      tree.cam.x = tree.panStart.camx - (sx - tree.panStart.sx) / tree.cam.s;
      tree.cam.y = tree.panStart.camy - (sy - tree.panStart.sy) / tree.cam.s;
      tree.dirty = true;
    }
  });

  function treePointerEnd(ev) {
    if (!tree.pointers.has(ev.pointerId)) return;
    const { sx, sy } = tree.pointers.get(ev.pointerId);
    tree.pointers.delete(ev.pointerId);
    if (tree.pointers.size < 2) tree.pinch0 = null;
    const wasTap = tree.moved < 10 && Date.now() - tree.downAt < 400;
    if (wasTap) {
      const hit = treeHit(sx, sy);
      treeTapNode(hit);
    }
    tree.dragNode = -1;
    tree.panStart = null;
  }
  treeCanvas.addEventListener("pointerup", treePointerEnd);
  treeCanvas.addEventListener("pointercancel", treePointerEnd);

  treeCanvas.addEventListener("wheel", ev => {
    ev.preventDefault();
    const [sx, sy] = canvasPos(ev);
    const [wx, wy] = s2w(sx, sy);
    tree.cam.s = Math.min(4, Math.max(0.15, tree.cam.s * (ev.deltaY < 0 ? 1.12 : 0.89)));
    tree.cam.x = wx - (sx - tree.W / 2) / tree.cam.s;
    tree.cam.y = wy - (sy - tree.H / 2) / tree.cam.s;
    tree.dirty = true;
  }, { passive: false });

  document.querySelector("#treeFit").addEventListener("click", () => {
    tree.focusSys = "";
    clearTreeSearch();
    selectTreeNode(-1, false);
    treeLegend.querySelectorAll("button").forEach(b => b.classList.remove("active"));
    treeFitTo(tree.n);
  });

  // 范围在「我在学」和「全部」之间切；单术聚焦交给下面的图例
  treeScopeBtn?.addEventListener("click", () => {
    setActiveTradition(tree.scope === MAJOR_ID ? "all" : MAJOR_ID);
    treeRebuild(activeTradition);
  });

  document.querySelector("#treeShuffle").addEventListener("click", () => {
    tree.n.forEach(ni => {
      ni.x = ni.ax + (Math.random() - 0.5) * 240;
      ni.y = ni.ay + (Math.random() - 0.5) * 240;
      ni.vx = 0; ni.vy = 0;
    });
    tree.alpha = 1;
    tree.physics = true;
    tree.dirty = true;
  });

  treeLegend.addEventListener("click", ev => {
    const btn = ev.target.closest("[data-tree-sys]");
    if (!btn) return;
    const sys = btn.dataset.treeSys;
    tree.focusSys = tree.focusSys === sys ? "" : sys;
    clearTreeSearch();
    selectTreeNode(-1, false);
    treeLegend.querySelectorAll("button").forEach(b => b.classList.toggle("active", b.dataset.treeSys === tree.focusSys));
    if (tree.focusSys) treeFitTo(tree.n.filter(ni => ni.sysId === tree.focusSys));
    else treeFitTo(tree.n);
  });

  window.addEventListener("resize", () => {
    if (tree.running) treeResize();
  });

  function saveCurrentChart() {
    const book = chartBookAll();
    const key = baziKey(bazi);
    const old = book.find(item => baziKey(item.bazi) === key);
    const name = prompt("给这个命例起个名字：", old?.title || baziTitle(bazi));
    if (name === null) return;
    const now = Date.now();
    if (old) {
      old.title = name.trim() || baziTitle(bazi);
      old.bazi = bazi.slice();
      if (!old.tags.length) old.tags = suggestedChartTags(bazi);
      old.updatedAt = now;
    } else {
      book.push({ id: uid("chart"), title: name.trim() || baziTitle(bazi), bazi: bazi.slice(), note: "", noteSections: normalizeChartNoteSections(null), tags: suggestedChartTags(bazi), createdAt: now, updatedAt: now });
    }
    storageSet("chartBook", book);
    renderChartBook();
  }

  function saveChartNote(id) {
    const book = chartBookAll();
    const item = book.find(x => x.id === id);
    if (!item) return;
    const sections = {};
    document.querySelectorAll("[data-chart-note-field]").forEach(input => {
      sections[input.dataset.chartNoteField] = input.value.trim();
    });
    item.noteSections = normalizeChartNoteSections(sections);
    item.note = chartNotePlain(item.noteSections);
    item.tags = parseTags(document.querySelector("[data-chart-tags-input]")?.value || "");
    item.updatedAt = Date.now();
    storageSet("chartBook", book);
    clearChartNoteDraft();
    renderChartBook();
  }

  function loadChart(id) {
    const item = chartBookAll().find(x => x.id === id);
    if (!item) return;
    bazi = item.bazi.slice();
    selectedSlot = 0;
    quizRevealed = { rel: false, ss: false };
    storageSet("bazi", bazi);
    renderChart();
  }

  function deleteChart(id) {
    const book = chartBookAll();
    const item = book.find(x => x.id === id);
    if (!item) return;
    if (!confirm(`删除命例「${item.title}」？`)) return;
    storageSet("chartBook", book.filter(x => x.id !== id));
    if (chartNoteDraft()?.chartId === id) clearChartNoteDraft();
    renderChartBook();
  }

  function exportCharts() {
    const charts = chartBookAll().map(item => ({
      ...item,
      chartStudySnapshot: chartExportSnapshot(item.bazi)
    }));
    const payload = { app: "bazi-xiangyi", type: "chart-book", version: 2, exportedAt: new Date().toISOString(), charts };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `象义随身_命例本_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function importCharts() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "application/json,.json";
    input.addEventListener("change", () => {
      const file = input.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || ""));
          const incoming = normalizeChartBook(Array.isArray(parsed) ? parsed : parsed.charts);
          if (!incoming.length) { alert("没有读到可导入的命例。"); return; }
          const book = chartBookAll();
          const byKey = new Map(book.map(x => [baziKey(x.bazi), x]));
          incoming.forEach(item => {
            const key = baziKey(item.bazi);
            const old = byKey.get(key);
            if (old) {
              old.title = item.title || old.title;
              old.noteSections = normalizeChartNoteSections(item.noteSections, item.note || old.note);
              old.note = item.note || old.note || "";
              old.tags = normalizeTags(item.tags?.length ? item.tags : old.tags);
              old.updatedAt = Date.now();
            } else {
              item.id = uid("chart");
              book.push(item);
            }
          });
          storageSet("chartBook", book);
          renderChartBook();
          alert(`已导入 ${incoming.length} 个命例。`);
        } catch {
          alert("导入失败：JSON 格式不对。");
        }
      };
      reader.readAsText(file);
    });
    input.click();
  }

  function saveChartStudyDeck() {
    const items = collectChartStudyItems(bazi);
    storageSet("chartStudyDeck", {
      title: baziTitle(bazi),
      bazi: bazi.slice(),
      ids: items.map(x => x.id),
      items,
      savedAt: Date.now()
    });
    studyScope = "chart-current";
    chartStudyPart = "all";
    storageSet("studyScope", studyScope);
    storageSet("chartStudyPart", chartStudyPart);
    studyNodeId = null;
    currentQuiz = null;
    renderAnalysis();
    renderStudy(true);
  }

  /* ---- 事件 ---- */
  document.body.addEventListener("click", event => {
    if (event.target.closest("[data-open-guide]")) { openGuide(); return; }
    if (event.target.closest("[data-open-major]")) { openMajorPicker(); return; }
    const majorOpt = event.target.closest("[data-major-opt]");
    if (majorOpt) { toggleMajor(majorOpt.dataset.majorOpt, majorOpt.checked); return; }

    const guideAnchor = event.target.closest("[data-guide-anchor]");
    if (guideAnchor) {
      document.getElementById(guideAnchor.dataset.guideAnchor)?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    if (event.target.closest("[data-guide-practice]")) {
      studyScope = "all";
      studyMode = "derive";
      deriveNodeId = null;
      storageSet("studyScope", studyScope);
      storageSet("studyMode", studyMode);
      switchTab("study");
      renderStudy(true);
      return;
    }

    const daily = event.target.closest("[data-daily-study]");
    if (daily) {
      const action = daily.dataset.dailyStudy;
      if (action === "context") {
        studyScope = daily.dataset.dailyScope || "all";
        studyMode = "quiz";
        dailyQuizKind = "context";
        currentQuiz = null;
        storageSet("studyScope", studyScope); storageSet("studyMode", studyMode);
        switchTab("study");
        renderStudy(true);
        return;
      }
      studyScope = daily.dataset.dailyScope || "all";
      studyMode = action;
      storageSet("studyScope", studyScope); storageSet("studyMode", studyMode);
      switchTab("study");
      renderStudy(true);
      if (action === "explain") trackDailyReading(studyScope);
      return;
    }
    const nav = event.target.closest("[data-view]");
    if (nav) { switchTab(nav.dataset.view); return; }

    const entry = event.target.closest("[data-entry]");
    if (entry) {
      const to = entry.dataset.entry;
      if (to === "search") { el.globalSearch.focus(); return; }
      switchTab(to);
      if (to === "study") renderStudy();
      return;
    }

    const treeSel = event.target.closest("[data-tree-select]");
    if (treeSel) { selectTreeNode(Number(treeSel.dataset.treeSelect)); return; }

    const treeSearch = event.target.closest("[data-tree-search]");
    if (treeSearch) { showSearchInTree(treeSearch.dataset.treeSearch); return; }

    const treeNode = event.target.closest("[data-tree-node]");
    if (treeNode) {
      showView("tree");
      treeStart();
      const nodeId = treeNode.dataset.treeNode;
      let index = tree.idxById.get(nodeId);
      // 词条不在当前范围里（在看奇门的词、范围却是「我在学」）：先把范围放开再定位
      if (index === undefined && nodeById.has(nodeId)) {
        setActiveTradition("all");
        treeRebuild("all");
        index = tree.idxById.get(nodeId);
      }
      if (index !== undefined) selectTreeNode(index);
      return;
    }

    if (event.target.closest("[data-tree-exit]")) {
      if (detailStack.length) showView("detail");
      else switchTab(["search", "study", "library"].includes(activeTab) ? activeTab : "search");
      return;
    }

    if (event.target.closest("[data-tree-fold]")) {
      treeInfoFolded = !treeInfoFolded;
      storageSet("treeInfoFolded", treeInfoFolded);
      renderTreeInfo();
      return;
    }

    if (event.target.closest("[data-tree-search-clear]")) {
      clearTreeSearch();
      renderTreeInfo();
      tree.dirty = true;
      return;
    }

    const pathStartBtn = event.target.closest("[data-path-start]");
    if (pathStartBtn) { armPathStart(Number(pathStartBtn.dataset.pathStart)); return; }

    const pathClear = event.target.closest("[data-path-clear]");
    if (pathClear) { exitPathToOrigin(); return; }

    const open = event.target.closest("[data-open-node]");
    if (open) { openDetail(open.dataset.openNode); return; }

    const quick = event.target.closest("[data-quick]");
    if (quick) {
      el.globalSearch.value = quick.dataset.quick;
      if (activeTab !== "search" || detailStack.length) switchTab("search");
      renderSearch();
      return;
    }

    const tradition = event.target.closest("[data-tradition]");
    if (tradition) {
      setActiveTradition(tradition.dataset.tradition);
      return;
    }

    const libraryTraditionBtn = event.target.closest("[data-library-tradition]");
    if (libraryTraditionBtn) {
      libraryTradition = libraryTraditionBtn.dataset.libraryTradition;
      storageSet("libraryTradition", libraryTradition);
      const systems = graph.systems.filter(system => (system.tradition || "bazi") === libraryTradition);
      activeSystemId = systems[0]?.id || graph.systems[0]?.id;
      renderLibrary();
      return;
    }

    const searchContextBtn = event.target.closest("[data-search-context]");
    if (searchContextBtn) {
      searchContext = searchContextBtn.dataset.searchContext;
      storageSet("searchContext", searchContext);
      renderSearch();
      return;
    }

    const searchLensBtn = event.target.closest("[data-search-lens]");
    if (searchLensBtn) {
      searchLens = searchLensBtn.dataset.searchLens;
      storageSet("searchLens", searchLens);
      renderSearch();
      return;
    }

    const chartContextBtn = event.target.closest("[data-chart-context]");
    if (chartContextBtn) {
      chartContext = chartContextBtn.dataset.chartContext;
      storageSet("chartContext", chartContext);
      renderAnalysis();
      return;
    }

    const slot = event.target.closest("[data-slot]");
    if (slot) { selectedSlot = Number(slot.dataset.slot); renderChart(); return; }

    const charBtn = event.target.closest("[data-char]");
    if (charBtn) {
      const ch = charBtn.dataset.char || "";
      if (selectedSlot >= 8) {
        luck[selectedSlot - 8] = ch;
        storageSet("luck", luck);
        selectedSlot = selectedSlot < 11 ? selectedSlot + 1 : 8;
      } else {
        if (!ch) return;
        bazi[selectedSlot] = ch;
        storageSet("bazi", bazi);
        quizRevealed = { rel: false, ss: false };
        selectedSlot = ENTRY_ORDER[(ENTRY_ORDER.indexOf(selectedSlot) + 1) % 8];
      }
      renderChart();
      return;
    }

    if (event.target.closest("[data-luck-clear]")) {
      luck = ["", "", "", ""];
      storageSet("luck", luck);
      if (selectedSlot >= 8) selectedSlot = 8;
      renderChart();
      return;
    }

    const reveal = event.target.closest("[data-reveal]");
    if (reveal) { quizRevealed[reveal.dataset.reveal] = true; renderAnalysis(); return; }

    if (event.target.closest("[data-save-chart]")) { saveCurrentChart(); return; }
    if (event.target.closest("[data-export-charts]")) { exportCharts(); return; }
    if (event.target.closest("[data-import-charts]")) { importCharts(); return; }

    const saveNoteBtn = event.target.closest("[data-save-chart-note]");
    if (saveNoteBtn) { saveChartNote(saveNoteBtn.dataset.saveChartNote); return; }

    const tagFilterBtn = event.target.closest("[data-chart-tag-filter]");
    if (tagFilterBtn) {
      chartBookTagFilter = tagFilterBtn.dataset.chartTagFilter || "";
      renderChartBook();
      return;
    }

    const addTagBtn = event.target.closest("[data-add-chart-tag]");
    if (addTagBtn) {
      const input = document.querySelector("[data-chart-tags-input]");
      if (!input) return;
      const tags = new Set(parseTags(input.value));
      tags.add(addTagBtn.dataset.addChartTag);
      input.value = [...tags].join("、");
      input.dispatchEvent(new Event("input", { bubbles: true }));
      return;
    }

    const loadChartBtn = event.target.closest("[data-load-chart]");
    if (loadChartBtn) { loadChart(loadChartBtn.dataset.loadChart); return; }

    const deleteChartBtn = event.target.closest("[data-delete-chart]");
    if (deleteChartBtn) { deleteChart(deleteChartBtn.dataset.deleteChart); return; }

    if (event.target.closest("[data-add-chart-study]")) { saveChartStudyDeck(); return; }
    if (event.target.closest("[data-go-chart-study]")) {
      if (!chartStudyDeck().ids.length) return;
      studyScope = "chart-current";
      storageSet("studyScope", studyScope);
      switchTab("study");
      renderStudy(true);
      return;
    }

    const routePartBtn = event.target.closest("[data-go-chart-study-part]");
    if (routePartBtn) {
      if (!chartStudyDeck().ids.length) return;
      studyScope = "chart-current";
      chartStudyPart = routePartBtn.dataset.goChartStudyPart;
      storageSet("studyScope", studyScope);
      storageSet("chartStudyPart", chartStudyPart);
      switchTab("study");
      renderStudy(true);
      return;
    }

    const chartPartBtn = event.target.closest("[data-chart-study-part]");
    if (chartPartBtn) {
      chartStudyPart = chartPartBtn.dataset.chartStudyPart;
      storageSet("chartStudyPart", chartStudyPart);
      studyNodeId = null;
      currentQuiz = null;
      renderStudy(true);
      return;
    }

    const studyModeBtn = event.target.closest("[data-study-mode]");
    if (studyModeBtn) {
      studyMode = studyModeBtn.dataset.studyMode;
      storageSet("studyMode", studyMode);
      renderStudy(studyMode === "derive");
      return;
    }

    // 学习路线：点一阶就把练习范围收到那一阶
    const stageBtn = event.target.closest("[data-stage-systems]");
    if (stageBtn) {
      studyScope = `systems:${stageBtn.dataset.stageSystems}`;
      storageSet("studyScope", studyScope);
      chartStudyPart = "all";
      storageSet("chartStudyPart", chartStudyPart);
      renderStudy(true);
      return;
    }

    const scope = event.target.closest("[data-scope]");
    if (scope) {
      studyScope = scope.dataset.scope;
      storageSet("studyScope", studyScope);
      if (studyScope !== "chart-current") {
        chartStudyPart = "all";
        storageSet("chartStudyPart", chartStudyPart);
      }
      renderStudy(true);
      return;
    }

    if (event.target.closest("[data-study-next]")) { markDailyAuto("root"); renderStudy(true); return; }

    if (event.target.closest("[data-derive-reveal]")) {
      if (!deriveDraft.trim()) return;
      deriveRevealed = true;
      markDailyAuto("derive");
      renderDerivePractice();
      return;
    }

    if (event.target.closest("[data-derive-next]")) { renderDerivePractice(true); return; }

    const quizOpt = event.target.closest("[data-quiz-opt]");
    if (quizOpt) {
      if (quizChosen >= 0 || !currentQuiz) return;
      quizChosen = Number(quizOpt.dataset.quizOpt);
      if (currentQuiz.nodeId) gradeStudy(currentQuiz.nodeId, currentQuiz.options[quizChosen].correct ? "good" : "bad");
      if (currentQuiz.dailyContext) markDailyAuto("context");
      renderStudyStats();
      renderQuiz();
      return;
    }

    if (event.target.closest("[data-quiz-next]")) { renderQuiz(true); renderStudyStats(); return; }

    const system = event.target.closest("[data-system]");
    if (system) { activeSystemId = system.dataset.system; renderLibrary(); return; }
  });

  // 复盘笔记输入即存草稿：排盘页重渲染或误触也不会丢
  document.body.addEventListener("input", event => {
    if (event.target.matches("[data-derive-input]")) {
      deriveDraft = event.target.value;
      const button = event.target.closest(".derive-practice")?.querySelector("[data-derive-reveal]");
      if (button) button.disabled = !deriveDraft.trim();
      return;
    }
    const box = event.target.closest("[data-chart-note-draft-for]");
    if (!box) return;
    if (!event.target.matches("[data-chart-note-field], [data-chart-tags-input]")) return;
    const sections = {};
    box.querySelectorAll("[data-chart-note-field]").forEach(t => { sections[t.dataset.chartNoteField] = t.value; });
    storageSet("chartNoteDraft", {
      chartId: box.dataset.chartNoteDraftFor,
      tags: box.querySelector("[data-chart-tags-input]")?.value || "",
      sections,
      savedAt: Date.now()
    });
  });

  el.globalSearch.addEventListener("input", renderSearch);
  el.clearSearch.addEventListener("click", () => { el.globalSearch.value = ""; renderSearch(); });
  el.resetBazi.addEventListener("click", () => {
    bazi = ["甲", "乙", "丙", "丁", "子", "丑", "午", "酉"];
    luck = ["", "", "", ""];
    selectedSlot = 0;
    quizRevealed = { rel: false, ss: false };
    storageSet("bazi", bazi);
    storageSet("luck", luck);
    renderChart();
  });
  el.quizMode.addEventListener("change", () => {
    quizOn = el.quizMode.checked;
    quizRevealed = { rel: false, ss: false };
    storageSet("quiz", quizOn);
    renderAnalysis();
  });
  el.detailBack.addEventListener("click", goBack);
  el.guideBack.addEventListener("click", () => {
    if (history.state?.guide) history.back();
    else showView(activeTab);
  });

  // 顶部刷新条：带时间戳强刷，绕过 GitHub Pages 缓存看到新版
  const updateBar = document.querySelector("#updateBar");
  if (updateBar) updateBar.addEventListener("click", () => {
    location.replace(location.pathname + "?r=" + Date.now());
  });

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => { /* 离线能力失败不影响主功能 */ });
    });
    /* 新 sw 接管后刷一次，否则本次访问仍由旧 sw 供旧页面。
       ⚠️ 守卫必须放 sessionStorage：普通 JS 变量会被 reload 清零，那个「只刷一次」一次都不生效，会死循环。 */
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      try {
        if (sessionStorage.getItem("xiangyi_sw_reloaded")) return;
        sessionStorage.setItem("xiangyi_sw_reloaded", "1");
      } catch (e) { return; }   // 隐私模式取不到 storage 就干脆不刷
      location.reload();
    });
  }

  /* ---- 启动 ---- */
  history.replaceState({ tab: "search" }, "");
  renderSearch();
  renderChart();
  renderStudy();
  renderLibrary();
  try { const _ss=srsStats("all"); parent.postMessage({type:"yst-progress",app:"xiangfa",text:`测过关 ${_ss.ok} · 学习中 ${_ss.doing} · 新内容 ${_ss.fresh}`},"https://nevergiveup0618.github.io"); } catch(e) {}
}
