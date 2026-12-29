
/* Utilitário Global de Sanitização Gramatical & Doutrinária (Pégasus) */
window.sanitizeAstroText = function sanitizeAstroText(text) {
    if (!text) return "";
    return String(text)
        .replace(/\ba o Sol\b/g, "ao Sol")
        .replace(/\bcabe a o Sol\b/gi, "cabe ao Sol")
        .replace(/\bpor o Sol\b/gi, "pelo Sol")
        .replace(/\bpor a Lua\b/gi, "pela Lua")
        .replace(/\bde Sol\b/g, "do Sol")
        .replace(/\bem Sol\b/g, "no Sol")
        .replace(/\ba Sol\b/g, "ao Sol")
        .replace(/\bde Lua\b/g, "da Lua")
        .replace(/\bem Lua\b/g, "na Lua")
        .replace(/\bseu regente à Lua\b/g, "seu regente, a Lua")
        .replace(/\bEm complemento, à Lua\b/g, "Em complemento, a Lua")
        .replace(/\b(cabe|vincula-se|liga-se|opõe-se|aplica|chega|atenta) a Lua\b/gi, "$1 à Lua")
        .replace(/\bde Ascendente\b/g, "do Ascendente")
        .replace(/\bem Ascendente\b/g, "no Ascendente")
        .replace(/\b(Na prática, )Sol\b/g, "$1o Sol")
        .replace(/\b(Na prática, )Lua\b/g, "$1a Lua")
        .replace(/\b(O regente d(?:este tema|esta casa) é )Sol\b/g, "$1o Sol")
        .replace(/\b(O regente d(?:este tema|esta casa) é )Lua\b/g, "$1a Lua")
        .replace(/\bAtivar Lua\b/g, "Ativar a Lua")
        .replace(/\b(Firdaria de )Lua\b/g, "$1da Lua")
        .replace(/\bFirdaria de da Lua\b/g, "Firdaria da Lua")
        .replace(/\bPeríodo Maior de Lua\b/g, "Período Maior da Lua")
        .replace(/\bregência maior de Lua\b/g, "regência maior da Lua")
        .replace(/\bcomando exclusivo de Lua\b/g, "comando exclusivo da Lua")
        .replace(/\bonde desenvolve-se\b/gi, "onde se desenvolve")
        .replace(/\bfase que desenvolve-se\b/gi, "fase que se desenvolve")
        .replace(/\brespondendo coerência\b/gi, "respondendo à coerência")
        .replace(/\breforça ao propósito\b/gi, "reforça o propósito")
        .replace(/(:\s*)ciclo maior de Mercúrio/g, "$1O ciclo maior de Mercúrio")
        .replace(/\bse unem\b/g, "se unam")
        .replace(/\bse fundem\b/g, "se fundam")
        .replace(/acordos\. este\b/g, "acordos. Este")
        .replace(/talismās/g, "talismãs")
        .replace(/\bfrente a contrariedades diante de pressões\b/gi, "diante de contrariedades e pressões")
        .replace(/\bdiante de contrariedades diante de pressões\b/gi, "diante de contrariedades e pressões")
        .replace(/\bhesitação prolongada para evitar desconfortos para evitar desgastes\b/gi, "hesitação prolongada e desgastes")
        .replace(/\bevitar desconfortos para evitar desgastes\b/gi, "evitar hesitação prolongada e desgastes")
        .replace(/\bunindo (\w+) e \1\b/gi, "unindo $1")
        .replace(/atua em condição neutra, moldada pelas alianças e pelo contexto da casa\s*·?\s*favorecido pela seita\s*·?\s*combusto/gi, "atua em seita diurna, porém peregrino e combusto (atuando com discrição nos bastidores)")
        .replace(/favorecido pela seita\s*·\s*combusto/gi, "em seita diurna, porém peregrino e combusto (atuando com discrição nos bastidores)")
        .replace(/(,\s*)Sol(\s+(?:manifesta|constrói|atua|habita|orienta))/g, "$1o Sol$2")
        .replace(/(,\s*)Lua(\s+(?:manifesta|estabiliza|atua|habita|governa))/g, "$1a Lua$2")
        .replace(/\s{2,}/g, " ")
        .replace(/\.\./g, ".")
        .trim();
};

window.sanitizePegasusContainer = function sanitizePegasusContainer(rootEl) {
    if (!rootEl || typeof document === "undefined" || !window.sanitizeAstroText) return;
    const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "SVG", "INPUT", "TEXTAREA", "SELECT", "OPTION", "CODE", "PRE"]);
    const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT);
    const nodes = [];
    let n;
    while ((n = walker.nextNode())) {
        const parent = n.parentElement;
        if (!parent || SKIP_TAGS.has(parent.tagName) || parent.closest("svg, code, pre, script, style")) continue;
        if (n.nodeValue && n.nodeValue.trim().length >= 4) nodes.push(n);
    }
    for (const node of nodes) {
        const orig = node.nodeValue;
        const lead = /^\s+/.test(orig) ? " " : "";
        const trail = /\s+$/.test(orig) ? " " : "";
        const clean = window.sanitizeAstroText(orig);
        const next = `${lead}${clean}${trail}`;
        if (next !== orig) node.nodeValue = next;
    }
};

const DEFAULT_FILTROS = {
  estrelas: null, // null = somente as estrelas em conjunção partil (orbe <= 1°)
  partes: null,
  aspectType: "signo_mediedade", // signo_mediedade | mediedade | signo
  limitMaxOrbEnabled: false,
  limitMaxOrbDeg: 2.0 // de 0° 00' até 10° 59'
};

const DEFAULT_PREV_TRANSITS_FILTER = {
  planetasTransito: ["Saturno", "Júpiter", "Marte", "Sol", "Vênus", "Mercúrio", "Nodo Norte", "Nodo Sul"],
  alvos: ["planetas", "lua", "angulos", "lotes_casamento", "lotes_romance", "dodecatemorias"],
  apenasCronocratores: false,
  maxPorMes: 6
};

const PLANET_MOIETY_FRONT = {
  Sol: 7.5, Lua: 6.0, Saturno: 4.5, Júpiter: 4.5, Marte: 4.0, Vênus: 3.5, Mercúrio: 3.5
};

const PTOLEMAIC_FRONT = [
  { nome: "Conjunção", glyph: "☌", deg: 0, signDist: 0 },
  { nome: "Sextil", glyph: "∗", deg: 60, signDist: 2 },
  { nome: "Quadratura", glyph: "□", deg: 90, signDist: 3 },
  { nome: "Trígono", glyph: "△", deg: 120, signDist: 4 },
  { nome: "Oposição", glyph: "☍", deg: 180, signDist: 6 }
];

function loadPrevTransitsFilter() {
  try {
    const raw = localStorage.getItem("pegasus_prev_transits_filter");
    return raw ? { ...DEFAULT_PREV_TRANSITS_FILTER, ...JSON.parse(raw) } : { ...DEFAULT_PREV_TRANSITS_FILTER };
  } catch (_) {
    return { ...DEFAULT_PREV_TRANSITS_FILTER };
  }
}

function savePrevTransitsFilter(f) {
  State.prevTransitsFilter = f;
  try {
    localStorage.setItem("pegasus_prev_transits_filter", JSON.stringify(f));
  } catch (_) { }
}

function filterMonthAspectsForPrevisoes(mes) {
  const f = State.prevTransitsFilter || DEFAULT_PREV_TRANSITS_FILTER;
  const fonte = Array.isArray(mes.todosAspectos) && mes.todosAspectos.length ? mes.todosAspectos : (mes.aspectos || []);
  const trSet = new Set(f.planetasTransito || []);
  const alvosSet = new Set(f.alvos || []);

  const classifyTarget = (a) => {
    const nat = String(a.natal || "");
    if (a.lotCategory === "dodecatemoria" || nat.startsWith("Dodecatemória")) return "dodecatemorias";
    if (a.lotCategory === "casamento" || a.lotCategory === "nupcias" || nat.includes("Casamento") || nat.includes("Núpcias")) return "lotes_casamento";
    if (a.lotCategory === "romance" || a.lotCategory === "encontro" || nat.includes("Eros") || nat.includes("União") || nat.includes("Amor")) return "lotes_romance";
    if (nat === "Lua") return "lua";
    if (["Ascendente", "Descendente", "Meio do Céu"].includes(nat)) return "angulos";
    return "planetas";
  };

  const filtrados = fonte.filter((a) => {
    if (!trSet.has(a.transito)) return false;
    if (!alvosSet.has(classifyTarget(a))) return false;
    if (f.apenasCronocratores && !a.isCronocrator) return false;
    return true;
  });

  const lim = Number(f.maxPorMes) || 0;
  return lim > 0 ? filtrados.slice(0, lim) : filtrados;
}

function buildOrbOptionsHTML(selectedVal) {
  const opts = [];
  for (let deg = 0; deg <= 10; deg++) {
    for (let min = 0; min <= 59; min++) {
      const val = Number((deg + min / 60).toFixed(4));
      const sel = Math.abs(val - Number(selectedVal || 0)) < 0.009 ? "selected" : "";
      opts.push(`<option value="${val}" ${sel}>${deg}° ${String(min).padStart(2, "0")}'</option>`);
    }
  }
  return opts.join("");
}

function buildRelatorioUrl(mapaId) {
  const params = new URLSearchParams({
    theme: State.theme,
    aspectType: State.filtros.aspectType || "signo_mediedade",
    limitMaxOrbEnabled: State.filtros.limitMaxOrbEnabled ? "1" : "0",
    limitMaxOrbDeg: String(State.filtros.limitMaxOrbDeg ?? 2.0)
  });
  if (State.filtros.estrelas !== null) params.set("stars", State.filtros.estrelas.join(","));
  if (State.filtros.partes !== null) params.set("parts", State.filtros.partes.join(","));
  return `/relatorio/${mapaId}?${params.toString()}`;
}

function isStarPartil(s) {
  if (!s) return false;
  return Boolean(s.partil) || (s.orb !== null && s.orb !== undefined && Number(s.orb) <= 1.0);
}

function getPartilStarsList(c) {
  return (c?.estrelasConjuncoes || []).filter((s) => isStarPartil(s));
}

function getPartilStarNames(c) {
  return [...new Set(getPartilStarsList(c).map((s) => s.estrela))];
}

function normalizeFiltrosObj(raw) {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_FILTROS };
  const estrelasRaw = raw.estrelas !== undefined ? raw.estrelas : raw.stars;
  const partesRaw = raw.partes !== undefined ? raw.partes : raw.parts;
  return {
    estrelas: Array.isArray(estrelasRaw) ? [...new Set(estrelasRaw)] : null,
    partes: Array.isArray(partesRaw) ? [...new Set(partesRaw)] : null,
    aspectType: raw.aspectType || "signo_mediedade",
    limitMaxOrbEnabled: Boolean(raw.limitMaxOrbEnabled),
    limitMaxOrbDeg: raw.limitMaxOrbDeg !== undefined ? Number(raw.limitMaxOrbDeg) : 2.0
  };
}

function loadSavedFiltrosForMap(mapa) {
  if (!mapa?.id) return { ...DEFAULT_FILTROS };
  if (mapa.filtros && typeof mapa.filtros === "object") {
    return normalizeFiltrosObj(mapa.filtros);
  }
  try {
    const raw = localStorage.getItem(`pegasus_filtros_${mapa.id}`);
    if (raw) return normalizeFiltrosObj(JSON.parse(raw));
  } catch (_) { }
  return { ...DEFAULT_FILTROS };
}

let filtrosSaveTimer = null;

function saveFiltros(resetToDefault = false) {
  const mapa = getActiveMap();
  if (!mapa?.id) return;

  const payload = resetToDefault
    ? null
    : {
      estrelas: State.filtros.estrelas === null ? null : [...new Set(State.filtros.estrelas)],
      partes: State.filtros.partes === null ? null : [...new Set(State.filtros.partes)],
      aspectType: State.filtros.aspectType || "signo_mediedade",
      limitMaxOrbEnabled: Boolean(State.filtros.limitMaxOrbEnabled),
      limitMaxOrbDeg: Number(State.filtros.limitMaxOrbDeg ?? 2.0)
    };

  mapa.filtros = payload;
  try {
    if (payload) localStorage.setItem(`pegasus_filtros_${mapa.id}`, JSON.stringify(payload));
    else localStorage.removeItem(`pegasus_filtros_${mapa.id}`);
  } catch (_) { }

  const elStatus = document.getElementById("filtro-save-status");
  if (elStatus) {
    elStatus.textContent = "Salvando...";
    elStatus.className = "pill pill-warn";
  }

  clearTimeout(filtrosSaveTimer);
  const targetId = mapa.id;
  filtrosSaveTimer = setTimeout(async () => {
    try {
      const res = await fetch(`/api/mapas/${targetId}/filtros`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filtros: payload })
      });
      const elNow = document.getElementById("filtro-save-status");
      if (res.ok && elNow) {
        elNow.textContent = payload ? "✓ Salvo neste mapa" : "Padrão (Partil)";
        elNow.className = payload ? "pill pill-ok" : "pill";
      }
    } catch (_) {
      const elNow = document.getElementById("filtro-save-status");
      if (elNow) {
        elNow.textContent = "Salvo localmente";
        elNow.className = "pill";
      }
    }
  }, 220);
}

const State = {
  mapas: [],
  activeId: null,
  activeTab: "natal",
  calculoAtivo: null,
  hojeAtivo: null,
  previsoesAtivo: null,
  talismasSemana: null,
  diaSemanaCache: null,
  dataHoje: "",
  hojeStepMinutes: 60,
  dataPrevisoes: new Date().toISOString().slice(0, 10),
  firdariaNocturna: localStorage.getItem("pegasus_firdaria_nocturna") || "abumashar",
  imagens: { mansoes: {}, capitulos: {} },
  cms: {
    global: {},
    styles: {
      fontHeading: "Georgia, 'Palatino Linotype', 'Book Antiqua', serif",
      fontBody: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
      titleScale: "1",
      baseSize: "16px"
    },
    images: {},
    mapas: {}
  },
  eleicoesSubTab: "acontecimentos",
  previsoesSubTab: "visao",
  talismasSubTab: "planetarios",
  eleicoesResultados: [],
  verticeResultados: null,
  eleicoesIntervaloMeses: 3,
  eleicoesOrdenarPor: "proximo",
  theme: localStorage.getItem("pegasus_theme") || "dark",
  filtros: { ...DEFAULT_FILTROS },
  prevTransitsFilter: loadPrevTransitsFilter(),
  editMode: false,
  showToc: false,
  splitScreen: localStorage.getItem("pegasus_split_screen") !== "0",
  detailStack: []
};
window.State = State;

const SEXO_LABEL = { masculino: "Masculino", feminino: "Feminino", nao_informado: "Não informado" };
const ASP_GLYPH = { Conjunção: "☌", Semissextil: "⚺", Sextil: "∗", Quadratura: "□", Trígono: "△", Quincúncio: "⚻", Oposição: "☍" };
const PLANETAS_LISTA = ["Sol", "Lua", "Mercúrio", "Vênus", "Marte", "Júpiter", "Saturno"];
const BEHENIANAS_LISTA = [
  "Algol", "Alcíone", "Aldebarã", "Capella", "Sírius", "Prócion", "Regulus",
  "Alkaid", "Algorab", "Spica", "Arcturus", "Alphecca", "Antares", "Vega", "Deneb Algedi"
];
const ESTRELAS_ELETIVAS_LISTA = [
  ...BEHENIANAS_LISTA,
  "Fomalhaut", "Achernar", "Betelgeuse", "Rigel", "Canopus", "Pollux", "Castor",
  "Deneb", "Altair", "Vindemiatrix", "Cor Caroli", "Alhena", "Bellatrix", "El Nath",
  "Zuben Elgenubi", "Ras Alhague", "Sualocin", "Peacock", "Markab", "Denebola"
];
const CHALDEAN_FACES_CLIENT = [
  ["Marte", "Sol", "Vênus"], ["Mercúrio", "Lua", "Saturno"], ["Júpiter", "Marte", "Sol"],
  ["Vênus", "Mercúrio", "Lua"], ["Saturno", "Júpiter", "Marte"], ["Sol", "Vênus", "Mercúrio"],
  ["Lua", "Saturno", "Júpiter"], ["Marte", "Sol", "Vênus"], ["Mercúrio", "Lua", "Saturno"],
  ["Júpiter", "Marte", "Sol"], ["Vênus", "Mercúrio", "Lua"], ["Saturno", "Júpiter", "Marte"]
];
const CMS_EDITABLE_SELECTOR = "h3, h4, p, th, td, .kicker, .guide-note > strong, .guide-note:not(:has(p)), .native-banner-line";

const elSelectMapa = document.getElementById("select-mapa-ativo");
const elMapMeta = document.getElementById("active-map-meta");
const elContent = document.getElementById("main-content");
const elBtnTheme = document.getElementById("btn-toggle-theme");
const elBtnEditor = document.getElementById("btn-toggle-editor");
const elEditorBanner = document.getElementById("editor-banner");
const elEditorStatus = document.getElementById("editor-save-status");
const elInputImgGlobal = document.getElementById("input-trocar-img-global");

let imgAlvoEdicao = null;
let cmsSaveTimer = null;

function fmtOrbDM(orbDeg) {
  const d = Math.floor(orbDeg);
  const m = Math.round((orbDeg - d) * 60);
  return `${d}°${String(m).padStart(2, "0")}'`;
}

function fmtDataBR(isoDate) {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}/.test(isoDate)) return isoDate || "";
  const [ano, mes, dia] = isoDate.slice(0, 10).split("-");
  return `${dia}-${mes}-${ano}`;
}

function addMonthsToDateStr(baseDate, months) {
  const d = new Date(baseDate.getTime());
  d.setMonth(d.getMonth() + months);
  return d.toISOString().slice(0, 10);
}

function addYearsToIso(isoDate, deltaYears) {
  const d = new Date(`${isoDate || new Date().toISOString().slice(0, 10)}T12:00:00Z`);
  d.setUTCFullYear(d.getUTCFullYear() + deltaYears);
  return d.toISOString().slice(0, 10);
}

function getMansionImgTag(num, nome = "") {
  const url = State.imagens?.mansoes?.[Number(num)];
  return url ? `<img src="${url}" alt="Mansão ${num} — ${nome}" class="mansion-img" width="96" height="96" loading="lazy" decoding="async" onerror="this.style.display='none'" />` : "";
}

function getChapterBannerTag(key, alt = "", isHero = false) {
  const url = State.imagens?.capitulos?.[key];
  const loadingAttr = isHero ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"';
  return url ? `<img src="${url}" alt="${alt}" class="chapter-banner" data-cms-img="banner_${key}" width="1200" height="195" ${loadingAttr} decoding="async" onerror="this.style.display='none'" />` : "";
}

function buildTabBannerCard(key, alt = "") {
  const tag = getChapterBannerTag(key, alt, true);
  return tag ? `<section class="card col-12 tab-hero-banner-card">${tag}</section>` : "";
}

function getFilteredStars(c) {
  const baseStars = c?.estrelasConjuncoes || [];
  const selectedNames = State.filtros.estrelas === null
    ? getPartilStarNames(c)
    : State.filtros.estrelas;

  const mapBase = new Map();
  for (const s of baseStars) {
    if (!mapBase.has(s.estrela)) mapBase.set(s.estrela, []);
    mapBase.get(s.estrela).push(s);
  }
  const mapCat = new Map((c?.todasEstrelasCatalogo || []).map((s) => [s.estrela, s]));

  return selectedNames.flatMap((nome) => {
    const cat = mapCat.get(nome);
    if (mapBase.has(nome)) {
      const lista = State.filtros.estrelas === null
        ? mapBase.get(nome).filter((b) => isStarPartil(b))
        : mapBase.get(nome);
      return lista.map((b) => ({
        ...b,
        mag: b.mag ?? cat?.mag ?? null,
        lon: b.lon ?? cat?.lon,
        signIndex: b.signIndex ?? cat?.signIndex,
        signo: b.signo ?? cat?.signo,
        house: b.house ?? b.casa ?? cat?.casa,
        texto: b.texto || cat?.texto || ""
      }));
    }
    if (!cat) return [];
    return [{
      estrela: cat.estrela,
      constelacao: cat.constelacao,
      mag: cat.mag ?? null,
      lon: cat.lon,
      signo: cat.signo,
      signIndex: cat.signIndex,
      posicao: cat.posicao,
      alvo: cat.alvo || `Casa ${cat.casa}`,
      casa: cat.casa,
      house: cat.casa,
      orb: cat.orb,
      partil: Boolean(cat.partil),
      natureza: cat.natureza,
      texto: cat.texto
    }];
  });
}

function stripUnselectedStarsText(txt, c) {
  if (!txt) return "";
  const allowed = new Set(getFilteredStars(c).map((s) => s.estrela));
  let out = String(txt);
  for (const st of (c?.estrelasConjuncoes || [])) {
    if (!allowed.has(st.estrela)) {
      const esc = st.estrela.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      out = out.replace(new RegExp(`[^.!?]*\\b${esc}\\b[^.!?]*[.!?]?\\s*`, "gi"), "");
    }
  }
  return out.trim();
}

function getFilteredParts(c) {
  const all = c?.partes || [];
  return State.filtros.partes === null ? all : all.filter((p) => State.filtros.partes.includes(p.nome));
}

function getFilteredAspects(c) {
  const tipo = State.filtros.aspectType || "signo_mediedade";
  const useMaxOrb = Boolean(State.filtros.limitMaxOrbEnabled);
  const maxOrbDeg = useMaxOrb ? Math.max(0, Math.min(11, Number(State.filtros.limitMaxOrbDeg) || 0)) : null;

  const existingMap = new Map();
  for (const a of (c.aspectosDetalhados || [])) {
    existingMap.set(`${a.p1}_${a.p2}_${a.aspecto}`, a);
    existingMap.set(`${a.p2}_${a.p1}_${a.aspecto}`, a);
  }

  const planetas = Object.values(c.planetas || {});
  const pontos = [
    ...planetas.map((p) => ({ nome: p.nome, lon: p.lon, house: p.house, signIndex: p.signIndex, signo: p.signo, formatado: p.formatado, isAngle: false })),
    { nome: "Ascendente", lon: c.angulos.asc.lon, house: 1, signIndex: Math.floor(c.angulos.asc.lon / 30), signo: c.angulos.asc.signo, formatado: c.angulos.asc.formatado, isAngle: true },
    { nome: "Meio do Céu", lon: c.angulos.mc.lon, house: 10, signIndex: Math.floor(c.angulos.mc.lon / 30), signo: c.angulos.mc.signo, formatado: c.angulos.mc.formatado, isAngle: true }
  ];

  const angDiff = (a, b) => {
    const d = Math.abs((((a - b) % 360) + 360) % 360);
    return d > 180 ? 360 - d : d;
  };

  const lista = [];
  for (let i = 0; i < pontos.length; i++) {
    for (let j = i + 1; j < pontos.length; j++) {
      const a = pontos[i];
      const b = pontos[j];
      if (a.isAngle && b.isAngle) continue;

      const diff = angDiff(a.lon, b.lon);
      const sDist = Math.min((a.signIndex - b.signIndex + 12) % 12, (b.signIndex - a.signIndex + 12) % 12);
      const med = a.isAngle
        ? PLANET_MOIETY_FRONT[b.nome]
        : b.isAngle
          ? PLANET_MOIETY_FRONT[a.nome]
          : PLANET_MOIETY_FRONT[a.nome] + PLANET_MOIETY_FRONT[b.nome];

      for (const asp of PTOLEMAIC_FRONT) {
        const orb = Math.abs(diff - asp.deg);
        const matchSign = sDist === asp.signDist;
        const matchMed = orb <= med;

        let ok = false;
        if (tipo === "signo_mediedade") ok = matchSign && matchMed;
        else if (tipo === "mediedade") ok = matchMed;
        else if (tipo === "signo") ok = matchSign;

        if (!ok) continue;
        if (useMaxOrb && orb > maxOrbDeg) continue;

        const prev = existingMap.get(`${a.nome}_${b.nome}_${asp.nome}`);
        if (prev) {
          lista.push(prev);
        } else {
          lista.push({
            p1: a.nome,
            p2: b.nome,
            aspecto: asp.nome,
            orb: Number(orb.toFixed(2)),
            mediedade: med,
            recepcao: false,
            tituloLinha1: `${a.nome} em ${a.signo} (Casa ${a.house}, ${a.formatado.split(" ")[1] || a.formatado}) ${asp.glyph} ${b.nome} em ${b.signo} (Casa ${b.house}, ${b.formatado.split(" ")[1] || b.formatado}) — Orbe: ${orb.toFixed(2)}°`,
            tituloLinha2: `${asp.nome} (${asp.deg}°) · ${tipo === "signo" ? "Por Signo Inteiro" : `Mediedade ${med.toFixed(1)}°`}`,
            texto: `Relação de ${asp.nome.toLowerCase()} entre ${a.nome} (Casa ${a.house}) e ${b.nome} (Casa ${b.house}), ligando os temas desses dois setores conforme o critério selecionado.`
          });
        }
      }
    }
  }

  return lista.sort((x, y) => x.orb - y.orb);
}

function getActiveMap() {
  return State.mapas.find((m) => m.id === State.activeId) || null;
}

/* ==========================================================================
   GRÁFICOS VISUAIS (ALMUTEN FIGURIS & ESCALA DE DIGNIDADES)
   ========================================================================== */
function buildAlmutenChartSVG(ranking, theme = "dark") {
  const isDark = theme !== "light";
  const order = ["Vênus", "Júpiter", "Lua", "Mercúrio", "Saturno", "Marte", "Sol"];
  const mapPts = Object.fromEntries((ranking || []).map((r) => [r.planeta, r.pontos]));
  const sortedTop = [...(ranking || [])].sort((a, b) => b.pontos - a.pontos);
  const firstPlanet = sortedTop[0]?.planeta;
  const secondPlanet = sortedTop[1]?.planeta;
  const maxPts = Math.max(36, Math.ceil(((sortedTop[0]?.pontos || 30) + 4) / 5) * 5);

  const pal = isDark
    ? { border: "rgba(226,178,86,0.45)", title: "#f5f0e4", label: "#e6edf7", axis: "#94a3b8", grid: "rgba(226,178,86,0.16)", bar1: "#3b82f6", bar2: "#14b8a6", barOther: "#7c8596" }
    : { border: "rgba(154,114,46,0.52)", title: "#241d15", label: "#241d15", axis: "#635542", grid: "rgba(154,114,46,0.22)", bar1: "#1a3b73", bar2: "#0d6b7c", barOther: "#968c7d" };

  const width = 680, leftPad = 86, chartW = 430, topPad = 54, rowH = 29, barH = 18;
  const height = topPad + order.length * rowH + 32;

  const ticks = [];
  for (let v = 0; v <= maxPts; v += 5) ticks.push(v);
  if (ticks[ticks.length - 1] !== maxPts) ticks.push(maxPts);

  const gridLines = ticks.map((v) => {
    const x = leftPad + (v / maxPts) * chartW;
    return `<line x1="${x.toFixed(1)}" y1="${topPad - 6}" x2="${x.toFixed(1)}" y2="${topPad + order.length * rowH}" stroke="${pal.grid}" stroke-width="1" />
        <text x="${x.toFixed(1)}" y="${topPad + order.length * rowH + 17}" text-anchor="middle" font-size="11" fill="${pal.axis}">${v}</text>`;
  }).join("");

  const bars = order.map((planeta, idx) => {
    const pts = Number(mapPts[planeta] || 0);
    const y = topPad + idx * rowH;
    const w = Math.max(pts > 0 ? 4 : 0, (pts / maxPts) * chartW);
    let fill = pal.barOther;
    let suffix = `${pts} pts`;
    if (planeta === firstPlanet) { fill = pal.bar1; suffix = `${pts} pts — Almuten Figuris (1.º)`; }
    else if (planeta === secondPlanet && pts > 0) { fill = pal.bar2; suffix = `${pts} pts — Co-regente (2.º)`; }
    return `<text x="${leftPad - 10}" y="${y + 13}" text-anchor="end" font-size="11.5" font-weight="700" fill="${pal.label}">${planeta}</text>
        <rect x="${leftPad}" y="${y}" width="${w.toFixed(1)}" height="${barH}" rx="4" fill="${fill}" />
        <text x="${(leftPad + w + 8).toFixed(1)}" y="${y + 13}" font-size="11" font-weight="600" fill="${pal.label}">${suffix}</text>`;
  }).join("");

  return `<div style="border:1px solid ${pal.border}; border-radius:12px; padding:12px 14px; margin:12px 0 14px;">
        <svg viewBox="0 0 ${width} ${height}" style="width:100%; height:auto; display:block;" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Pontuação do Almuten Figuris">
            <text x="12" y="22" font-size="13" font-weight="700" fill="${pal.title}">Pontuação do Almuten Figuris</text>
            <line x1="12" y1="33" x2="${width - 12}" y2="33" stroke="${pal.border}" stroke-width="1" />
            ${gridLines}
            <line x1="${leftPad}" y1="${topPad + order.length * rowH}" x2="${leftPad + chartW}" y2="${topPad + order.length * rowH}" stroke="${pal.border}" stroke-width="1" />
            ${bars}
        </svg>
    </div>`;
}

function buildDignityScaleHTML(listaPlanetas) {
  if (!listaPlanetas?.length) return "";
  const sorted = [...listaPlanetas].sort((a, b) => b.totalScore - a.totalScore);
  const maxAbs = Math.max(10, ...sorted.map((p) => Math.abs(p.totalScore || 0)));
  return `
    <div style="border:1px solid var(--border-strong); border-radius:12px; padding:14px 16px; margin-bottom:16px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
            <span class="kicker">ESCALA DE FORÇA PLANETÁRIA (MAIS DÉBIL → MAIS FORTE)</span>
            <span class="muted" style="font-size:0.74rem;">Essencial + Acidental</span>
        </div>
        <div style="display:flex; flex-direction:column; gap:7px;">
            ${sorted.map((p) => {
    const pct = Math.max(6, Math.min(100, Math.round(((p.totalScore + maxAbs) / (2 * maxAbs)) * 100)));
    const color = p.totalScore >= 5 ? "var(--success)" : p.totalScore < 0 ? "var(--danger)" : "var(--accent)";
    return `
                <div style="display:grid; grid-template-columns:92px 1fr 56px; align-items:center; gap:10px; font-size:0.8rem;">
                    <strong>${p.nome}</strong>
                    <div style="height:8px; background:var(--bg-elevated); border-radius:99px; overflow:hidden; border:1px solid var(--border);">
                        <div style="width:${pct}%; height:100%; background:${color}; border-radius:99px;"></div>
                    </div>
                    <span style="text-align:right; font-weight:700; color:${color};">${p.totalScore > 0 ? `+${p.totalScore}` : p.totalScore}</span>
                </div>`;
  }).join("")}
        </div>
    </div>`;
}

/* ==========================================================================
   MODO EDITOR UNIFICADO (TEXTOS, IMAGENS, FONTES & TAMANHOS EM db/cms.json)
   ========================================================================== */
async function carregarCms() {
  try {
    const res = await fetch("/api/cms");
    if (res.ok) {
      const data = await res.json();
      State.cms = {
        global: data.global || {},
        styles: { ...State.cms.styles, ...(data.styles || {}) },
        images: data.images || {},
        mapas: data.mapas || {}
      };
    }
  } catch (_) { }
  applyCmsStyles();
}

function applyCmsStyles() {
  const st = State.cms.styles || {};
  const root = document.documentElement;
  if (st.fontHeading) root.style.setProperty("--cms-font-heading", st.fontHeading);
  if (st.fontBody) root.style.setProperty("--cms-font-body", st.fontBody);
  if (st.titleScale) root.style.setProperty("--cms-title-scale", st.titleScale);
  if (st.baseSize) root.style.setProperty("--cms-base-size", st.baseSize);

  const selH = document.getElementById("cms-font-heading");
  const selB = document.getElementById("cms-font-body");
  const rngS = document.getElementById("cms-title-scale");
  const lblS = document.getElementById("cms-title-scale-lbl");
  const selSz = document.getElementById("cms-base-size");

  if (selH && st.fontHeading) selH.value = st.fontHeading;
  if (selB && st.fontBody) selB.value = st.fontBody;
  if (rngS && st.titleScale) rngS.value = st.titleScale;
  if (lblS && st.titleScale) lblS.textContent = `${Math.round(Number(st.titleScale) * 100)}%`;
  if (selSz && st.baseSize) selSz.value = st.baseSize;
}

function persistirCmsServidor(payload) {
  if (elEditorStatus) {
    elEditorStatus.textContent = "Salvando...";
    elEditorStatus.className = "pill pill-warn";
  }
  clearTimeout(cmsSaveTimer);
  cmsSaveTimer = setTimeout(async () => {
    try {
      const res = await fetch("/api/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        State.cms = await res.json();
        if (elEditorStatus) {
          elEditorStatus.textContent = "✓ Salvo em db/cms.json";
          elEditorStatus.className = "pill pill-ok";
        }
      }
    } catch (_) {
      if (elEditorStatus) {
        elEditorStatus.textContent = "Erro ao salvar";
        elEditorStatus.className = "pill pill-warn";
      }
    }
  }, 320);
}

function setEditorMode(enabled) {
  State.editMode = enabled;
  document.body.classList.toggle("cms-editing", enabled);
  if (elEditorBanner) elEditorBanner.classList.toggle("hidden", !enabled);
  if (elBtnEditor) {
    elBtnEditor.textContent = enabled ? "✓ Sair do Editor" : "✎ Modo Editor";
    elBtnEditor.classList.toggle("btn-primary", enabled);
    elBtnEditor.classList.toggle("btn-ghost", !enabled);
  }
  applyCmsEdits(State.activeId);
}

function applyCmsEdits(mapId) {
  if (typeof window.sanitizePegasusContainer === "function" && elContent) {
    window.sanitizePegasusContainer(elContent);
  }
  applyCmsStyles();

  const globalTexts = State.cms?.global || {};
  document.querySelectorAll("[data-cms-global]").forEach((el) => {
    const k = el.dataset.cmsGlobal;
    if (globalTexts[k] !== undefined && document.activeElement !== el) {
      el.innerHTML = globalTexts[k];
    }
    el.setAttribute("contenteditable", State.editMode ? "true" : "false");
  });

  const globalImgs = State.cms?.images || {};
  document.querySelectorAll("[data-cms-img]").forEach((img) => {
    const k = img.dataset.cmsImg;
    if (globalImgs[k]) img.src = globalImgs[k];
    img.title = State.editMode ? "Clique para trocar esta imagem" : "";
  });

  const mapEdits = mapId ? State.cms?.mapas?.[mapId] : null;
  document.querySelectorAll("[data-cms-sec]").forEach((sec) => {
    const secName = sec.dataset.cmsSec;

    sec.querySelectorAll(CMS_EDITABLE_SELECTOR).forEach((el, idx) => {
      if (el.hasAttribute("data-cms-global")) return;
      const k = `${secName}_txt_${idx}`;
      el.dataset.cmsSecKey = k;
      if (mapEdits?.texts?.[k] !== undefined && document.activeElement !== el) {
        el.innerHTML = mapEdits.texts[k];
      }
      el.setAttribute("contenteditable", State.editMode ? "true" : "false");
    });

    sec.querySelectorAll("img.chapter-banner, img.mansion-img, img.cover-art").forEach((img, idx) => {
      const k = `${secName}_img_${idx}`;
      img.dataset.cmsImgKey = k;
      if (mapEdits?.images?.[k]) img.src = mapEdits.images[k];
      img.title = State.editMode ? "Clique para trocar esta imagem" : "";
    });
  });
}

/* ==========================================================================
   TEMA CLARO / ESCURO & VOLTAR AO TOPO
   ========================================================================== */
const PEGASUS_THEMES = {
  dark: { label: "Noite Clássica", short: "Noite", bg: "#0a1931", isDark: true },
  light: { label: "Pergaminho Celeste", short: "Pergaminho", bg: "#dfd2b6", isDark: false },
  obsidian: { label: "Obsidiana & Ouro", short: "Obsidiana", bg: "#07090d", isDark: true },
  emerald: { label: "Esmeralda de Bagdá", short: "Esmeralda", bg: "#061513", isDark: true },
  twilight: { label: "Crepúsculo Astral", short: "Crepúsculo", bg: "#100c1e", isDark: true }
};

function applyTheme(theme) {
  const validTheme = PEGASUS_THEMES[theme] ? theme : "dark";
  const meta = PEGASUS_THEMES[validTheme];
  State.theme = validTheme;
  document.documentElement.setAttribute("data-theme", validTheme);
  localStorage.setItem("pegasus_theme", validTheme);
  if (elBtnTheme) {
    elBtnTheme.textContent = `🎨 ${meta.short} ▾`;
  }
  document.querySelectorAll(".theme-option[data-set-theme]").forEach((btn) => {
    const active = btn.dataset.setTheme === validTheme;
    btn.classList.toggle("is-active", active);
    const chk = btn.querySelector(".theme-check");
    if (chk) chk.textContent = active ? "✓" : "";
  });
  try {
    const sb = window.Capacitor?.Plugins?.StatusBar;
    if (sb) {
      sb.setBackgroundColor?.({ color: meta.bg }).catch(() => {});
      sb.setStyle?.({ style: meta.isDark ? "DARK" : "LIGHT" }).catch(() => {});
    }
  } catch (_) {}
  if (State.calculoAtivo || State.hojeAtivo) render();
}

window.PEGASUS_THEMES = PEGASUS_THEMES;
window.PegasusApplyTheme = applyTheme;

document.addEventListener("click", (e) => {
  const themeBtn = e.target.closest("[data-set-theme]");
  if (themeBtn) {
    applyTheme(themeBtn.dataset.setTheme);
    const dd = document.getElementById("pegasus-theme-dropdown");
    if (dd) dd.removeAttribute("open");
    return;
  }
  const dd = document.getElementById("pegasus-theme-dropdown");
  if (dd && dd.hasAttribute("open") && !e.target.closest("#pegasus-theme-dropdown")) {
    dd.removeAttribute("open");
  }
});
document.getElementById("btn-scroll-top").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

/* ==========================================================================
   CHAMADAS DE API
   ========================================================================== */
async function carregarImagens() {
  try {
    const res = await fetch("/api/imagens");
    if (res.ok) State.imagens = await res.json();
  } catch (_) {
    State.imagens = { mansoes: {}, capitulos: {} };
  }
}

async function carregarPrevisoes() {
  if (!State.activeId) return;
  const params = new URLSearchParams();
  if (State.dataPrevisoes) params.set("data", State.dataPrevisoes);
  params.set("firdariaNocturna", State.firdariaNocturna || "abumashar");
  const res = await fetch(`/api/mapas/${State.activeId}/previsoes?${params.toString()}`);
  State.previsoesAtivo = res.ok ? await res.json() : null;
  render();
}

async function carregarTalismasSemana() {
  if (!State.activeId) return;
  try {
    const res = await fetch(`/api/mapas/${State.activeId}/talismas/semana`);
    State.talismasSemana = res.ok ? await res.json() : null;
  } catch (_) {
    State.talismasSemana = null;
  }
}

async function carregarHojeRapido() {
  if (!State.activeId) return;
  const keepScrollY = window.scrollY;
  const queryData = State.dataHoje ? `?data=${encodeURIComponent(new Date(State.dataHoje).toISOString())}` : "";
  try {
    const resHoje = await fetch(`/api/mapas/${State.activeId}/hoje${queryData}`);
    if (resHoje.ok) {
      State.hojeAtivo = (await resHoje.json()).hoje;
      State.diaSemanaCache = null;
      render();
      requestAnimationFrame(() => window.scrollTo(0, keepScrollY));
    }
  } catch (err) {
    console.error("[carregarHojeRapido]", err);
  }
}

function buildSkeletonLoaderHTML(label = "Calculando efemérides e dignidades...") {
  return `
    <section class="card col-12 pegasus-skeleton-card" aria-busy="true" aria-label="${label}">
      <div class="pegasus-skeleton-head">
        <span class="pegasus-skeleton-astrolabe" aria-hidden="true">✦</span>
        <div>
          <div class="pegasus-skeleton-line" style="width:190px; height:12px; margin-bottom:6px;"></div>
          <div class="pegasus-skeleton-line" style="width:300px; height:18px;"></div>
        </div>
      </div>
      <div class="pegasus-skeleton-grid">
        <div class="pegasus-skeleton-line" style="height:88px;"></div>
        <div class="pegasus-skeleton-line" style="height:88px;"></div>
        <div class="pegasus-skeleton-line" style="height:88px;"></div>
      </div>
      <div class="pegasus-skeleton-line" style="width:100%; height:14px;"></div>
      <div class="pegasus-skeleton-line" style="width:82%; height:14px;"></div>
    </section>`;
}

async function carregarCalculoAtivo() {
  if (!State.activeId) {
    State.calculoAtivo = null;
    State.hojeAtivo = null;
    State.previsoesAtivo = null;
    State.talismasSemana = null;
    State.diaSemanaCache = null;
    State.filtros = { ...DEFAULT_FILTROS };
    render();
    return;
  }

  const queryData = State.dataHoje ? `?data=${encodeURIComponent(new Date(State.dataHoje).toISOString())}` : "";
  const prevParams = new URLSearchParams();
  if (State.dataPrevisoes) prevParams.set("data", State.dataPrevisoes);
  prevParams.set("firdariaNocturna", State.firdariaNocturna || "abumashar");
  const queryPrev = `?${prevParams.toString()}`;

  const [resNatal, resHoje, resPrev] = await Promise.all([
    fetch(`/api/mapas/${State.activeId}/calcular`),
    fetch(`/api/mapas/${State.activeId}/hoje${queryData}`),
    fetch(`/api/mapas/${State.activeId}/previsoes${queryPrev}`)
  ]);

  if (resNatal.ok) {
    const natalData = await resNatal.json();
    State.calculoAtivo = natalData.calculo;
    if (natalData.mapa) {
      const idx = State.mapas.findIndex((m) => m.id === natalData.mapa.id);
      if (idx !== -1) State.mapas[idx] = { ...State.mapas[idx], ...natalData.mapa };
    }
  } else {
    State.calculoAtivo = null;
  }

  State.filtros = loadSavedFiltrosForMap(getActiveMap());
  State.hojeAtivo = resHoje.ok ? (await resHoje.json()).hoje : null;
  State.previsoesAtivo = resPrev.ok ? await resPrev.json() : null;
  State.talismasSemana = null;
  State.diaSemanaCache = null;
  render();
}

async function carregarMapas() {
  if (elContent && !State.calculoAtivo) {
    elContent.innerHTML = buildSkeletonLoaderHTML("Carregando mapas e efemérides...");
  }
  await Promise.all([carregarImagens(), carregarCms()]);
  const res = await fetch("/api/mapas");
  State.mapas = await res.json();
  if (!State.activeId || !State.mapas.some((m) => m.id === State.activeId)) {
    State.activeId = State.mapas[0]?.id || null;
  }
  await carregarCalculoAtivo();
}

/* ==========================================================================
   MODAIS DE DETALHES (ELEIÇÕES, TALISMÃS, TRÂNSITOS, ESTRELAS & DIA/SEMANA)
   ========================================================================== */
function abrirModalGenerico(kicker, titulo, bodyHtml, replace = false) {
  const page = { kicker, titulo, bodyHtml };
  if (replace && State.detailStack.length > 0) {
    State.detailStack[State.detailStack.length - 1] = page;
  } else {
    State.detailStack.push(page);
  }
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderKameaHTML(kamea, planetaNome) {
  if (!kamea) return "";
  const cells = kamea.matriz.flat().map((n) => `<div class="kamea-cell">${n}</div>`).join("");
  return `
    <div class="interp-item">
        <strong>Quadrado Mágico (al-Wafq · Kamea de ${planetaNome})</strong>
        <p>Ordem ${kamea.ordem}×${kamea.ordem} · Constante: <strong>${kamea.constante}</strong> · Soma: <strong>${kamea.somaTotal}</strong> · Inteligência: <strong>${kamea.inteligencia}</strong> · Espírito: <strong>${kamea.espirito}</strong></p>
        <p><strong>Gravação:</strong> ${kamea.diaMetal}. <strong>Uso:</strong> ${kamea.uso}</p>
        <div class="kamea-grid" style="grid-template-columns: repeat(${kamea.ordem}, minmax(30px, 1fr));">${cells}</div>
    </div>`;
}

function abrirModalDetalheEleicao(ev) {
  window._pegasusUltimaEleicao = ev;
  const dtStr = new Date(ev.dataIso).toLocaleString("pt-BR", {
    weekday: "long", day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit"
  });
  const biWheel = ev.chartNatal && ev.chartEleicao
    ? `<div class="interp-item"><strong>Carta da Eleição × Mapa Natal (Anel Interno: Natal · Externo: Eleição)</strong><div style="max-width:390px; margin:10px auto 0;">${ChartWheel.buildBiWheelSVG(ev.chartNatal, ev.chartEleicao, { theme: State.theme, size: 370 })}</div></div>`
    : "";

  const posHtml = ev.posicoesPlanetarias?.length
    ? `<div class="interp-item"><strong>Posições Planetárias do Momento</strong>
            <div class="angles-grid" style="margin-top:8px;">
                ${ev.posicoesPlanetarias.map((p) => `<div class="angle-box"><span class="kicker">${p.arabe}</span><strong>${p.nome}: ${p.formatado}${p.retrograde ? " ℞" : ""}</strong><span class="muted" style="font-size:0.75rem;">Casa ${p.house}</span></div>`).join("")}
            </div>
        </div>`
    : "";

  if (ev.modo === "estrela" || ev.modo === "talisma_estrela") {
    const mImg = getMansionImgTag(ev.mansao?.n, ev.mansao?.nome);
    abrirModalGenerico(
      `${dtStr.toUpperCase()} · ${ev.modo === "talisma_estrela" ? "TALISMÃ ESTELAR" : "ESTRELA FIXA"} (${ev.anguloTag})`,
      `★ ${ev.alvo} (${ev.alvoArabe}) — ${ev.score}% · ${ev.label}`,
      `
            <div class="angles-grid" style="margin-bottom:14px;">
                <div class="angle-box"><span class="kicker">Janela / Exato</span><strong>${ev.janelaHora} (${ev.horaExata || "—"})</strong></div>
                <div class="angle-box"><span class="kicker">Regente Hora / Dia</span><strong>${ev.horaRegente} / ${ev.diaRegente}</strong></div>
                <div class="angle-box"><span class="kicker">ASC / MC</span><strong>${ev.ascFormatado} · ${ev.mcFormatado}</strong></div>
                <div class="angle-box"><span class="kicker">Status Talismânico</span><strong>${ev.aptoTalisma ? "✓ Apto para Talismã" : "Somente Eleição"}</strong></div>
            </div>
            <div class="interp-list">
                ${ev.natalBridge ? `<div class="interp-item"><strong>Relação com seu Mapa Natal</strong><p>${ev.natalBridge}</p></div>` : ""}
                <div class="interp-item"><strong>Fatores de Pontuação</strong>
                    <div style="margin-top:6px; font-size:0.84rem; display:flex; flex-direction:column; gap:3px;">
                        ${(ev.breakdown || []).map((b) => `<div>${b.delta >= 0 ? "+" : "−"} ${b.label} <strong>(${b.delta >= 0 ? `+${b.delta}` : b.delta})</strong></div>`).join("")}
                    </div>
                </div>
                <div class="interp-item"><strong>Correspondências &amp; Sigilo (al-Munāsabāt)</strong>
                    <div class="mansion-media">${mImg}
                        <div>
                            <p><strong>Natureza:</strong> ${ev.natureza} · <strong>Gema:</strong> ${ev.pedra} · <strong>Erva:</strong> ${ev.erva}</p>
                            <p><strong>Lua &amp; Estrela:</strong> ${ev.luaAspectoEstrela || "—"}</p>
                            <p><strong>Imagem / Sigilo:</strong> ${ev.sigilo}</p>
                            <p><strong>Mansão Lunar #${ev.mansao.n} (${ev.mansao.nome} · Anjo ${ev.mansao.anjo || "—"}):</strong> ${ev.mansao.sad}</p>
                        </div>
                    </div>
                </div>
                ${biWheel}
                ${posHtml}
            </div>`
    );
    return;
  }

  if (ev.modo === "planeta" || ev.modo === "talisma_planeta") {
    const c = ev.correspondencias || {};
    const mImg = getMansionImgTag(ev.mansao?.n, ev.mansao?.nome);
    abrirModalGenerico(
      `${dtStr.toUpperCase()} · ${ev.modo === "talisma_planeta" ? "TALISMÃ PLANETÁRIO" : "ELEIÇÃO PLANETÁRIA"}`,
      `${ev.alvo} (${ev.alvoArabe}) — ${ev.score}% · ${ev.label}`,
      `
            <div class="angles-grid" style="margin-bottom:14px;">
                <div class="angle-box"><span class="kicker">Janela / Exato</span><strong>${ev.janelaHora} (${ev.horaExata || "—"})</strong></div>
                <div class="angle-box"><span class="kicker">Posição</span><strong>${ev.signoPlaneta} · ${ev.anguloTag}</strong></div>
                <div class="angle-box"><span class="kicker">Hora / Dia</span><strong>${ev.horaRegente} / ${ev.diaRegente}</strong></div>
                <div class="angle-box"><span class="kicker">Status Talismânico</span><strong>${ev.aptoTalisma ? "✓ Apto para Talismã" : "Período apenas para Eleição"}</strong></div>
            </div>
            <div class="interp-list">
                <div class="interp-item"><strong>Relação com seu Mapa Natal (Ṣilat bi-Kharīṭatik)</strong><p>${ev.natalBridge}</p></div>
                ${ev.regentesCasas?.length ? `<div class="interp-item"><strong>Senhor da Casa 1 vs. Senhor da Casa 7</strong>
                    <div class="angles-grid" style="margin-top:8px;">
                        ${ev.regentesCasas.map((r) => `<div class="angle-box"><span class="kicker">Casa ${r.casa} · ${r.signo}</span><strong>${r.regente} (${r.regenteArabe})</strong><span class="muted" style="font-size:0.78rem;">em ${r.emSigno} (C.${r.emCasa}) · Score ${r.score >= 0 ? `+${r.score}` : r.score}</span></div>`).join("")}
                    </div>
                    ${(ev.aspectosSenhores || []).map((a) => `<p style="margin-top:6px;"><strong>${a.de} ${a.aspecto} ${a.para}</strong> (${a.applying ? "Aplic." : "Separ."} ${a.orb}°): ${a.texto}</p>`).join("")}
                </div>` : ""}
                <div class="interp-item"><strong>Fatores de Pontuação</strong>
                    <div style="margin-top:6px; font-size:0.84rem; display:flex; flex-direction:column; gap:3px;">
                        ${(ev.breakdown || []).map((b) => `<div>${b.delta >= 0 ? "+" : "−"} ${b.label} <strong>(${b.delta >= 0 ? `+${b.delta}` : b.delta})</strong></div>`).join("")}
                    </div>
                </div>
                <div class="interp-item"><strong>Correspondências (al-Munāsabāt · ${ev.alvo})</strong>
                    <div class="mansion-media">${mImg}
                        <div>
                            <p><strong>Incenso:</strong> ${c.incenso} · <strong>Metal:</strong> ${c.metal} · <strong>Erva:</strong> ${c.erva} · <strong>Cor:</strong> ${c.cor} · <strong>Pedra:</strong> ${c.pedra}</p>
                            <p><strong>Anjo (${c.anjo}):</strong> ${c.funcao}</p>
                            <p><strong>Mansão #${ev.mansao.n} (${ev.mansao.nome} · Anjo ${ev.mansao.anjo || "—"}):</strong> ${ev.mansao.sad}</p>
                        </div>
                    </div>
                </div>
                ${renderKameaHTML(ev.kamea, ev.alvo)}
                ${biWheel}
                ${posHtml}
            </div>`
    );
    return;
  }

  const c = ev.correspondencias || {};
  const cfg = ev.configCeleste;
  const mImg = getMansionImgTag(cfg.mansao.n, cfg.mansao.nome);
  abrirModalGenerico(
    `${dtStr.toUpperCase()} · HORA DE ${ev.horaRegente.toUpperCase()}`,
    `${ev.proposito.label} (${ev.score}% · ${ev.label})`,
    `
        <div class="angles-grid" style="margin-bottom:14px;">
            <div class="angle-box"><span class="kicker">Janela da Hora</span><strong>${ev.janelaHora}</strong></div>
            <div class="angle-box"><span class="kicker">Regente da Hora</span><strong>${ev.horaRegente} (${ev.horaRegenteArabe})</strong></div>
            <div class="angle-box"><span class="kicker">Regente do Dia</span><strong>${ev.diaRegente} (${ev.diaAnjo})</strong></div>
            <div class="angle-box"><span class="kicker">ASC / MC</span><strong>${ev.ascFormatado} · ${ev.mcFormatado}</strong></div>
        </div>
        <div class="interp-list">
            <div class="interp-item"><strong>1. Configuração Celeste &amp; Regentes das Casas</strong>
                <div class="mansion-media">${mImg}
                    <div>
                        <p>Lua em <strong>${cfg.luaFormatado}</strong> · Mansão <strong>#${cfg.mansao.n} ${cfg.mansao.nome}</strong> (Anjo: ${cfg.mansao.anjo})
                        ${cfg.mansao.statusProposito ? ` · <em>${cfg.mansao.statusProposito}</em>` : ""}
                        ${cfg.aplicacaoLunar ? ` · Lua aplicando <strong>${cfg.aplicacaoLunar.aspecto}</strong> a <strong>${cfg.aplicacaoLunar.planeta}</strong> (${cfg.aplicacaoLunar.orb}°)` : ""}</p>
                    </div>
                </div>
                <div class="angles-grid" style="margin-top:10px;">
                    ${ev.regentesCasas.map((r) => `
                        <div class="angle-box">
                            <span class="kicker">Casa ${r.casa} · ${r.signo}</span>
                            <strong>${r.regente} (${r.regenteArabe})</strong>
                            <span class="muted" style="font-size:0.78rem;">em ${r.emSigno} (Casa ${r.emCasa}) · Score ${r.score >= 0 ? `+${r.score}` : r.score}</span>
                            <div class="muted" style="font-size:0.75rem; margin-top:4px;">${r.tema}</div>
                        </div>`).join("")}
                </div>
                ${(ev.aspectosSenhores || []).map((a) => `<p style="margin-top:8px;"><strong>${a.de} ${a.aspecto} ${a.para}</strong> (${a.applying ? "Aplic." : "Separ."} ${a.orb}°): ${a.texto}</p>`).join("")}
            </div>
            <div class="interp-item"><strong>2. Relação com seu Mapa Natal (Ṣilat bi-Kharīṭatik)</strong>
                <p><strong>Harmonias:</strong> ${ev.relacaoNatal.harmonias.length ? ev.relacaoNatal.harmonias.map((h) => `${h.texto} (+${h.delta})`).join(" · ") : "Sem aspectos maiores de destaque."}</p>
                <p><strong>Precauções:</strong> ${ev.relacaoNatal.precaucoes.length ? ev.relacaoNatal.precaucoes.map((p) => `${p.texto} (${p.delta})`).join(" · ") : "Nenhuma aflição severa direta aos luminares."}</p>
            </div>
            <div class="interp-item"><strong>3. Fatores de Pontuação</strong>
                <div style="margin-top:6px; font-size:0.83rem; display:flex; flex-direction:column; gap:3px;">
                    ${ev.breakdown.map((b) => `<div>${b.delta >= 0 ? "+" : "−"} ${b.label} <strong>(${b.delta >= 0 ? `+${b.delta}` : b.delta})</strong></div>`).join("")}
                </div>
            </div>
            <div class="interp-item"><strong>4. Correspondências (al-Munāsabāt · ${ev.horaRegente})</strong>
                <p><strong>Incenso:</strong> ${c.incenso} · <strong>Metal:</strong> ${c.metal} · <strong>Erva:</strong> ${c.erva} · <strong>Cor:</strong> ${c.cor} · <strong>Pedra:</strong> ${c.pedra}</p>
                <p><strong>Anjo (${c.anjo}):</strong> ${c.funcao}</p>
            </div>
            ${renderKameaHTML(ev.kamea, ev.horaRegente)}
            ${biWheel}
            ${posHtml}
        </div>`
  );
}

function abrirModalDetalheTransito(idx) {
  const h = State.hojeAtivo;
  const t = h?.transitosAtivos?.[idx];
  if (!t) return;
  const biWheel = ChartWheel.buildBiWheelSVG(h.natal, h.transito, { theme: State.theme, size: 350 });
  const strengthPct = Math.max(10, Math.min(100, Math.round((1 - Math.min(t.orb, 8) / 8) * 100)));
  const barColor = t.natureza === "tensão" ? "var(--danger)" : t.natureza === "neutro" ? "var(--accent)" : "var(--success)";

  abrirModalGenerico(
    `TRÂNSITO ATIVO · ${t.aspectoArabe.toUpperCase()}`,
    `${t.transito} ${t.glyph || ""} ${t.aspecto} ${t.natal} Natal (${fmtOrbDM(t.orb)}${t.partil ? " · Partil" : ""})`,
    `
        <div class="angles-grid" style="margin-bottom:12px;">
            <div class="angle-box"><span class="kicker">Estado</span><strong>${t.applying ? "→ Em aplicação (crescente)" : "← Em separação (diminuindo)"}</strong></div>
            <div class="angle-box"><span class="kicker">Força / Orbe</span><strong>${t.partil ? "Partil (Máxima)" : "Ativo"} · ${fmtOrbDM(t.orb)}</strong></div>
            <div class="angle-box"><span class="kicker">Ângulo / Natureza</span><strong>${t.angle}° · ${t.natureza}</strong></div>
            <div class="angle-box"><span class="kicker">Casa &amp; Relevância</span><strong>Casa ${t.natalCasa}ª</strong><span class="muted" style="font-size:0.72rem; display:block; margin-top:2px;">${t.relevancia || "Trânsito ativo"}</span></div>
        </div>
        <div style="margin-bottom:14px;">
            <div style="display:flex; justify-content:space-between; font-size:0.75rem;" class="muted"><span>Intensidade do orbe</span><strong>${strengthPct}%</strong></div>
            <div style="height:7px; background:var(--bg-elevated); border-radius:99px; overflow:hidden; margin-top:4px; border:1px solid var(--border);">
                <div style="width:${strengthPct}%; height:100%; background:${barColor};"></div>
            </div>
        </div>
        <div class="interp-list">
            <div class="interp-item"><strong>Na Tradição Árabe (${t.aspectoArabe})</strong><p>${t.descricao}</p></div>
            <div class="interp-item"><strong>Atividades Favorecidas</strong><p>${t.favorece}</p></div>
            <div class="interp-item"><strong>Atividades Desaconsejadas</strong><p>${t.evitar}</p></div>
            <div class="interp-item"><strong>Céu Agora × Mapa Natal</strong><div style="max-width:370px; margin:10px auto 0;">${biWheel}</div></div>
        </div>`
  );
}

function abrirModalLeituraCompletaHoje() {
  const h = State.hojeAtivo;
  if (!h) return;
  const hp = h.horasPlanetarias;
  const m = h.lua.mansao;
  const planetasSky = Object.values(h.transito.planetas || {});

  const decanatosHtml = planetasSky.map((p) => {
    const decIdx = Math.min(2, Math.floor((p.degInSign || 0) / 10));
    const regDec = CHALDEAN_FACES_CLIENT[p.signIndex]?.[decIdx] || "—";
    const faixa = decIdx === 0 ? "0° a 10°" : decIdx === 1 ? "10° a 20°" : "20° a 30°";
    return `<p>• <strong>${p.nome} (${p.arabe}) no ${decIdx + 1}º Decanato de ${p.signo} (${faixa}):</strong> Face Caldeia regida por <strong>${regDec}</strong>${regDec === p.nome ? " (dignidade menor por Face)" : ""}.</p>`;
  }).join("");

  const vocTexto = h.lua.foraDeCurso
    ? `Fora de Curso${h.lua.foraDeCursoDesde && h.lua.foraDeCursoAte ? ` (${h.lua.foraDeCursoDesde}–${h.lua.foraDeCursoAte})` : h.lua.foraDeCursoAte ? ` até ${h.lua.foraDeCursoAte}` : ""}`
    : "Em Curso";

  abrirModalGenerico(
    `LEITURA COMPLETA · ${h.dataHijri ? h.dataHijri.toUpperCase() : "HOJE"}`,
    `${h.lua.fase} · Dia regido por ${hp.regenteDia} (${hp.anjoDia.anjo})`,
    `
        <div class="interp-list">
            <div class="interp-item">
                <strong>1. Resumo de Hoje</strong>
                <p>${h.leituraDiariaNarrativa}</p>
            </div>
            ${h.ressonanciaAnjoNatal?.ativo ? `
            <div class="interp-item" style="border-left-color:var(--success);">
                <strong>★ Ressonância do Anjo Natal (${h.ressonanciaAnjoNatal.anjo})</strong>
                <p>${h.ressonanciaAnjoNatal.texto}</p>
            </div>` : ""}
            <div class="interp-item">
                <strong>2. Mansão Lunar Atual — #${m.n} ${m.nome} (${m.sig})</strong>
                <div class="mansion-media">${getMansionImgTag(m.n, m.nome)}
                    <div>
                        <p><strong>Natureza:</strong> ${m.nat} · <strong>Anjo da Mansão:</strong> ${m.anjo}</p>
                        <p style="margin-top:4px;"><strong>Favorece (Saʿd):</strong> ${m.sad}</p>
                        <p style="margin-top:4px;"><strong>Evitar (Naḥs):</strong> ${m.nahs}</p>
                    </div>
                </div>
            </div>
            <div class="interp-item">
                <strong>3. Trânsitos Atuais (7 Planetas)</strong>
                ${planetasSky.map((p) => `<p>• <strong>${p.nome} (${p.arabe}):</strong> ${p.formatado}${p.retrograde ? " ℞" : ""} · ${p.dignidades.join(", ")}</p>`).join("")}
            </div>
            <div class="interp-item">
                <strong>4. Condições da Lua (${h.lua.fase})</strong>
                <p>${h.lua.guiaFase}</p>
                <p style="margin-top:4px;"><strong>Status:</strong> ${vocTexto}${h.lua.viaCombusta ? " · Via Combusta" : ""}${h.lua.alMuhaq ? " · al-Muḥāq" : ""}</p>
                ${h.lua.alertaSigno ? `<p style="color:var(--danger); margin-top:4px;"><strong>⚠ ${h.lua.alertaSigno}</strong></p>` : ""}
            </div>
            <div class="interp-item">
                <strong>5. Dignidades Planetárias de Hoje</strong>
                ${(h.transitosCasas || []).map((tc) => `<p>• <strong>${tc.planeta} (${tc.dignidades.join(", ")}):</strong> em ${tc.signo} · Rege no natal: ${tc.regeNoNatal}.</p>`).join("")}
            </div>
            <div class="interp-item">
                <strong>6. Aspectos com a Carta Natal (${h.transitosAtivos.length} ativos)</strong>
                ${h.transitosAtivos.length ? h.transitosAtivos.map((t) => `<p>• <strong>${t.transito} ${t.glyph || ""} ${t.aspecto} ${t.natal} natal</strong> (orbe ${t.orb}° · ${t.applying ? "em aplicação" : "em separação"}): ${t.descricao}</p>`).join("") : "<p>Nenhum aspecto ativo dentro das mediedades.</p>"}
            </div>
            <div class="interp-item">
                <strong>7. Trânsitos Planetários pelas suas Casas</strong>
                ${(h.transitosCasas || []).map((tc) => `<p>• <strong>${tc.planeta} na Casa ${tc.casaNatal}ª:</strong> ${tc.texto}</p>`).join("")}
            </div>
            <div class="interp-item">
                <strong>8. Condições Planetárias &amp; Recepções</strong>
                ${(h.condicoesPlanetarias || []).map((cp) => `<p>• <strong>${cp.nome}:</strong> ${cp.tags.map((t) => t.label).join(" · ")} — ${cp.orientacaoDesc}</p>`).join("")}
                ${(h.recepcoesDia || []).map((r) => `<p style="margin-top:4px;">• <strong>${r.tipo} (${r.titulo}):</strong> ${r.texto}</p>`).join("")}
            </div>
            <div class="interp-item">
                <strong>9. Influências Ocultas (Decanatos / Faces Caldeias)</strong>
                ${decanatosHtml}
            </div>
            <div class="interp-item">
                <strong>10. Influências das Estrelas Fixas (${(h.estrelasFixasHoje || []).length})</strong>
                ${(h.estrelasFixasHoje || []).length ? h.estrelasFixasHoje.map((ef) => `<p>• <strong>${ef.planeta} ${ef.aspecto.toLowerCase()} ★ ${ef.estrela}</strong> (${ef.orb}° · ${ef.natureza}): ${ef.texto}</p>`).join("") : "<p>Nenhum contato estreito com estrelas de 1ª/2ª magnitude hoje.</p>"}
            </div>
            <div class="interp-item">
                <strong>11. Hora Planetária Atual</strong>
                <div class="angles-grid" style="margin-top:8px;">
                    <div class="angle-box"><span class="kicker">Regente da Hora</span><strong>${hp.currentHour.planeta} (${hp.currentHour.inicio}–${hp.currentHour.fim})</strong></div>
                    <div class="angle-box"><span class="kicker">Regente do Dia</span><strong>${hp.regenteDia}</strong></div>
                    <div class="angle-box"><span class="kicker">Anjo do Dia</span><strong>${hp.anjoDia.anjo}</strong></div>
                    <div class="angle-box"><span class="kicker">Anjo da Hora</span><strong>${hp.currentHour.anjo}</strong></div>
                </div>
                <p style="margin-top:8px;"><strong>Guia da Hora:</strong> ${hp.currentHour.guiaHora}</p>
            </div>
            <div class="interp-item">
                <strong>12. Cruzamentos do Vértice &amp; A Semana pela Frente</strong>
                ${h.verticeDiario.cruzamentosHoje.map((cz) => `<p>• ${cz.texto}</p>`).join("")}
                ${(h.semanaPelaFrente || []).map((ev) => `<p>• <strong>[${ev.tipo}]</strong> ${ev.titulo} — ${ev.data}</p>`).join("")}
            </div>
        </div>`
  );
}

function formatIcsUtc(dateObj) {
  return dateObj.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function escapeIcsText(str = "") {
  return String(str).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

function exportarCalendarioICS(ds) {
  if (!ds) return;
  const mapa = getActiveMap();
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Pegasus Astrologia Arabe//Dia e Semana//PT-BR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH"
  ];
  let seq = 1;
  const pushEvent = (startIso, endIso, summary, description) => {
    const dtStart = new Date(startIso);
    if (Number.isNaN(dtStart.getTime())) return;
    const dtEnd = endIso ? new Date(endIso) : new Date(dtStart.getTime() + 60 * 60000);
    lines.push(
      "BEGIN:VEVENT",
      `UID:pegasus-${Date.now()}-${seq++}@pegasus.local`,
      `DTSTAMP:${formatIcsUtc(new Date())}`,
      `DTSTART:${formatIcsUtc(dtStart)}`,
      `DTEND:${formatIcsUtc(dtEnd)}`,
      `SUMMARY:${escapeIcsText(summary)}`,
      `DESCRIPTION:${escapeIcsText(description)}`,
      "END:VEVENT"
    );
  };

  for (const p of (ds.acontecendoHoje?.pessoais || [])) pushEvent(p.dataIso || ds.dataIso, null, `[Pégasus · ${p.tipo}] ${p.titulo}`, p.detalhe);
  for (const c of (ds.acontecendoHoje?.celestes || [])) pushEvent(c.dataIso || ds.dataIso, c.endIso || null, `[Pégasus · ${c.tipo}] ${c.titulo}`, c.detalhe);
  for (const cz of (ds.cruzamentosVertice?.cruzamentosHoje || [])) pushEvent(cz.dataIso, new Date(new Date(cz.dataIso).getTime() + 15 * 60000).toISOString(), `[Pégasus · Vértice] ${cz.angulo}`, cz.texto);
  for (const w of [...(ds.eleicoesHoje || []), ...(ds.semanaPelaFrente?.janelasExcepcionais || [])]) {
    const tit = w.proposito ? w.proposito.label : w.alvo;
    pushEvent(w.dataIso, null, `[Pégasus · ${w.score}%] ${tit}`, `Janela ${w.janelaHora || ""} · ${w.natalBridge || w.label}`);
  }
  for (const ev of (ds.semanaPelaFrente?.eventosCelestes || [])) pushEvent(ev.dataIso, null, `[Pégasus · ${ev.tipo}] ${ev.titulo}`, ev.detalhe);

  lines.push("END:VCALENDAR");
  const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `pegasus-${(mapa?.nome || "mapa").toLowerCase().replace(/\s+/g, "-")}-${ds.dataIso.slice(0, 10)}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

async function abrirModalDiaESemana() {
  if (!State.activeId) return;
  abrirModalGenerico(
    "AL-YAWM WA-L-USBŪʿ · CARREGANDO...",
    "O Dia e a Semana pela Frente",
    `<p class="muted">Calculando destaques pessoais, Cazimi, Eclipses, janelas eletivas (≥ 80%) e céu dos próximos 7 dias...</p>`
  );

  const queryData = State.dataHoje ? `?data=${encodeURIComponent(new Date(State.dataHoje).toISOString())}` : "";
  const cacheKey = `${State.activeId}_${State.dataHoje || "agora"}`;

  let ds = State.diaSemanaCache?.key === cacheKey ? State.diaSemanaCache.data : null;
  if (!ds) {
    try {
      const res = await fetch(`/api/mapas/${State.activeId}/dia-semana${queryData}`);
      if (!res.ok) throw new Error("Erro ao carregar");
      ds = await res.json();
      State.diaSemanaCache = { key: cacheKey, data: ds };
    } catch (_) {
      abrirModalGenerico(
        "ERRO AO CARREGAR",
        "O Dia e a Semana pela Frente",
        `<p class="muted">Não foi possível carregar os destaques de hoje e da semana. Verifique se o servidor foi reiniciado.</p>`,
        true
      );
      return;
    }
  }

  const renderWindowRow = (w, listName, idx) => {
    const dt = new Date(w.dataIso).toLocaleString("pt-BR", { weekday: "short", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
    const titulo = w.proposito ? w.proposito.label : `${w.modo?.includes("estrela") ? "★ " : ""}${w.alvo} (${w.anguloTag || "Talismã"})`;
    return `
        <div class="aspect-row clickable" data-ds-win-list="${listName}" data-ds-win-idx="${idx}">
            <div>
                <span class="pill pill-ok">${w.score}%</span> <strong>${titulo}</strong>
                <div class="muted" style="font-size:0.77rem; margin-top:2px;">${dt} · Janela ${w.janelaHora || "—"} · ${w.label}</div>
            </div>
            <span class="muted">Detalhes ▸</span>
        </div>`;
  };

  const b1 = ds.bomDiaPara || {};
  const b2 = ds.acontecendoHoje || {};
  const b5 = ds.semanaPelaFrente || {};

  abrirModalGenerico(
    `AL-YAWM WA-L-USBŪʿ · ${ds.hojeDataBR}${ds.dataHijri ? ` · ${ds.dataHijri.toUpperCase()}` : ""}`,
    "O Dia e a Semana pela Frente",
    `
        <div style="display:flex; justify-content:flex-end; margin-bottom:10px;">
            <button type="button" class="btn btn-sm btn-primary" id="btn-exportar-ics">📥 Exportar Calendário (.ics)</button>
        </div>
        <div class="interp-list">
            <div class="interp-item">
                <strong>1. Hoje é um bom dia para</strong>
                <div style="margin-top:6px;">
                    ${(b1.areasFavoraveis || []).length
      ? b1.areasFavoraveis.map((a) => `<span class="pill pill-ok">${a.nome} (${a.arabe})</span>`).join("")
      : `<span class="muted">Dia de ritmo equilibrado — sem destaque forte entre as áreas da vida.</span>`}
                </div>
                ${(b1.marcasPessoais || []).map((m) => `<p style="margin-top:5px;">★ <strong>${m}</strong></p>`).join("")}
                ${!(b1.vencedoresHoje || []).length ? `<p class="muted" style="margin-top:5px; font-size:0.8rem;">Dia normal, sem janelas eletivas excepcionais (≥ 80%) hoje.</p>` : ""}
            </div>
            <div class="interp-item">
                <strong>2. Acontecendo hoje</strong>
                ${b2.ceuTranquilo
      ? `<p style="margin-top:4px;">Céu tranquilo hoje — nenhum destaque singular pessoal ou celeste em curso.</p>`
      : `
                    ${(b2.pessoais || []).map((p) => `
                        <div class="aspect-row ${p.transitIdx !== undefined ? "clickable" : ""}" ${p.transitIdx !== undefined ? `data-modal-transit-idx="${p.transitIdx}"` : ""}>
                            <div><span class="pill pill-ok">${p.tipo}</span> <strong>${p.titulo}</strong><div class="muted" style="font-size:0.78rem; margin-top:2px;">${p.detalhe}</div></div>
                            ${p.transitIdx !== undefined ? `<span class="muted">▸</span>` : ""}
                        </div>`).join("")}
                    ${(b2.celestes || []).map((c) => `
                        <div class="aspect-row">
                            <div><span class="pill ${["VIA COMBUSTA", "LUA FORA DE CURSO", "ECLIPSE"].includes(c.tipo) ? "pill-warn" : ""}">${c.tipo}</span> <strong>${c.titulo}</strong><div class="muted" style="font-size:0.78rem; margin-top:2px;">${c.detalhe}</div></div>
                        </div>`).join("")}
                `}
            </div>
            <div class="interp-item">
                <strong>3. Eleições de Eventos &amp; Talismãs Hoje (≥ 80%)</strong>
                ${(ds.eleicoesHoje || []).length
      ? ds.eleicoesHoje.map((w, i) => renderWindowRow(w, "hoje", i)).join("")
      : `<p class="muted" style="margin-top:4px;">Nenhuma janela atingiu pontuação excepcional (≥ 80%) para hoje.</p>`}
            </div>
            ${ds.cruzamentosVertice ? `
            <div class="interp-item">
                <strong>4. Cruzamentos do Vértice (${ds.cruzamentosVertice.verticeNatal})</strong>
                ${(ds.cruzamentosVertice.cruzamentosHoje || []).map((cz) => `<p style="margin-top:4px;">• <strong>${cz.angulo} (${cz.horario}):</strong> ${cz.texto}</p>`).join("")}
            </div>` : ""}
            <div class="interp-item">
                <strong>${ds.cruzamentosVertice ? "5" : "4"}. A Semana pela Frente (Próximos 7 dias · após hoje)</strong>
                ${(b5.janelasExcepcionais || []).length
      ? `<div style="margin:6px 0 10px;">${b5.janelasExcepcionais.map((w, i) => renderWindowRow(w, "semana", i)).join("")}</div>`
      : `<p class="muted" style="margin:4px 0 8px;">Sem janelas excepcionais (≥ 80%) esta semana — as correntes diárias continuam guiando você.</p>`}
                ${(b5.eventosCelestes || []).map((ev) => `
                    <div class="aspect-row">
                        <div><span class="pill ${ev.tipo === "ECLIPSE" ? "pill-warn" : ""}">${ev.tipo}</span> <strong>${ev.titulo}</strong><div class="muted" style="font-size:0.76rem;">${ev.detalhe}</div></div>
                        <span class="muted" style="font-size:0.77rem; white-space:nowrap;">${ev.data}</span>
                    </div>`).join("")}
            </div>
        </div>`,
    true
  );
}

function abrirModalEstrelaFixa(idx) {
  const ef = State.hojeAtivo?.estrelasFixasHoje?.[idx];
  if (!ef) return;
  abrirModalGenerico(
    `ESTRELA FIXA · ${ef.constelacao.toUpperCase()}`,
    `★ ${ef.estrela} (${ef.posicao})`,
    `
        <div class="angles-grid" style="margin-bottom:14px;">
            <div class="angle-box"><span class="kicker">Contato Hoje</span><strong>${ef.planeta} ${ef.aspecto} (${ef.orb}°)</strong></div>
            <div class="angle-box"><span class="kicker">Natureza Planetária</span><strong>${ef.natureza}</strong></div>
            <div class="angle-box"><span class="kicker">Gema (al-Jawhar)</span><strong>${ef.pedra || "—"}</strong></div>
            <div class="angle-box"><span class="kicker">Planta (al-Ḥashīsha)</span><strong>${ef.planta || "—"}</strong></div>
        </div>
        <div class="interp-list">
            <div class="interp-item"><strong>Buscar (Saʿd)</strong><p>${ef.buscar || "—"}</p></div>
            <div class="interp-item"><strong>Evitar (Naḥs)</strong><p>${ef.evitar || "—"}</p></div>
            <div class="interp-item"><strong>Interpretação Tradicional</strong><p>${ef.texto}</p></div>
        </div>`
  );
}

function abrirModalTransitoVertice(idx) {
  const data = State.verticeResultados;
  const t = data?.transitos?.[idx];
  if (!t) return;
  const duracaoDias = t.planeta === "Lua" ? "cerca de 8 horas" : ["Mercúrio", "Vênus", "Sol"].includes(t.planeta) ? "cerca de 3 dias" : "de 1 a 3 semanas";
  abrirModalGenerico(
    `NUQṬAT AL-QADAR · ${t.tag}`,
    `${t.planeta} (${t.arabe}) · ${t.aspecto}`,
    `
        <div class="angles-grid" style="margin-bottom:14px;">
            <div class="angle-box"><span class="kicker">Data &amp; Hora Exata</span><strong>${fmtDataBR(t.dataIso)} às ${t.horario}</strong></div>
            <div class="angle-box"><span class="kicker">Orbe Mínimo</span><strong>${t.orb}°${t.retrograde ? " (Retrógrado)" : ""}</strong></div>
            <div class="angle-box"><span class="kicker">Vértice Natal</span><strong>${data.vertice.formatado} (Casa ${data.casaNatal}ª)</strong></div>
        </div>
        <div class="interp-list">
            <div class="interp-item"><strong>Interpretação</strong>
                <p>${t.texto}</p>
                <p style="margin-top:6px;">Fique atento(a) a encontros, mensagens ou viradas ligadas a <strong>${data.temaCasa.toLowerCase()}</strong> por volta de <strong>${fmtDataBR(t.dataIso)}</strong>.</p>
            </div>
            <div class="interp-item"><strong>Duração do Trânsito (${duracaoDias})</strong>
                <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:6px; margin-top:8px; text-align:center; font-size:0.76rem;">
                    <div><div style="height:6px; border-radius:99px; background:var(--accent-soft); margin-bottom:4px;"></div>Em aplicação</div>
                    <div><div style="height:6px; border-radius:99px; background:var(--accent); margin-bottom:4px;"></div><strong>Exato (${fmtDataBR(t.dataIso)})</strong></div>
                    <div><div style="height:6px; border-radius:99px; background:var(--accent-soft); margin-bottom:4px;"></div>Em separação</div>
                </div>
                <p style="margin-top:6px;">O ponto ativa-se gradualmente na aplicação, atinge seu pico na conjunção/oposição exata e se estabiliza na separação.</p>
            </div>
        </div>`
  );
}

function renderResultadosEleicoes(lista, containerId = "el-resultados-busca") {
  const box = document.getElementById(containerId);
  if (!box) return;
  if (!lista.length) {
    box.innerHTML = `<div class="guide-note" style="margin:0;">Nenhuma janela qualificada encontrada no intervalo e filtros selecionados. Tente ampliar o período ou relaxar um dos filtros acima.</div>`;
    return;
  }

  const cardsHtml = lista.map((item, idx) => {
    const dt = new Date(item.dataIso).toLocaleString("pt-BR", {
      weekday: "short", day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit"
    });

    if (item.modo === "planeta" || item.modo === "talisma_planeta") {
      return `<div class="election-card" data-election-idx="${idx}">
                <div class="election-card-top">
                    <div class="score-circle">${item.score}%</div>
                    <div style="flex:1; min-width:0;">
                        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                            <strong>${item.alvo} (${item.alvoArabe}) · ${dt}</strong>
                            <span class="pill ${item.aptoTalisma ? "pill-ok" : ""}">${item.aptoTalisma ? "✓ Apto Talismã" : item.label}</span>
                        </div>
                        <div class="muted" style="font-size:0.8rem; margin-top:3px;">${item.signoPlaneta} · ${item.anguloTag} · Lua ${item.faseLua} · Janela ${item.janelaHora} (Exato: ${item.horaExata})</div>
                    </div>
                </div>
                <div class="election-bridge"><strong>No seu mapa:</strong> ${item.natalBridge}</div>
            </div>`;
    }

    if (item.modo === "estrela" || item.modo === "talisma_estrela") {
      return `<div class="election-card" data-election-idx="${idx}">
                <div class="election-card-top">
                    <div class="score-circle">${item.score}%</div>
                    <div style="flex:1; min-width:0;">
                        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                            <strong>★ ${item.alvo} (${item.alvoArabe}) · ${dt}</strong>
                            <span class="pill ${item.aptoTalisma ? "pill-ok" : ""}">${item.anguloTag} · ${item.aptoTalisma ? "✓ Apto Talismã" : item.label}</span>
                        </div>
                        <div class="muted" style="font-size:0.8rem; margin-top:3px;">${item.natureza} · Pedra: ${item.pedra} · Janela ${item.janelaHora} · Lua: ${item.luaAspectoEstrela}</div>
                    </div>
                </div>
                ${item.natalBridge ? `<div class="election-bridge"><strong>No seu mapa:</strong> ${item.natalBridge}</div>` : ""}
            </div>`;
    }

    return `<div class="election-card" data-election-idx="${idx}">
            <div class="election-card-top">
                <div class="score-circle">${item.score}%</div>
                <div style="flex:1; min-width:0;">
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                        <strong>${dt}</strong>
                        <span class="pill ${item.score >= 75 ? "pill-ok" : ""}">${item.label}</span>
                    </div>
                    <div class="muted" style="font-size:0.8rem; margin-top:3px;">ASC: ${item.ascFormatado} · MC: ${item.mcFormatado} · Hora: ${item.horaRegente} (${item.horaRegenteArabe})</div>
                </div>
            </div>
            ${item.highlights?.length ? `<div class="election-checks">${item.highlights.map((h) => `<div>✓ ${h.label} (+${h.delta})</div>`).join("")}</div>` : ""}
            ${item.natalBridge ? `<div class="election-bridge"><strong>No seu mapa:</strong> ${item.natalBridge}</div>` : ""}
        </div>`;
  }).join("");

  box.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; flex-wrap:wrap; gap:6px;">
            <span class="pill pill-ok">${lista.length} ${lista.length === 1 ? "janela encontrada" : "janelas encontradas"}</span>
            <span class="muted" style="font-size:0.78rem;">Clique em qualquer cartão para abrir a Roda Dupla, Correspondências, Kamea e Exportar Agenda (.ics)</span>
        </div>
        <div class="election-results-grid">${cardsHtml}</div>`;
}

/* ==========================================================================
   RENDERIZAÇÃO PRINCIPAL DAS ABAS
   ========================================================================== */
function render() {
  elSelectMapa.innerHTML = State.mapas.length
    ? State.mapas.map((m) => `<option value="${m.id}" ${m.id === State.activeId ? "selected" : ""}>${m.nome} (${fmtDataBR(m.dataNascimento)})</option>`).join("")
    : `<option value="">Nenhum mapa salvo</option>`;

  const mapa = getActiveMap();
  if (!mapa) {
    elMapMeta.textContent = "Cadastre um mapa natal para começar";
    elContent.innerHTML = `<section class="card col-12"><p class="muted">Clique em <strong>+ Novo</strong> no cabeçalho para criar seu primeiro mapa natal.</p></section>`;
    applyCmsEdits(null);
    return;
  }

  const sexoTxt = SEXO_LABEL[mapa.sexo] || "Não informado";
  elMapMeta.textContent = `${sexoTxt} · ${fmtDataBR(mapa.dataNascimento)}${mapa.horaNascimento ? ` às ${mapa.horaNascimento}` : ""} · ${mapa.cidade} (${mapa.fusoHorario})`;

  if (State.detailStack.length > 0) {
    const current = State.detailStack[State.detailStack.length - 1];
    const voltarLabel = State.detailStack.length > 1 ? "← Voltar à tela anterior" : "← Voltar";
    elContent.innerHTML = `
            <section class="card col-12">
                <div class="card-header" style="align-items:flex-start; gap:12px;">
                    <div>
                        <span class="kicker">${current.kicker}</span>
                        <h2 class="serif-title" style="margin-top:2px;">${current.titulo}</h2>
                    </div>
                    <div style="display:flex; gap:8px; flex-wrap:wrap;">
                        ${window._pegasusUltimaEleicao ? `<button type="button" class="btn btn-sm btn-ghost" onclick="window.GuiasAbasUI.exportSingleElectionICS(window._pegasusUltimaEleicao)">📥 Salvar na Agenda (.ics)</button>` : ""}
                        <button type="button" class="btn btn-sm btn-primary" id="btn-voltar-detalhe">${voltarLabel}</button>
                    </div>
                </div>
                <div style="margin-top:8px;">${current.bodyHtml}</div>
            </section>`;
    applyCmsEdits(mapa.id);
    return;
  }

  /* ----------------------------------------------------------------------
     ABA 1: MAPA NATAL COMPLETO
     ---------------------------------------------------------------------- */
  if (State.activeTab === "natal") {
    const c = State.calculoAtivo;
    if (!c) {
      elContent.innerHTML = `<section class="card col-12"><p class="muted">Calculando posições astronômicas...</p></section>`;
      applyCmsEdits(mapa.id);
      return;
    }

    const listaPlanetas = Object.values(c.planetas);
    const estrelasFiltradas = getFilteredStars(c);
    const totalPartil = getPartilStarNames(c).length;
    const partesFiltradas = getFilteredParts(c);
    const aspectosFiltrados = getFilteredAspects(c);
    const diagramaSvg = ChartWheel.buildWholeSignDiagramSVG(
      { ...c, nomeMapa: mapa.nome, estrelasConjuncoes: estrelasFiltradas },
      { theme: State.theme }
    );
    const mansaoNatalImg = getMansionImgTag(c.mansaoLunar.numero, c.mansaoLunar.nome);

    const splitSidebarHtml = `
        <aside class="pegasus-wheel-sidebar" id="chart-wheel-container" aria-label="Roda Astrológica Fixa">
            <div class="pws-header">
                <div>
                    <span class="kicker">KHARĪṬAT AL-MAWLID</span>
                    <h3 class="serif-title pws-title">${mapa.nome}</h3>
                </div>
                <span class="pill pill-ok">Seita ${c.seita}</span>
            </div>
            <div class="pws-wheel-stage">${diagramaSvg}</div>
            <div class="pws-kpi-grid">
                <div class="pws-kpi"><span>Ascendente</span><strong>${c.angulos.asc.formatado}</strong></div>
                <div class="pws-kpi"><span>Almuten Figuris</span><strong>${c.almuten.vencedor} (${c.almuten.pontos} pts)</strong></div>
                <div class="pws-kpi"><span>Sol · C.${c.planetas.Sol.house}</span><strong>${c.planetas.Sol.formatado}</strong></div>
                <div class="pws-kpi"><span>Lua · C.${c.planetas.Lua.house}</span><strong>${c.planetas.Lua.formatado}</strong></div>
                <div class="pws-kpi"><span>Senhor do Ano</span><strong>${c.profeccoes?.atual?.senhorAno || "—"} (C.${c.profeccoes?.atual?.casa || "—"})</strong></div>
                <div class="pws-kpi"><span>Lote da Fortuna</span><strong>${c.partes?.[0]?.formatado || "—"} (C.${c.partes?.[0]?.house || "—"})</strong></div>
            </div>
            <div class="pws-meta-bar">
                <span>Temperamento: <strong>${c.temperamentoInfo.principal}</strong></span>
                <span>Mansão: <strong>#${c.mansaoLunar.numero} ${c.mansaoLunar.nome}</strong></span>
            </div>
            <div class="pws-quick-nav" aria-label="Atalhos dos capítulos">
                <a href="#doc-intro" class="toc-link pws-nav-chip">Intro</a>
                <a href="#doc-visao" class="toc-link pws-nav-chip">Visão</a>
                <a href="#doc-cap1" class="toc-link pws-nav-chip">Cap. 1</a>
                <a href="#doc-cap2" class="toc-link pws-nav-chip">Cap. 2</a>
                <a href="#doc-cap3" class="toc-link pws-nav-chip">Cap. 3</a>
                <a href="#doc-cap4" class="toc-link pws-nav-chip">Cap. 4</a>
                <a href="#doc-cap5" class="toc-link pws-nav-chip">Cap. 5</a>
                <a href="#doc-cap6" class="toc-link pws-nav-chip">Cap. 6</a>
                <a href="#doc-cap7" class="toc-link pws-nav-chip">Cap. 7</a>
                <a href="#doc-cap8" class="toc-link pws-nav-chip">Cap. 8</a>
                <a href="#doc-cap9" class="toc-link pws-nav-chip">Cap. 9</a>
                <a href="#doc-cap10" class="toc-link pws-nav-chip">Cap. 10</a>
                <a href="#doc-cap11" class="toc-link pws-nav-chip">Cap. 11</a>
                <a href="#doc-cap12" class="toc-link pws-nav-chip">Cap. 12</a>
                <a href="#doc-bib" class="toc-link pws-nav-chip">Bib.</a>
            </div>
        </aside>`;

    elContent.innerHTML = `
        <div class="pegasus-desktop-workspace ${State.splitScreen ? "is-split" : "is-single"}">
        ${splitSidebarHtml}
        <div class="doc-sheet">
            <section class="doc-section" style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; padding:14px 20px;">
                <div class="muted" style="font-size:0.82rem;">
                    Exibição: <strong>${estrelasFiltradas.length}</strong> estrelas (${totalPartil} partil) ·
                    <strong>${partesFiltradas.length}/${(c.partes || []).length}</strong> partes ·
                    <strong>${aspectosFiltrados.length}</strong> aspectos
                </div>
                <div style="display:flex; flex-wrap:wrap; gap:8px;">
                    <button type="button" class="btn btn-sm ${State.splitScreen ? "btn-primary" : "btn-ghost"} btn-desktop-only" id="btn-toggle-split" title="Fixar ou ocultar a roda astrológica lateral no desktop">
                        ${State.splitScreen ? "◫ Roda Fixa: ON" : "▣ Roda Fixa: OFF"}
                    </button>
                    <button type="button" class="btn btn-sm ${State.showToc ? "btn-primary" : "btn-ghost"}" id="btn-toggle-toc">
                        ${State.showToc ? "✕ Ocultar Sumário" : "☰ Mostrar Sumário"}
                    </button>
                    <button type="button" class="btn btn-sm btn-ghost" id="btn-ir-filtros">⚙ Filtros (Estrelas / Partes / Aspectos)</button>
                </div>
            </section>

            ${window.GuiasAbasUI?.buildGuideHTML("natal") || ""}

            ${State.showToc ? `
            <section class="doc-section toc-panel">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                    <div>
                        <span class="kicker">FIHRIS AL-KITĀB · NAVEGAÇÃO RÁPIDA</span>
                        <h3 class="serif-title" style="margin-top:2px;">Sumário do Mapa Natal Completo</h3>
                    </div>
                    <button type="button" class="btn btn-sm btn-ghost" id="btn-fechar-toc">Ocultar</button>
                </div>
                <div class="toc-grid">
                    <a href="#doc-intro" class="toc-link"><span class="toc-num">01</span><span>Introdução ao Mapa Natal</span></a>
                    <a href="#doc-visao" class="toc-link"><span class="toc-num">02</span><span>Visão do Céu no Nascimento</span></a>
                    <a href="#doc-cap1" class="toc-link"><span class="toc-num">03</span><span>Cap. 1: Pilares Estruturais</span></a>
                    <a href="#doc-cap2" class="toc-link"><span class="toc-num">04</span><span>Cap. 2: Sol, Lua e Ascendente</span></a>
                    <a href="#doc-cap3" class="toc-link"><span class="toc-num">05</span><span>Cap. 3: Mercúrio, Vênus e Marte</span></a>
                    <a href="#doc-cap4" class="toc-link"><span class="toc-num">06</span><span>Cap. 4: Júpiter, Saturno e Nodos</span></a>
                    <a href="#doc-cap5" class="toc-link"><span class="toc-num">07</span><span>Cap. 5: 12 Casas, Estrelas e Partes</span></a>
                    <a href="#doc-cap6" class="toc-link"><span class="toc-num">08</span><span>Cap. 6: Aspectos e Recepção</span></a>
                    <a href="#doc-cap7" class="toc-link"><span class="toc-num">09</span><span>Cap. 7: Relacionamentos, Carreira e Raízes</span></a>
                    <a href="#doc-cap8" class="toc-link"><span class="toc-num">10</span><span>Cap. 8: Corpo Físico e Saúde</span></a>
                    <a href="#doc-cap9" class="toc-link"><span class="toc-num">11</span><span>Cap. 9: Mansões Lunares, Talismãs e Duodécimas</span></a>
                    <a href="#doc-cap10" class="toc-link"><span class="toc-num">12</span><span>Cap. 10: Firdaria e Retornos Planetários</span></a>
                    <a href="#doc-cap11" class="toc-link"><span class="toc-num">13</span><span>Cap. 11: Profecções, Revolução Solar e Direções</span></a>
                    <a href="#doc-cap12" class="toc-link"><span class="toc-num">14</span><span>Cap. 12: Conclusão e Reflexões Finais</span></a>
                    <a href="#doc-bib" class="toc-link"><span class="toc-num">15</span><span>Bibliografia Básica</span></a>
                </div>
            </section>` : ""}

            <!-- INTRODUÇÃO -->
            <section id="doc-intro" class="doc-section" data-cms-sec="intro">
                ${getChapterBannerTag("capa", "Mapa Natal")}
                <span class="kicker">MUQADDIMA · PÉGASUS</span>
                <h2 class="serif-title" data-cms-global="title_intro" style="margin:6px 0 12px; border-left:3.5px solid var(--accent); padding-left:12px;">Introdução ao Mapa Natal por Pégasus</h2>
                <p class="muted" style="color:var(--text-primary); text-align:justify; line-height:1.65; margin-bottom:10px;">${c.introducaoParagrafos.abertura}</p>
                <p class="muted" style="color:var(--text-primary); text-align:justify; line-height:1.65; margin-bottom:10px;"><strong>O que é e para que serve o Mapa Natal:</strong> ${c.introducaoParagrafos.paraQueServe}</p>
                <h3 class="qe-heading">O que será abordado neste tratado</h3>
                <p class="muted" style="color:var(--text-primary); text-align:justify; line-height:1.65; margin-bottom:10px;">${c.introducaoParagrafos.abordado}</p>
                <p class="muted" style="color:var(--text-primary); text-align:justify; line-height:1.65;">${c.introducaoParagrafos.encerramento}</p>
            </section>

            <!-- VISÃO DO CÉU -->
            <section id="doc-visao" class="doc-section" data-cms-sec="visao">
                <span class="kicker">KHARĪṬAT AL-MAWLID</span>
                <h2 class="serif-title" data-cms-global="title_visao" style="margin:6px 0 12px; border-left:3.5px solid var(--accent); padding-left:12px;">Mapa Natal: Visão do Céu no Nascimento</h2>
                <div class="guide-note" style="color:var(--text-primary);">
                    <strong>${mapa.nome}</strong> · ${sexoTxt} · Nascido(a) em <strong>${fmtDataBR(mapa.dataNascimento)}</strong>${mapa.horaNascimento ? ` às <strong>${mapa.horaNascimento}</strong>` : ""} em <strong>${mapa.cidade}</strong> (UTC${mapa.fusoHorario}) · Carta de <strong>Seita ${c.seita}</strong>.
                </div>
                <div class="guide-note">
                    <strong>Parâmetros Técnicos Utilizados:</strong> Zodíaco Tropical · Coordenadas Geocêntricas · Regentes Tradicionais (7 planetas clássicos) · Casas de Signos Inteiros (regências) + Alcabitius Semi-Arco c/ Regra dos 5° (força acidental e direções) · Nodos Médios · Orbes por Mediedades · Termos Egípcios · Triplicidades de Doroteu · Faces Caldeias · Inversão de Partes por Seita.
                </div>

                <div class="natal-inline-wheel" style="margin:14px 0;">${diagramaSvg}</div>

                <div class="visao-twin-grid">
                    <div class="visao-box">
                        <span class="kicker">TEMPERAMENTO DA NATIVIDADE (AL-MIZĀJ)</span>
                        <h3 class="serif-title" style="margin:6px 0;">${c.temperamentoInfo.principal} (${c.temperamentoInfo.subtitulo})</h3>
                        <p class="muted" style="color:var(--text-primary); font-size:0.83rem; line-height:1.55;">${c.temperamentoInfo.resumo}</p>
                        <hr class="divider" style="margin:12px 0 8px;" />
                        <p style="font-size:0.8rem;"><strong>Qualidades:</strong> Quente ${c.temperamento.contagem.quente} · Úmido ${c.temperamento.contagem.umido} · Frio ${c.temperamento.contagem.frio} · Seco ${c.temperamento.contagem.seco}</p>
                    </div>
                    <div class="visao-box">
                        <span class="kicker" style="color:#60a5fa;">PRINCIPAIS ASPECTOS DO MAPA (ORBE POR MEDIEDADE)</span>
                        <div class="compact-aspects-grid">
                            ${aspectosFiltrados.slice(0, 12).map((a) => `
                                <div class="compact-asp-row">
                                    <span><strong>${a.p1}</strong> ${ASP_GLYPH[a.aspecto] || ""} <strong>${a.p2}</strong>${a.recepcao ? ` <em style="color:var(--success);">(Rec.)</em>` : ""}</span>
                                    <span class="muted" style="font-size:0.74rem; white-space:nowrap;">${fmtOrbDM(a.orb)}${a.orb <= 1 ? " (P)" : ""}</span>
                                </div>`).join("")}
                        </div>
                    </div>
                </div>

                <div class="triad-box">
                    <span class="kicker">PRIMEIRA LEITURA DO MAPA — A TRÍADE PESSOAL DE ${mapa.nome.toUpperCase()}</span>
                    <div class="triad-item"><h4>${c.triadePessoal.asc.titulo}</h4><p>${c.triadePessoal.asc.texto}</p></div>
                    <div class="triad-item"><h4>${c.triadePessoal.sol.titulo}</h4><p>${c.triadePessoal.sol.texto}</p></div>
                    <div class="triad-item"><h4>${c.triadePessoal.lua.titulo}</h4><p>${c.triadePessoal.lua.texto}</p></div>
                    ${c.triadePessoal.sintese ? `<div class="triad-item" style="border-top:1px dashed var(--border); padding-top:8px; margin-top:6px;"><p style="font-style:italic; margin:0;">${c.triadePessoal.sintese}</p></div>` : ""}
                </div>
            </section>

            <!-- CAPÍTULO 1 -->
            <section id="doc-cap1" class="doc-section" data-cms-sec="cap1">
                <span class="kicker">CAPÍTULO 1</span>
                <h2 class="serif-title" data-cms-global="title_cap1" style="margin:6px 0 12px; border-left:3.5px solid var(--accent); padding-left:12px;">Capítulo 1: Pilares Estruturais e Escopo Geral do Mapa</h2>
                <p class="muted" style="color:var(--text-primary); margin-bottom:12px;">${c.chapterIntros.cap1}</p>
                <h3 class="qe-heading">Ângulos-Chave &amp; Sizígia Pré-Natal</h3>
                <div class="table-wrap" style="margin-bottom:14px;">
                    <table class="data-table">
                        <thead><tr><th>Ponto</th><th>Posição</th><th>Regente</th><th>Significado Clássico</th></tr></thead>
                        <tbody>${c.angulosTextos.map((a) => `<tr><td><strong>${a.nome}</strong></td><td>${a.pos}</td><td>${a.regente || "—"}</td><td>${a.texto}</td></tr>`).join("")}</tbody>
                    </table>
                </div>
                <div class="guide-note" style="color:var(--text-primary);"><strong>A Seita da Carta (${c.seita}):</strong> ${c.textoSeita}</div>
                <div class="guide-note" style="color:var(--text-primary);"><strong>Lote da Fortuna (${c.partes[0].formatado} · Casa ${c.partes[0].house}):</strong> ${c.partes[0].texto}</div>
                <div class="guide-note" style="color:var(--text-primary);"><strong>Almuten da Natividade (Al-Mubtazz) — ${c.almuten.vencedor} (${c.almuten.pontos} pts):</strong> ${c.textoAlmuten}</div>
                ${buildAlmutenChartSVG(c.almuten.ranking, State.theme)}

                <h3 class="qe-heading" style="margin-top:14px;">Matriz dos 5 Lugares Hilegíacos (Ibn Ezra)</h3>
                <p class="muted" style="margin-bottom:8px;">${c.almuten.notaDesempate || ""}</p>
                <div class="table-wrap" style="margin-bottom:14px;">
                    <table class="data-table">
                        <thead><tr><th>Lugar</th><th>Posição</th><th>Dom. (+5)</th><th>Exalt. (+4)</th><th>Tripl. (+3)</th><th>Termo (+2)</th><th>Face (+1)</th></tr></thead>
                        <tbody>${(c.almuten.matriz || []).map((m) => `<tr><td><strong>${m.lugar}</strong></td><td>${m.posicao}</td><td>${m.domicilio}</td><td>${m.exaltacao}</td><td>${m.triplicidade}</td><td>${m.termo}</td><td>${m.face}</td></tr>`).join("")}</tbody>
                    </table>
                </div>

                ${c.almuten.honra ? `
                <div class="guide-note" style="color:var(--text-primary);">
                    <strong>Honra ao teu Almuten (al-ʿIlāj) — ${c.almuten.vencedor} (${c.almuten.honra.arabe} · Anjo ${c.almuten.honra.anjo})</strong>
                    <p style="margin-top:4px;"><strong>Dia:</strong> ${c.almuten.honra.diaSemana} · <strong>Metal:</strong> ${c.almuten.honra.metal} · <strong>Pedra:</strong> ${c.almuten.honra.pedra} · <strong>Cor:</strong> ${c.almuten.honra.cor} · <strong>Incenso:</strong> ${c.almuten.honra.incenso} · <strong>Estrelas Afins:</strong> ${c.almuten.honra.estrelasAfins}</p>
                    <p style="margin-top:4px;"><strong>Como honrar:</strong> ${c.almuten.honra.honra}</p>
                    <p style="margin-top:4px;"><strong>O que moderar:</strong> ${c.almuten.honra.moderacao}</p>
                    <button type="button" class="btn btn-sm btn-ghost" style="margin-top:8px;" data-open-kamea="${c.almuten.vencedor}">◈ Ver Kamea de ${c.almuten.vencedor}</button>
                </div>` : ""}

                ${c.cadeiaDispositores ? `
                <div class="guide-note" style="color:var(--text-primary);">
                    <strong>Cadeia de Dispositores (Dispositor Tree)</strong>
                    <p style="margin-top:4px;">${c.cadeiaDispositores.resumo}</p>
                    <div style="display:flex; flex-wrap:wrap; gap:6px; margin-top:8px;">
                        ${(c.cadeiaDispositores.cadeias || []).map((cd) => `<span class="pill" style="font-size:0.76rem;">${cd.texto}</span>`).join("")}
                    </div>
                </div>` : ""}

                ${c.doriforia ? `
                <div class="guide-note" style="color:var(--text-primary);">
                    <strong>Doriforia — Escolta Solar e Lunar (${c.doriforia.nivel})</strong>
                    <p style="margin-top:4px;">${c.doriforia.resumo}</p>
                </div>` : ""}

                ${c.horaNatal ? `
                <div class="guide-note" style="color:var(--text-primary);">
                    <strong>Hora Planetária &amp; Anjo do Nascimento</strong>
                    <p style="margin-top:4px;"><strong>Dia Natal:</strong> ${c.horaNatal.regenteDia} (Anjo ${c.horaNatal.anjoDia}) · <strong>${c.horaNatal.numeroHora}ª Hora ${c.horaNatal.periodo} (${c.horaNatal.intervalo}):</strong> ${c.horaNatal.regenteHora} (Anjo ${c.horaNatal.anjoHora}). ${c.horaNatal.guiaHora}</p>
                </div>` : ""}

                <h3 class="qe-heading" style="margin-top:14px;">As Qualidades</h3>
                <div class="qe-grid-3">
                    <div class="qe-card"><h4 style="color:#3b82f6;">${c.distribuicao.qualidades.Cardeal}% Cardeal (Áries, Câncer, Libra, Capricórnio)</h4><p>Impulso para começar projetos, iniciativa direta e liderança.</p></div>
                    <div class="qe-card"><h4 style="color:#f59e0b;">${c.distribuicao.qualidades.Fixo}% Fixo (Touro, Leão, Escorpião, Aquário)</h4><p>Perseverança, foco constante, lealdade e construção duradoura.</p></div>
                    <div class="qe-card"><h4 style="color:#10b981;">${c.distribuicao.qualidades.Mutável}% Mutável (Gêmeos, Virgem, Sagitário, Peixes)</h4><p>Flexibilidade, adaptação, versatilidade e mediação.</p></div>
                </div>

                <h3 class="qe-heading" style="margin-top:14px;">Os Elementos</h3>
                <div class="qe-grid-2">
                    <div class="qe-card"><h4 style="color:#ef4444;">${c.distribuicao.elementos.Fogo}% Fogo (Áries, Leão, Sagitário)</h4><p>Coragem, entusiasmo, franqueza e energia proativa.</p></div>
                    <div class="qe-card"><h4 style="color:#f59e0b;">${c.distribuicao.elementos.Terra}% Terra (Touro, Virgem, Capricórnio)</h4><p>Pragmatismo, segurança material, paciência e realidade concreta.</p></div>
                    <div class="qe-card"><h4 style="color:#38bdf8;">${c.distribuicao.elementos.Ar}% Ar (Gêmeos, Libra, Aquário)</h4><p>Raciocínio claro, comunicação, sociabilidade e ideias.</p></div>
                    <div class="qe-card"><h4 style="color:#60a5fa;">${c.distribuicao.elementos.Água}% Água (Câncer, Escorpião, Peixes)</h4><p>Sensibilidade, intuição, memória afetiva e empatia.</p></div>
                </div>

                <h3 class="qe-heading" style="margin-top:14px;">O Temperamento</h3>
                <p class="muted" style="color:var(--text-primary);">${c.temperamentoInfo.textoDetalhado}</p>
            </section>

            <!-- CAPÍTULO 2 -->
            <section id="doc-cap2" class="doc-section" data-cms-sec="cap2">
                ${getChapterBannerTag("planetas", "Sol, Lua e Ascendente")}
                <span class="kicker">CAPÍTULO 2</span>
                <h2 class="serif-title" data-cms-global="title_cap2" style="margin:6px 0 12px; border-left:3.5px solid var(--accent); padding-left:12px;">Capítulo 2: Sol, Lua e Ascendente</h2>
                <p class="muted" style="color:var(--text-primary); margin-bottom:10px;">${c.chapterIntros.cap2}</p>
                <div class="guide-note" style="color:var(--text-primary);">
                    <div style="margin-bottom:8px;">
                        <strong>${c.ascendenteTitulo || `Ascendente em ${c.angulos.asc.formatado}`}</strong><br>
                        <span style="font-size:0.9em;opacity:0.85;">${c.ascendenteSubtitulo || ""}</span>
                    </div>
                    <div>${c.ascendenteTextoFluido || c.angulosTextos[0].texto}</div>
                </div>
                ${["Sol", "Lua"].map((k) => {
      const p = c.planetas[k];
      if (!p) return "";
      return `<div class="guide-note" style="color:var(--text-primary); margin-top:12px;">
                        <div class="planet-card-header" style="margin-bottom:8px;">
                            <strong>${p.tituloCabecalho || `${p.nome} em ${p.formatado} · Casa ${p.house}`}</strong><br>
                            <span style="font-size:0.9em;opacity:0.85;">${p.subtituloCabecalho || `Regente: ${p.dispositor || ""}`}</span>
                        </div>
                        <div>${p.textoSigno || ""}</div>
                        <div style="margin-top:10px;">${p.textoCasa || ""}</div>
                    </div>`;
    }).join("")}
            </section>

            <!-- CAPÍTULO 3 -->
            <section id="doc-cap3" class="doc-section" data-cms-sec="cap3">
                <span class="kicker">CAPÍTULO 3</span>
                <h2 class="serif-title" data-cms-global="title_cap3" style="margin:6px 0 12px; border-left:3.5px solid var(--accent); padding-left:12px;">Capítulo 3: Mercúrio, Vênus e Marte</h2>
                <p class="muted" style="color:var(--text-primary); margin-bottom:10px;">${c.chapterIntros.cap3}</p>
                ${["Mercúrio", "Vênus", "Marte"].map((k) => {
      const p = c.planetas[k];
      if (!p) return "";
      return `<div class="guide-note" style="color:var(--text-primary); margin-top:12px;">
                        <div class="planet-card-header" style="margin-bottom:8px;">
                            <strong>${p.tituloCabecalho || `${p.nome} em ${p.formatado} · Casa ${p.house}`}</strong><br>
                            <span style="font-size:0.9em;opacity:0.85;">${p.subtituloCabecalho || `Regente: ${p.dispositor || ""}`}</span>
                        </div>
                        <div>${p.textoSigno || ""}</div>
                        <div style="margin-top:10px;">${p.textoCasa || ""}</div>
                    </div>`;
    }).join("")}
            </section>

            <!-- CAPÍTULO 4 -->
            <section id="doc-cap4" class="doc-section" data-cms-sec="cap4">
                <span class="kicker">CAPÍTULO 4</span>
                <h2 class="serif-title" data-cms-global="title_cap4" style="margin:6px 0 12px; border-left:3.5px solid var(--accent); padding-left:12px;">Capítulo 4: Júpiter, Saturno e Nodos Lunares</h2>
                <p class="muted" style="color:var(--text-primary); margin-bottom:10px;">${c.chapterIntros.cap4}</p>
                ${["Júpiter", "Saturno"].map((k) => {
      const p = c.planetas[k];
      if (!p) return "";
      return `<div class="guide-note" style="color:var(--text-primary); margin-top:12px;">
                        <div class="planet-card-header" style="margin-bottom:8px;">
                            <strong>${p.tituloCabecalho || `${p.nome} em ${p.formatado} · Casa ${p.house}`}</strong><br>
                            <span style="font-size:0.9em;opacity:0.85;">${p.subtituloCabecalho || `Regente: ${p.dispositor || ""}`}</span>
                        </div>
                        <div>${p.textoSigno || ""}</div>
                        <div style="margin-top:10px;">${p.textoCasa || ""}</div>
                    </div>`;
    }).join("")}
                <div class="guide-note" style="color:var(--text-primary); margin-top:12px;">
                    <div>${c.nodosTextos?.norte || ""}</div>
                    <div>${c.nodosTextos?.sul || ""}</div>
                </div>
            </section>

            <!-- CAPÍTULO 5 -->
            <section id="doc-cap5" class="doc-section" data-cms-sec="cap5">
                ${getChapterBannerTag("partes", "Casas, Estrelas e Partes")}
                <span class="kicker">CAPÍTULO 5</span>
                <h2 class="serif-title" data-cms-global="title_cap5" style="margin:6px 0 12px; border-left:3.5px solid var(--accent); padding-left:12px;">Capítulo 5: As 12 Casas, Estrelas Fixas e Partes Árabes</h2>
                <p class="muted" style="color:var(--text-primary); margin-bottom:12px;">${c.chapterIntros.cap5}</p>
                ${buildDignityScaleHTML(listaPlanetas)}
                <div class="table-wrap" style="margin-bottom:16px;">
                    <table class="data-table">
                        <thead><tr><th>Planeta</th><th>Posição</th><th>Casa (SI / Alc.)</th><th>Dignidades</th><th>Condições</th><th>Força Total</th><th>al-Wafq</th></tr></thead>
                        <tbody>${listaPlanetas.map((p) => {
      const alcTag = p.houseAlcabitius && p.houseAlcabitius !== p.house
        ? ` <span class="muted" style="font-size:0.74rem;">(C.${p.houseAlcabitius} Alc.${p.promovidaPor5Graus ? " 5°" : ""})</span>`
        : p.promovidaPor5Graus
          ? ` <span class="muted" style="font-size:0.74rem;">(Alc. 5°)</span>`
          : "";
      return `<tr><td><strong>${p.nome}</strong></td><td>${p.formatado}${p.retrograde ? " ℞" : ""}</td><td>Casa ${p.house}${alcTag}${p.inJoy ? " ★" : ""}</td><td>${p.dignidades.join(", ")}</td><td>${[p.solarCondition !== "Livre" ? p.solarCondition : null, p.pitted ? "Grau Poço" : null, p.estacionario ? "Estacionário ★" : (p.velocidadeStatus === "Rápido" || p.velocidadeStatus === "Lento" ? p.velocidadeStatus : null)].filter(Boolean).join(" · ") || "Normal"}</td><td><strong>${p.totalScore > 0 ? `+${p.totalScore}` : p.totalScore}</strong><div class="muted" style="font-size:0.7rem;">Ess. ${p.essentialScore > 0 ? `+${p.essentialScore}` : (p.essentialScore ?? 0)} · Acid. ${(p.totalScore - (p.essentialScore ?? 0)) > 0 ? `+${p.totalScore - (p.essentialScore ?? 0)}` : (p.totalScore - (p.essentialScore ?? 0))}</div></td><td><button type="button" class="btn btn-sm btn-ghost" data-open-kamea="${p.nome}">◈ Kamea</button></td></tr>`;
    }).join("")}</tbody>
                    </table>
                </div>
                ${c.condicoesFigura ? `
                <h3 class="qe-heading" style="margin-top:14px;">Condições da Figura (al-Aḥwāl)</h3>
                <div class="qe-grid-2" style="margin-bottom:14px;">
                    <div class="qe-card">
                        <h4 style="color:var(--success);">✓ Testemunhos de Força &amp; Fortuna</h4>
                        ${(c.condicoesFigura.fortunas || []).map((f) => `<p style="margin-top:6px;"><strong>${f.titulo}:</strong> ${f.texto}</p>`).join("") || `<p>Nenhum testemunho adicional.</p>`}
                    </div>
                    <div class="qe-card">
                        <h4 style="color:var(--danger);">⚠ Pontos de Cautela &amp; Aflição</h4>
                        ${(c.condicoesFigura.cautelas || []).map((ct) => `<p style="margin-top:6px;"><strong>${ct.titulo}:</strong> ${ct.texto}</p>`).join("") || `<p>Nenhuma aflição acentuada registrada.</p>`}
                    </div>
                </div>
                ${(c.condicoesFigura.rejeicoesMutuas || []).length ? c.condicoesFigura.rejeicoesMutuas.map((rm) => `<div class="guide-note" style="color:var(--text-primary); border-left-color:var(--danger);"><strong>⇄ Rejeição Mútua (al-Waḥsha) — ${rm.par}:</strong> ${rm.texto}</div>`).join("") : ""}
                ` : ""}
                ${c.dozeCasas.map((casa) => `<div class="guide-note" style="color:var(--text-primary);"><strong>Casa ${casa.numero}: ${casa.titulo}</strong><p style="font-size:0.79rem; color:var(--accent-strong); font-weight:600; margin:2px 0 4px;">${casa.subtitulo}</p><p>${stripUnselectedStarsText(casa.leitura, c)}</p></div>`).join("")}

                <h3 class="qe-heading" style="margin-top:16px;">Estrelas Fixas em Conjunção (${estrelasFiltradas.length} exibidas)</h3>
                <p class="muted" style="margin-bottom:8px;">${c.chapterIntros.estrelas}</p>
                <div class="table-wrap" style="margin-bottom:16px;">
                    ${estrelasFiltradas.length
        ? `<table class="data-table"><thead><tr><th>Estrela</th><th>Mag.</th><th>Posição</th><th>Contato</th><th>Orbe</th><th>Natureza &amp; Influência</th></tr></thead><tbody>${estrelasFiltradas.map((s) => `<tr><td><strong>${s.estrela}</strong><div class="muted" style="font-size:0.74rem;">${s.constelacao}</div></td><td>${s.mag ? `${s.mag}ª` : "—"}</td><td>${s.posicao}</td><td>${s.alvo === `Casa ${s.casa}` ? `Casa ${s.casa}` : `${s.alvo} (C.${s.casa})`}</td><td>${s.orb !== null && s.orb !== undefined ? `${s.orb}°${s.partil ? " (P)" : ""}` : "—"}</td><td><strong>${s.natureza}:</strong> ${s.texto}</td></tr>`).join("")}</tbody></table>`
        : `<p class="muted" style="padding:12px;">Nenhuma estrela fixa selecionada.</p>`}
                </div>

                <h3 class="qe-heading">Partes Árabes (al-Sihām · ${partesFiltradas.length} exibidas)</h3>
                <p class="muted" style="margin-bottom:8px;">${c.chapterIntros.partes}</p>
                <div class="table-wrap">
                    ${partesFiltradas.length ? `<table class="data-table"><thead><tr><th>Parte</th><th>Posição &amp; Casa</th><th>Regente</th><th>Significado Prático</th></tr></thead><tbody>${partesFiltradas.map((pt) => `<tr><td><strong>${pt.nome}</strong><div class="muted" style="font-size:0.74rem;">${pt.arabe}</div></td><td>${pt.formatado} (C.${pt.house})</td><td>${pt.regente} (C.${pt.regenteCasa})</td><td>${pt.texto}</td></tr>`).join("")}</tbody></table>` : `<p class="muted" style="padding:12px;">Nenhuma Parte Árabe selecionada.</p>`}
                </div>
                ${c.cenarioGeralCap5 ? `
                <h3 class="qe-heading" style="margin-top:18px;">O Cenário Geral, Propósito e Temas Importantes no Mapa</h3>
                <div class="guide-note" style="color:var(--text-primary);">
                    <p><strong>Contexto Geral, Seita, Temperamento e Almuten:</strong> ${c.cenarioGeralCap5.contextoGeral}</p>
                    <p style="margin-top:8px;"><strong>Temas Mais Importantes e Eixo dos Nodos:</strong> ${stripUnselectedStarsText(c.cenarioGeralCap5.temasENodos, c)}</p>
                    <p style="margin-top:8px;"><strong>Propósito e Direção (Espírito, Fortuna e Meio do Céu):</strong> ${c.cenarioGeralCap5.propositoEDirecao}</p>
                    <p style="margin-top:8px;"><strong>Desafios e Pontos de Amadurecimento:</strong> ${c.cenarioGeralCap5.desafios}</p>
                    <p style="margin-top:8px;"><strong>Compreensão das Dinâmicas da Vida:</strong> ${c.cenarioGeralCap5.dinamicasVida}</p>
                </div>` : ""}
            </section>

            <!-- CAPÍTULO 6 -->
            <section id="doc-cap6" class="doc-section" data-cms-sec="cap6">
                ${getChapterBannerTag("interpretacoes", "Aspectos e Recepção")}
                <span class="kicker">CAPÍTULO 6 · AL-NAẒAR &amp; AL-QABŪL</span>
                <h2 class="serif-title" data-cms-global="title_cap6" style="margin:6px 0 12px; border-left:3.5px solid var(--accent); padding-left:12px;">Capítulo 6: Aspectos, Recepção e Contraste de Naturezas</h2>
                <p class="muted" style="color:var(--text-primary); margin-bottom:10px;">${c.chapterIntros.cap6}</p>
                ${aspectosFiltrados.map((a) => `<div class="guide-note" style="color:var(--text-primary);"><strong>${a.tituloLinha1}</strong><p style="font-size:0.78rem; color:var(--accent-strong); font-weight:600; margin:2px 0 4px;">${a.tituloLinha2}</p><p>${a.texto}</p></div>`).join("")}
                <h3 class="serif-title" style="font-size:1.05rem; margin:16px 0 8px;">Translação e Coleção</h3>
                ${(c.dinamicasLuz || []).length
        ? c.dinamicasLuz.map((dl) => `<div class="interp-item"><strong>${dl.titulo}</strong><p style="margin-top:4px;">${dl.texto}</p></div>`).join("")
        : `<p class="muted">Não foram identificadas dinâmicas ativas de Translação ou Coleção de Luz dentro dos orbes selecionados.</p>`}

                <h3 class="serif-title" style="font-size:1.05rem; margin:16px 0 8px;">Contraste de Naturezas Planetárias</h3>
                <div class="table-wrap">
                    <table class="data-table">
                        <thead><tr><th>Par</th><th>Contraste de Naturezas</th><th>Posição neste Mapa</th><th>Equilíbrio na Vida Prática</th></tr></thead>
                        <tbody>${(c.contrastesNatureza || []).map((cn) => `<tr><td><strong>${cn.numero}. ${cn.par}</strong></td><td>${cn.contraste}</td><td>${cn.posicao}</td><td>${cn.equilibrio}</td></tr>`).join("")}</tbody>
                    </table>
                </div>
            </section>

            <!-- CAPÍTULO 7 -->
            <section id="doc-cap7" class="doc-section" data-cms-sec="cap7">
                <span class="kicker">CAPÍTULO 7</span>
                <h2 class="serif-title" data-cms-global="title_cap7" style="margin:6px 0 12px; border-left:3.5px solid var(--accent); padding-left:12px;">Capítulo 7: Relacionamentos, Carreira e Raízes</h2>
                <p class="muted" style="color:var(--text-primary); margin-bottom:10px;">${c.chapterIntros.cap7}</p>
                <div class="guide-note" style="color:var(--text-primary);"><strong>Relacionamentos e Parcerias:</strong> ${c.capitulo7.relacionamentos}<p style="margin-top:5px;">${c.capitulo7.relacionamentosGuia}</p></div>
                <div class="guide-note" style="color:var(--text-primary);"><strong>Mentalidade, Vocação e Carreira:</strong> ${c.capitulo7.carreira}${Array.isArray(c.trilhasVocacionais) && c.trilhasVocacionais.length ? `<div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:8px;">${c.trilhasVocacionais.map((t) => `<span class="pill pill-ok" title="${t.areas}">✦ ${t.titulo}</span>`).join("")}</div>` : ""}</div>
                <div class="guide-note" style="color:var(--text-primary);"><strong>Questões Familiares e Raízes:</strong> ${c.capitulo7.raizes}</div>
            </section>

            <!-- CAPÍTULO 8 -->
            <section id="doc-cap8" class="doc-section" data-cms-sec="cap8">
                <span class="kicker">CAPÍTULO 8</span>
                <h2 class="serif-title" data-cms-global="title_cap8" style="margin:6px 0 12px; border-left:3.5px solid var(--accent); padding-left:12px;">Capítulo 8: Corpo Físico e Saúde</h2>
                <p class="muted" style="color:var(--text-primary); margin-bottom:10px;">${c.chapterIntros.cap8}</p>
                <h3 class="qe-heading">Fisionomia e Porte Físico</h3>
                <div class="table-wrap" style="margin-bottom:14px;">
                    <table class="data-table">
                        <thead><tr><th>Dimensão</th><th>Testemunhos</th><th>Interpretação</th></tr></thead>
                        <tbody>${(c.capitulo8.fisionomiaTabela || []).map((r) => `<tr><td><strong>${r.dimensao}</strong></td><td>${r.testemunhos}</td><td>${r.leitura}</td></tr>`).join("")}</tbody>
                    </table>
                </div>
                <h3 class="qe-heading">Eixos de Análise da Saúde</h3>
                <div class="table-wrap" style="margin-bottom:12px;">
                    <table class="data-table">
                        <thead><tr><th>Eixo Vital</th><th>Regente</th><th>Foco e Cuidados com a Saúde</th></tr></thead>
                        <tbody>${c.capitulo8.eixosSaude.map((e) => `<tr><td><strong>${e.eixo}</strong></td><td>${e.regente || "—"}</td><td>${e.foco}</td></tr>`).join("")}</tbody>
                    </table>
                </div>
                <div class="guide-note" style="color:var(--text-primary);"><strong>Recomendações pelo Temperamento (${c.temperamento.principal}):</strong> ${stripUnselectedStarsText(c.capitulo8.recomendacoes, c)}</div>
            </section>

            <!-- CAPÍTULO 9 -->
            <section id="doc-cap9" class="doc-section" data-cms-sec="cap9">
                <span class="kicker">CAPÍTULO 9 · MANĀZIL AL-QAMAR, AL-ṬILASMĀT &amp; DUODÉCIMAS</span>
                <h2 class="serif-title" data-cms-global="title_cap9" style="margin:6px 0 12px; border-left:3.5px solid var(--accent); padding-left:12px;">Capítulo 9: Mansões Lunares, Talismãs e Duodécimas</h2>
                <p class="muted" style="color:var(--text-primary); margin-bottom:10px;">${c.chapterIntros.cap9}</p>

                <div class="guide-note" style="color:var(--text-primary);">
                    <strong>Mansão Lunar Natal (Significador Primário): Mansão ${c.mansaoLunar.numero} — ${c.mansaoLunar.nome} (${c.mansaoLunar.titulo})</strong>
                    <div class="mansion-media">${mansaoNatalImg}
                        <div>
                            <p><strong>Natureza:</strong> ${c.mansaoLunar.natureza} · <strong>Anjo:</strong> ${c.mansaoLunar.anjo} · <strong>Faixa:</strong> ${c.mansaoLunar.faixaTropical || "—"}</p>
                            <p style="margin-top:4px;"><strong>Leitura Natal:</strong> ${c.mansaoLunar.texto}</p>
                            <p style="margin-top:4px;"><strong>Favorece (Saʿd):</strong> ${c.mansaoLunar.sad || "—"} · <strong>Evitar (Naḥs):</strong> ${c.mansaoLunar.evitar}</p>
                        </div>
                    </div>
                </div>

                ${c.mansoesPrioritariasCap9 ? `
                <h3 class="qe-heading" style="margin-top:16px;">Quadro dos Emissores Físicos do Mapa (Ótica dos Raios · Al-Kindī)</h3>
                <p class="muted" style="margin-bottom:8px;">${c.mansoesPrioritariasCap9.notaTradicao}</p>
                <div class="table-wrap" style="margin-bottom:12px;">
                    <table class="data-table">
                        <thead><tr><th>Planeta Físico</th><th>Papel Estrutural</th><th>Posição</th><th>Mansão Lunar</th><th>Estrela Fixa Associada</th></tr></thead>
                        <tbody>
                            ${(c.mansoesPrioritariasCap9.pontosPrioritarios || []).map((pt) => `
                            <tr>
                                <td><strong>${pt.ponto}</strong></td>
                                <td>${pt.papelEstrutural}</td>
                                <td>${pt.posicao}</td>
                                <td><strong>${pt.mansaoNum}ª (${pt.mansaoNome})</strong>${pt.emTransicao ? ` <span class="pill pill-ok">Transição ativa</span>` : ""}<div class="muted" style="font-size:0.72rem;">${pt.faixaTropical} · ${pt.naturezaElementar}</div></td>
                                <td>${pt.estrelaColuna}</td>
                            </tr>`).join("")}
                        </tbody>
                    </table>
                </div>

                ${(c.mansoesPrioritariasCap9.pontosPrioritarios || []).map((pt) => `
                <div class="guide-note" style="color:var(--text-primary);${pt.isMalefico ? " border-left-color:var(--danger);" : ""}">
                    <strong>${pt.ponto} (${pt.papelEstrutural}) — ${pt.mansaoNum}ª Mansão: ${pt.mansaoNome} (${pt.mansaoTitulo})</strong>
                    <p class="muted" style="font-size:0.78rem; margin:2px 0 4px;">Estrelas determinantes (anwāʾ): ${pt.anwa} · Natureza: ${pt.naturezaElementar}</p>
                    <p>${pt.leitura}</p>
                    ${pt.notaUsoTalisma ? `<p style="margin-top:5px;"><strong>${pt.notaUsoTalisma.split(":")[0]}:</strong>${pt.notaUsoTalisma.slice(pt.notaUsoTalisma.indexOf(":") + 1)}</p>` : ""}
                </div>`).join("")}

                <div class="guide-note" style="color:var(--text-primary); border-left-color:var(--success);">
                    <strong>Síntese dos Emissores Físicos no Mapa:</strong> ${c.mansoesPrioritariasCap9.sinteseFinal}
                </div>

                <h3 class="qe-heading" style="margin-top:16px;">Talismãs de Ressonância Natal &amp; Eleições Periódicas (Picatrix · De Radiis)</h3>
                <p class="muted" style="margin-bottom:8px;">Trabalhar com as mansões ocupadas por planetas corporais angulares e benéficos no mapa natal amplifica canais que já estão fisicamente abertos na carta.</p>
                ${(c.mansoesPrioritariasCap9.talismasRessonancia || []).map((tl, idx) => `
                <div class="guide-note" style="color:var(--text-primary);">
                    <strong>${idx + 1}. ${tl.mansaoNum}ª Mansão — ${tl.mansaoNome} (${tl.faixaTropical}) · ${tl.planetaAtivado}</strong>
                    <p style="margin-top:4px;">${tl.motivoRessonancia}</p>
                    <p style="margin-top:4px;"><strong>Finalidade (Picatrix):</strong> ${tl.finalidade}</p>
                    <p style="margin-top:4px;"><strong>Imagem e Material:</strong> ${tl.imagemMaterial}</p>
                    <p style="margin-top:4px;"><strong>Fumigação e Anjo:</strong> ${tl.fumigacaoAnjo}</p>
                    <p style="margin-top:4px;"><strong>Eleições Periódicas (sem talismã físico):</strong> ${tl.eleicaoPeriodica}</p>
                </div>`).join("")}

                ${(c.mansoesPrioritariasCap9.talismasRessonancia || []).length ? `
                <div class="table-wrap" style="margin-bottom:12px;">
                    <table class="data-table">
                        <thead><tr><th>Mansão</th><th>Planeta Natal Ativado</th><th>Foco Principal</th><th>Melhores Dias do Mês Lunar</th></tr></thead>
                        <tbody>
                            ${c.mansoesPrioritariasCap9.talismasRessonancia.map((tl) => `
                            <tr>
                                <td><strong>${tl.mansaoNum}ª (${tl.mansaoNome})</strong></td>
                                <td>${tl.planetaAtivado}</td>
                                <td>${tl.focoCurto}</td>
                                <td>${tl.melhoresDias}</td>
                            </tr>`).join("")}
                        </tbody>
                    </table>
                </div>` : ""}

                ${c.mansoesPrioritariasCap9.guiaFinanceiroFortuna ? `
                <h3 class="qe-heading" style="margin-top:16px;">Eleições Financeiras pelo Senhor da Parte da Fortuna (Ṣāḥib al-Sahm: ${c.mansoesPrioritariasCap9.guiaFinanceiroFortuna.dispositorNome})</h3>
                <div class="guide-note" style="color:var(--text-primary);">
                    <p><strong>1. Ativação na Mansão Natal:</strong> ${c.mansoesPrioritariasCap9.guiaFinanceiroFortuna.regra1}</p>
                    <p style="margin-top:6px;"><strong>2. Transferência de Luz à Parte da Fortuna:</strong> ${c.mansoesPrioritariasCap9.guiaFinanceiroFortuna.regra2}</p>
                    <p style="margin-top:6px;"><strong>3. Integração com a 2ª Casa Natal:</strong> ${c.mansoesPrioritariasCap9.guiaFinanceiroFortuna.regra4}</p>
                </div>
                <div class="table-wrap" style="margin-bottom:12px;">
                    <table class="data-table">
                        <thead><tr><th>Condição na Carta Eletiva</th><th>Regra Tradicional para Eleições Financeiras (Al-Khayyāṭ / Sahl)</th></tr></thead>
                        <tbody>
                            ${c.mansoesPrioritariasCap9.guiaFinanceiroFortuna.regrasQualidadeLua.map((rq) => `
                            <tr><td><strong>${rq.condicao}</strong></td><td>${rq.regra}</td></tr>`).join("")}
                        </tbody>
                    </table>
                </div>` : ""}

                <div class="guide-note" style="color:var(--text-primary);">
                    <strong>Checklist Rápido de Vetos (5 Travas Clássicas para Eleições e al-Wafq):</strong>
                    <ol style="margin:6px 0 6px 18px; line-height:1.55;">
                        ${(c.mansoesPrioritariasCap9.checklistVetos || []).map((v) => `<li><strong>${v.titulo}:</strong> ${v.texto}</li>`).join("")}
                    </ol>
                    <p class="muted" style="font-size:0.8rem;"><strong>Nota de execução:</strong> ${c.mansoesPrioritariasCap9.notaExecucao}</p>
                </div>` : ""}

                <div class="guide-note" style="color:var(--text-primary);"><strong>Daemon (Natureza Perfeita / al-Ṭibāʿ al-Tāmm) — Esfera de ${c.daemonInfo.planeta} (${c.daemonInfo.anjo})</strong><p style="margin-top:4px;">${c.capitulo9Extras.daemonExplicacao}</p></div>
                <h3 class="serif-title" style="font-size:1.05rem; margin:16px 0 8px;">Duodécimas Partes (al-Ithnā ʿAshariyyāt)</h3>
                <p class="muted" style="margin-bottom:10px;">${c.capitulo9Extras?.duodecimasExplicacao || ""}</p>
                <div class="table-wrap">
                    <table class="data-table">
                        <thead><tr><th>Ponto</th><th>Posição</th><th>Porção (2°30')</th><th>12ª Parte</th><th>Nuance Interna</th></tr></thead>
                        <tbody>${(c.duodecimasPuras || []).map((d) => `<tr><td><strong>${d.ponto}</strong></td><td>${d.posicao}</td><td>${d.faixa}</td><td><strong>${d.signo12}</strong><div class="muted" style="font-size:0.72rem;">${d.regente12}</div></td><td>${d.nuance}</td></tr>`).join("")}</tbody>
                    </table>
                </div>
            </section>

            <!-- CAPÍTULO 10 -->
            <section id="doc-cap10" class="doc-section" data-cms-sec="cap10">
                ${getChapterBannerTag("ciclos", "Firdaria e Ciclos Planetários")}
                <span class="kicker">CAPÍTULO 10 · FARDĀRĀT &amp; CICLOS LENTOS</span>
                <h2 class="serif-title" data-cms-global="title_cap10" style="margin:6px 0 12px; border-left:3.5px solid var(--accent); padding-left:12px;">Capítulo 10: Firdaria, Subfirdarias e Retornos Planetários</h2>
                <div class="guide-note" style="color:var(--text-primary);"><strong>A Técnica das Firdarias (Fardārāt):</strong> ${c.firdaria.explicacaoTecnica}</div>
                ${c.firdaria.anterior ? `
                <div class="interp-item">
                    <strong>1. Ciclo Anterior — Firdaria de ${c.firdaria.anterior.planeta} (${c.firdaria.anterior.inicioCurto || c.firdaria.anterior.inicio} a ${c.firdaria.anterior.fimCurto || c.firdaria.anterior.fim}) • ${c.firdaria.anterior.idadeFaixa || ""}</strong>
                    <p style="margin-top:6px;"><strong>Período maior de ${c.firdaria.anterior.planeta} (${c.firdaria.anterior.anos} anos):</strong> ${stripUnselectedStarsText(c.firdaria.anterior.leitura, c)}</p>
                    ${c.firdaria.ultimaSubAnterior ? `<p style="margin-top:6px;"><strong>Última Subfirdaria (${c.firdaria.ultimaSubAnterior.regente}/${c.firdaria.ultimaSubAnterior.subRegente} — ${c.firdaria.ultimaSubAnterior.inicioCurto || c.firdaria.ultimaSubAnterior.inicio} a ${c.firdaria.ultimaSubAnterior.fimCurto || c.firdaria.ultimaSubAnterior.fim} • ${c.firdaria.ultimaSubAnterior.idadeFaixa || ""}):</strong> ${stripUnselectedStarsText(c.firdaria.ultimaSubAnterior.leitura, c)}</p>` : ""}
                </div>` : ""}

                <div class="interp-item">
                    <strong>2. Ciclo Vigente — Firdaria de ${c.firdaria.ativo.planeta} (${c.firdaria.ativo.inicioCurto || c.firdaria.ativo.inicio} a ${c.firdaria.ativo.fimCurto || c.firdaria.ativo.fim}) • ${c.firdaria.ativo.idadeFaixa || ""}</strong>
                    <p style="margin-top:6px;"><strong>Período Maior de ${c.firdaria.ativo.planeta} (${c.firdaria.ativo.inicioCurto || c.firdaria.ativo.inicio} a ${c.firdaria.ativo.fimCurto || c.firdaria.ativo.fim} • Idade: ${c.firdaria.ativo.idadeFaixa || ""}):</strong> ${stripUnselectedStarsText(c.firdaria.leituraAtual, c)}</p>
                    ${c.firdaria.subAtivo ? `<p style="margin-top:6px;"><strong>Subfirdaria Atual (${c.firdaria.subAtivo.regente}/${c.firdaria.subAtivo.subRegente} — ${c.firdaria.subAtivo.inicioCurto || c.firdaria.subAtivo.inicio} a ${c.firdaria.subAtivo.fimCurto || c.firdaria.subAtivo.fim} • ${c.firdaria.subAtivo.idadeFaixa || ""}):</strong> ${stripUnselectedStarsText(c.firdaria.subAtivo.leitura, c)}</p>` : ""}
                </div>

                <div class="interp-item">
                    <strong>3. Próximas Etapas — Subfirdaria e Firdaria Seguintes</strong>
                    ${c.firdaria.proximaSub ? `<p style="margin-top:6px;"><strong>Próxima Subfirdaria (${c.firdaria.proximaSub.regente}/${c.firdaria.proximaSub.subRegente} — ${c.firdaria.proximaSub.inicioCurto || c.firdaria.proximaSub.inicio} a ${c.firdaria.proximaSub.fimCurto || c.firdaria.proximaSub.fim} • ${c.firdaria.proximaSub.idadeFaixa || ""}):</strong> ${stripUnselectedStarsText(c.firdaria.proximaSub.leitura, c)}</p>` : ""}
                    ${c.firdaria.proximaFirdaria ? `<p style="margin-top:6px;"><strong>Próxima Firdaria Maior (${c.firdaria.proximaFirdaria.planeta} — ${c.firdaria.proximaFirdaria.inicioCurto || c.firdaria.proximaFirdaria.inicio} a ${c.firdaria.proximaFirdaria.fimCurto || c.firdaria.proximaFirdaria.fim} • Idade: ${c.firdaria.proximaFirdaria.idadeFaixa || ""}):</strong> ${stripUnselectedStarsText(c.firdaria.proximaFirdaria.leitura, c)}</p>` : ""}
                </div>
                <div class="guide-note" style="color:var(--text-primary);">
                    <strong>Retornos de Saturno &amp; Júpiter:</strong> ${c.retornosPlanetarios.explicacaoTecnica}
                    <p style="margin-top:5px;"><strong>Saturno Natal (${c.retornosPlanetarios.saturno.natal}):</strong> ${c.retornosPlanetarios.saturno.notaSeita}</p>
                    ${c.retornosPlanetarios.saturno.retornos.map((r) => `<p style="margin-top:3px;">• <strong>${r.ciclo} (~${r.dataAprox}):</strong> ${r.descricao}</p>`).join("")}
                    <p style="margin-top:6px;"><strong>Júpiter Natal (${c.retornosPlanetarios.jupiter.natal}):</strong> ${c.retornosPlanetarios.jupiter.retornos.slice(0, 5).map((r) => `${r.ciclo}: ~${r.dataAprox}`).join(" · ")}</p>
                </div>
            </section>

            <!-- CAPÍTULO 11 -->
            <section id="doc-cap11" class="doc-section" data-cms-sec="cap11">
                <span class="kicker">CAPÍTULO 11 · AL-INTIHĀʾ, TAḤWĪL AL-SANA &amp; TASYĪR</span>
                <h2 class="serif-title" data-cms-global="title_cap11" style="margin:6px 0 12px; border-left:3.5px solid var(--accent); padding-left:12px;">Capítulo 11: Profecções, Revoluções, Direções e Trânsitos</h2>
                ${c.sintesePreditiva ? `<div class="guide-note" style="color:var(--text-primary);"><strong>Síntese Integrada (Regra da Repetição):</strong> ${c.sintesePreditiva.resumoIntegrado}</div>` : ""}
                ${c.direcoesPrimarias ? `<div class="guide-note" style="color:var(--text-primary);"><strong>Direções Primárias (Tasyīr) &amp; Divisor (${c.direcoesPrimarias.divisor}):</strong> ${c.direcoesPrimarias.leituraAtual}</div>` : ""}
                <div class="guide-note" style="color:var(--text-primary);"><strong>Ano Profectado Atual (Casa ${c.profeccoes.atual.casa} · ${c.profeccoes.atual.signo} · ${c.profeccoes.atual.inicio} a ${c.profeccoes.atual.fim}):</strong> ${c.profeccoes.atual.leitura}</div>
                <div class="guide-note" style="color:var(--text-primary);"><strong>Revolução Solar (${c.revolucaoSolar.ano} · ${c.revolucaoSolar.dataFormatada}):</strong> ${c.revolucaoSolar.leitura}</div>
                <h3 class="qe-heading">Guia de Mapeamento dos 4 Temas</h3>
                <div class="table-wrap" style="margin-bottom:14px;">
                    <table class="data-table">
                        <thead><tr><th>Tema</th><th>Casas</th><th>Significadores</th><th>Diagnóstico no Ciclo Vigente</th></tr></thead>
                        <tbody>${c.guiaQuatroTemas.map((g) => `<tr><td><strong>${g.tema}</strong></td><td>${g.casas}</td><td>${g.significadores}</td><td>${g.leitura}</td></tr>`).join("")}</tbody>
                    </table>
                </div>
                <h3 class="qe-heading">Próximos 3 Anos Profectados</h3>
                <div class="table-wrap" style="margin-bottom:14px;">
                    <table class="data-table">
                        <thead><tr><th>Idade</th><th>Período</th><th>Casa &amp; Signo</th><th>Senhor do Ano</th></tr></thead>
                        <tbody>${c.profeccoes.proximosAnos.map((y) => `<tr><td>${y.idade} anos</td><td>${y.inicio} – ${y.fim}</td><td>Casa ${y.casa} (${y.signo})</td><td>${y.senhorAno} (Casa ${y.senhorAnoCasa})</td></tr>`).join("")}</tbody>
                    </table>
                </div>
                <h3 class="serif-title" style="font-size:1.05rem; margin:16px 0 8px;">Revolução Lunar Mensal (al-Taḥwīl al-Shahrī · ~27,3 dias)</h3>
                <div id="natal-cap11-revolucao-lunar" style="margin-bottom:18px;"></div>
                <h3 class="serif-title" style="font-size:1.05rem; margin:16px 0 8px;">Trânsitos e Profecções Mensais — Próximos 12 Meses</h3>
                <p class="muted" style="margin-bottom:10px;">Os trânsitos marcados com <strong>[Cronocrator]</strong> envolvem o Senhor do Ano da Profecção, o regente da Firdaria ou o Regente Mensal vigente.</p>
                <div class="interp-list">
                    ${(c.proximos12Meses || []).map((mes, idx) => `
                    <details class="interp-item" ${idx < 2 ? "open" : ""}>
                        <summary style="cursor:pointer; display:flex; justify-content:space-between; gap:8px; list-style:none;">
                            <strong>${mes.rotuloMes} · ${mes.etiqueta}</strong>
                            <span class="pill">${mes.cabecalhoCurto} ▾</span>
                        </summary>
                        <p style="margin-top:8px;">${mes.resumo}</p>
                        ${mes.aspectos.map((asp) => `<p style="margin-top:5px;">• <strong>${asp.transito} ${asp.glyph} ${asp.natal} natal (${asp.aspecto})</strong> (${asp.faixa}): ${asp.cronocratorTag ? `<em style="color:var(--accent-strong);">${asp.cronocratorTag}</em> ` : ""}${asp.texto}</p>`).join("")}
                        <p style="margin-top:6px;"><strong>Oportunidade:</strong> ${mes.oportunidade}</p>
                        <p style="margin-top:3px;"><strong>Atenção:</strong> ${mes.atencao}</p>
                    </details>`).join("")}
                </div>
            </section>

            <!-- CAPÍTULO 12 -->
            <section id="doc-cap12" class="doc-section" data-cms-sec="cap12">
                <span class="kicker">CAPÍTULO 12 · SÍNTESE FINAL</span>
                <h2 class="serif-title" data-cms-global="title_cap12" style="margin:6px 0 12px; border-left:3.5px solid var(--accent); padding-left:12px;">Capítulo 12: Conclusão e Reflexões Finais</h2>
                ${(c.conclusaoParagrafos || [c.conclusao]).map((p) => `<p style="font-size:0.9rem; line-height:1.65; text-align:justify; margin-bottom:10px;">${p}</p>`).join("")}
            </section>

            <!-- BIBLIOGRAFIA -->
            <section id="doc-bib" class="doc-section" data-cms-sec="bib">
                <span class="kicker">FONTES CLÁSSICAS</span>
                <h2 class="serif-title" data-cms-global="title_bib" style="margin:6px 0 12px; border-left:3.5px solid var(--accent); padding-left:12px;">Bibliografia Básica: Fontes e Referências de Estudo</h2>
                ${(c.bibliografia || []).map((b, i) => `<div class="guide-note" style="color:var(--text-primary);"><p><strong>${i + 1}.</strong> ${b}</p></div>`).join("")}
            </section>
        </div>
        </div>`;

    applyCmsEdits(mapa.id);
    carregarRevolucaoLunarNatalCap11(mapa);

    /* ----------------------------------------------------------------------
       ABA: FILTROS DE EXIBIÇÃO
       ---------------------------------------------------------------------- */
  } else if (State.activeTab === "filtros") {
    const c = State.calculoAtivo;
    if (!c) return;

    const partilSet = new Set(getPartilStarNames(c));
    const conjSet = new Set((c.estrelasConjuncoes || []).map((s) => s.estrela));
    const catalogoEstrelas = (c.todasEstrelasCatalogo && c.todasEstrelasCatalogo.length)
      ? c.todasEstrelasCatalogo
      : (c.estrelasConjuncoes || []).map((s) => ({ ...s, temConjuncaoNatal: true }));

    const selecionadasEstrelas = State.filtros.estrelas === null ? new Set(partilSet) : new Set(State.filtros.estrelas);
    const selecionadasPartes = State.filtros.partes === null ? new Set((c.partes || []).map((p) => p.nome)) : new Set(State.filtros.partes);
    const hasSavedMapFilter = Boolean(mapa.filtros);

    elContent.innerHTML = `
        <section class="card col-12">
            <div class="card-header">
                <div>
                    <span class="kicker">PERSONALIZAÇÃO TÉCNICA DO MAPA NATAL &amp; PDF</span>
                    <h2 class="serif-title">Filtros: Estrelas Fixas, Partes Árabes &amp; Aspectos</h2>
                </div>
                <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
                    <span id="filtro-save-status" class="pill ${hasSavedMapFilter ? "pill-ok" : ""}">${hasSavedMapFilter ? "✓ Salvo neste mapa" : "Padrão (Partil)"}</span>
                    <button type="button" class="btn btn-sm btn-ghost" id="btn-filtros-reset">Restaurar Padrão</button>
                    <button type="button" class="btn btn-sm btn-primary" id="btn-filtros-voltar">← Voltar ao Mapa Natal</button>
                </div>
            </div>
        </section>

        <section class="card col-6">
            <div class="card-header">
                <div>
                    <span class="kicker">CATÁLOGO COMPLETO · PRECESSÃO ${String(mapa.dataNascimento).slice(0, 4)}</span>
                    <h2 class="serif-title" id="titulo-filtro-estrelas">Estrelas Fixas (${selecionadasEstrelas.size}/${catalogoEstrelas.length})</h2>
                </div>
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                    <button type="button" class="btn btn-sm btn-ghost" id="btn-stars-partil">Só Partil (${partilSet.size})</button>
                    <button type="button" class="btn btn-sm btn-ghost" id="btn-stars-natal">Todas do Mapa</button>
                    <button type="button" class="btn btn-sm btn-ghost" id="btn-stars-todas">Todas</button>
                    <button type="button" class="btn btn-sm btn-ghost" id="btn-stars-nenhuma">Limpar</button>
                </div>
            </div>
            <p class="muted" style="font-size:0.8rem; margin-bottom:10px;">
                Por padrão, apenas as estrelas em <strong>conjunção partil (≤ 1°)</strong> vêm marcadas ao abrir o mapa. Qualquer alteração fica salva automaticamente para este mapa.
            </p>
            <div class="card-scroll" style="max-height:360px;">
                ${catalogoEstrelas.map((st) => {
      const isPartil = partilSet.has(st.estrela);
      const isConj = conjSet.has(st.estrela) || st.temConjuncaoNatal;
      const badge = isPartil
        ? `<span class="pill pill-ok">★ Partil</span>`
        : isConj
          ? `<span class="pill">★ No mapa</span>`
          : `<span class="muted" style="font-size:0.72rem;">${st.constelacao}</span>`;
      return `
                    <label class="aspect-row" style="cursor:pointer; justify-content:space-between;">
                        <span>
                            <input type="checkbox" class="chk-filtro-estrela" value="${st.estrela}" ${selecionadasEstrelas.has(st.estrela) ? "checked" : ""} />
                            <strong>${st.estrela}</strong> <span class="muted">(${st.posicao} · C.${st.casa}${st.mag ? ` · Mag. ${st.mag}ª` : ""})</span>
                        </span>
                        ${badge}
                    </label>`;
    }).join("")}
            </div>
        </section>

        <section class="card col-6">
            <div class="card-header">
                <div>
                    <span class="kicker">AL-NAẒAR · CRITÉRIO CLÁSSICO</span>
                    <h2 class="serif-title">Limite de Aspectos</h2>
                </div>
            </div>
            <div class="form-grid">
                <div class="field field-full">
                    <label for="filtro-aspect-type">Tipo</label>
                    <select id="filtro-aspect-type">
                        <option value="signo_mediedade" ${State.filtros.aspectType === "signo_mediedade" ? "selected" : ""}>Tradicional - Orb por Signo com Mediedades</option>
                        <option value="mediedade" ${State.filtros.aspectType === "mediedade" ? "selected" : ""}>Tradicional - Orb por Mediedades</option>
                        <option value="signo" ${State.filtros.aspectType === "signo" ? "selected" : ""}>Tradicional - Orb por Signo</option>
                    </select>
                </div>
                <div class="field field-full">
                    <label style="display:flex; align-items:center; gap:8px; cursor:pointer;">
                        <input type="checkbox" id="filtro-limit-orb-check" ${State.filtros.limitMaxOrbEnabled ? "checked" : ""} />
                        <span>Limite Max Orb</span>
                    </label>
                    <select id="filtro-limit-orb-val" ${State.filtros.limitMaxOrbEnabled ? "" : "disabled"} style="margin-top:6px;">
                        ${buildOrbOptionsHTML(State.filtros.limitMaxOrbDeg)}
                    </select>
                </div>
            </div>

            <hr class="divider" style="margin:16px 0;" />
            <h3 class="serif-title" id="titulo-filtro-partes" style="font-size:1rem; margin-bottom:8px;">Partes Árabes (${selecionadasPartes.size}/${(c.partes || []).length})</h3>
            <div class="card-scroll" style="max-height:190px;">
                ${(c.partes || []).map((pt) => `
                <label class="aspect-row" style="cursor:pointer;">
                    <span>
                        <input type="checkbox" class="chk-filtro-parte" value="${pt.nome}" ${selecionadasPartes.has(pt.nome) ? "checked" : ""} />
                        <strong>${pt.nome}</strong> <span class="muted">(${pt.formatado} · C.${pt.house})</span>
                    </span>
                </label>`).join("")}
            </div>
        </section>`;

    document.getElementById("btn-filtros-voltar").onclick = () => { State.activeTab = "natal"; render(); };
    document.getElementById("btn-filtros-reset").onclick = () => { State.filtros = { ...DEFAULT_FILTROS }; saveFiltros(true); render(); };
    document.getElementById("btn-stars-partil").onclick = () => { State.filtros.estrelas = null; saveFiltros(); render(); };
    document.getElementById("btn-stars-natal").onclick = () => { State.filtros.estrelas = [...conjSet]; saveFiltros(); render(); };
    document.getElementById("btn-stars-todas").onclick = () => { State.filtros.estrelas = catalogoEstrelas.map((s) => s.estrela); saveFiltros(); render(); };
    document.getElementById("btn-stars-nenhuma").onclick = () => { State.filtros.estrelas = []; saveFiltros(); render(); };

    elContent.querySelectorAll(".chk-filtro-estrela").forEach((chk) => {
      chk.onchange = () => {
        State.filtros.estrelas = Array.from(elContent.querySelectorAll(".chk-filtro-estrela:checked")).map((x) => x.value);
        document.getElementById("titulo-filtro-estrelas").textContent = `Estrelas Fixas (${State.filtros.estrelas.length}/${catalogoEstrelas.length})`;
        saveFiltros();
      };
    });

    elContent.querySelectorAll(".chk-filtro-parte").forEach((chk) => {
      chk.onchange = () => {
        State.filtros.partes = Array.from(elContent.querySelectorAll(".chk-filtro-parte:checked")).map((x) => x.value);
        document.getElementById("titulo-filtro-partes").textContent = `Partes Árabes (${State.filtros.partes.length}/${(c.partes || []).length})`;
        saveFiltros();
      };
    });

    document.getElementById("filtro-aspect-type").onchange = (e) => { State.filtros.aspectType = e.target.value; saveFiltros(); };
    document.getElementById("filtro-limit-orb-check").onchange = (e) => {
      State.filtros.limitMaxOrbEnabled = e.target.checked;
      document.getElementById("filtro-limit-orb-val").disabled = !e.target.checked;
      saveFiltros();
    };
    document.getElementById("filtro-limit-orb-val").onchange = (e) => { State.filtros.limitMaxOrbDeg = Number(e.target.value); saveFiltros(); };
    applyCmsEdits(mapa.id);

    /* ----------------------------------------------------------------------
       ABA 2: CÉU DE HOJE & TRÂNSITOS
       ---------------------------------------------------------------------- */
  } else if (State.activeTab === "hoje") {
    const h = State.hojeAtivo;
    if (!h) { elContent.innerHTML = `<section class="card col-12"><p class="muted">Calculando céu atual...</p></section>`; applyCmsEdits(mapa.id); return; }
    const biWheelSvg = ChartWheel.buildBiWheelSVG(h.natal, h.transito, { theme: State.theme, size: 410 });
    const hp = h.horasPlanetarias;
    const m = h.lua.mansao;

    elContent.innerHTML = `
        ${buildTabBannerCard("hoje", "Céu de Hoje & Trânsitos")}
        ${window.GuiasAbasUI?.buildGuideHTML("hoje", { pdfTarget: "#main-content", pdfTitle: "Céu de Hoje & Trânsitos" }) || ""}

        <section class="card col-12">
            <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:14px;">
                <div>
                    <span class="kicker">REGENTE DO DIA · ${hp.regenteDia.toUpperCase()} (${hp.anjoDia.anjo})${h.dataHijri ? ` · ${h.dataHijri.toUpperCase()}` : ""}</span>
                    <h2 class="serif-title" style="margin-top:2px;">Hora Planetária Ativa: ${hp.currentHour.planeta} (${hp.currentHour.inicio} – ${hp.currentHour.fim})${hp.currentHour.minutosRestantes !== undefined ? ` <span class="pill pill-ok">faltam ${hp.currentHour.minutosRestantes} min</span>` : ""}</h2>
                    <p class="muted">Anjo da hora: <strong>${hp.currentHour.anjo}</strong> · Anjo natal: <strong>${h.anjoNatal}</strong> · Sol ${hp.nascerSol}–${hp.porSol} · Hora ${hp.currentHour.numero} de 24 (${hp.currentHour.periodo})</p>
                </div>
                <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
                    <input type="datetime-local" id="input-data-hoje" value="${State.dataHoje}" style="background:var(--bg-elevated); color:var(--text-primary); border:1px solid var(--border); border-radius:9px; padding:7px 10px; font-size:0.84rem;" />
                    <button type="button" class="btn btn-sm btn-primary" id="btn-atualizar-hoje">Atualizar</button>
                    <button type="button" class="btn btn-sm btn-ghost" id="btn-agora-hoje">Agora</button>
                    <button type="button" class="btn btn-sm btn-ghost" id="btn-hoje-leitura-completa">📖 Leitura Completa</button>
                    <button type="button" class="btn btn-sm btn-ghost" id="btn-hoje-dia-semana">📅 Dia &amp; Semana</button>
                </div>
            </div>
            <div class="guide-note" style="margin-top:12px; margin-bottom:0; color:var(--text-primary);">
                <strong>Síntese de Hoje:</strong> ${h.leituraDiariaNarrativa}
                ${h.ressonanciaAnjoNatal?.ativo ? `<div style="margin-top:6px; color:var(--success);"><strong>★ Ressonância do Anjo Natal (${h.ressonanciaAnjoNatal.anjo}):</strong> ${h.ressonanciaAnjoNatal.texto}</div>` : ""}
                <div class="muted" style="font-size:0.8rem; margin-top:4px;"><strong>Guia da Hora (${hp.currentHour.planeta}):</strong> ${hp.currentHour.guiaHora}</div>
            </div>
        </section>

        <section class="card col-12" style="padding:16px 20px;">
            <span class="kicker" style="margin-bottom:8px;">PAINEL DIÁRIO · ACESSO RÁPIDO</span>
            <div class="canopy-deck-grid">
                <a href="#hoje-areas" class="canopy-deck-card" style="text-decoration:none;"><span class="kicker">ÁREAS DA VIDA</span><strong>${h.areasDaVida.filter((a) => a.status === "Favorável").length} Favoráveis · ${h.areasDaVida.filter((a) => a.status === "Precaução").length} Cautela</strong></a>
                <a href="#hoje-transitos" class="canopy-deck-card" style="text-decoration:none;"><span class="kicker">TRÂNSITOS ATIVOS</span><strong>${h.transitosAtivos.length} aspectos ao natal</strong></a>
                <a href="#hoje-lua" class="canopy-deck-card" style="text-decoration:none;"><span class="kicker">LUA &amp; MANSÃO</span><strong>Casa ${h.lua.casaIluminada}ª · #${m.n} ${m.nome}</strong></a>
                <a href="#hoje-vertice" class="canopy-deck-card" style="text-decoration:none;"><span class="kicker">VÉRTICE HOJE</span><strong>${h.verticeDiario.cruzamentosHoje.length} cruzamentos ASC/MC</strong></a>
                <a href="#hoje-estrelas" class="canopy-deck-card" style="text-decoration:none;"><span class="kicker">ESTRELAS FIXAS</span><strong>${(h.estrelasFixasHoje || []).length} contatos ativos</strong></a>
                <a href="#hoje-almuten" class="canopy-deck-card" style="text-decoration:none;"><span class="kicker">ALMUTEN HOJE</span><strong>${h.almutenHoje.planeta} · ${h.almutenHoje.posicaoHoje}</strong></a>
            </div>
        </section>

        <section id="hoje-areas" class="card col-12">
            <div class="card-header"><div><span class="kicker">HOJE · SAʿD &amp; NAḤS (CLIQUE PARA DETALHES)</span><h2 class="serif-title">Panorama Diário por Área da Vida</h2></div></div>
            <p class="muted">${h.resumoAreas}</p>
            <div class="life-areas-grid">
                ${(h.areasDaVida || []).map((area, aIdx) => {
      const cls = area.status === "Favorável" ? "pill-ok" : area.status === "Precaução" ? "pill-warn" : "";
      return `<div class="life-area-box" data-area-idx="${aIdx}" style="cursor:pointer;">
                        <div style="display:flex; justify-content:space-between; align-items:center;">
                            <div><span class="kicker">${area.arabe} · Casas ${area.casas.join(", ")}</span><strong>${area.nome}</strong></div>
                            <span class="pill ${cls}">${area.status} ▸</span>
                        </div>
                        <p class="muted" style="font-size:0.78rem; margin-top:4px;">${area.motivo}</p>
                        <p style="font-size:0.79rem; margin-top:4px; color:var(--text-primary);"><strong>Sugestão:</strong> ${area.sugestao}</p>
                    </div>`;
    }).join("")}
            </div>
        </section>

        <section class="card col-5">
            <div class="card-header"><div><span class="kicker">ʿUBŪRĀT AL-YAWM</span><h2 class="serif-title">Roda Dupla (Natal &amp; Trânsito)</h2></div></div>
            <div class="wheel-stage" style="padding:10px 10px 8px; margin:auto 0;">${biWheelSvg}</div>
            <div class="biwheel-control-bar">
                <div class="wheel-dt-row">
                    <input type="datetime-local" id="biwheel-data-hoje" value="${State.dataHoje || (() => { const d = new Date(); const p = (n) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; })()}" aria-label="Data e horário dos trânsitos" />
                    <button type="button" class="btn btn-sm btn-primary" id="btn-biwheel-ir">Ir</button>
                </div>
                <div class="wheel-nav-row">
                    <select id="biwheel-step" aria-label="Passo de tempo">
                        <option value="15" ${State.hojeStepMinutes === 15 ? "selected" : ""}>15 min</option>
                        <option value="60" ${State.hojeStepMinutes === 60 ? "selected" : ""}>1 hora</option>
                        <option value="360" ${State.hojeStepMinutes === 360 ? "selected" : ""}>6 horas</option>
                        <option value="1440" ${State.hojeStepMinutes === 1440 ? "selected" : ""}>1 dia</option>
                        <option value="10080" ${State.hojeStepMinutes === 10080 ? "selected" : ""}>7 dias</option>
                        <option value="43200" ${State.hojeStepMinutes === 43200 ? "selected" : ""}>30 dias</option>
                    </select>
                    <button type="button" class="btn btn-sm btn-ghost" id="btn-biwheel-prev">◀ Voltar</button>
                    <button type="button" class="btn btn-sm btn-primary" id="btn-biwheel-now">⏱ Agora</button>
                    <button type="button" class="btn btn-sm btn-ghost" id="btn-biwheel-next">Avançar ▶</button>
                </div>
            </div>
        </section>

        <section id="hoje-lua" class="card col-7">
            <div class="card-header">
                <div><span class="kicker">A LUA NO SEU CÉU</span><h2 class="serif-title">Casa ${h.lua.casaIluminada}ª · ${h.lua.formatado}</h2></div>
                <div>
                    <span class="pill">${h.lua.fase}</span>
                    ${h.lua.alMuhaq ? `<span class="pill pill-warn">al-Muḥāq</span>` : ""}
                    ${h.lua.viaCombusta ? `<span class="pill pill-warn">Via Combusta</span>` : ""}
                    ${h.lua.foraDeCurso ? `<span class="pill pill-warn">Fora de Curso${h.lua.foraDeCursoDesde && h.lua.foraDeCursoAte ? ` (${h.lua.foraDeCursoDesde}–${h.lua.foraDeCursoAte})` : h.lua.foraDeCursoAte ? ` até ${h.lua.foraDeCursoAte}` : ""}</span>` : `<span class="pill pill-ok">Em Curso</span>`}
                </div>
            </div>
            <div class="guide-note" style="color:var(--text-primary);">
                <p><strong>Casa ${h.lua.casaIluminada}ª natal:</strong> A Lua ${h.lua.temaCasa}</p>
                <p style="margin-top:4px;">${h.lua.guiaFase}</p>
                ${h.lua.alertaSigno ? `<p style="color:var(--danger); margin-top:4px;"><strong>⚠ ${h.lua.alertaSigno}</strong></p>` : ""}
            </div>
            <hr class="divider" />
            <span class="kicker">MANSÃO LUNAR #${m.n} · ${m.nome.toUpperCase()} (${m.sig}) · ANJO ${m.anjo}</span>
            <div class="mansion-media">${getMansionImgTag(m.n, m.nome)}
                <div>
                    <div><span class="pill">${m.nat}</span></div>
                    <p style="margin-top:6px; font-size:0.88rem;"><strong>Favorece (Saʿd):</strong> ${m.sad}</p>
                    <p class="muted" style="margin-top:5px; font-size:0.84rem;"><strong>Evitar (Naḥs):</strong> ${m.nahs}</p>
                </div>
            </div>
        </section>

        <section id="hoje-transitos" class="card col-6">
            <div class="card-header"><div><span class="kicker">ASPECTOS DO DIA (CLIQUE PARA DETALHES)</span><h2 class="serif-title">Trânsitos Ativos ao Mapa Natal (${h.transitosAtivos.length})</h2></div></div>
            <div class="card-scroll">
                ${h.transitosAtivos.length ? h.transitosAtivos.map((t, i) => `
                <div class="aspect-row clickable" data-transit-idx="${i}">
                    <div><strong>${t.transito}</strong> ${t.glyph || ""} ${t.aspecto} <strong>${t.natal}</strong> <span class="muted">natal (C.${t.natalCasa})</span><div class="muted" style="font-size:0.75rem;">${t.aspectoArabe} · ${t.applying ? "Aplicando" : "Separando"}${t.partil ? " · Partil" : ""}</div></div>
                    <span class="pill ${t.natureza === "tensão" ? "pill-warn" : t.natureza === "neutro" ? "" : "pill-ok"}">${t.orb}° ▸</span>
                </div>`).join("") : `<p class="muted">Nenhum trânsito ativo dentro dos orbes clássicos.</p>`}
            </div>
        </section>

        <section class="card col-6">
            <div class="card-header"><div><span class="kicker">AL-KARĀMĀT &amp; CASAS</span><h2 class="serif-title">Trânsitos pelas Casas &amp; Dignidades Hoje</h2></div></div>
            <div class="card-scroll">
                ${(h.transitosCasas || []).map((tc) => `
                <div class="aspect-row" style="align-items:flex-start;">
                    <div>
                        <strong>${tc.planeta}</strong> <span class="muted">(${tc.arabe}) · ${tc.formatado}${tc.retrograde ? " ℞" : ""} · Casa ${tc.casaNatal}ª</span>
                        <div class="muted" style="font-size:0.75rem;">Rege no natal: ${tc.regeNoNatal}</div>
                        <div class="muted" style="font-size:0.77rem; margin-top:2px;">${tc.texto}</div>
                    </div>
                    <span class="pill">${tc.dignidades[0]}</span>
                </div>`).join("")}
            </div>
        </section>

        <section id="hoje-vertice" class="card col-6">
            <div class="card-header"><div><span class="kicker">NUQṬAT AL-QADAR · PONTO DO DESTINO</span><h2 class="serif-title">Cruzamentos do Vértice (${h.verticeDiario.verticeNatal})</h2></div></div>
            ${h.verticeDiario.cruzamentosHoje.map((cz) => `<div class="guide-note" style="color:var(--text-primary);"><strong>${cz.angulo} · ${cz.horario}:</strong> ${cz.texto}</div>`).join("")}
            <h3 class="qe-heading" style="margin-top:8px;">Próximos Trânsitos aos Ângulos Natais (35 dias)</h3>
            <div class="card-scroll" style="max-height:210px;">
                ${(h.verticeDiario.proximosAngulos || []).map((pa) => `<div class="aspect-row"><span><strong>${pa.planeta}</strong> ☌ ${pa.alvo}</span><span class="pill">${pa.data} (${pa.orb}°)</span></div>`).join("") || `<p class="muted">Sem conjunções exatas nos próximos 35 dias.</p>`}
            </div>
        </section>

        <section id="hoje-almuten" class="card col-6">
            <div class="card-header"><div><span class="kicker">AL-MUBTAZZ &amp; AL-SIHĀM</span><h2 class="serif-title">Seu Almuten Hoje &amp; Partes Ativadas</h2></div></div>
            <div class="guide-note" style="color:var(--text-primary);">
                <strong>Almuten Natal: ${h.almutenHoje.planeta} (${h.almutenHoje.arabe})</strong>
                <p style="margin-top:4px;">${h.almutenHoje.resumo}</p>
                <p class="muted" style="margin-top:4px; font-size:0.78rem;"><strong>Horas de ${h.almutenHoje.planeta} hoje:</strong> ${h.almutenHoje.horasHoje.join(" · ") || "—"}</p>
            </div>
            <h3 class="qe-heading">Partes Árabes Natais Ativadas (10 Partes)</h3>
            ${(h.ativacaoPartes || []).length
        ? h.ativacaoPartes.map((ap) => `<div class="aspect-row"><div><strong>Parte de ${ap.parte}</strong> <span class="muted">(${ap.partePos})</span><div class="muted" style="font-size:0.76rem;">${ap.texto}</div></div><span class="pill pill-ok">${ap.orb}°</span></div>`).join("")
        : h.proximaParteSemana
          ? `<div class="guide-note" style="color:var(--text-primary);"><strong>Próxima ativação:</strong> ${h.proximaParteSemana.texto}</div>`
          : `<p class="muted">Nenhuma Parte Árabe natal em conjunção estreita (≤ 3°) hoje.</p>`}
            ${(h.proximasPartes10Dias || []).length > 1 ? `<div class="muted" style="font-size:0.76rem; margin-top:6px;"><strong>Próximos 10 dias:</strong> ${h.proximasPartes10Dias.slice(0, 4).map((p) => `${p.parte} (${p.data})`).join(" · ")}</div>` : ""}
        </section>

        <section id="hoje-estrelas" class="card col-6">
            <div class="card-header"><div><span class="kicker">AL-NUJŪM AL-THĀBITA (CLIQUE PARA FICHA)</span><h2 class="serif-title">Estrelas Fixas Ativas Hoje</h2></div></div>
            <div class="card-scroll">
                ${(h.estrelasFixasHoje || []).length ? h.estrelasFixasHoje.map((ef, eIdx) => `
                <div class="aspect-row clickable" data-star-idx="${eIdx}" style="align-items:flex-start;">
                    <div><strong>${ef.planeta}</strong> ${ef.aspecto.toLowerCase()} <strong>★ ${ef.estrela}</strong> <span class="muted">(${ef.natureza})</span><div class="muted" style="font-size:0.76rem;">${ef.texto}</div></div>
                    <span class="pill ${ef.favoravel ? "pill-ok" : "pill-warn"}">${ef.orb}° ▸</span>
                </div>`).join("") : `<p class="muted">Nenhum contato estreito com estrelas de 1ª/2ª magnitude hoje.</p>`}
            </div>
        </section>

        <section class="card col-6">
            <div class="card-header"><div><span class="kicker">AL-AḤWĀL &amp; AL-QABŪL</span><h2 class="serif-title">Condições, Hayz &amp; Recepções no Céu</h2></div></div>
            <div class="card-scroll">
                ${(h.condicoesPlanetarias || []).map((cp) => `
                <div class="aspect-row" style="align-items:flex-start;">
                    <div><strong>${cp.nome}</strong> <span class="muted">(${cp.arabe}) · ${cp.formatado}</span><div class="muted" style="font-size:0.75rem;">${cp.orientacaoDesc}</div></div>
                    <div style="text-align:right;">${cp.tags.map((t) => `<span class="pill ${t.tipo === "ok" ? "pill-ok" : t.tipo === "warn" ? "pill-warn" : ""}">${t.label}</span>`).join("")}</div>
                </div>`).join("")}
                ${(h.recepcoesDia || []).length ? `<hr class="divider" /><span class="kicker">RECEPÇÕES &amp; REMEDIAÇÕES HOJE</span>${h.recepcoesDia.map((r) => `<div class="guide-note" style="margin-top:6px;"><strong>${r.tipo} — ${r.titulo}:</strong> ${r.texto}</div>`).join("")}` : ""}
            </div>
        </section>

        <section class="card col-6">
            <div class="card-header"><div><span class="kicker">DARAJAT AL-SHARAF</span><h2 class="serif-title">Graus Nobres (Exaltações)</h2></div></div>
            <div class="card-scroll">
                ${(h.grausNobres || []).map((gn) => `
                <div class="aspect-row" style="align-items:flex-start;">
                    <div><strong>${gn.planeta}</strong> <span class="muted">· ${gn.signoSharaf} ${gn.grauSharaf}°</span><div class="muted" style="font-size:0.76rem;">${gn.texto}</div></div>
                    <span class="pill ${gn.ativo ? "pill-ok" : ""}">${gn.ativo ? `ATIVO (${gn.distancia}°)` : `A ${gn.distancia}°`}</span>
                </div>`).join("")}
            </div>
        </section>

        <section class="card col-6">
            <div class="card-header">
                <div><span class="kicker">PRÓXIMOS 7 DIAS</span><h2 class="serif-title">A Semana pela Frente (Ingressos, Fases &amp; Estações)</h2></div>
                <button type="button" class="btn btn-sm btn-ghost" id="btn-hoje-dia-semana-card">Ver linha do tempo ▸</button>
            </div>
            <div class="card-scroll">
                ${(h.semanaPelaFrente || []).map((ev) => `<div class="aspect-row"><div><span class="pill">${ev.tipo}</span> <strong>${ev.titulo}</strong></div><span class="muted" style="font-size:0.78rem; white-space:nowrap;">${ev.data}</span></div>`).join("") || `<p class="muted">Sem grandes viradas nos próximos 7 dias.</p>`}
            </div>
        </section>

        <section class="card col-12">
            <div class="card-header"><div><span class="kicker">SĀʿĀT AL-KAWĀKIB</span><h2 class="serif-title">Horas Planetárias Completas (24h Locais)</h2></div></div>
            <div class="table-wrap card-scroll" style="max-height:340px;">
                <table class="data-table">
                    <thead><tr><th>Hora</th><th>Horário</th><th>Planeta</th><th>Anjo</th><th>Período</th><th>Foco Clássico</th></tr></thead>
                    <tbody>
                        ${hp.hours.map((hr) => `<tr style="${hr.active ? "background:var(--accent-soft); font-weight:700;" : ""}"><td>${hr.numero}ª</td><td>${hr.inicio} – ${hr.fim}</td><td>${hr.planeta} ${hr.active ? `<span class="pill pill-ok">AGORA</span>` : ""}</td><td>${hr.anjo}</td><td class="muted">${hr.periodo}</td><td class="muted">${hr.guiaHora}</td></tr>`).join("")}
                    </tbody>
                </table>
            </div>
        </section>`;
    applyCmsEdits(mapa.id);
    /* ----------------------------------------------------------------------
       ABA 3: ELEIÇÕES ASTROLÓGICAS (LAYOUT PROPORCIONAL & INTRODUÇÕES COMPLETAS)
       ---------------------------------------------------------------------- */
  } else if (State.activeTab === "eleicoes") {
    const agora = new Date();
    const hojeStr = agora.toISOString().slice(0, 16);
    const hojeDataStr = agora.toISOString().slice(0, 10);
    const ateDataStr = addMonthsToDateStr(agora, State.eleicoesIntervaloMeses);

    const subNavHtml = `${buildTabBannerCard("eleicoes", "Eleições Astrológicas")}
        ${window.GuiasAbasUI?.buildGuideHTML("eleicoes", { pdfTarget: "#main-content", pdfTitle: "Eleições Astrológicas" }) || ""}
        <section class="card col-12" style="padding:14px 20px;">
            <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px;">
                <div class="subtabs">
                    <button type="button" class="btn btn-sm ${State.eleicoesSubTab === "acontecimentos" ? "btn-primary" : "btn-ghost"}" data-el-subtab="acontecimentos">Acontecimentos (Waqāʾiʿ)</button>
                    <button type="button" class="btn btn-sm ${State.eleicoesSubTab === "planetas" ? "btn-primary" : "btn-ghost"}" data-el-subtab="planetas">Planetas (Kawākib)</button>
                    <button type="button" class="btn btn-sm ${State.eleicoesSubTab === "estrelas" ? "btn-primary" : "btn-ghost"}" data-el-subtab="estrelas">Estrelas Fixas (Nujūm)</button>
                    <button type="button" class="btn btn-sm ${State.eleicoesSubTab === "vertice" ? "btn-primary" : "btn-ghost"}" data-el-subtab="vertice">Ponto do Destino (Nuqṭat al-Qadar)</button>
                </div>
                <button type="button" class="btn btn-sm btn-ghost" id="btn-hoje-dia-semana">📅 O Dia e a Semana pela Frente</button>
            </div>
        </section>`;

    if (State.eleicoesSubTab === "acontecimentos") {
      elContent.innerHTML = `
            ${subNavHtml}
            <section class="card col-12">
                <div class="guide-note module-intro-box" style="margin:0 !important;">
                    <strong>Eleições de Acontecimentos (al-Ikhtiyārāt — Sahl ibn Bishr &amp; Doroteu de Sidon):</strong>
                    Seleciona o instante mais fértil para iniciar uma ação concreta (negócios, contratos, casamento, entrevistas, viagens ou procedimentos), cruzando Ascendente, casa do propósito, Mansão Lunar, Hora Planetária e a ponte com o seu Mapa Natal.
                </div>
            </section>
            <section class="card col-7">
                <div class="card-header"><div><span class="kicker">IKHTIYĀRĀT · 16 PROPÓSITOS</span><h2 class="serif-title">Buscar Melhores Momentos</h2></div></div>
                <div class="form-grid">
                    <div class="field field-full"><label for="el-proposito">Propósito</label>
                        <select id="el-proposito">
                            <optgroup label="Matrimônio &amp; Afeto"><option value="noivado">Noivado / Compromisso</option><option value="casamento">Casamento</option><option value="romance">Encontro Romântico</option><option value="amizade">Amizades e Alianças</option></optgroup>
                            <optgroup label="Negócios &amp; Finanças"><option value="negocio" selected>Lançar Negócio ou Produto</option><option value="financas">Investimentos e Finanças</option><option value="negociacao">Negociações e Disputas</option></optgroup>
                            <optgroup label="Legal &amp; Contratos"><option value="contrato">Firma de Contratos</option><option value="acao_judicial">Causas Judiciais</option><option value="audiencia">Audiências</option></optgroup>
                            <optgroup label="Autoridade &amp; Trabalho"><option value="autoridade">Autoridade e Aprovação</option><option value="emprego">Emprego e Currículos</option><option value="entrevista">Entrevistas e Reuniões</option></optgroup>
                            <optgroup label="Viagens, Saúde &amp; Imóveis"><option value="viagem">Viagens</option><option value="saude">Saúde e Procedimentos</option><option value="imoveis">Imóveis</option></optgroup>
                        </select>
                    </div>
                    <div class="field field-full"><label>Intervalo rápido</label>
                        <div style="display:flex; gap:8px; flex-wrap:wrap;">
                            <button type="button" class="btn btn-sm ${State.eleicoesIntervaloMeses === 1 ? "btn-primary" : "btn-ghost"}" data-el-meses="1">1 mês</button>
                            <button type="button" class="btn btn-sm ${State.eleicoesIntervaloMeses === 3 ? "btn-primary" : "btn-ghost"}" data-el-meses="3">3 meses</button>
                            <button type="button" class="btn btn-sm ${State.eleicoesIntervaloMeses === 6 ? "btn-primary" : "btn-ghost"}" data-el-meses="6">6 meses</button>
                        </div>
                    </div>
                    <div class="field"><label for="el-de">De</label><input type="date" id="el-de" value="${hojeDataStr}" /></div>
                    <div class="field"><label for="el-ate">Até</label><input type="date" id="el-ate" value="${ateDataStr}" /></div>
                    <div class="field field-full"><label for="el-ordenar">Ordenar por</label><select id="el-ordenar"><option value="proximo" ${State.eleicoesOrdenarPor === "proximo" ? "selected" : ""}>Mais próximo</option><option value="qualidade" ${State.eleicoesOrdenarPor === "qualidade" ? "selected" : ""}>Melhor qualidade</option></select></div>
                    <div class="field field-full"><button type="button" class="btn btn-primary" id="btn-buscar-eleicoes">🔍 Buscar melhores momentos</button></div>
                </div>
            </section>
            <section class="card col-5">
                <div class="card-header"><div><span class="kicker">DIAGNÓSTICO PONTUAL</span><h2 class="serif-title">Avaliar Momento Específico</h2></div></div>
                <p class="muted" style="font-size:0.82rem; margin-bottom:10px;">Já tem uma data e hora marcadas? Avalie a pontuação clássica desse instante exato para o propósito selecionado ao lado.</p>
                <div class="form-grid">
                    <div class="field field-full"><label for="el-data-especifica">Data e hora</label><input type="datetime-local" id="el-data-especifica" value="${hojeStr}" /></div>
                    <div class="field field-full"><button type="button" class="btn btn-ghost" id="btn-avaliar-especifico">⚖ Avaliar momento específico</button></div>
                </div>
                <div id="el-resultado-especifico" style="margin-top:14px;"></div>
            </section>
            <section class="card col-12">
                <div class="card-header"><div><span class="kicker">RESULTADOS DA BUSCA (CLIQUE PARA RODA DUPLA &amp; KAMEA)</span><h2 class="serif-title">Janelas Eletivas Qualificadas</h2></div></div>
                <div id="el-resultados-busca"><p class="muted">Configure o propósito e o intervalo acima e clique em <strong>Buscar melhores momentos</strong>.</p></div>
            </section>`;
      if (State.eleicoesResultados.length && State.eleicoesResultados[0]?.modo === "acontecimento") renderResultadosEleicoes(State.eleicoesResultados);

    } else if (State.eleicoesSubTab === "planetas") {
      const fimMes = addMonthsToDateStr(agora, 1);
      elContent.innerHTML = `
            ${subNavHtml}
            <section class="card col-12">
                <div class="card-header"><div><span class="kicker">KAWĀKIB · CRUZAMENTOS ANGULARES EXATOS</span><h2 class="serif-title">Eleições Planetárias — Filtros de Busca</h2></div></div>
                <div class="guide-note module-intro-box">
                    <strong>Eleições Planetárias (al-Ikhtiyārāt al-Kawākib):</strong> Calcula o minuto exato em que cada planeta clássico selecionado nasce (ASC) ou culmina (MC), cruzando dignidade essencial, casa, fase lunar, mansão e ponte com o seu mapa natal.
                </div>
                <div class="form-grid form-grid-4">
                    <div class="field field-full"><label>Planetas</label><div class="checks-inline" id="el-planetas-checks">${PLANETAS_LISTA.map((p) => `<label><input type="checkbox" value="${p}" checked /> ${p}</label>`).join("")}</div></div>
                    <div class="field"><label for="elp-fase">Fase da Lua</label><select id="elp-fase"><option value="qualquer">Qualquer</option><option value="crescente">Crescente</option><option value="minguante">Minguante</option></select></div>
                    <div class="field"><label for="elp-mov">Movimento Lunar</label><select id="elp-mov"><option value="qualquer">Qualquer</option><option value="aplicando">Aplicando</option><option value="separando">Separando</option></select></div>
                    <div class="field"><label for="elp-angulo">Ângulo</label><select id="elp-angulo"><option value="qualquer">ASC ou MC</option><option value="asc">ASC</option><option value="mc">MC</option></select></div>
                    <div class="field"><label for="elp-dignidade">Dignidade</label><select id="elp-dignidade"><option value="qualquer">Qualquer</option><option value="domicilio">Domicílio</option><option value="exaltacao">Exaltação</option><option value="dom_ou_exalt">Dom. ou Exalt.</option></select></div>
                    <div class="field"><label for="elp-casa">Casa</label><select id="elp-casa"><option value="qualquer">Qualquer</option>${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">Casa ${i + 1}</option>`).join("")}</select></div>
                    <div class="field"><label for="elp-mansao">Mansão</label><select id="elp-mansao"><option value="qualquer">Qualquer</option>${Array.from({ length: 28 }, (_, i) => `<option value="${i + 1}">Mansão #${i + 1}</option>`).join("")}</select></div>
                    <div class="field"><label for="elp-de">De</label><input type="date" id="elp-de" value="${hojeDataStr}" /></div>
                    <div class="field"><label for="elp-ate">Até</label><input type="date" id="elp-ate" value="${fimMes}" /></div>
                    <div class="field"><label for="elp-ordenar">Ordenar</label><select id="elp-ordenar"><option value="proximo">Mais próximo</option><option value="qualidade">Melhor pontuação</option></select></div>
                    <div class="field" style="justify-content:flex-end;"><button type="button" class="btn btn-primary" id="btn-buscar-el-planetas">🔍 Buscar eleições planetárias</button></div>
                </div>
            </section>
            <section class="card col-12">
                <div class="card-header"><div><span class="kicker">RESULTADOS (CLIQUE PARA DETALHES, RODA DUPLA &amp; KAMEA)</span><h2 class="serif-title">Janelas, Roda Dupla &amp; Kameas</h2></div></div>
                <div id="el-planetas-resultados"><p class="muted">Configure os filtros acima e clique em <strong>Buscar eleições planetárias</strong>.</p></div>
            </section>`;

    } else if (State.eleicoesSubTab === "estrelas") {
      const fimMes = addMonthsToDateStr(agora, 1);
      elContent.innerHTML = `
            ${subNavHtml}
            <section class="card col-12">
                <div class="card-header">
                    <div><span class="kicker">AL-NUJŪM · 35 ESTRELAS CLÁSSICAS &amp; BEHENIANAS</span><h2 class="serif-title">Eleições Estelares — Filtros de Busca</h2></div>
                    <div style="display:flex; gap:6px;"><button type="button" class="btn btn-sm btn-ghost" id="btn-el-est-todas">Marcar todas</button><button type="button" class="btn btn-sm btn-ghost" id="btn-el-est-nenhuma">Limpar</button></div>
                </div>
                <div class="guide-note module-intro-box">
                    <strong>Estrelas Fixas Clássicas &amp; Behenianas (al-Nujūm):</strong> Encontra o minuto preciso em que cada estrela selecionada nasce no horizonte (ASC) ou culmina no Meio do Céu (MC), avaliando aspecto lunar, mansão e ressonância com seu mapa natal.
                </div>
                <div class="form-grid form-grid-4">
                    <div class="field field-full"><label>Estrelas</label><div class="checks-inline" id="el-estrelas-checks">${ESTRELAS_ELETIVAS_LISTA.map((s) => `<label><input type="checkbox" value="${s}" checked /> ${s}</label>`).join("")}</div></div>
                    <div class="field"><label for="ele-fase">Fase da Lua</label><select id="ele-fase"><option value="qualquer">Qualquer</option><option value="crescente">Crescente</option><option value="minguante">Minguante</option></select></div>
                    <div class="field"><label for="ele-mov">Movimento Lunar</label><select id="ele-mov"><option value="qualquer">Qualquer</option><option value="aplicando">Aplicando à Estrela</option><option value="separando">Sem aplicação</option></select></div>
                    <div class="field"><label for="ele-angulo">Ângulo</label><select id="ele-angulo"><option value="qualquer">ASC ou MC</option><option value="asc">ASC</option><option value="mc">MC</option></select></div>
                    <div class="field"><label for="ele-mansao">Mansão</label><select id="ele-mansao"><option value="qualquer">Qualquer</option>${Array.from({ length: 28 }, (_, i) => `<option value="${i + 1}">Mansão #${i + 1}</option>`).join("")}</select></div>
                    <div class="field"><label for="ele-de">De</label><input type="date" id="ele-de" value="${hojeDataStr}" /></div>
                    <div class="field"><label for="ele-ate">Até</label><input type="date" id="ele-ate" value="${fimMes}" /></div>
                    <div class="field"><label for="ele-ordenar">Ordenar</label><select id="ele-ordenar"><option value="proximo">Mais próximo</option><option value="qualidade">Melhor pontuação</option></select></div>
                    <div class="field" style="justify-content:flex-end;"><button type="button" class="btn btn-primary" id="btn-buscar-el-estrelas">🔍 Buscar janelas estelares</button></div>
                </div>
            </section>
            <section class="card col-12">
                <div class="card-header"><div><span class="kicker">RESULTADOS (CLIQUE PARA DETALHES, SIGILO &amp; RODA DUPLA)</span><h2 class="serif-title">Momentos Estelares Qualificados</h2></div></div>
                <div id="el-estrelas-resultados"><p class="muted">Selecione as estrelas e o período acima e clique em <strong>Buscar janelas estelares</strong>.</p></div>
            </section>`;

    } else if (State.eleicoesSubTab === "vertice") {
      const fim90 = addMonthsToDateStr(agora, 3);
      const vtx = State.calculoAtivo?.angulos?.vertex;
      const avtx = State.calculoAtivo?.angulos?.antivertex;
      elContent.innerHTML = `
            ${subNavHtml}
            <section class="card col-12">
                <div class="card-header"><div><span class="kicker">NUQṬAT AL-QADAR · PONTO DO DESTINO</span><h2 class="serif-title">Trânsitos &amp; Cruzamentos ao Vértice</h2></div></div>
                <div class="guide-note module-intro-box">
                    <strong>Ponto do Destino — Vértice (recurso geométrico auxiliar):</strong> Calcula os 2 cruzamentos diários exatos do ASC/MC sobre o Vértice natal (${vtx ? vtx.formatado : "—"}) e mapeia sem duplicações todas as conjunções ao Vértice e oposições ao Antivértice (${avtx ? avtx.formatado : "—"}).
                </div>
                <div class="form-grid form-grid-3" style="align-items:end;">
                    <div class="field"><label for="vtx-de">De</label><input type="date" id="vtx-de" value="${hojeDataStr}" /></div>
                    <div class="field"><label for="vtx-ate">Até</label><input type="date" id="vtx-ate" value="${fim90}" /></div>
                    <div class="field"><button type="button" class="btn btn-primary" id="btn-buscar-vertice">🔍 Buscar trânsitos ao Vértice</button></div>
                </div>
            </section>
            <section class="card col-12">
                <div class="card-header"><div><span class="kicker">ATIVAÇÕES EXATAS (CLIQUE PARA DETALHES &amp; DURAÇÃO)</span><h2 class="serif-title">Cruzamentos &amp; Janelas Destinadas</h2></div></div>
                <div id="el-vertice-resultados"><p class="muted">Clique em <strong>Buscar trânsitos ao Vértice</strong> acima para mapear os cruzamentos diários e passagens planetárias.</p></div>
            </section>`;
    }
    applyCmsEdits(mapa.id);

    /* ----------------------------------------------------------------------
       ABA 4: PREVISÕES ASTROLÓGICAS INTEGRADAS
       ---------------------------------------------------------------------- */
  } else if (State.activeTab === "previsoes") {
    const pv = State.previsoesAtivo;
    if (!pv) {
      elContent.innerHTML = `
                ${buildTabBannerCard("previsoes", "Previsões Astrológicas")}
                ${window.GuiasAbasUI?.buildGuideHTML("previsoes") || ""}
                <section class="card col-12"><p class="muted">Calculando relógios preditivos...</p></section>
                <div id="previsoes-avancadas-host" style="display:contents;"></div>`;
      applyCmsEdits(mapa.id);
      window.PrevisoesAvancadasUI?.mount(document.getElementById("previsoes-avancadas-host"), mapa.id, State.dataPrevisoes);
      return;
    }
    const { firdaria: f, direcoesPrimarias: dir, profeccoes: pr, revolucaoSolar: sr, retornosPlanetarios: ret, sintesePreditiva: sin } = pv;

    elContent.innerHTML = `
        ${buildTabBannerCard("previsoes", "Previsões Astrológicas")}
        ${window.GuiasAbasUI?.buildGuideHTML("previsoes") || ""}
        <section class="card col-12" style="gap:12px;">
            <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:14px;">
                <div>
                    <span class="kicker">TAḤĀWĪL SINĪ AL-MAWĀLĪD · RELÓGIOS PREDITIVOS INTEGRADOS</span>
                    <h2 class="serif-title">Previsões Astrológicas — Passado, Presente &amp; Futuro</h2>
                    <p class="muted">Consultando data <strong>${fmtDataBR(State.dataPrevisoes)}</strong> (Idade: <strong>${pr.idadeAtual} anos</strong> · Seita ${f.seita})</p>
                </div>
                <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center;">
                    <button type="button" class="btn btn-sm btn-ghost" data-prev-shift="-5">−5a</button>
                    <button type="button" class="btn btn-sm btn-ghost" data-prev-shift="-1">−1a</button>
                    <input type="date" id="input-data-previsoes" value="${State.dataPrevisoes}" style="background:var(--bg-elevated); color:var(--text-primary); border:1px solid var(--border); border-radius:9px; padding:6px 10px; font-size:0.84rem;" />
                    <button type="button" class="btn btn-sm btn-primary" id="btn-atualizar-previsoes">Ir</button>
                    <button type="button" class="btn btn-sm btn-ghost" id="btn-hoje-previsoes">Hoje</button>
                    <button type="button" class="btn btn-sm btn-ghost" data-prev-shift="1">+1a</button>
                    <button type="button" class="btn btn-sm btn-ghost" data-prev-shift="5">+5a</button>
                </div>
            </div>
            <!-- HIERARQUIA VISUAL DOS SENHORES DO TEMPO (MACRO -> MESO -> MICRO) -->
            <div class="qe-grid-3" style="margin-top:2px;">
                <div class="qe-card" style="background:var(--bg-elevated); border-left:3.5px solid #8b5cf6;">
                    <span class="kicker">1. MACRO · CAPÍTULO DE ANOS</span>
                    <strong style="display:block; margin-top:3px;">Firdaria: ${f.ativo.planeta}${f.subAtivo ? ` / ${f.subAtivo.subRegente}` : ""}</strong>
                    <div class="muted" style="font-size:0.75rem; margin-top:2px;">Define o grande pano de fundo (${f.ativo.inicio} – ${f.ativo.fim}).</div>
                </div>
                <div class="qe-card" style="background:var(--bg-elevated); border-left:3.5px solid var(--accent);">
                    <span class="kicker">2. MESO · TEMA DO ANO</span>
                    <strong style="display:block; margin-top:3px;">Profecção C.${pr.atual.casa} (${pr.atual.senhorAno}) · Divisor ${dir.divisor}</strong>
                    <div class="muted" style="font-size:0.75rem; margin-top:2px;">Revolução Solar ${sr.ano}: ASC na Casa ${sr.ascSRNaCasaNatal} natal.</div>
                </div>
                <div class="qe-card" style="background:var(--bg-elevated); border-left:3.5px solid var(--success);">
                    <span class="kicker">3. MICRO · GATILHOS DO MÊS</span>
                    <strong style="display:block; margin-top:3px;">Mês: ${pr.mensais.find((m) => m.ativo)?.signo || pr.atual.signo} (${pr.mensais.find((m) => m.ativo)?.regente || pr.atual.senhorAno})</strong>
                    <div class="muted" style="font-size:0.75rem; margin-top:2px;">Ativa o que já foi prometido nos níveis Macro e Meso.</div>
                </div>
            </div>

            <div class="guide-note module-intro-box" style="margin:0 !important;">
                <strong>Síntese Integrada (Regra da Repetição):</strong> ${sin.resumoIntegrado}
                ${sin.convergenciasPlanetarias.length ? `<div style="margin-top:8px;">${sin.convergenciasPlanetarias.map((cv) => `<span class="pill pill-ok">★ ${cv.planeta}: ${cv.fontes.join(" + ")}</span>`).join("")}</div>` : ""}
                <div style="margin-top:6px;">${sin.convergenciasCasas.map((ch) => `<span class="pill ${ch.destaque ? "pill-ok" : ""}">Casa ${ch.casa} (${ch.fontes.join(" + ")})</span>`).join("")}</div>
            </div>

            <div class="subtabs" style="margin-top:4px; padding-top:10px; border-top:1px solid var(--border);">
                <button type="button" class="btn btn-sm ${State.previsoesSubTab === "visao" ? "btn-primary" : "btn-ghost"}" data-prev-subtab="visao">🧭 Visão Geral &amp; Síntese</button>
                <button type="button" class="btn btn-sm ${State.previsoesSubTab === "anual" ? "btn-primary" : "btn-ghost"}" data-prev-subtab="anual">📅 Anual &amp; Mensal (RS · RL · 12 Meses)</button>
                <button type="button" class="btn btn-sm ${State.previsoesSubTab === "ciclos" ? "btn-primary" : "btn-ghost"}" data-prev-subtab="ciclos">🪐 Grandes Ciclos (Firdaria · ZR · Retornos)</button>
                <button type="button" class="btn btn-sm ${State.previsoesSubTab === "direcoes" ? "btn-primary" : "btn-ghost"}" data-prev-subtab="direcoes">📐 Direções &amp; Lotes (Tasyīr · Avançadas)</button>
            </div>
        </section>

        <!-- FIRDARIA: SELETOR ABŪ MAʿSHAR × BONATTI + CICLO VIGENTE + LINHA DO TEMPO COMPLETA -->
        <section class="card col-12" style="${State.previsoesSubTab === "ciclos" ? "" : "display:none;"}">
            <div class="card-header">
                <div><span class="kicker">FARDĀRĀT · CICLO ${f.ciclo} (75 ANOS)</span><h2 class="serif-title">Firdaria &amp; Todas as Subfirdarias</h2></div>
                <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                    <label for="select-firdaria-nodos" class="muted" style="font-size:0.78rem; font-weight:600;">Nodos (Noturna):</label>
                    <select id="select-firdaria-nodos" style="background:var(--bg-elevated); color:var(--text-primary); border:1px solid var(--border); border-radius:8px; padding:5px 9px; font-size:0.8rem;">
                        <option value="abumashar" ${State.firdariaNocturna === "abumashar" ? "selected" : ""}>Abū Maʿshar (ao final · 70–75a)</option>
                        <option value="bonatti" ${State.firdariaNocturna === "bonatti" ? "selected" : ""}>Bonatti (após Marte · 39–44a)</option>
                    </select>
                    <span class="pill pill-ok">${f.ativo.planeta}${f.subAtivo ? ` / ${f.subAtivo.subRegente}` : ""}</span>
                </div>
            </div>
            <div class="guide-note module-intro-box">${f.explicacaoTecnica}</div>

            <div class="qe-card" style="background:var(--bg-elevated); border-color:var(--accent); border-left:4px solid var(--accent); margin-bottom:14px;">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:6px;">
                    <h4 style="margin:0; font-size:1rem; color:var(--accent-strong);">Ciclo Vigente — ${f.ativo.planeta}${f.subAtivo ? ` / ${f.subAtivo.subRegente}` : ""}</h4>
                    <span class="pill pill-ok">${f.ativo.inicio} a ${f.ativo.fim}${f.ativo.idadeFaixa ? ` · ${f.ativo.idadeFaixa}` : ""}</span>
                </div>
                <p style="color:var(--text-primary); line-height:1.62; margin:0;">${f.leituraAtual}</p>
                ${f.subAtivo ? `
                    <div style="margin-top:10px; padding-top:10px; border-top:1px dashed var(--border);">
                        <strong style="color:var(--text-primary); font-size:0.86rem;">Subfirdaria Atual (${f.subAtivo.regente} / ${f.subAtivo.subRegente} · ${f.subAtivo.inicio} a ${f.subAtivo.fim}):</strong>
                        <p style="color:var(--text-primary); line-height:1.58; margin-top:4px;">${f.subAtivo.leitura}</p>
                    </div>` : ""}
            </div>

            <div class="interp-list">
                ${f.periodos.map((p) => `
                <details class="interp-item" ${p.ativo ? "open" : ""}>
                    <summary style="cursor:pointer; display:flex; justify-content:space-between; align-items:center; gap:8px; list-style:none;">
                        <span><strong>${p.planeta}</strong> (${p.anos} anos · ${p.inicio} – ${p.fim} · idades ${p.idadeInicio}–${p.idadeFim})</span>
                        <span class="pill ${p.ativo ? "pill-ok" : ""}">${p.status.toUpperCase()} ${p.subperiodos.length ? "▾" : ""}</span>
                    </summary>
                    <p style="margin-top:6px;">${p.leitura}</p>
                    ${p.subperiodos.length ? `<div class="table-wrap" style="margin-top:8px;"><table class="data-table"><thead><tr><th>Sub-regente</th><th>Período</th><th>Status</th><th>Leitura Natal</th></tr></thead><tbody>${p.subperiodos.map((sp) => `<tr style="${sp.ativo ? "background:var(--accent-soft); font-weight:700;" : ""}"><td>${sp.regente} / <strong>${sp.subRegente}</strong></td><td style="white-space:nowrap;">${sp.inicio} – ${sp.fim}</td><td>${sp.status}</td><td>${sp.leitura}</td></tr>`).join("")}</tbody></table></div>` : ""}
                </details>`).join("")}
            </div>
        </section>

        <section class="card col-12" style="${State.previsoesSubTab === "direcoes" ? "" : "display:none;"}">
            <div class="card-header"><div><span class="kicker">TASYĪR &amp; AL-QĀSIM</span><h2 class="serif-title">Direções Primárias &amp; Divisor</h2></div><span class="pill pill-ok">Divisor: ${dir.divisor}</span></div>
            <div class="angles-grid" style="margin-bottom:10px;">
                <div class="angle-box"><span class="kicker">ASC Dirigido</span><strong>${dir.ascDirigido}</strong></div>
                <div class="angle-box"><span class="kicker">MC Dirigido</span><strong>${dir.mcDirigido}</strong></div>
            </div>
            <p style="font-size:0.85rem; line-height:1.58;">${dir.leituraAtual}</p>
            <hr class="divider" />
            <h3 class="qe-heading">Contatos Dirigidos (−3 a +5 anos)</h3>
            <div class="card-scroll" style="flex:1; max-height:420px; min-height:220px;">
                ${dir.eventos.map((ev) => `<div class="aspect-row" style="align-items:flex-start;"><div><strong>${ev.ponto}</strong> ${ev.aspecto} <strong>${ev.planeta}</strong><div class="muted" style="font-size:0.76rem;">${ev.texto}</div></div><span class="pill ${ev.status === "ativo" ? "pill-ok" : ""}">${ev.dataAprox} (${ev.idade}a)</span></div>`).join("") || `<p class="muted">Nenhum contato exato nesta janela.</p>`}
            </div>
        </section>

        <section class="card col-6" style="${State.previsoesSubTab === "anual" ? "" : "display:none;"}">
            <div class="card-header"><div><span class="kicker">AL-INTIHĀʾ</span><h2 class="serif-title">Profecção Anual (${pr.idadeAtual} anos)</h2></div><span class="pill pill-ok">Casa ${pr.atual.casa} · ${pr.atual.signo}</span></div>
            <div class="stat-hero">${pr.atual.senhorAno}</div>
            <p class="muted" style="margin-top:4px;"><strong>Vigência:</strong> ${pr.atual.inicio} a ${pr.atual.fim}</p>
            <p style="font-size:0.85rem; margin-top:6px; line-height:1.58;">${pr.atual.leitura}</p>
            <hr class="divider" />
            <div class="table-wrap">
                <table class="data-table">
                    <thead><tr><th>Idade</th><th>Período</th><th>Casa / Signo</th><th>Senhor</th></tr></thead>
                    <tbody>
                        ${[...pr.anosPassados, pr.atual, ...pr.proximosAnos].map((y) => `<tr style="${y.status === "ativo" ? "background:var(--accent-soft); font-weight:700;" : ""}"><td>${y.idade}a</td><td style="white-space:nowrap;">${y.inicio.slice(6)}–${y.fim.slice(6)}</td><td>Casa ${y.casa} (${y.signo})</td><td>${y.senhorAno} (C.${y.senhorAnoCasa})</td></tr>`).join("")}
                    </tbody>
                </table>
            </div>
        </section>

        <section class="card col-6" style="${State.previsoesSubTab === "anual" ? "" : "display:none;"}">
            <div class="card-header"><div><span class="kicker">TAḤWĪL AL-SANA</span><h2 class="serif-title">Revolução Solar (${sr.ano})</h2></div><span class="pill">Seita ${sr.seitaSR}</span></div>
            <p style="font-size:0.86rem;"><strong>Retorno:</strong> ${sr.dataFormatada} · <strong>ASC:</strong> ${sr.ascendenteSR} (Casa ${sr.ascSRNaCasaNatal} natal) · <strong>MC:</strong> ${sr.mcSR || "—"}</p>
            <div class="guide-note module-intro-box" style="margin-top:10px !important;">${sr.sinteseIntegrada}</div>
            <div class="table-wrap card-scroll" style="flex:1; max-height:420px;">
                <table class="data-table">
                    <thead><tr><th>Planeta</th><th>Posição SR</th><th>Casa SR / Natal</th><th>Dignidades</th></tr></thead>
                    <tbody>${(sr.planetasSR || []).map((p) => `<tr><td><strong>${p.nome}</strong></td><td style="white-space:nowrap;">${p.formatado}${p.retrograde ? " ℞" : ""}</td><td>C.${p.casaSR} / C.${p.casaNoNatal}</td><td>${p.dignidades}</td></tr>`).join("")}</tbody>
                </table>
            </div>
        </section>

        <!-- PROFECÇÕES MENSAIS & RETORNOS PLANETÁRIOS (REFORMULADO E CONTEXTUALIZADO) -->
        <section class="card col-12" style="${State.previsoesSubTab === "anual" || State.previsoesSubTab === "ciclos" ? "" : "display:none;"}">
            <div class="card-header">
                <div>
                    <span class="kicker">GATILHOS MENSAIS &amp; CICLOS SUPERIORES</span>
                    <h2 class="serif-title">Profecções Mensais &amp; Retornos Planetários</h2>
                </div>
            </div>
            <p class="muted" style="font-size:0.81rem; margin-bottom:10px;">
                A Profecção Mensal avança 1 signo a cada 30 dias a partir do aniversário, indicando em quais meses o tema do ano ganha gatilho prático. Abaixo, os grandes retornos de Saturno e Júpiter contextualizam os marcos de maturidade e expansão.
            </p>
            <div class="table-wrap card-scroll" style="max-height:225px;">
                <table class="data-table">
                    <thead><tr><th>Mês</th><th>Início</th><th>Casa</th><th>Signo (Regente)</th></tr></thead>
                    <tbody>${pr.mensais.map((m) => `<tr style="${m.ativo ? "background:var(--accent-soft); font-weight:700;" : ""}"><td>${m.mesNumero}º${m.ativo ? " ★" : ""}</td><td style="white-space:nowrap;">${m.inicio}</td><td>Casa ${m.casa}</td><td>${m.signo} (${m.regente})</td></tr>`).join("")}</tbody>
                </table>
            </div>

            <hr class="divider" />
            <h3 class="qe-heading" style="margin-top:0;">Retornos dos Planetas Superiores (Saturno &amp; Júpiter)</h3>
            ${ret.explicacaoTecnica ? `<p class="muted" style="font-size:0.8rem; margin-bottom:10px;">${ret.explicacaoTecnica}</p>` : ""}

            <div class="returns-stack">
                <div class="return-card">
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
                        <strong>♄ Retornos de Saturno (~29,5 anos)</strong>
                        <span class="pill">${ret.saturno.natal}</span>
                    </div>
                    <p style="font-size:0.81rem; margin-top:5px; color:var(--text-primary); line-height:1.52;">${ret.saturno.notaSeita || ret.saturno.leitura || "Consolida responsabilidades, estrutura de carreira e maturidade prática na casa natal ocupada por Saturno."}</p>
                    <div class="return-cycles-list">
                        ${(ret.saturno.retornos || []).map((r) => `
                            <div class="return-cycle-item">
                                <span class="pill pill-ok">${r.ciclo.split(" ")[0]} · ~${r.dataAprox}</span>
                                <span class="muted" style="font-size:0.77rem;">${r.descricao || ""}</span>
                            </div>`).join("")}
                    </div>
                </div>

                <div class="return-card">
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
                        <strong>♃ Retornos de Júpiter (~12 anos)</strong>
                        <span class="pill pill-ok">${ret.jupiter.natal}</span>
                    </div>
                    <p style="font-size:0.81rem; margin-top:5px; color:var(--text-primary); line-height:1.52;">${ret.jupiter.leitura || ret.jupiter.notaSeita || "Renova ciclos de crescimento, proteção, estudos elevados e abertura de portas na casa natal de Júpiter."}</p>
                    <div style="display:flex; flex-wrap:wrap; gap:6px; margin-top:7px;">
                        ${(ret.jupiter.retornos || []).slice(0, 6).map((r) => `<span class="pill">${r.ciclo.split(" ")[0]} · ~${r.dataAprox}${r.idadeAprox ? ` (${r.idadeAprox}a)` : ""}</span>`).join("")}
                    </div>
                </div>
            </div>
        </section>

        <section class="card col-12" id="sec-prev-12meses" style="${State.previsoesSubTab === "anual" ? "" : "display:none;"}">
            <div class="card-header">
                <div>
                    <span class="kicker">CALENDÁRIO MENSAL DE TRÂNSITOS &amp; PROFECÇÕES</span>
                    <h2 class="serif-title">Trânsitos e Profecções Mensais — Próximos 12 Meses</h2>
                </div>
                <button type="button" class="btn btn-sm btn-ghost" id="btn-prev-tr-reset">Restaurar Filtro</button>
            </div>

            <details class="interp-item" style="margin-bottom:12px;">
                <summary style="cursor:pointer; font-weight:600; font-size:0.84rem;">⚙ Escolher Planetas, Lotes e Pontos exibidos nos 12 Meses ▾</summary>
                <div class="form-grid" style="margin-top:10px;">
                    <div class="field field-full">
                        <label>Planetas / Nodos em Trânsito</label>
                        <div class="checks-inline" id="prev-tr-bodies">
                            ${["Saturno", "Júpiter", "Marte", "Sol", "Vênus", "Mercúrio", "Nodo Norte", "Nodo Sul"].map((p) => `
                            <label><input type="checkbox" class="chk-prev-tr-body" value="${p}" ${(State.prevTransitsFilter.planetasTransito || []).includes(p) ? "checked" : ""} /> ${p}</label>`).join("")}
                        </div>
                    </div>
                    <div class="field field-full">
                        <label>Pontos Natais &amp; Lotes Ativados (entenda a relevância antes de filtrar)</label>
                        <div class="guide-note" style="margin:4px 0 8px; padding:8px 10px; font-size:0.76rem; line-height:1.45;">
                            <strong>• Alta relevância:</strong> <em>Planetas Natais</em>, <em>Lua</em> e <em>Ângulos (ASC/DSC/MC)</em> — produzem eventos concretos e visíveis, sobretudo quando tocados por Cronocratores ou planetas lentos.<br />
                            <strong>• Relevância temática (Afeto):</strong> <em>Lotes de Casamento/Núpcias</em> (compromisso formal) e <em>Lotes de Romance/Eros</em> (paquera, encontros e reaproximação).<br />
                            <strong>• Relevância sutil (Complementar):</strong> <em>Dodecatemórias</em> — indicam nuances discretas de bastidores; útil manter ativo quando quiser rastrear detalhes finos.
                        </div>
                        <div class="checks-inline" id="prev-tr-targets">
                            ${[
        ["planetas", "Planetas Natais (Sol–Saturno)"],
        ["lua", "Lua Natal"],
        ["angulos", "Ângulos (ASC / DSC / MC)"],
        ["lotes_casamento", "Lotes de Casamento & Núpcias"],
        ["lotes_romance", "Lotes de Encontro, Amor & Eros"],
        ["dodecatemorias", "Dodecatemórias (Casa 7 / Vênus)"]
      ].map(([val, lbl]) => `
                            <label><input type="checkbox" class="chk-prev-tr-target" value="${val}" ${(State.prevTransitsFilter.alvos || []).includes(val) ? "checked" : ""} /> ${lbl}</label>`).join("")}
                        </div>
                    </div>
                    <div class="field">
                        <label style="display:flex; align-items:center; gap:6px; cursor:pointer;">
                            <input type="checkbox" id="prev-tr-only-crono" ${State.prevTransitsFilter.apenasCronocratores ? "checked" : ""} />
                            Exibir apenas Cronocratores
                        </label>
                    </div>
                    <div class="field">
                        <label for="prev-tr-max">Máximo por mês</label>
                        <select id="prev-tr-max">
                            <option value="4" ${Number(State.prevTransitsFilter.maxPorMes) === 4 ? "selected" : ""}>Até 4 por mês</option>
                            <option value="6" ${Number(State.prevTransitsFilter.maxPorMes) === 6 ? "selected" : ""}>Até 6 por mês</option>
                            <option value="10" ${Number(State.prevTransitsFilter.maxPorMes) === 10 ? "selected" : ""}>Até 10 por mês</option>
                            <option value="0" ${Number(State.prevTransitsFilter.maxPorMes) === 0 ? "selected" : ""}>Todos sem limite</option>
                        </select>
                    </div>
                </div>
            </details>

            <div class="qe-grid-3">
                ${(pv.proximos12Meses || State.calculoAtivo?.proximos12Meses || []).map((m) => {
        const listaMes = filterMonthAspectsForPrevisoes(m);
        return `
                <div class="guide-note" style="margin:0; padding:14px; background:var(--bg-elevated); border-radius:10px; color:var(--text-primary); display:flex; flex-direction:column; justify-content:space-between;">
                    <div>
                        <div style="display:flex; justify-content:space-between; align-items:baseline; gap:8px; border-bottom:1px solid var(--border); padding-bottom:6px; margin-bottom:6px;">
                            <strong style="color:var(--accent-strong);">${m.rotuloMes}</strong>
                            <span class="pill">${m.etiqueta}</span>
                        </div>
                        <div class="muted" style="font-size:0.78rem; margin-bottom:8px;">${m.cabecalhoCurto}</div>
                        <p style="margin:0 0 8px; font-size:0.85rem; line-height:1.55;">${m.resumo}</p>
                        <ul style="margin:0 0 10px; padding-left:16px; font-size:0.82rem; line-height:1.48;">
                            ${listaMes.length ? listaMes.map((a) => `
                            <li style="margin-bottom:5px;">
                                <strong>${a.transito} ${a.glyph} ${a.natal} natal</strong> · ${a.aspecto}, ${a.faixa}${a.cronocratorTag ? ` <em style="color:var(--accent-strong); font-weight:600;">${a.cronocratorTag}</em>` : ""} — ${a.texto}
                            </li>`).join("") : `<li class="muted">Nenhum trânsito para os filtros selecionados neste mês.</li>`}
                        </ul>
                    </div>
                    <div style="border-top:1px dashed var(--border); padding-top:8px; font-size:0.81rem; line-height:1.45;">
                        <div style="margin-bottom:4px;"><strong>Oportunidade:</strong> ${m.oportunidade}</div>
                        <div><strong>Atenção:</strong> ${m.atencao}</div>
                    </div>
                </div>`;
      }).join("")}
            </div>
        </section>
        <div id="revolucao-lunar-host" style="${State.previsoesSubTab === "anual" ? "display:contents;" : "display:none;"}"></div>
        <div id="previsoes-avancadas-host" style="${State.previsoesSubTab === "direcoes" ? "display:contents;" : "display:none;"}"></div>`;
    applyCmsEdits(mapa.id);
    if (State.previsoesSubTab === "anual") {
      window.RevolucaoLunarUI?.mount(document.getElementById("revolucao-lunar-host"), mapa.id, State.dataPrevisoes);
    }
    if (State.previsoesSubTab === "direcoes") {
      window.PrevisoesAvancadasUI?.mount(document.getElementById("previsoes-avancadas-host"), mapa.id, State.dataPrevisoes);
    }

    /* ----------------------------------------------------------------------
       ABA 5: TALISMÃS (PLANETÁRIOS · ESTRELAS FIXAS · 28 MANSÕES LUNARES)
       ---------------------------------------------------------------------- */
  } else if (State.activeTab === "talismas") {
    const agora = new Date();
    const hojeDataStr = agora.toISOString().slice(0, 10);
    const fimMesStr = addMonthsToDateStr(agora, 1);
    if (!State.talismasSemana) {
      carregarTalismasSemana().then(() => { if (State.activeTab === "talismas") render(); });
    }

    const semJanelas = State.talismasSemana?.janelas || [];

    const talismasHeaderHtml = `
        ${buildTabBannerCard("talismas", "Talismãs")}
        ${window.GuiasAbasUI?.buildGuideHTML("talismas", { pdfTarget: "#main-content", pdfTitle: "Arte Eletiva dos Talismãs" }) || ""}
        <div id="tal-mansoes-wheel-host" style="display:contents;"></div>

        <section class="card col-12">
            <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px;">
                <div>
                    <span class="kicker">AL-ṬILASMĀT · GHĀYAT AL-ḤAKĪM (PICATRIX)</span>
                    <h2 class="serif-title">Arte Eletiva dos Talismãs</h2>
                </div>
                <div class="subtabs">
                    <button type="button" class="btn btn-sm ${State.talismasSubTab === "planetarios" ? "btn-primary" : "btn-ghost"}" data-tal-subtab="planetarios">Talismãs Planetários (Ṭilasmāt al-Kawākib)</button>
                    <button type="button" class="btn btn-sm ${State.talismasSubTab === "estrelas" ? "btn-primary" : "btn-ghost"}" data-tal-subtab="estrelas">Estrelas Fixas (Ṭilasmāt al-Thābita)</button>
                    <button type="button" class="btn btn-sm ${State.talismasSubTab === "mansoes" ? "btn-primary" : "btn-ghost"}" data-tal-subtab="mansoes">28 Mansões Lunares (Manāzil al-Qamar)</button>
                </div>
            </div>
            ${State.talismasSubTab !== "mansoes" ? `
            <div class="guide-note module-intro-box" style="margin-top:12px !important; margin-bottom:0 !important;">
                <strong>Método Clássico para Escolher o Momento (Picatrix &amp; Thābit ibn Qurra):</strong>
                Um talismã exige rigor superior ao de uma eleição comum: o planeta deve ter dignidade essencial por signo, estar angular (ASC ou MC), direto e livre de combustão; a Lua deve estar livre de curso vazio e Via Combusta, idealmente aplicando aspecto benéfico ao significador ou à estrela fixa beheniana.
            </div>` : ""}
        </section>`;

    if (State.talismasSubTab === "mansoes") {
      elContent.innerHTML = `
        ${talismasHeaderHtml}
        <div id="tal-mansoes-tab-host" style="display:contents;"></div>`;
      applyCmsEdits(mapa.id);
      window.EleicoesTalismasExtraUI?.renderMansoesWheel(
        document.getElementById("tal-mansoes-wheel-host"),
        mapa.id
      );
      window.EleicoesTalismasExtraUI?.renderMansoesTab(
        document.getElementById("tal-mansoes-tab-host"),
        mapa.id,
        State.imagens?.mansoes || {}
      );
    } else {
      elContent.innerHTML = `
        ${talismasHeaderHtml}

        <section class="card col-12">
            <div class="card-header">
                <div><span class="kicker">PRÓXIMOS 7 DIAS</span><h2 class="serif-title">A Semana pela Frente (Janelas Talismânicas)</h2></div>
                <button type="button" class="btn btn-sm btn-ghost" id="btn-hoje-dia-semana">📅 O Dia e a Semana pela Frente</button>
            </div>
            ${State.talismasSemana === null
          ? `<p class="muted">Varrendo janelas talismânicas desta semana...</p>`
          : semJanelas.length
            ? `<div class="canopy-deck-grid">${semJanelas.map((j, idx) => `<button type="button" class="canopy-deck-card" data-semana-tal-idx="${idx}"><span class="kicker">${j.anguloTag} · ${j.score}%</span><strong>${j.alvo}</strong><div class="muted" style="font-size:0.75rem; margin-top:3px;">${fmtDataBR(j.dataIso)} · ${j.janelaHora}</div></button>`).join("")}</div>`
            : `<p class="muted">Nenhum momento rigoroso de talismã nos próximos 7 dias. Use o buscador abaixo para intervalos maiores.</p>`}
        </section>

        <section class="card col-12">
            <div class="card-header"><div><span class="kicker">${State.talismasSubTab === "planetarios" ? "ṬILASMĀT AL-KAWĀKIB · 7 PLANETAS CLÁSSICOS" : "15 ESTRELAS BEHENIANAS · PICATRIX"}</span><h2 class="serif-title">Filtros de Busca Talismânica</h2></div></div>
            <div class="form-grid form-grid-4">
                <div class="field field-full">
                    <label>${State.talismasSubTab === "planetarios" ? "Planetas" : "Estrelas Behenianas"}</label>
                    <div class="checks-inline" id="tal-alvos-checks">
                        ${(State.talismasSubTab === "planetarios" ? PLANETAS_LISTA : BEHENIANAS_LISTA).map((n) => `<label><input type="checkbox" value="${n}" checked /> ${n}</label>`).join("")}
                    </div>
                </div>
                <div class="field"><label for="tal-fase">Fase da Lua</label><select id="tal-fase"><option value="qualquer">Qualquer</option><option value="crescente">Crescente</option><option value="minguante">Minguante</option></select></div>
                <div class="field"><label for="tal-mov">Movimento Lunar</label><select id="tal-mov"><option value="qualquer">Qualquer</option><option value="aplicando">Em aplicação</option><option value="separando">Separando</option></select></div>
                <div class="field"><label for="tal-angulo">Ângulo</label><select id="tal-angulo"><option value="qualquer">ASC ou MC</option><option value="asc">ASC</option><option value="mc">MC</option></select></div>
                <div class="field"><label for="tal-mansao">Mansão</label><select id="tal-mansao"><option value="qualquer">Qualquer</option>${Array.from({ length: 28 }, (_, i) => `<option value="${i + 1}">Mansão #${i + 1}</option>`).join("")}</select></div>
                <div class="field"><label for="tal-de">De</label><input type="date" id="tal-de" value="${hojeDataStr}" /></div>
                <div class="field"><label for="tal-ate">Até</label><input type="date" id="tal-ate" value="${fimMesStr}" /></div>
                <div class="field"><label for="tal-ordenar">Ordenar por</label><select id="tal-ordenar"><option value="proximo">Mais próximo</option><option value="qualidade">Melhor valorados</option></select></div>
                <div class="field" style="justify-content:flex-end;"><button type="button" class="btn btn-primary" id="btn-buscar-talismas">🔍 Buscar janelas talismânicas</button></div>
            </div>
        </section>

        <section class="card col-12">
            <div class="card-header"><div><span class="kicker">RESULTADOS (CLIQUE PARA KAMEA, SIGILO &amp; RODA DUPLA)</span><h2 class="serif-title">Janelas Qualificadas</h2></div></div>
            <div id="tal-resultados"><p class="muted">Selecione os filtros acima e clique em <strong>Buscar janelas talismânicas</strong>.</p></div>
        </section>`;
      applyCmsEdits(mapa.id);
      window.EleicoesTalismasExtraUI?.renderMansoesWheel(
        document.getElementById("tal-mansoes-wheel-host"),
        mapa.id
      );
      window.GuiasAbasUI?.enhanceTalismas(elContent);
    }

  } else if (State.activeTab === "retificacao") {
    elContent.innerHTML = `
      ${buildTabBannerCard("retificacao", "Retificação de Horário Natal")}
      ${window.GuiasAbasUI?.buildGuideHTML("retificacao", { pdfTarget: "#retificacao-tab-host", pdfTitle: "Estudo de Retificação do Mapa Natal" }) || ""}
      <div id="retificacao-tab-host" style="display:contents;"></div>`;
    applyCmsEdits(mapa.id);
    window.RetificacaoUI.render(document.getElementById("retificacao-tab-host"), mapa, {
      theme: State.theme,
      onMapaAtualizado: () => carregarMapas()
    });
  } else if (State.activeTab === "vitalidade") {
    elContent.innerHTML = `
      ${buildTabBannerCard("vitalidade", "Vitalidade & Longevidade")}
      ${window.GuiasAbasUI?.buildGuideHTML("vitalidade", { pdfTarget: "#vitalidade-tab-host", pdfTitle: "Estudo de Vitalidade & Longevidade" }) || ""}
      <div id="vitalidade-tab-host" style="display:contents;"></div>`;
    applyCmsEdits(mapa.id);
    window.VitalidadeUI?.render(document.getElementById("vitalidade-tab-host"), mapa);
  } else if (State.activeTab === "relacionamentos") {
    elContent.innerHTML = `
      ${buildTabBannerCard("relacionamentos", "Sincronia & Teste de Vínculo")}
      <div id="relacionamentos-tab-host" style="display:contents;"></div>`;
    applyCmsEdits(mapa.id);
    window.RelacionamentosUI?.render(document.getElementById("relacionamentos-tab-host"), mapa, State.mapas);
  } else if (State.activeTab === "carreira") {
    elContent.innerHTML = `
      ${buildTabBannerCard("carreira", "Carreira & Riqueza")}
      ${window.GuiasAbasUI?.buildGuideHTML("carreira", { pdfTarget: "#carreira-tab-host", pdfTitle: "Dossiê de Carreira & Riqueza" }) || ""}
      <section class="card col-12" id="carreira-tab-host"></section>`;
    applyCmsEdits(mapa.id);
    window.CareerWealthUI?.render(document.getElementById("carreira-tab-host"), mapa);
  } else if (State.activeTab === "parcerias") {
    elContent.innerHTML = `
      ${buildTabBannerCard("relacionamentos", "Parcerias, Amor & Casamento")}
      ${window.GuiasAbasUI?.buildGuideHTML("parcerias", { pdfTarget: "#parcerias-tab-host", pdfTitle: "Dossiê de Parcerias, Amor & Casamento" }) || ""}
      <section class="card col-12" id="parcerias-tab-host"></section>`;
    applyCmsEdits(mapa.id);
    window.PartnershipsUI?.render(document.getElementById("parcerias-tab-host"), mapa, State.mapas);
  } else if (State.activeTab === "gerenciador") {
    window.GerenciadorMapasUI.render(elContent, {
      getMapas: () => State.mapas,
      getActiveMap,
      getCms: () => State.cms,
      getTheme: () => State.theme,
      selectMapa: async (id) => { State.activeId = id; await carregarCalculoAtivo(); },
      reloadMapas: async (newId) => { if (newId) State.activeId = newId; await carregarMapas(); },
      saveCmsPatch: async (patch) => { persistirCmsServidor(patch); await carregarCms(); },
      openFiltros: () => { State.activeTab = "filtros"; render(); },
      backToNatal: () => { State.activeTab = "natal"; render(); }
    });
  }
}

/* ==========================================================================
   EVENTOS GLOBAIS (NAVEGAÇÃO, CRUD, MODO EDITOR UNIFICADO, MODAIS & PDF)
   ========================================================================== */
elSelectMapa.addEventListener("change", (e) => {
  State.detailStack = [];
  State.activeId = e.target.value || null;
  State.eleicoesResultados = [];
  State.verticeResultados = null;
  State.diaSemanaCache = null;
  carregarCalculoAtivo();
});

document.getElementById("top-tabs").addEventListener("click", (e) => {
  State.detailStack = [];
  if (State.editMode && e.target.closest("[contenteditable='true']")) return;
  const btn = e.target.closest(".tab-btn");
  if (!btn) return;
  State.activeTab = btn.dataset.tab;
  document.querySelectorAll(".tab-btn").forEach((el) => el.classList.toggle("active", el === btn));
  render();
});

if (elBtnEditor) elBtnEditor.addEventListener("click", () => setEditorMode(!State.editMode));
document.getElementById("btn-sair-editor")?.addEventListener("click", () => setEditorMode(false));

document.getElementById("btn-reset-cms-mapa")?.addEventListener("click", async () => {
  if (!State.activeId || !confirm("Restaurar todos os textos e imagens originais do mapa atual?")) return;
  const res = await fetch(`/api/cms?scope=mapa&mapId=${encodeURIComponent(State.activeId)}`, { method: "DELETE" });
  if (res.ok) State.cms = await res.json();
  render();
});

document.getElementById("btn-reset-cms-global")?.addEventListener("click", async () => {
  if (!confirm("Restaurar menus, títulos, fontes, tamanhos e imagens ao padrão original?")) return;
  const res = await fetch("/api/cms?scope=all", { method: "DELETE" });
  if (res.ok) {
    State.cms = await res.json();
    location.reload();
  }
});

document.getElementById("editor-rich-tools")?.addEventListener("mousedown", (e) => {
  const btn = e.target.closest("button[data-cmd]");
  if (!btn) return;
  e.preventDefault();
  document.execCommand(btn.dataset.cmd, false, btn.dataset.val || null);
  const active = document.activeElement;
  if (active) active.dispatchEvent(new Event("input", { bubbles: true }));
});

document.getElementById("cms-font-heading")?.addEventListener("change", (e) => {
  State.cms.styles.fontHeading = e.target.value;
  applyCmsStyles();
  persistirCmsServidor({ styles: State.cms.styles });
});

document.getElementById("cms-font-body")?.addEventListener("change", (e) => {
  State.cms.styles.fontBody = e.target.value;
  applyCmsStyles();
  persistirCmsServidor({ styles: State.cms.styles });
});

document.getElementById("cms-title-scale")?.addEventListener("input", (e) => {
  State.cms.styles.titleScale = e.target.value;
  applyCmsStyles();
  persistirCmsServidor({ styles: State.cms.styles });
});

document.getElementById("cms-base-size")?.addEventListener("change", (e) => {
  State.cms.styles.baseSize = e.target.value;
  applyCmsStyles();
  persistirCmsServidor({ styles: State.cms.styles });
});

document.addEventListener("click", (e) => {
  if (!State.editMode) return;
  const img = e.target.closest("img");
  if (!img) return;
  e.preventDefault();
  e.stopPropagation();
  imgAlvoEdicao = img;
  elInputImgGlobal.value = "";
  elInputImgGlobal.click();
}, true);

elInputImgGlobal?.addEventListener("change", () => {
  if (!elInputImgGlobal.files?.[0] || !imgAlvoEdicao) return;
  const reader = new FileReader();
  reader.onload = () => {
    const dataUrl = reader.result;
    imgAlvoEdicao.src = dataUrl;
    if (imgAlvoEdicao.dataset.cmsImg) {
      const k = imgAlvoEdicao.dataset.cmsImg;
      State.cms.images[k] = dataUrl;
      persistirCmsServidor({ images: { [k]: dataUrl } });
    } else if (imgAlvoEdicao.dataset.cmsImgKey && State.activeId) {
      const k = imgAlvoEdicao.dataset.cmsImgKey;
      if (!State.cms.mapas[State.activeId]) State.cms.mapas[State.activeId] = { texts: {}, images: {} };
      State.cms.mapas[State.activeId].images[k] = dataUrl;
      persistirCmsServidor({ mapas: { [State.activeId]: { images: { [k]: dataUrl } } } });
    }
    imgAlvoEdicao = null;
  };
  reader.readAsDataURL(elInputImgGlobal.files[0]);
});

document.addEventListener("input", (e) => {
  if (!State.editMode) return;
  const globalEl = e.target.closest("[data-cms-global]");
  if (globalEl) {
    const k = globalEl.dataset.cmsGlobal;
    State.cms.global[k] = globalEl.innerHTML;
    persistirCmsServidor({ global: { [k]: globalEl.innerHTML } });
    return;
  }
  const secEl = e.target.closest("[data-cms-sec-key]");
  if (secEl && State.activeId) {
    const k = secEl.dataset.cmsSecKey;
    if (!State.cms.mapas[State.activeId]) State.cms.mapas[State.activeId] = { texts: {}, images: {} };
    State.cms.mapas[State.activeId].texts[k] = secEl.innerHTML;
    persistirCmsServidor({ mapas: { [State.activeId]: { texts: { [k]: secEl.innerHTML } } } });
  }
});

function abrirModalMapa(mapa = null) {
  document.getElementById("modal-mapa-titulo").textContent = mapa ? "Editar Mapa Natal" : "Novo Mapa Natal";
  document.getElementById("campo-id").value = mapa?.id || "";
  document.getElementById("campo-nome").value = mapa?.nome || "";
  document.getElementById("campo-sexo").value = mapa?.sexo || "nao_informado";
  document.getElementById("campo-seita").value = mapa?.seitaModo || "auto";
  document.getElementById("campo-data").value = mapa?.dataNascimento || "";
  document.getElementById("campo-hora").value = mapa?.horaNascimento || "";
  document.getElementById("campo-cidade").value = mapa?.cidade || "";
  document.getElementById("campo-lat").value = mapa?.latitude ?? -19.9167;
  document.getElementById("campo-lng").value = mapa?.longitude ?? -43.9345;
  document.getElementById("campo-fuso").value = mapa?.fusoHorario || "-03:00";
  document.getElementById("campo-notas").value = mapa?.notas || "";
  document.getElementById("modal-mapa").classList.remove("hidden");
}

document.getElementById("btn-novo-mapa").addEventListener("click", () => abrirModalMapa(null));
document.getElementById("btn-editar-mapa").addEventListener("click", () => { const m = getActiveMap(); if (m) abrirModalMapa(m); });

document.getElementById("btn-excluir-mapa").addEventListener("click", async () => {
  const mapa = getActiveMap();
  if (!mapa || !confirm(`Excluir o mapa de "${mapa.nome}"?`)) return;
  await fetch(`/api/mapas/${mapa.id}`, { method: "DELETE" });
  State.activeId = null;
  State.eleicoesResultados = [];
  State.verticeResultados = null;
  State.diaSemanaCache = null;
  await carregarMapas();
});

document.getElementById("form-mapa").addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = document.getElementById("campo-id").value;
  const payload = {
    nome: document.getElementById("campo-nome").value,
    sexo: document.getElementById("campo-sexo").value,
    seitaModo: document.getElementById("campo-seita").value,
    dataNascimento: document.getElementById("campo-data").value,
    horaNascimento: document.getElementById("campo-hora").value,
    cidade: document.getElementById("campo-cidade").value,
    latitude: Number(document.getElementById("campo-lat").value),
    longitude: Number(document.getElementById("campo-lng").value),
    fusoHorario: document.getElementById("campo-fuso").value,
    notas: document.getElementById("campo-notas").value
  };
  const res = await fetch(id ? `/api/mapas/${id}` : "/api/mapas", {
    method: id ? "PUT" : "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (res.ok) {
    const salvo = await res.json();
    State.activeId = salvo.id;
    State.eleicoesResultados = [];
    State.verticeResultados = null;
    State.diaSemanaCache = null;
    document.getElementById("modal-mapa").classList.add("hidden");
    await carregarMapas();
  }
});

document.getElementById("btn-abrir-pdf").addEventListener("click", () => {
  if (!getActiveMap()) return;
  document.getElementById("pdf-theme").value = PEGASUS_THEMES[State.theme] ? State.theme : "dark";
  document.getElementById("modal-pdf").classList.remove("hidden");
});

document.getElementById("btn-gerar-pdf").addEventListener("click", () => {
  const mapa = getActiveMap();
  if (!mapa) return;
  const theme = document.getElementById("pdf-theme").value;
  const secoes = Array.from(document.querySelectorAll("#modal-pdf input[type=checkbox]:checked")).map((c) => c.value).join(",");
  const params = new URLSearchParams({
    theme,
    secoes,
    aspectType: State.filtros.aspectType || "signo_mediedade",
    limitMaxOrbEnabled: State.filtros.limitMaxOrbEnabled ? "1" : "0",
    limitMaxOrbDeg: String(State.filtros.limitMaxOrbDeg ?? 2.0)
  });
  if (State.filtros.estrelas !== null) params.set("stars", State.filtros.estrelas.join(","));
  if (State.filtros.partes !== null) params.set("parts", State.filtros.partes.join(","));
  window.open(`/relatorio/${mapa.id}?${params.toString()}`, "_blank");
  document.getElementById("modal-pdf").classList.add("hidden");
});

document.addEventListener("click", (e) => {
  const closeId = e.target.closest("[data-close]")?.dataset.close;
  if (closeId) {
    document.getElementById(closeId).classList.add("hidden");
    return;
  }
  const modalTransit = e.target.closest("[data-modal-transit-idx]");
  if (modalTransit) {
    abrirModalDetalheTransito(Number(modalTransit.dataset.modalTransitIdx));
    return;
  }
  if (e.target.id === "btn-exportar-ics" && State.diaSemanaCache?.data) {
    exportarCalendarioICS(State.diaSemanaCache.data);
    return;
  }
  const dsWin = e.target.closest("[data-ds-win-idx]");
  if (dsWin && State.diaSemanaCache?.data) {
    const listName = dsWin.dataset.dsWinList;
    const idx = Number(dsWin.dataset.dsWinIdx);
    const arr = listName === "hoje"
      ? State.diaSemanaCache.data.eleicoesHoje
      : State.diaSemanaCache.data.semanaPelaFrente?.janelasExcepcionais;
    if (arr?.[idx]) abrirModalDetalheEleicao(arr[idx]);
  }
});

elContent.addEventListener("change", (e) => {
  if (e.target.id === "biwheel-step") { State.hojeStepMinutes = Number(e.target.value) || 60; return; }
  if (e.target.id === "filtro-limite-aspectos") {
    State.filtros.limiteAspectos = Number(e.target.value) || 0;
    saveFiltros();
  } else if (e.target.id === "select-firdaria-nodos") {
    State.firdariaNocturna = e.target.value === "bonatti" ? "bonatti" : "abumashar";
    try { localStorage.setItem("pegasus_firdaria_nocturna", State.firdariaNocturna); } catch (_) { }
    carregarPrevisoes();
  } else if (e.target.closest("#filtro-partes-checks")) {
    State.filtros.partes = Array.from(document.querySelectorAll("#filtro-partes-checks input:checked")).map((c) => c.value);
    saveFiltros();
  } else if (e.target.closest("#filtro-estrelas-checks")) {
    State.filtros.estrelas = Array.from(document.querySelectorAll("#filtro-estrelas-checks input:checked")).map((c) => c.value);
    saveFiltros();
  } else if (
    e.target.classList.contains("chk-prev-tr-body") ||
    e.target.classList.contains("chk-prev-tr-target") ||
    e.target.id === "prev-tr-only-crono" ||
    e.target.id === "prev-tr-max"
  ) {
    const f = {
      planetasTransito: Array.from(document.querySelectorAll(".chk-prev-tr-body:checked")).map((c) => c.value),
      alvos: Array.from(document.querySelectorAll(".chk-prev-tr-target:checked")).map((c) => c.value),
      apenasCronocratores: Boolean(document.getElementById("prev-tr-only-crono")?.checked),
      maxPorMes: Number(document.getElementById("prev-tr-max")?.value ?? 6)
    };
    savePrevTransitsFilter(f);
    render();
  }
});

elContent.addEventListener("click", async (e) => {
  if (e.target.id === "btn-voltar-detalhe") {
    State.detailStack.pop();
    render();
    return;
  }
  if (e.target.id === "btn-prev-tr-reset") {
    savePrevTransitsFilter({ ...DEFAULT_PREV_TRANSITS_FILTER });
    render();
    return;
  }
  const tocLink = e.target.closest("a.toc-link");
  if (tocLink) {
    if (State.editMode) return;
    const target = document.querySelector(tocLink.getAttribute("href"));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    return;
  }

  const btnKamea = e.target.closest("[data-open-kamea]");
  if (btnKamea) {
    const pNome = btnKamea.dataset.openKamea;
    const kamea = State.calculoAtivo?.kameas?.[pNome];
    if (kamea) {
      abrirModalGenerico(
        "AL-WAFQ · QUADRADO MÁGICO PLANETÁRIO",
        `Kamea de ${pNome}`,
        `<div class="interp-list">${renderKameaHTML(kamea, pNome)}</div>`
      );
    }
    return;
  }

  if (e.target.id === "btn-toggle-split") {
    State.splitScreen = !State.splitScreen;
    try { localStorage.setItem("pegasus_split_screen", State.splitScreen ? "1" : "0"); } catch (_) { }
    render();
    return;
  }
  if (e.target.id === "btn-toggle-toc") { State.showToc = !State.showToc; render(); return; }
  if (e.target.id === "btn-fechar-toc") { State.showToc = false; render(); return; }
  if (e.target.id === "btn-ir-filtros") { State.activeTab = "filtros"; document.querySelectorAll(".tab-btn").forEach((el) => el.classList.remove("active")); render(); return; }
  if (e.target.id === "btn-filtros-voltar") { State.activeTab = "natal"; document.querySelectorAll(".tab-btn").forEach((el) => el.classList.toggle("active", el.dataset.tab === "natal")); render(); return; }
  if (e.target.id === "btn-filtros-reset") { State.filtros = { ...DEFAULT_FILTROS }; saveFiltros(true); render(); return; }
  if (e.target.id === "btn-partes-todas") { State.filtros.partes = null; saveFiltros(); render(); return; }
  if (e.target.id === "btn-partes-nenhuma") { State.filtros.partes = []; saveFiltros(); render(); return; }
  if (e.target.id === "btn-estrelas-todas") { State.filtros.estrelas = null; saveFiltros(); render(); return; }
  if (e.target.id === "btn-estrelas-nenhuma") { State.filtros.estrelas = []; saveFiltros(); render(); return; }

  if (e.target.id === "btn-hoje-leitura-completa") { abrirModalLeituraCompletaHoje(); return; }
  if (e.target.id === "btn-hoje-dia-semana" || e.target.id === "btn-hoje-dia-semana-card") { abrirModalDiaESemana(); return; }

  const transitRow = e.target.closest("[data-transit-idx]");
  if (transitRow) { abrirModalDetalheTransito(Number(transitRow.dataset.transitIdx)); return; }

  const starRow = e.target.closest("[data-star-idx]");
  if (starRow) { abrirModalEstrelaFixa(Number(starRow.dataset.starIdx)); return; }

  const vtxRow = e.target.closest("[data-vtx-idx]");
  if (vtxRow) { abrirModalTransitoVertice(Number(vtxRow.dataset.vtxIdx)); return; }

  const areaCard = e.target.closest("[data-area-idx]");
  if (areaCard && State.hojeAtivo?.areasDaVida) {
    const area = State.hojeAtivo.areasDaVida[Number(areaCard.dataset.areaIdx)];
    if (area) {
      abrirModalGenerico(
        `ÁREA DA VIDA · ${area.arabe.toUpperCase()}`,
        `${area.nome} — ${area.status}`,
        `
                <div class="angles-grid" style="margin-bottom:14px;">
                    <div class="angle-box"><span class="kicker">Casas Regentes</span><strong>Casas ${area.casas.join(" e ")}</strong></div>
                    <div class="angle-box"><span class="kicker">Planetas Regentes</span><strong>${area.planetas.join(", ")}</strong></div>
                </div>
                <div class="interp-list">
                    <div class="interp-item"><strong>Influência Atual &amp; Orientação</strong><p>${area.orientacaoDia || area.sugestao}</p></div>
                    <div class="interp-item"><strong>Fundamento Clássico</strong><p>${area.fundamento || ""}</p></div>
                    <div class="interp-item"><strong>Influências Planetárias Hoje (casas dos regentes e aspectos)</strong>
                        ${(area.influencias || []).length
          ? area.influencias.map((inf) => {
            const pillCls = inf.natureza === "tensão" ? "pill-warn" : (inf.natureza === "benéfico" || inf.natureza === "foco") ? "pill-ok" : "";
            const badge = inf.transitIdx !== undefined
              ? `<span class="pill ${pillCls}">Detalhes ▸</span>`
              : `<span class="pill ${pillCls}">Na Casa</span>`;
            return `
                                <div class="aspect-row ${inf.transitIdx !== undefined ? "clickable" : ""}" ${inf.transitIdx !== undefined ? `data-modal-transit-idx="${inf.transitIdx}"` : ""}>
                                    <div><strong>${inf.titulo}</strong><div class="muted" style="font-size:0.76rem;">${inf.detalhe}</div></div>
                                    ${badge}
                                </div>`;
          }).join("")
          : `<p style="margin-top:4px;">Equilíbrio moderado entre os significadores desta área hoje.</p>`}
                    </div>
                </div>`
      );
    }
    return;
  }

  const btnShift = e.target.closest("[data-prev-shift]");
  if (btnShift) {
    State.dataPrevisoes = addYearsToIso(State.dataPrevisoes, Number(btnShift.dataset.prevShift));
    await carregarPrevisoes();
    return;
  }
  if (e.target.id === "btn-atualizar-previsoes") { State.dataPrevisoes = document.getElementById("input-data-previsoes")?.value || new Date().toISOString().slice(0, 10); await carregarPrevisoes(); return; }
  if (e.target.id === "btn-hoje-previsoes") { State.dataPrevisoes = new Date().toISOString().slice(0, 10); await carregarPrevisoes(); return; }

  const btnSubTab = e.target.closest("[data-el-subtab]");
  if (btnSubTab) { State.eleicoesSubTab = btnSubTab.dataset.elSubtab; State.eleicoesResultados = []; render(); return; }

  const btnPrevSub = e.target.closest("[data-prev-subtab]");
  if (btnPrevSub) { State.previsoesSubTab = btnPrevSub.dataset.prevSubtab; render(); return; }

  const btnTalSub = e.target.closest("[data-tal-subtab]");
  if (btnTalSub) { State.talismasSubTab = btnTalSub.dataset.talSubtab; State.eleicoesResultados = []; render(); return; }

  const btnSemTal = e.target.closest("[data-semana-tal-idx]");
  if (btnSemTal) {
    const item = State.talismasSemana?.janelas?.[Number(btnSemTal.dataset.semanaTalIdx)];
    if (item) abrirModalDetalheEleicao(item);
    return;
  }

  if (e.target.id === "btn-el-est-todas") { document.querySelectorAll("#el-estrelas-checks input").forEach((c) => { c.checked = true; }); return; }
  if (e.target.id === "btn-el-est-nenhuma") { document.querySelectorAll("#el-estrelas-checks input").forEach((c) => { c.checked = false; }); return; }

  const btnMeses = e.target.closest("[data-el-meses]");
  if (btnMeses) {
    State.eleicoesIntervaloMeses = Number(btnMeses.dataset.elMeses);
    const deInput = document.getElementById("el-de");
    const ateInput = document.getElementById("el-ate");
    const base = deInput?.value ? new Date(`${deInput.value}T12:00:00`) : new Date();
    if (ateInput) ateInput.value = addMonthsToDateStr(base, State.eleicoesIntervaloMeses);
    document.querySelectorAll("[data-el-meses]").forEach((b) => {
      const ativo = Number(b.dataset.elMeses) === State.eleicoesIntervaloMeses;
      b.classList.toggle("btn-primary", ativo);
      b.classList.toggle("btn-ghost", !ativo);
    });
    return;
  }

  const elCard = e.target.closest("[data-election-idx]");
  if (elCard) { const item = State.eleicoesResultados[Number(elCard.dataset.electionIdx)]; if (item) abrirModalDetalheEleicao(item); return; }

  if (e.target.id === "btn-atualizar-hoje") { State.dataHoje = document.getElementById("input-data-hoje")?.value || ""; await carregarHojeRapido(); }
  else if (e.target.id === "btn-agora-hoje" || e.target.id === "btn-biwheel-now") { State.dataHoje = ""; await carregarHojeRapido(); }
  else if (e.target.id === "btn-biwheel-ir") { State.dataHoje = document.getElementById("biwheel-data-hoje")?.value || ""; await carregarHojeRapido(); }
  else if (e.target.id === "btn-biwheel-prev" || e.target.id === "btn-biwheel-next") {
    const stepSel = document.getElementById("biwheel-step");
    State.hojeStepMinutes = Number(stepSel?.value) || State.hojeStepMinutes || 60;
    const curVal = document.getElementById("biwheel-data-hoje")?.value || State.dataHoje;
    const baseDt = curVal ? new Date(curVal) : new Date();
    const safeBase = Number.isNaN(baseDt.getTime()) ? new Date() : baseDt;
    const dir = e.target.id === "btn-biwheel-next" ? 1 : -1;
    const nextDt = new Date(safeBase.getTime() + dir * State.hojeStepMinutes * 60000);
    const p = (n) => String(n).padStart(2, "0");
    State.dataHoje = `${nextDt.getFullYear()}-${p(nextDt.getMonth() + 1)}-${p(nextDt.getDate())}T${p(nextDt.getHours())}:${p(nextDt.getMinutes())}`;
    await carregarHojeRapido();
  }
  else if (e.target.id === "btn-buscar-eleicoes") {
    State.eleicoesOrdenarPor = document.getElementById("el-ordenar")?.value || "proximo";
    const payload = { proposito: document.getElementById("el-proposito").value, de: document.getElementById("el-de").value, ate: document.getElementById("el-ate").value, ordenarPor: State.eleicoesOrdenarPor };
    document.getElementById("el-resultados-busca").innerHTML = `<p class="muted">Varrendo janelas eletivas...</p>`;
    const res = await fetch(`/api/mapas/${State.activeId}/eleicoes/buscar`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    State.eleicoesResultados = await res.json();
    renderResultadosEleicoes(State.eleicoesResultados, "el-resultados-busca");
  } else if (e.target.id === "btn-avaliar-especifico") {
    const payload = { proposito: document.getElementById("el-proposito")?.value || "negocio", dataHora: new Date(document.getElementById("el-data-especifica").value).toISOString() };
    const res = await fetch(`/api/mapas/${State.activeId}/eleicoes/avaliar`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const ev = await res.json();
    document.getElementById("el-resultado-especifico").innerHTML = `<div class="angle-box"><span class="kicker">${ev.proposito.label.toUpperCase()}</span><strong>${ev.score}% — ${ev.label}</strong><div style="margin-top:10px; font-size:0.84rem; display:flex; flex-direction:column; gap:4px;">${ev.breakdown.map((b) => `<div>${b.label}: <strong>${b.delta >= 0 ? `+${b.delta}` : b.delta}</strong></div>`).join("")}</div><button type="button" class="btn btn-sm btn-primary" style="margin-top:12px;" id="btn-ver-detalhe-especifico">Ver detalhes completos</button></div>`;
    document.getElementById("btn-ver-detalhe-especifico").onclick = () => abrirModalDetalheEleicao(ev);
  } else if (e.target.id === "btn-buscar-el-planetas") {
    const planetas = Array.from(document.querySelectorAll("#el-planetas-checks input:checked")).map((c) => c.value);
    const payload = { planetas, faseLua: document.getElementById("elp-fase").value, movimentoLua: document.getElementById("elp-mov").value, angulo: document.getElementById("elp-angulo").value, dignidade: document.getElementById("elp-dignidade").value, casa: document.getElementById("elp-casa").value, mansao: document.getElementById("elp-mansao").value, de: document.getElementById("elp-de").value, ate: document.getElementById("elp-ate").value, ordenarPor: document.getElementById("elp-ordenar").value };
    document.getElementById("el-planetas-resultados").innerHTML = `<p class="muted">Calculando cruzamentos angulares exatos...</p>`;
    const res = await fetch(`/api/mapas/${State.activeId}/eleicoes/planetas`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    State.eleicoesResultados = await res.json();
    renderResultadosEleicoes(State.eleicoesResultados, "el-planetas-resultados");
  } else if (e.target.id === "btn-buscar-el-estrelas") {
    const estrelas = Array.from(document.querySelectorAll("#el-estrelas-checks input:checked")).map((c) => c.value);
    const payload = { estrelas, faseLua: document.getElementById("ele-fase").value, movimentoLua: document.getElementById("ele-mov").value, angulo: document.getElementById("ele-angulo").value, mansao: document.getElementById("ele-mansao").value, de: document.getElementById("ele-de").value, ate: document.getElementById("ele-ate").value, ordenarPor: document.getElementById("ele-ordenar").value };
    document.getElementById("el-estrelas-resultados").innerHTML = `<p class="muted">Calculando nascimentos e culminações estelares...</p>`;
    const res = await fetch(`/api/mapas/${State.activeId}/eleicoes/estrelas`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    State.eleicoesResultados = await res.json();
    renderResultadosEleicoes(State.eleicoesResultados, "el-estrelas-resultados");
  } else if (e.target.id === "btn-buscar-vertice") {
    const payload = { de: document.getElementById("vtx-de").value, ate: document.getElementById("vtx-ate").value };
    const box = document.getElementById("el-vertice-resultados");
    box.innerHTML = `<p class="muted">Calculando cruzamentos e conjunções ao Ponto do Destino...</p>`;
    const res = await fetch(`/api/mapas/${State.activeId}/eleicoes/vertice`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const data = await res.json();
    State.verticeResultados = data;
    const cruzHtml = (data.cruzamentosDiarios || []).length
      ? `<div class="guide-note module-intro-box"><strong>Cruzamentos Diários no Início do Intervalo:</strong>${data.cruzamentosDiarios.map((cz) => `<p style="margin-top:3px; color:var(--text-primary);">• <strong>${cz.angulo} (${cz.horario}):</strong> ${cz.texto}</p>`).join("")}</div>`
      : "";
    box.innerHTML = `
            <p class="muted" style="margin-bottom:10px;">Vértice: <strong>${data.vertice.formatado}</strong> (Casa ${data.casaNatal}ª · ${data.temaCasa}) · Antivértice: <strong>${data.antivertex?.formatado || "—"}</strong></p>
            ${cruzHtml}
            ${!data.transitos?.length
        ? `<p class="muted">Nenhum trânsito planetário em conjunção ou oposição exata ao Vértice neste intervalo.</p>`
        : `<div class="election-results-grid">${data.transitos.map((t, vIdx) => `<div class="interp-item clickable" data-vtx-idx="${vIdx}" style="cursor:pointer;"><div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;"><strong>${t.planeta} (${t.arabe})${t.retrograde ? " ℞" : ""} · ${t.aspecto}</strong><span class="pill ${t.tag.includes("BENÉFICO") ? "pill-ok" : ""}">${fmtDataBR(t.dataIso)} às ${t.horario} · ${t.orb}° ▸</span></div><p style="margin-top:5px;">${t.texto}</p></div>`).join("")}</div>`}`;
  } else if (e.target.id === "btn-buscar-talismas") {
    const selecionados = Array.from(document.querySelectorAll("#tal-alvos-checks input:checked")).map((c) => c.value);
    const payload = {
      tipo: State.talismasSubTab,
      planetas: State.talismasSubTab === "planetarios" ? selecionados : undefined,
      estrelas: State.talismasSubTab === "estrelas" ? selecionados : undefined,
      faseLua: document.getElementById("tal-fase").value,
      movimentoLua: document.getElementById("tal-mov").value,
      angulo: document.getElementById("tal-angulo").value,
      mansao: document.getElementById("tal-mansao").value,
      de: document.getElementById("tal-de").value,
      ate: document.getElementById("tal-ate").value,
      ordenarPor: document.getElementById("tal-ordenar").value
    };
    document.getElementById("tal-resultados").innerHTML = `<p class="muted">Buscando janelas rigorosas para talismãs...</p>`;
    const res = await fetch(`/api/mapas/${State.activeId}/talismas/buscar`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    State.eleicoesResultados = await res.json();
    renderResultadosEleicoes(State.eleicoesResultados, "tal-resultados");
  }
});

window.GerenciadorMapasUI?.bootstrapDomHooks({
  openManagerTab: () => { State.activeTab = "gerenciador"; State.detailStack = []; render(); }
});

applyTheme(State.theme);
carregarMapas();

function buildNatalLunarReturnCard(rl, subLabel, nomeMapa, theme) {
  if (!rl) {
    return `<div class="guide-note" style="margin:0; padding:12px;"><span class="kicker">${subLabel} · AL-TAḤWĪL AL-SHAHRĪ (~27,3 DIAS)</span><p class="muted" style="margin:6px 0 0; font-size:0.8rem;">Revolução Lunar indisponível para o período.</p></div>`;
  }
  const svgRl = rl.chartRL && window.ChartWheel
    ? window.ChartWheel.buildWholeSignDiagramSVG({ ...rl.chartRL, nomeMapa: `RL ${nomeMapa} (${rl.dataInicioBR})` }, { theme })
    : "";
  const planetas = Array.isArray(rl.planetasRL) ? rl.planetasRL : [];
  const sobreposicoes = Array.isArray(rl.sobreposicoes) ? rl.sobreposicoes : [];
  const cronologia = Array.isArray(rl.cronologiaInterna) ? rl.cronologiaInterna : [];
  return `
    <div class="guide-note" style="margin:0; padding:14px; background:var(--bg-elevated); border-radius:12px; color:var(--text-primary); border:1px solid var(--border);">
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; flex-wrap:wrap; margin-bottom:8px;">
        <div>
          <span class="kicker">${subLabel} · AL-TAḤWĪL AL-SHAHRĪ (~27,3 DIAS)</span>
          <h4 style="margin:2px 0 0; color:var(--accent-strong);">Revolução Lunar Mensal (${rl.dataInicioBR || ""} a ${rl.dataFimBR || ""})</h4>
        </div>
        <span class="pill">${rl.seitaRL ? `Seita ${rl.seitaRL}` : "Ciclo Lunar"}</span>
      </div>
      ${rl.sinteseMensal ? `<p style="font-size:0.8rem; line-height:1.48; margin:0 0 10px;">${rl.sinteseMensal}</p>` : ""}
      ${(rl.ordemPrioridade || []).length ? `
        <div style="margin:0 0 10px; padding:9px 11px; border-radius:8px; background:var(--bg-card); border-left:3px solid var(--accent); font-size:0.75rem; line-height:1.44;">
          <strong style="color:var(--accent-strong);">Ordem de Prioridade (Os 4 Fatores que Mandam no Mês):</strong>
          ${rl.ordemPrioridade.map((f) => `<div style="margin-top:4px;"><strong>${f.ordem}. ${f.titulo}:</strong> ${f.texto}</div>`).join("")}
        </div>` : ""}
      <div style="display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:6px; margin-bottom:10px; font-size:0.76rem;">
        <div style="padding:7px 9px; border-radius:8px; background:var(--bg-card); border:1px solid var(--border);">
          <div class="muted" style="font-size:0.68rem;">ASC DA REVOLUÇÃO LUNAR</div>
          <strong>${rl.ascRL || "—"}</strong> <span class="muted">(C.${rl.ascRLNaCasaNatal || "?"} natal)</span>
        </div>
        <div style="padding:7px 9px; border-radius:8px; background:var(--bg-card); border:1px solid var(--border);">
          <div class="muted" style="font-size:0.68rem;">REGENTE DO MÊS LUNAR</div>
          <strong>${rl.regenteAscRL || "—"}</strong> <span class="muted">(C.${rl.regenteAscRLCasa || "?"} RL)</span>
        </div>
        <div style="padding:7px 9px; border-radius:8px; background:var(--bg-card); border:1px solid var(--border);">
          <div class="muted" style="font-size:0.68rem;">SENHOR DO ANO NA RL</div>
          <strong>${rl.senhorAno || "—"}</strong> <span class="muted">· ${rl.senhorAnoPosRL || ""} (C.${rl.senhorAnoCasaRL || "?"})</span>
        </div>
        <div style="padding:7px 9px; border-radius:8px; background:var(--bg-card); border:1px solid var(--border);">
          <div class="muted" style="font-size:0.68rem;">LUA NO RETORNO</div>
          <strong>${rl.luaRLPos || "—"}</strong> <span class="muted">(C.${rl.luaRLCasa || "?"} RL)</span>
        </div>
      </div>
      ${svgRl ? `<div style="overflow-x:auto; margin:8px 0 10px; text-align:center;"><div style="max-width:320px; margin:0 auto;">${svgRl}</div></div>` : ""}
      ${planetas.length ? `
        <div class="table-wrap" style="margin:6px 0 8px; max-height:220px; overflow:auto;">
          <table class="data-table" style="font-size:0.75rem;">
            <thead><tr><th>Planeta</th><th>Posição RL</th><th>C. RL/Nat</th><th>Dignidades</th></tr></thead>
            <tbody>
              ${planetas.map((p) => `
                <tr>
                  <td><strong>${p.nome}</strong>${p.angularRL ? " ★" : ""}</td>
                  <td style="white-space:nowrap;">${p.formatado || ""}${p.retrograde ? " ℞" : ""}</td>
                  <td>C.${p.casaRL || "?"}/C.${p.casaNoNatal || "?"}</td>
                  <td>${p.dignidades || "—"}</td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>` : ""}
      ${rl.luaRetornoAnalise ? `
        <div style="margin-top:8px; padding-top:8px; border-top:1px dashed var(--border); font-size:0.76rem; line-height:1.45;">
          <strong style="color:var(--accent-strong);">Lua de Retorno (Casa ${rl.luaRetornoAnalise.casaRL} RL · Dignidade Natal: ${rl.luaRetornoAnalise.dignidadeNatal}):</strong>
          <div style="margin-top:3px;">${rl.luaRetornoAnalise.resumoInterpretativo || `Palco prático do mês: ${rl.luaRetornoAnalise.temaCasaRL}.`}</div>
          ${(rl.luaRetornoAnalise.separativos || []).length ? `
            <div style="margin-top:5px;">
              <strong>Separativos (em curso):</strong>
              ${rl.luaRetornoAnalise.separativos.map((a) => `<div class="muted" style="margin-top:3px;">• <strong>${a.titulo || a.planeta}:</strong> ${a.interpretacao || a.texto}</div>`).join("")}
            </div>` : ""}
          ${(rl.luaRetornoAnalise.aplicativos || []).length ? `
            <div style="margin-top:5px;">
              <strong>Aplicativos (próximas semanas):</strong>
              ${rl.luaRetornoAnalise.aplicativos.map((a) => `<div style="margin-top:3px;">• <strong>${a.titulo || a.planeta}:</strong> ${a.interpretacao || a.texto}</div>`).join("")}
            </div>` : ""}
        </div>` : ""}
      ${sobreposicoes.length ? `
        <div style="margin-top:6px; padding-top:6px; border-top:1px dashed var(--border); font-size:0.76rem;">
          <strong style="color:var(--accent-strong);">Sobreposições Exatas (RL × Natal &amp; Solar):</strong>
          ${sobreposicoes.map((s) => `<div style="margin-top:2px;">★ ${s}</div>`).join("")}
        </div>` : ""}
      ${cronologia.length ? `
        <div style="margin-top:8px; padding-top:8px; border-top:1px dashed var(--border); font-size:0.75rem;">
          <strong style="color:var(--accent-strong);">Cronologia Interna do Mês — Movimento da Lua na RL (${cronologia.length}):</strong>
          <div class="table-wrap" style="margin-top:6px; max-height:280px; overflow:auto;">
            <table class="data-table" style="font-size:0.73rem;">
              <thead><tr><th>Data &amp; Hora</th><th>Gatilho &amp; Interpretação</th><th>Papel</th></tr></thead>
              <tbody>
                ${cronologia.map((ev) => `
                  <tr style="${ev.tipo === "angulo" ? "background:var(--accent-soft);" : ""}">
                    <td style="white-space:nowrap; vertical-align:top;"><strong>${ev.dataBR}</strong><div class="muted" style="font-size:0.69rem;">${ev.horaBR}</div></td>
                    <td style="line-height:1.4;">
                      <strong>${ev.simbolo} ${ev.alvo}</strong> <span class="muted" style="font-size:0.69rem;">(Lua ${ev.luaPos})</span>
                      ${ev.descricao ? `<div style="margin-top:2px; font-size:0.71rem;">${ev.descricao}</div>` : ""}
                    </td>
                    <td style="vertical-align:top;"><span class="pill ${ev.prioridade === "alta" ? "pill-ok" : (ev.prioridade === "cautela" ? "pill-warn" : "")}" style="font-size:0.66rem;">${ev.prioridadeLabel || ev.papel}</span><div class="muted" style="font-size:0.68rem; margin-top:2px;">${ev.papel}</div></td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>` : ""}
    </div>`;
}

async function carregarRevolucaoLunarNatalCap11(mapa) {
  const host = document.getElementById("natal-cap11-revolucao-lunar");
  if (!host || !mapa || !mapa.id) return;
  const theme = State.theme === "light" ? "light" : "dark";
  const hojeIso = new Date().toISOString().slice(0, 10);
  host.innerHTML = `<div class="guide-note" style="padding:10px 12px; font-size:0.8rem;"><span class="kicker">AL-TAḤWĪL AL-SHAHRĪ (~27,3 DIAS)</span><span class="muted">Carregando Revolução Lunar Atual e Próxima...</span></div>`;
  try {
    const resAtual = await fetch(`/api/mapas/${encodeURIComponent(mapa.id)}/revolucao-lunar?data=${encodeURIComponent(hojeIso)}`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    const rlAtual = resAtual && resAtual.ok ? resAtual : null;
    let proxIso = "";
    if (rlAtual && rlAtual.dataFimIso) {
      const dtProx = new Date(new Date(rlAtual.dataFimIso).getTime() + 86400000);
      proxIso = dtProx.toISOString().slice(0, 10);
    } else {
      const dtProx = new Date(Date.now() + 28 * 86400000);
      proxIso = dtProx.toISOString().slice(0, 10);
    }
    const resProx = await fetch(`/api/mapas/${encodeURIComponent(mapa.id)}/revolucao-lunar?data=${encodeURIComponent(proxIso)}`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    const rlProx = resProx && resProx.ok ? resProx : null;

    const cardAtual = buildNatalLunarReturnCard(rlAtual, "REVOLUÇÃO LUNAR ATUAL", mapa.nome || "Nativo", theme);
    const cardProx = buildNatalLunarReturnCard(rlProx, "PRÓXIMA REVOLUÇÃO LUNAR", mapa.nome || "Nativo", theme);
    host.innerHTML = `<div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(340px, 1fr)); gap:14px; align-items:start;">${cardAtual}${cardProx}</div>`;
  } catch (err) {
    host.innerHTML = `<div class="guide-note" style="padding:10px 12px; font-size:0.8rem; color:var(--danger);">Não foi possível carregar as Revoluções Lunares: ${err.message}</div>`;
  }
}
