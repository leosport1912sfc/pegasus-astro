const express = require("express");
const fs = require("fs");
const path = require("path");
const db = require("./db/database");

const { AsyncLocalStorage } = require("async_hooks");
const requestMapStore = new AsyncLocalStorage();

const dbProxy = {
  listarMapas: () => {
    const mem = requestMapStore.getStore();
    return mem && mem.length ? mem : db.listarMapas();
  },
  buscarPorId: (id) => {
    const mem = requestMapStore.getStore();
    if (mem) {
      const found = mem.find((m) => m.id === id);
      if (found) return found;
    }
    return db.buscarPorId(id);
  },
  criarMapa: (dados) => (process.env.VERCEL ? { ...dados, id: dados.id || String(Date.now()) } : db.criarMapa(dados)),
  atualizarMapa: (id, dados) => (process.env.VERCEL ? { ...dados, id } : db.atualizarMapa(id, dados)),
  atualizarFiltros: (id, filtros) => (process.env.VERCEL ? { id, filtros } : db.atualizarFiltros(id, filtros)),
  excluirMapa: (id) => (process.env.VERCEL ? true : db.excluirMapa(id))
};

const cms = require("./db/cms");
const { applyNatalEditorialReform, applyPrevisoesEditorialReform } = require("./engine/natal-prose");
const { enrichStarsCatalog, enrichStarContacts } = require("./engine/fixed-stars-pdf-enrich");

const { calculateChartPositions, toUtcDate } = require("./engine/ephemeris");
const { analyzeTraditionalChart } = require("./engine/traditional");
const { calculateLunarReturn } = require("./engine/lunar-return");
const { analyzeToday, calcPlanetaryHours } = require("./engine/today");
const {
  PURPOSES,
  BEHENIAN_STARS,
  ELECTIVE_STARS,
  KAMEAS,
  evaluateSpecificMoment,
  searchBestElections,
  searchPlanetaryElections,
  searchFixedStarElections,
  searchVertexTransits,
  searchTalismans,
  buildDayAndWeekHighlights
} = require("./engine/elections");
const {
  calculatePrimaryDirections,
  buildIntegratedPredictiveSynthesis
} = require("./engine/predictive");
const { enrichChartWithTexts, sanitizeAstroText } = require("./engine/texts");
const { buildWholeSignDiagramSVG } = require("./public/js/chart-wheel");
const { buildFullPrecessedStarsCatalog, computeFilteredAspects } = require("./engine/filters-engine");
const fixedStarsModule = require("./engine/fixed-stars");

const app = express();
const PORT = process.env.PORT || 3000;

const SEXO_LABEL = {
  masculino: "Masculino",
  feminino: "Feminino",
  nao_informado: "Não informado"
};

/* ==========================================================================
   HELPERS GERAIS & RESOLVEDOR DE IMAGENS
   ========================================================================== */
const IMG_EXTS = [".webp", ".png", ".jpg", ".jpeg"];

function fmtDataBR(isoDate) {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}/.test(isoDate)) return isoDate || "";
  const [ano, mes, dia] = isoDate.slice(0, 10).split("-");
  return `${dia}-${mes}-${ano}`;
}

function findImageInDir(subDir, candidateBases) {
  const fullDir = path.join(__dirname, "public", "images", subDir);
  if (!fs.existsSync(fullDir)) return null;
  for (const base of candidateBases) {
    for (const ext of IMG_EXTS) {
      const file = `${base}${ext}`;
      if (fs.existsSync(path.join(fullDir, file))) return `/images/${subDir}/${file}`;
    }
  }
  return null;
}

function getMansionImageUrl(num) {
  const n = Number(num);
  const pad = String(n).padStart(2, "0");
  return findImageInDir("mansoes", [
    String(n), pad, `mansao-${n}`, `mansao-${pad}`,
    `mansao_${n}`, `mansao_${pad}`, `mansion-${n}`, `mansion-${pad}`
  ]);
}

function getChapterImageUrl(key) {
  return findImageInDir("capitulos", [key, `cap-${key}`, `capitulo-${key}`]);
}

function getAllImagesManifest() {
  const mansoes = {};
  for (let i = 1; i <= 28; i++) {
    const url = getMansionImageUrl(i);
    if (url) mansoes[i] = url;
  }
  const chapterKeys = [
    "capa", "planetas", "partes", "interpretacoes", "ciclos",
    "hoje", "eleicoes", "previsoes", "talismas",
    "retificacao", "vitalidade", "relacionamentos", "carreira"
  ];
  const chapterFallbacks = {
    previsoes: "ciclos",
    retificacao: "planetas",
    vitalidade: "capa",
    relacionamentos: "interpretacoes",
    carreira: "partes"
  };
  const capitulos = {};
  for (const k of chapterKeys) {
    const url = getChapterImageUrl(k) || (chapterFallbacks[k] ? getChapterImageUrl(chapterFallbacks[k]) : null);
    if (url) capitulos[k] = url;
  }
  return { mansoes, capitulos };
}

function computeFullChart(mapa, refDate = new Date(), options = {}) {
  const raw = calculateChartPositions(mapa);
  const base = analyzeTraditionalChart(raw, { seitaModo: mapa.seitaModo, sexo: mapa.sexo });
  const calculo = enrichChartWithTexts(base, mapa, refDate, options);
  const direcoesPrimarias = calculatePrimaryDirections(calculo, mapa, refDate);
  const sintesePreditiva = buildIntegratedPredictiveSynthesis(
    calculo,
    calculo.firdaria,
    direcoesPrimarias,
    calculo.profeccoes,
    calculo.revolucaoSolar
  );

  let horaNatal = null;
  try {
    const birthUtc = toUtcDate(mapa.dataNascimento, mapa.horaNascimento, mapa.fusoHorario);
    const ph = calcPlanetaryHours(birthUtc, mapa.latitude, mapa.longitude, mapa.fusoHorario);
    horaNatal = {
      regenteDia: ph.regenteDia,
      anjoDia: ph.anjoDia.anjo,
      regenteHora: ph.currentHour.planeta,
      anjoHora: ph.currentHour.anjo,
      numeroHora: ph.currentHour.numero,
      periodo: ph.currentHour.periodo,
      intervalo: `${ph.currentHour.inicio} – ${ph.currentHour.fim}`,
      guiaHora: ph.currentHour.guiaHora
    };
  } catch (_) {
    horaNatal = null;
  }

  const rawStarsList = enrichStarsCatalog(
    fixedStarsModule.FIXED_STARS ||
    fixedStarsModule.CATALOG ||
    fixedStarsModule.ESTRELAS_FIXAS ||
    fixedStarsModule.STARS ||
    Object.values(fixedStarsModule).find((v) => Array.isArray(v) && v.length > 0 && (v[0]?.nome || v[0]?.name)) ||
    []
  );

  if (Array.isArray(calculo.estrelasConjuncoes)) {
    calculo.estrelasConjuncoes = enrichStarContacts(calculo.estrelasConjuncoes);
  }

  const todasEstrelasCatalogo = buildFullPrecessedStarsCatalog(rawStarsList, mapa, calculo);

  if (Array.isArray(calculo.estrelasConjuncoes) && Array.isArray(todasEstrelasCatalogo)) {
    const existingNames = new Set(calculo.estrelasConjuncoes.map((s) => s.estrela));
    for (const cat of todasEstrelasCatalogo) {
      const hasRealTarget = cat.alvo && !String(cat.alvo).startsWith("Casa ");
      const isPartil = cat.orb !== null && cat.orb !== undefined && Number(cat.orb) <= 1.0 && hasRealTarget;
      const isConj = Boolean(cat.temConjuncaoNatal) || isPartil;
      if (isConj && !existingNames.has(cat.estrela)) {
        calculo.estrelasConjuncoes.push({
          estrela: cat.estrela,
          mag: cat.mag ?? null,
          constelacao: cat.constelacao,
          lon: cat.lon,
          signo: cat.signo,
          signIndex: cat.signIndex,
          posicao: cat.posicao,
          alvo: cat.alvo || `Casa ${cat.casa}`,
          casa: cat.casa,
          house: cat.casa,
          orb: cat.orb,
          partil: Boolean(cat.partil) || isPartil,
          natureza: cat.natureza,
          texto: cat.texto
        });
        existingNames.add(cat.estrela);
      }
    }
    calculo.estrelasConjuncoes.sort((a, b) => (Number(a.orb ?? 99) - Number(b.orb ?? 99)));
  }

  const fullChart = {
    ...calculo,
    direcoesPrimarias,
    sintesePreditiva,
    horaNatal,
    kameas: KAMEAS,
    todasEstrelasCatalogo
  };

  return applyNatalEditorialReform(fullChart, mapa, refDate);
}

/* ==========================================================================
   GRÁFICO HORIZONTAL DO ALMUTEN FIGURIS (SVG)
   ========================================================================== */
function buildAlmutenChartSVG(ranking, theme = "light") {
  const isDark = theme !== "light";
  const order = ["Vênus", "Júpiter", "Lua", "Mercúrio", "Saturno", "Marte", "Sol"];
  const mapPts = Object.fromEntries((ranking || []).map((r) => [r.planeta, r.pontos]));
  const sortedTop = [...(ranking || [])].sort((a, b) => b.pontos - a.pontos);
  const firstPlanet = sortedTop[0]?.planeta;
  const secondPlanet = sortedTop[1]?.planeta;
  const maxPts = Math.max(35, Math.ceil(((sortedTop[0]?.pontos || 30) + 5) / 5) * 5);

  const pal = isDark
    ? { border: "rgba(226,178,86,0.45)", title: "#f5f0e4", label: "#e6edf7", axis: "#94a3b8", grid: "rgba(226,178,86,0.16)", bar1: "#3b82f6", bar2: "#14b8a6", barOther: "#7c8596" }
    : { border: "rgba(154,114,46,0.52)", title: "#241d15", label: "#241d15", axis: "#635542", grid: "rgba(154,114,46,0.22)", bar1: "#1a3b73", bar2: "#0d6b7c", barOther: "#968c7d" };

  const width = 680, leftPad = 86, chartW = 430, topPad = 48, rowH = 27, barH = 17;
  const height = topPad + order.length * rowH + 30;

  const ticks = [];
  for (let v = 0; v <= maxPts; v += 5) ticks.push(v);
  if (ticks[ticks.length - 1] !== maxPts) ticks.push(maxPts);

  const gridLines = ticks.map((v) => {
    const x = leftPad + (v / maxPts) * chartW;
    return `<line x1="${x.toFixed(1)}" y1="${topPad - 5}" x2="${x.toFixed(1)}" y2="${topPad + order.length * rowH}" stroke="${pal.grid}" stroke-width="1" />
                <text x="${x.toFixed(1)}" y="${topPad + order.length * rowH + 16}" text-anchor="middle" font-size="10.5" fill="${pal.axis}">${v}</text>`;
  }).join("");

  const bars = order.map((planeta, idx) => {
    const pts = Number(mapPts[planeta] || 0);
    const y = topPad + idx * rowH;
    const w = Math.max(pts > 0 ? 4 : 0, (pts / maxPts) * chartW);
    let fill = pal.barOther;
    let suffix = `${pts} pts`;
    if (planeta === firstPlanet) { fill = pal.bar1; suffix = `${pts} pts — Almuten Figuris (1.º)`; }
    else if (planeta === secondPlanet && pts > 0) { fill = pal.bar2; suffix = `${pts} pts — Co-regente (2.º)`; }
    return `<text x="${leftPad - 10}" y="${y + 12}" text-anchor="end" font-size="11" font-weight="700" fill="${pal.label}">${planeta}</text>
                <rect x="${leftPad}" y="${y}" width="${w.toFixed(1)}" height="${barH}" rx="4" fill="${fill}" />
                <text x="${(leftPad + w + 8).toFixed(1)}" y="${y + 12}" font-size="10.5" font-weight="600" fill="${pal.label}">${suffix}</text>`;
  }).join("");

  return `<div style="border:1px solid ${pal.border}; border-radius:10px; padding:10px 12px; margin:10px 0 12px; break-inside:avoid;">
      <svg viewBox="0 0 ${width} ${height}" style="width:100%; height:auto; display:block;" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Pontuação do Almuten Figuris">
        <text x="12" y="20" font-size="12.5" font-weight="700" fill="${pal.title}">Pontuação do Almuten Figuris</text>
        <line x1="12" y1="30" x2="${width - 12}" y2="30" stroke="${pal.border}" stroke-width="1" />
        ${gridLines}
        <line x1="${leftPad}" y1="${topPad + order.length * rowH}" x2="${leftPad + chartW}" y2="${topPad + order.length * rowH}" stroke="${pal.border}" stroke-width="1" />
        ${bars}
      </svg>
    </div>`;
}

/* ==========================================================================
   MIDDLEWARES & ROTAS DE CMS / IMAGENS / MAPAS
   ========================================================================== */
/* CORS para empacotamento nativo via Capacitor (Android https://localhost / http://localhost e iOS capacitor://localhost) */
const ALLOWED_ORIGINS = new Set([
  "https://localhost",
  "http://localhost",
  "capacitor://localhost",
  "http://localhost:3000",
  "http://127.0.0.1:3000"
]);

if (process.env.CORS_ORIGINS) {
  for (const o of process.env.CORS_ORIGINS.split(",")) {
    const trimmed = o.trim();
    if (trimmed) ALLOWED_ORIGINS.add(trimmed);
  }
}

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && (ALLOWED_ORIGINS.has(origin) || /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin))) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Pegasus-Mapas");
    res.setHeader("Access-Control-Allow-Credentials", "true");
  }
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ extended: true, limit: "15mb" }));

app.use((req, res, next) => {
  const hdr = req.headers["x-pegasus-mapas"];
  if (!hdr) return next();
  try {
    const parsed = JSON.parse(Buffer.from(String(hdr), "base64").toString("utf8"));
    if (Array.isArray(parsed)) {
      return requestMapStore.run(parsed, () => next());
    }
  } catch (_) { }
  next();
});

app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.get("/api/cms", (req, res) => res.json(cms.getCms()));
app.post("/api/cms", (req, res) => res.json(cms.saveCms(req.body)));
app.delete("/api/cms", (req, res) => {
  const { scope, mapId } = req.query;
  res.json(cms.resetCms(scope || "all", mapId || null));
});

app.get("/api/imagens", (req, res) => res.json(getAllImagesManifest()));
app.get("/api/mapas", (req, res) => res.json(dbProxy.listarMapas()));

app.get("/api/mapas/:id", (req, res) => {
  const mapa = dbProxy.buscarPorId(req.params.id);
  if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
  res.json(mapa);
});

app.post("/api/mapas", (req, res) => {
  const { nome, dataNascimento, cidade, latitude, longitude } = req.body;
  if (!nome || !dataNascimento || !cidade || latitude === undefined || longitude === undefined) {
    return res.status(400).json({ erro: "Preencha nome, data, cidade, latitude e longitude." });
  }
  res.status(201).json(dbProxy.criarMapa(req.body));
});

app.put("/api/mapas/:id", (req, res) => {
  const atualizado = dbProxy.atualizarMapa(req.params.id, req.body);
  if (!atualizado) return res.status(404).json({ erro: "Mapa não encontrado." });
  res.json(atualizado);
});

app.put("/api/mapas/:id/filtros", (req, res) => {
  const atualizado = dbProxy.atualizarFiltros(req.params.id, req.body?.filtros ?? null);
  if (!atualizado) return res.status(404).json({ erro: "Mapa não encontrado." });
  res.json(atualizado);
});

app.delete("/api/mapas/:id", (req, res) => {
  const removido = dbProxy.excluirMapa(req.params.id);
  if (!removido) return res.status(404).json({ erro: "Mapa não encontrado." });
  res.status(204).send();
});

app.use("/api/geo", require("./routes/geo")());

app.use(require("./routes/complementos")(dbProxy, computeFullChart));

/* ==========================================================================
   ROTAS ASTROLÓGICAS (NATAL, PREVISÕES, HOJE, ELEIÇÕES & TALISMÃS)
   ========================================================================== */
app.get("/api/mapas/:id/calcular", (req, res) => {
  try {
    const mapa = dbProxy.buscarPorId(req.params.id);
    if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
    const calculo = computeFullChart(mapa, new Date());
    res.json({ mapa, calculo });
  } catch (err) {
    res.status(500).json({ erro: "Falha ao calcular o mapa natal.", detalhe: err.message });
  }
});

app.get("/api/mapas/:id/previsoes", (req, res) => {
  try {
    const mapa = dbProxy.buscarPorId(req.params.id);
    if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
    const refDate = req.query.data ? new Date(`${req.query.data}T12:00:00Z`) : new Date();
    const safeDate = Number.isNaN(refDate.getTime()) ? new Date() : refDate;
    const firdariaNocturna = req.query.firdariaNocturna === "bonatti" ? "bonatti" : "abumashar";
    const c = computeFullChart(mapa, safeDate, { firdariaNocturna });
    const payload = {
      mapa,
      dataReferencia: safeDate.toISOString().slice(0, 10),
      firdaria: c.firdaria,
      direcoesPrimarias: c.direcoesPrimarias,
      profeccoes: c.profeccoes,
      revolucaoSolar: c.revolucaoSolar,
      retornosPlanetarios: c.retornosPlanetarios,
      sintesePreditiva: c.sintesePreditiva,
      proximos12Meses: c.proximos12Meses
    };
    applyPrevisoesEditorialReform(payload, c, mapa, safeDate);
    res.json(payload);
  } catch (err) {
    res.status(500).json({ erro: "Falha ao calcular previsões.", detalhe: err.message });
  }
});

app.get("/api/mapas/:id/hoje", (req, res) => {
  try {
    const mapa = dbProxy.buscarPorId(req.params.id);
    if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
    res.json({ mapa, hoje: analyzeToday(mapa, req.query.data) });
  } catch (err) {
    console.error("Erro em /hoje:", err);
    res.status(500).json({ erro: "Falha ao calcular o céu de hoje.", detalhe: err.message });
  }
});

app.get("/api/mapas/:id/dia-semana", (req, res) => {
  try {
    const mapa = dbProxy.buscarPorId(req.params.id);
    if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
    res.json(buildDayAndWeekHighlights(mapa, req.query.data));
  } catch (err) {
    res.status(500).json({ erro: "Falha ao calcular O Dia e a Semana pela Frente.", detalhe: err.message });
  }
});

app.get("/api/eleicoes/propositos", (req, res) => res.json(PURPOSES));
app.get("/api/estrelas", (req, res) => res.json(BEHENIAN_STARS));

app.post("/api/mapas/:id/eleicoes/avaliar", (req, res) => {
  try {
    const mapa = dbProxy.buscarPorId(req.params.id);
    if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
    const ev = evaluateSpecificMoment(mapa, req.body.dataHora, req.body.proposito);
    ev.kamea = ev.kamea || KAMEAS[ev.horaRegente] || null;
    res.json(ev);
  } catch (err) {
    res.status(500).json({ erro: "Falha ao avaliar momento.", detalhe: err.message });
  }
});

app.post("/api/mapas/:id/eleicoes/buscar", (req, res) => {
  try {
    const mapa = dbProxy.buscarPorId(req.params.id);
    if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
    const { de, ate, proposito, ordenarPor } = req.body;
    const lista = searchBestElections(mapa, de, ate, proposito, 16, ordenarPor || "qualidade");
    res.json(lista);
  } catch (err) {
    res.status(500).json({ erro: "Falha ao buscar eleições.", detalhe: err.message });
  }
});

app.post("/api/mapas/:id/eleicoes/planetas", (req, res) => {
  try {
    const mapa = dbProxy.buscarPorId(req.params.id);
    if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
    res.json(searchPlanetaryElections(mapa, req.body));
  } catch (err) {
    res.status(500).json({ erro: "Falha nas eleições planetárias.", detalhe: err.message });
  }
});

app.post("/api/mapas/:id/eleicoes/estrelas", (req, res) => {
  try {
    const mapa = dbProxy.buscarPorId(req.params.id);
    if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
    res.json(searchFixedStarElections(mapa, req.body));
  } catch (err) {
    res.status(500).json({ erro: "Falha nas eleições estelares.", detalhe: err.message });
  }
});

app.post("/api/mapas/:id/eleicoes/vertice", (req, res) => {
  try {
    const mapa = dbProxy.buscarPorId(req.params.id);
    if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
    res.json(searchVertexTransits(mapa, req.body.de, req.body.ate));
  } catch (err) {
    res.status(500).json({ erro: "Falha nos trânsitos ao Vértice.", detalhe: err.message });
  }
});

app.post("/api/mapas/:id/talismas/buscar", (req, res) => {
  try {
    const mapa = dbProxy.buscarPorId(req.params.id);
    if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
    res.json(searchTalismans(mapa, req.body));
  } catch (err) {
    res.status(500).json({ erro: "Falha na busca de talismãs.", detalhe: err.message });
  }
});

app.get("/api/mapas/:id/talismas/semana", (req, res) => {
  try {
    const mapa = dbProxy.buscarPorId(req.params.id);
    if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
    const de = new Date().toISOString().slice(0, 10);
    const ate = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
    const plan = searchTalismans(mapa, { tipo: "planetarios", de, ate, ordenarPor: "proximo", limit: 6 });
    const estr = searchTalismans(mapa, { tipo: "estrelas", de, ate, ordenarPor: "proximo", limit: 6 });
    const janelas = [...plan, ...estr].sort((a, b) => new Date(a.dataIso) - new Date(b.dataIso)).slice(0, 8);
    res.json({ de, ate, janelas });
  } catch (err) {
    res.status(500).json({ erro: "Falha ao calcular talismãs da semana.", detalhe: err.message });
  }
});

app.use("/api/mapas/:id/previsoes-avancadas", require("./routes/previsoes-avancadas")(dbProxy));
app.use("/api/mapas/:id/retificacao", require("./routes/retificacao")(dbProxy));
app.use("/api/mapas", require("./routes/modulos-avancados")(dbProxy, computeFullChart));

/* ==========================================================================
   ROTA DE RELATÓRIO / EXPORTAÇÃO PDF — PADRÃO EDITORIAL PÉGASUS OTIMIZADO
   ========================================================================== */
app.all("/relatorio/:id", (req, res) => {
  let mapa = null;
  if (req.body?.mapaJson) {
    try { mapa = JSON.parse(req.body.mapaJson); } catch (_) { }
  }
  if (!mapa) mapa = dbProxy.buscarPorId(req.params.id);
  if (!mapa) return res.status(404).send("Mapa não encontrado.");

  const c = computeFullChart(mapa, new Date());
  let cmsSnapshot = cms.getCms();
  if (req.body?.cmsJson) {
    try { cmsSnapshot = JSON.parse(req.body.cmsJson); } catch (_) { }
  }

  const savedF = mapa.filtros || null;
  const savedStars = Array.isArray(savedF?.estrelas)
    ? savedF.estrelas
    : (Array.isArray(savedF?.stars) ? savedF.stars : null);
  const savedParts = Array.isArray(savedF?.partes)
    ? savedF.partes
    : (Array.isArray(savedF?.parts) ? savedF.parts : null);

  const baseStars = c.estrelasConjuncoes || [];

  const selectedStars = req.query.stars !== undefined
    ? [...new Set(req.query.stars.split(",").map((s) => s.trim()).filter(Boolean))]
    : (savedStars !== null
      ? [...new Set(savedStars)]
      : [...new Set(
        baseStars
          .filter((s) => Boolean(s.partil) || (s.orb !== null && s.orb !== undefined && Number(s.orb) <= 1.0))
          .map((s) => s.estrela)
      )]);

  const selectedParts = req.query.parts !== undefined
    ? req.query.parts.split(",").map((s) => s.trim()).filter(Boolean)
    : savedParts;

  let estrelasFiltradas = baseStars;
  if (selectedStars !== null) {
    const mapBase = new Map();
    for (const s of baseStars) {
      if (!mapBase.has(s.estrela)) mapBase.set(s.estrela, []);
      mapBase.get(s.estrela).push(s);
    }
    const mapCat = new Map((c.todasEstrelasCatalogo || []).map((s) => [s.estrela, s]));

    estrelasFiltradas = selectedStars.flatMap((nome) => {
      const cat = mapCat.get(nome);
      if (mapBase.has(nome)) {
        return mapBase.get(nome).map((b) => ({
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
        mag: cat.mag ?? null,
        constelacao: cat.constelacao,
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

  const allowedStarsSet = new Set(estrelasFiltradas.map((s) => s.estrela));
  const stripUnselectedStars = (txt = "") => {
    if (selectedStars === null) return txt;
    let out = String(txt);
    for (const st of baseStars) {
      if (!allowedStarsSet.has(st.estrela)) {
        const esc = st.estrela.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        out = out.replace(new RegExp(`[^.!?]*\\b${esc}\\b[^.!?]*[.!?]?\\s*`, "gi"), "");
      }
    }
    return out.trim();
  };

  const partesFiltradas = selectedParts !== null
    ? c.partes.filter((p) => selectedParts.includes(p.nome))
    : c.partes;

  const aspectosFiltrados = computeFilteredAspects(c, {
    aspectType: req.query.aspectType || savedF?.aspectType || "signo_mediedade",
    limitMaxOrbEnabled: req.query.limitMaxOrbEnabled !== undefined
      ? req.query.limitMaxOrbEnabled === "1"
      : Boolean(savedF?.limitMaxOrbEnabled),
    limitMaxOrbDeg: req.query.limitMaxOrbDeg !== undefined
      ? Number(req.query.limitMaxOrbDeg) || 0
      : Number(savedF?.limitMaxOrbDeg) || 0
  });

  const cParaSvg = { ...c, nomeMapa: mapa.nome, estrelasConjuncoes: estrelasFiltradas };

  const PDF_THEMES = {
    light: {
      isDark: false, bgSolid: "#efe5cc", bgViewport: "#dfd2b2",
      cardBg: "rgba(252, 249, 242, 0.94)", elevBg: "rgba(236, 226, 200, 0.78)",
      blockBg: "rgba(255, 250, 238, 0.72)", monthBg: "rgba(252, 249, 242, 0.94)",
      textPrimary: "#241d15", textMuted: "#5e4e39",
      accent: "#a2711f", accentStrong: "#6e480c", accentSoft: "rgba(156, 108, 28, 0.12)",
      pageNumColor: "#7d5313", pageBorderScreen: "rgba(154, 114, 46, 0.48)",
      cronoTagColor: "#8b5e2b", zebraBg: "rgba(154, 114, 46, 0.045)",
      thBg: "rgba(154, 114, 46, 0.13)", tableBorder: "rgba(154, 114, 46, 0.30)",
      monthBorder: "#d5c5a3", monthHeadBorder: "#e3d6bc", monthDash: "#dfd1b6",
      okCol: "#186b3b", warnCol: "#ad2820",
      starStroke: "%239a722e", starDot: "%237d5313"
    },
    dark: {
      isDark: true, bgSolid: "#1b2538", bgViewport: "#121a29",
      cardBg: "rgba(33, 46, 70, 0.92)", elevBg: "rgba(42, 58, 86, 0.88)",
      blockBg: "rgba(33, 46, 70, 0.60)", monthBg: "rgba(25, 43, 72, 0.88)",
      textPrimary: "#f2ede2", textMuted: "#bcc8dc",
      accent: "#d4a64e", accentStrong: "#f0d58e", accentSoft: "rgba(212, 166, 78, 0.16)",
      pageNumColor: "#e2b85c", pageBorderScreen: "rgba(226, 178, 86, 0.52)",
      cronoTagColor: "#e8c16d", zebraBg: "rgba(255, 255, 255, 0.03)",
      thBg: "rgba(226, 178, 86, 0.14)", tableBorder: "rgba(226, 178, 86, 0.25)",
      monthBorder: "rgba(226, 178, 86, 0.28)", monthHeadBorder: "rgba(226, 178, 86, 0.22)", monthDash: "rgba(226, 178, 86, 0.24)",
      okCol: "#45dfa8", warnCol: "#f87878",
      starStroke: "%23e2b85c", starDot: "%23fff6e0"
    },
    obsidian: {
      isDark: true, bgSolid: "#090c12", bgViewport: "#05070a",
      cardBg: "rgba(16, 20, 30, 0.95)", elevBg: "rgba(22, 28, 42, 0.92)",
      blockBg: "rgba(18, 23, 34, 0.72)", monthBg: "rgba(16, 21, 32, 0.92)",
      textPrimary: "#f6f2e9", textMuted: "#a8b1c4",
      accent: "#e0a82e", accentStrong: "#f8d47a", accentSoft: "rgba(224, 168, 46, 0.17)",
      pageNumColor: "#f8d47a", pageBorderScreen: "rgba(224, 168, 46, 0.56)",
      cronoTagColor: "#f5cc6c", zebraBg: "rgba(255, 255, 255, 0.025)",
      thBg: "rgba(224, 168, 46, 0.15)", tableBorder: "rgba(224, 168, 46, 0.26)",
      monthBorder: "rgba(224, 168, 46, 0.30)", monthHeadBorder: "rgba(224, 168, 46, 0.24)", monthDash: "rgba(224, 168, 46, 0.25)",
      okCol: "#4cc38a", warnCol: "#f07167",
      starStroke: "%23f5d487", starDot: "%23fff6e0"
    },
    emerald: {
      isDark: true, bgSolid: "#071a17", bgViewport: "#04110f",
      cardBg: "rgba(12, 38, 33, 0.94)", elevBg: "rgba(17, 50, 44, 0.92)",
      blockBg: "rgba(13, 40, 35, 0.68)", monthBg: "rgba(12, 36, 31, 0.90)",
      textPrimary: "#f2f6f3", textMuted: "#9ec0b7",
      accent: "#d8b46a", accentStrong: "#f2d99d", accentSoft: "rgba(216, 180, 106, 0.18)",
      pageNumColor: "#f2d99d", pageBorderScreen: "rgba(216, 180, 106, 0.54)",
      cronoTagColor: "#ead092", zebraBg: "rgba(158, 230, 207, 0.035)",
      thBg: "rgba(216, 180, 106, 0.15)", tableBorder: "rgba(216, 180, 106, 0.26)",
      monthBorder: "rgba(216, 180, 106, 0.30)", monthHeadBorder: "rgba(216, 180, 106, 0.24)", monthDash: "rgba(216, 180, 106, 0.25)",
      okCol: "#52d19a", warnCol: "#ec776b",
      starStroke: "%239ee6cf", starDot: "%23f2d99d"
    },
    twilight: {
      isDark: true, bgSolid: "#120d24", bgViewport: "#0b0817",
      cardBg: "rgba(30, 23, 56, 0.94)", elevBg: "rgba(40, 31, 74, 0.92)",
      blockBg: "rgba(32, 24, 60, 0.68)", monthBg: "rgba(27, 21, 52, 0.90)",
      textPrimary: "#f5f2ff", textMuted: "#bab2da",
      accent: "#d9a86c", accentStrong: "#f3d2a4", accentSoft: "rgba(196, 181, 253, 0.18)",
      pageNumColor: "#f3d2a4", pageBorderScreen: "rgba(196, 181, 253, 0.52)",
      cronoTagColor: "#e6c3ff", zebraBg: "rgba(196, 181, 253, 0.04)",
      thBg: "rgba(196, 181, 253, 0.15)", tableBorder: "rgba(196, 181, 253, 0.26)",
      monthBorder: "rgba(196, 181, 253, 0.30)", monthHeadBorder: "rgba(196, 181, 253, 0.24)", monthDash: "rgba(196, 181, 253, 0.25)",
      okCol: "#5cd4a2", warnCol: "#f27b7b",
      starStroke: "%23dcd2ff", starDot: "%23f3d2a4"
    }
  };
  const reqTheme = String(req.query.theme || "light").toLowerCase();
  const theme = PDF_THEMES[reqTheme] ? reqTheme : "light";
  const tp = PDF_THEMES[theme];
  const isDark = tp.isDark;
  const bgSolid = tp.bgSolid;
  const bgViewport = tp.bgViewport;
  const pageNumColor = tp.pageNumColor;
  const pageBorderScreen = tp.pageBorderScreen;
  const cronoTagColor = tp.cronoTagColor;
  const zebraBg = tp.zebraBg;
  const thBg = tp.thBg;
  const tableBorder = tp.tableBorder;
  const starStroke = tp.starStroke;
  const starDot = tp.starDot;
  const starBgSvg = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'%3E%3Cg fill='none'%3E%3Cpath d='M24 18 L25.2 21.8 L29 23 L25.2 24.2 L24 28 L22.8 24.2 L19 23 L22.8 21.8 Z' fill='${starStroke}' fill-opacity='${isDark ? "0.18" : "0.13"}'/%3E%3Cpath d='M92 78 L93 81 L96 82 L93 83 L92 86 L91 83 L88 82 L91 81 Z' fill='${starStroke}' fill-opacity='${isDark ? "0.15" : "0.11"}'/%3E%3Ccircle cx='68' cy='28' r='1.1' fill='${starDot}' fill-opacity='${isDark ? "0.18" : "0.12"}'/%3E%3Ccircle cx='18' cy='88' r='1.0' fill='${starDot}' fill-opacity='${isDark ? "0.14" : "0.10"}'/%3E%3Ccircle cx='104' cy='24' r='0.9' fill='${starStroke}' fill-opacity='${isDark ? "0.16" : "0.10"}'/%3E%3Ccircle cx='54' cy='96' r='1.1' fill='${starDot}' fill-opacity='${isDark ? "0.14" : "0.10"}'/%3E%3C/g%3E%3C/svg%3E")`;
  const listaPlanetas = Object.values(c.planetas);

  const capaImg = getChapterImageUrl("capa");
  const planetasImg = getChapterImageUrl("planetas");
  const partesImg = getChapterImageUrl("partes");
  const interpImg = getChapterImageUrl("interpretacoes");
  const ciclosImg = getChapterImageUrl("ciclos");
  const mansaoImg = getMansionImageUrl(c.mansaoLunar.numero);

  const ASP_GLYPH = { Conjunção: "☌", Sextil: "∗", Quadratura: "□", Trígono: "△", Oposição: "☍" };
  const fmtOrbDM = (orbDeg) => {
    const d = Math.floor(orbDeg);
    const m = Math.round((orbDeg - d) * 60);
    return `${d}°${String(m).padStart(2, "0")}'`;
  };

  // Condensador elegante para os 12 meses no PDF (2 a 3 cards por página)
  const formatMonthAspectsForPdf = (aspectos = []) => {
    const priorizados = [
      ...aspectos.filter((a) => a.isCronocrator),
      ...aspectos.filter((a) => !a.isCronocrator && a.isRelationshipLot),
      ...aspectos.filter((a) => !a.isCronocrator && !a.isRelationshipLot)
    ];
    const vistos = new Set();
    const unicos = [];
    for (const a of priorizados) {
      const k = `${a.transito}_${a.aspecto}_${a.natal}`;
      if (vistos.has(k)) continue;
      vistos.add(k);
      unicos.push(a);
      if (unicos.length >= 5) break;
    }
    return unicos.map((a) => {
      const txtLimpo = String(a.texto || "")
        .replace(/\s*Pela Regra de Ouro, ativar .*?movimenta diretamente relacionamentos\.?/gi, "")
        .replace(/\s*Sincronizado ao ciclo anual \(.*?\)\./gi, "")
        .trim();
      const tagCurta = a.cronocratorTag
        ? a.cronocratorTag.replace(/Dispositor de [^\]]+/i, "Dispositor Afetivo")
        : "";
      return `<li><strong>${a.transito} ${a.glyph} ${a.natal}</strong> (${a.aspecto}, ${a.faixa})${tagCurta ? ` <span style="color:${cronoTagColor}; font-weight:600;">${tagCurta}</span>` : ""} — ${txtLimpo}</li>`;
    }).join("");
  };

  const st = cmsSnapshot.styles || {};

  // PDF Modular: lê ?sections=natal,casas,aspectos,relacionamentos,vitalidade,previsoes
  const rawSections = String(req.query?.sections || req.body?.sections || "").trim();
  const SECTION_MAP = {
    capa: ["sec-intro", "sec-visao"],
    natal: ["sec-intro", "sec-visao", "sec-cap1", "sec-cap2", "sec-cap3", "sec-cap4"],
    casas: ["sec-cap5"],
    estrelas_fixas: ["sec-cap5"],
    aspectos: ["sec-cap6"],
    relacionamentos: ["sec-cap7"],
    vitalidade: ["sec-cap8", "sec-cap9"],
    firdaria: ["sec-cap10"],
    profeccoes: ["sec-cap11"],
    revolucao_solar: ["sec-cap11"],
    revolucao_lunar: ["sec-cap11"],
    previsoes: ["sec-cap10", "sec-cap11"]
  };
  let allowedSecIds = null;
  if (rawSections) {
    const keys = rawSections.split(",").map((s) => s.trim().toLowerCase()).filter((k) => SECTION_MAP[k]);
    if (keys.length) {
      allowedSecIds = new Set(["sec-visao", "sec-cap12", "sec-bib"]);
      for (const k of keys) {
        for (const sid of SECTION_MAP[k]) allowedSecIds.add(sid);
      }
    }
  }

  const allTocItems = [
    { id: "sec-intro", key: "title_intro", titulo: "Introdução ao Mapa Natal por Pégasus" },
    { id: "sec-visao", key: "title_visao", titulo: "Mapa Natal: Visão do Céu no Nascimento" },
    { id: "sec-cap1", key: "title_cap1", titulo: "Capítulo 1: Pilares Estruturais e Escopo Geral do Mapa" },
    { id: "sec-cap2", key: "title_cap2", titulo: "Capítulo 2: Sol, Lua e Ascendente" },
    { id: "sec-cap3", key: "title_cap3", titulo: "Capítulo 3: Mercúrio, Vênus e Marte" },
    { id: "sec-cap4", key: "title_cap4", titulo: "Capítulo 4: Júpiter, Saturno e Nodos Lunares" },
    { id: "sec-cap5", key: "title_cap5", titulo: "Capítulo 5: As 12 Casas, Estrelas Fixas e Partes Árabes" },
    { id: "sec-cap6", key: "title_cap6", titulo: "Capítulo 6: Aspectos, Recepção e Contraste de Naturezas" },
    { id: "sec-cap7", key: "title_cap7", titulo: "Capítulo 7: Relacionamentos, Carreira e Raízes" },
    { id: "sec-cap8", key: "title_cap8", titulo: "Capítulo 8: Corpo Físico e Saúde" },
    { id: "sec-cap9", key: "title_cap9", titulo: "Capítulo 9: Mansões Lunares, Talismãs e Duodécimas" },
    { id: "sec-cap10", key: "title_cap10", titulo: "Capítulo 10: Firdaria, Subfirdarias e Retornos Planetários" },
    { id: "sec-cap11", key: "title_cap11", titulo: "Capítulo 11: Profecções, Revoluções, Direções e Trânsitos" },
    { id: "sec-cap12", key: "title_cap12", titulo: "Capítulo 12: Conclusão e Reflexões Finais" },
    { id: "sec-bib", key: "title_bib", titulo: "Bibliografia Básica: Fontes e Referências de Estudo" }
  ];
  const tocItems = allowedSecIds ? allTocItems.filter((item) => allowedSecIds.has(item.id)) : allTocItems;
  const hiddenSecCss = allowedSecIds
    ? allTocItems
        .filter((item) => !allowedSecIds.has(item.id))
        .map((item) => `#${item.id} { display: none !important; }`)
        .join("\n    ")
    : "";

  const html = `<!DOCTYPE html>
<html lang="pt-BR" data-theme="${theme}">
<head>
  <meta charset="UTF-8" />
  <link rel="icon" href="/enif.ico" type="image/x-icon" />
  <title>Relatório Natal — ${mapa.nome}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700&family=Cormorant+Garamond:ital,wght@0,500;0,700;1,500&family=EB+Garamond:ital,wght@0,400;0,600;1,400&family=Inter:wght@400;500;600;700&family=Lora:ital,wght@0,400;0,600;1,400&family=Noto+Sans+Symbols+2&family=Playfair+Display:ital,wght@0,600;0,700;1,600&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/css/styles.css" />
  <link rel="stylesheet" href="/css/polish.css" />
  <style>
    :root {
      --cms-font-heading: ${st.fontHeading || "Georgia, serif"};
      --cms-font-body: ${st.fontBody || "system-ui, sans-serif"};
      --cms-title-scale: ${st.titleScale || "1"};
      --cms-base-size: ${st.baseSize || "16px"};
    }
    @page {
      size: A4 portrait;
      margin: 15mm 14mm 17mm 14mm;
      background-color: ${bgSolid};
      background-image: ${starBgSvg};
      @bottom-center {
        content: "— " counter(page) " —";
        font-family: Georgia, serif;
        font-size: 8.5pt;
        color: ${pageNumColor};
        vertical-align: middle;
      }
    }
    @page :first { margin: 0; @bottom-center { content: none; } }
    html, body { margin: 0 !important; padding: 0 !important; background-color: ${bgSolid} !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body { padding: 24px 0 48px !important; font-variant-emoji: text; }
    .astro-glyph { font-family: 'Noto Sans Symbols 2', 'DejaVu Sans', 'Segoe UI Symbol', 'Apple Symbols', sans-serif; font-style: normal; font-weight: 400; }
    .data-table td, .data-table th { font-variant-numeric: tabular-nums; vertical-align: top; }
    .report-sheet { max-width: 820px; margin: 0 auto; display: block; position: relative; z-index: 2; }
    .report-actions { display: flex; justify-content: flex-end; gap: 10px; padding: 0 8px; margin-bottom: 18px; }
    .pdf-cover, .pdf-chapter { margin-bottom: 20px; }
    .pdf-cover { min-height: 90vh; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; padding: 40px 32px; border-radius: 16px; background: var(--bg-card); border: 1.5px solid var(--border-strong); box-shadow: var(--shadow-card); }
    .pdf-cover .cover-emblem { width: 82px; height: 82px; object-fit: contain; border-radius: 16px; background: #070b14; padding: 8px; border: 1.5px solid var(--border-strong); margin-bottom: 22px; }
    .pdf-cover .cover-art { max-width: 280px; width: 100%; border-radius: 14px; border: 2px solid var(--border-strong); margin: 22px auto; display: block; }
    .pdf-chapter { background: var(--bg-card); border: 1px solid var(--border); border-radius: 14px; padding: 22px 24px; box-shadow: var(--shadow-card); }

    .chapter-banner {
      width: 100%;
      max-height: 155px;
      object-fit: cover;
      object-position: center 25%;
      border-radius: 10px;
      margin-bottom: 10px;
      display: block;
    }
    .chapter-title {
      font-family: var(--cms-font-heading);
      font-size: calc(1.26rem * var(--cms-title-scale));
      font-weight: 500;
      color: var(--text-primary);
      border-left: 3.5px solid var(--accent);
      padding-left: 12px;
      margin: 4px 0 12px;
      break-after: avoid;
      page-break-after: avoid;
    }
    .sub-heading, .qe-heading {
      font-family: var(--cms-font-heading);
      font-size: calc(0.98rem * var(--cms-title-scale));
      color: var(--accent-strong);
      margin: 14px 0 6px;
      break-after: avoid;
      page-break-after: avoid;
    }
    .keep-block {
      break-inside: avoid;
      page-break-inside: avoid;
      margin-bottom: 10px;
    }

    .prose { font-size: 0.86rem; line-height: 1.56; color: var(--text-primary); text-align: justify; margin-bottom: 8px; orphans: 3; widows: 3; }
    .toc-list { display: flex; flex-direction: column; gap: 9px; margin-top: 14px; }
    .toc-row { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; padding: 4px 2px; text-decoration: none; color: var(--text-primary); font-size: 0.9rem; }
    .toc-dots { flex: 1; border-bottom: 1px dotted var(--border-strong); margin: 0 8px; }
    .toc-page { font-weight: 700; color: var(--accent-strong); min-width: 26px; text-align: right; }

    .editorial-block {
      background: ${tp.blockBg};
      border: 1px solid ${tableBorder};
      border-left: 3.5px solid var(--accent);
      border-radius: 0 8px 8px 0;
      padding: 10px 14px;
      margin-bottom: 11px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .editorial-block p + p {
      margin-top: 6px;
    }
    .editorial-block.allow-flow {
      break-inside: auto;
      page-break-inside: auto;
    }
    .editorial-block h3 { font-family: var(--cms-font-heading); font-size: 0.95rem; color: var(--accent-strong); margin: 0 0 5px; line-height: 1.3; }
    .editorial-block p { font-size: 0.835rem; line-height: 1.54; color: var(--text-primary); text-align: justify; }
    .planet-tech-details {
      margin-top: 7px !important;
      padding-top: 6px;
      border-top: 1px dashed ${tableBorder};
      font-size: 0.76rem !important;
      color: var(--text-secondary);
    }
    .planet-tech-details > summary { display: none !important; }
    .editorial-plain { margin-bottom: 12px; }
    .editorial-plain h3 { font-family: var(--cms-font-heading); font-size: 0.96rem; color: var(--accent-strong); margin-bottom: 5px; }
    .editorial-plain p { font-size: 0.86rem; line-height: 1.56; color: var(--text-primary); text-align: justify; }
    .native-banner-line { font-size: 0.86rem; line-height: 1.5; color: var(--text-primary); border-left: 3.5px solid var(--accent); padding: 4px 0 4px 12px; margin-bottom: 10px; }

    /* Tabelas compactas, harmônicas e com proporção travada após quebras de página */
    .table-card {
      background: transparent;
      border: 1px solid ${tableBorder};
      border-radius: 6px;
      padding: 0;
      margin: 5px 0 12px;
      overflow: visible;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .table-card.allow-split {
      break-inside: auto;
      page-break-inside: auto;
      border: none;
      border-radius: 0;
      overflow: visible;
    }
    .report-sheet .data-table {
      width: 100% !important;
      max-width: 100% !important;
      table-layout: fixed !important;
      border-collapse: collapse;
      background: transparent;
    }
    .report-sheet .data-table[data-split-from] {
      border-top: 1px solid ${tableBorder};
    }
    .report-sheet .data-table th {
      position: static !important;
      background: ${thBg} !important;
      color: var(--accent-strong) !important;
      font-size: 6.9pt !important;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      padding: 5px 6px !important;
      border-top: 1px solid ${tableBorder};
      border-bottom: 1.2px solid var(--border-strong);
      line-height: 1.25;
      vertical-align: middle;
    }
    .report-sheet .data-table td {
      padding: 4.5px 6px !important;
      font-size: 7.9pt !important;
      line-height: 1.34 !important;
      border-bottom: 1px solid ${tableBorder};
      overflow-wrap: break-word;
      word-break: normal;
      vertical-align: top;
      color: var(--text-primary);
    }
    .report-sheet .data-table tbody tr:nth-child(even) {
      background: ${zebraBg};
    }
    .report-sheet .data-table thead {
      display: table-header-group;
    }
    .report-sheet .data-table tbody tr,
    .report-sheet .data-table td,
    .report-sheet .data-table th {
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .report-sheet .data-table .col-nowrap {
      white-space: nowrap;
    }

    /* Larguras explícitas em TH e TD (impede distorção quando o Paged.js divide a tabela) */
    .tbl-estrelas th:nth-child(1), .tbl-estrelas td:nth-child(1) { width: 14% !important; }
    .tbl-estrelas th:nth-child(2), .tbl-estrelas td:nth-child(2) { width: 6% !important; }
    .tbl-estrelas th:nth-child(3), .tbl-estrelas td:nth-child(3) { width: 13% !important; }
    .tbl-estrelas th:nth-child(4), .tbl-estrelas td:nth-child(4) { width: 13% !important; }
    .tbl-estrelas th:nth-child(5), .tbl-estrelas td:nth-child(5) { width: 8% !important; }
    .tbl-estrelas th:nth-child(6), .tbl-estrelas td:nth-child(6) { width: 46% !important; }

    .tbl-partes th:nth-child(1), .tbl-partes td:nth-child(1) { width: 23% !important; }
    .tbl-partes th:nth-child(2), .tbl-partes td:nth-child(2) { width: 18% !important; font-variant-numeric: tabular-nums; }
    .tbl-partes th:nth-child(3), .tbl-partes td:nth-child(3) { width: 12% !important; }
    .tbl-partes th:nth-child(4), .tbl-partes td:nth-child(4) { width: 47% !important; }

    .tbl-fisionomia th:nth-child(1), .tbl-fisionomia td:nth-child(1) { width: 17% !important; }
    .tbl-fisionomia th:nth-child(2), .tbl-fisionomia td:nth-child(2) { width: 22% !important; }
    .tbl-fisionomia th:nth-child(3), .tbl-fisionomia td:nth-child(3) { width: 61% !important; }

    .tbl-duodecimas th:nth-child(1), .tbl-duodecimas td:nth-child(1) { width: 13% !important; }
    .tbl-duodecimas th:nth-child(2), .tbl-duodecimas td:nth-child(2) { width: 14% !important; }
    .tbl-duodecimas th:nth-child(3), .tbl-duodecimas td:nth-child(3) { width: 16% !important; }
    .tbl-duodecimas th:nth-child(4), .tbl-duodecimas td:nth-child(4) { width: 15% !important; }
    .tbl-duodecimas th:nth-child(5), .tbl-duodecimas td:nth-child(5) { width: 42% !important; }

    .tbl-mansoes-prio th:nth-child(1), .tbl-mansoes-prio td:nth-child(1) { width: 13% !important; }
    .tbl-mansoes-prio th:nth-child(2), .tbl-mansoes-prio td:nth-child(2) { width: 25% !important; }
    .tbl-mansoes-prio th:nth-child(3), .tbl-mansoes-prio td:nth-child(3) { width: 15% !important; white-space: nowrap; }
    .tbl-mansoes-prio th:nth-child(4), .tbl-mansoes-prio td:nth-child(4) { width: 23% !important; }
    .tbl-mansoes-prio th:nth-child(5), .tbl-mansoes-prio td:nth-child(5) { width: 24% !important; }

    .tbl-talismas-comp th:nth-child(1), .tbl-talismas-comp td:nth-child(1) { width: 18% !important; }
    .tbl-talismas-comp th:nth-child(2), .tbl-talismas-comp td:nth-child(2) { width: 22% !important; }
    .tbl-talismas-comp th:nth-child(3), .tbl-talismas-comp td:nth-child(3) { width: 34% !important; }
    .tbl-talismas-comp th:nth-child(4), .tbl-talismas-comp td:nth-child(4) { width: 26% !important; }

    .tbl-temas th:nth-child(1), .tbl-temas td:nth-child(1) { width: 18% !important; white-space: nowrap; }
    .tbl-temas th:nth-child(2), .tbl-temas td:nth-child(2) { width: 17% !important; }
    .tbl-temas th:nth-child(3), .tbl-temas td:nth-child(3) { width: 19% !important; }
    .tbl-temas th:nth-child(4), .tbl-temas td:nth-child(4) { width: 46% !important; }
    .tbl-rl-crono { table-layout: fixed; width: 100%; }
    .tbl-rl-crono th, .tbl-rl-crono td { white-space: normal !important; word-wrap: break-word; overflow-wrap: break-word; vertical-align: top; }
    .tbl-rl-crono th:nth-child(1), .tbl-rl-crono td:nth-child(1) { width: 14% !important; }
    .tbl-rl-crono th:nth-child(2), .tbl-rl-crono td:nth-child(2) { width: 25% !important; }
    .tbl-rl-crono th:nth-child(3), .tbl-rl-crono td:nth-child(3) { width: 61% !important; }

    .chart-box-pdf { width: 100%; max-width: 100%; margin: 8px auto 0; text-align: center; break-inside: avoid; page-break-inside: avoid; }
    .chart-box-pdf svg { max-width: 430px !important; width: 100% !important; height: auto !important; }
    .chart-box-pdf p { max-width: 96%; margin: 6px auto 0 !important; white-space: normal !important; line-height: 1.4; font-size: 0.72rem !important; }
    .page-break { break-before: page; page-break-before: always; }

    /* Cards dos Próximos 12 Meses: compactos para caber 2 a 3 por página */
    .pdf-months-grid {
      display: block;
    }
    .pdf-month-card {
      border: 1px solid ${tp.monthBorder};
      border-left: 3px solid ${tp.accent};
      background: ${tp.monthBg};
      color: ${tp.textPrimary};
      border-radius: 6px;
      padding: 6.5px 10px;
      margin-bottom: 7.5px;
      page-break-inside: avoid;
      break-inside: avoid;
      font-size: 8.1pt;
      line-height: 1.28;
    }
    .pdf-month-head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 8px;
      border-bottom: 1px solid ${tp.monthHeadBorder};
      padding-bottom: 3px;
      margin-bottom: 4px;
      font-weight: 700;
      font-size: 8.8pt;
      color: ${tp.cronoTagColor};
    }
    .pdf-month-sub {
      font-weight: 600;
      font-size: 7.6pt;
      color: ${tp.textMuted};
      text-align: right;
    }
    .pdf-month-resumo {
      margin: 0 0 3.5px;
      font-size: 7.9pt;
      line-height: 1.28;
    }
    .pdf-month-list {
      margin: 3px 0 4px;
      padding-left: 13px;
    }
    .pdf-month-list li {
      margin-bottom: 2px;
      font-size: 7.7pt;
      line-height: 1.26;
    }
    .pdf-month-foot {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      margin-top: 4px;
      padding-top: 4px;
      border-top: 1px dashed ${tp.monthDash};
      font-size: 7.6pt;
      line-height: 1.26;
    }

    @media print {
      body { padding: 0 !important; background-color: ${bgSolid} !important; }
      .report-actions { display: none !important; }
      .report-sheet { width: 100%; max-width: 100%; margin: 0; }
      .pdf-cover, .pdf-chapter { margin-bottom: 0; }
      .pdf-cover { min-height: 297mm; height: 297mm; padding: 24mm 18mm; border: none; border-radius: 0; box-shadow: none; background: transparent; }
      .pdf-chapter { border: none; border-radius: 0; box-shadow: none; background: transparent; padding: 0; width: 100%; }
      .editorial-block, .keep-block, .table-card, .pdf-month-card, tr { break-inside: avoid; page-break-inside: avoid; }
      .table-card.allow-split { break-inside: auto; page-break-inside: auto; }
    }
  </style>
  <script>
    window.PagedConfig = { auto: false };
  </script>
  <style data-pagedjs-ignore>
    body {
      background-color: ${bgViewport} !important;
      margin: 0 !important;
      padding: 64px 0 48px !important;
    }
    .pagedjs_pages {
      display: flex !important;
      flex-direction: column !important;
      align-items: center !important;
      width: 100% !important;
      margin: 0 auto !important;
    }
    .pagedjs_page {
      margin: 18px auto !important;
      border: 1.5px solid ${pageBorderScreen} !important;
      border-radius: 6px !important;
      box-shadow: 0 10px 30px rgba(0, 0, 0, ${isDark ? "0.42" : "0.18"}) !important;
      background-color: ${bgSolid} !important;
      background-image: ${starBgSvg} !important;
    }
    #pdf-floating-bar {
      position: fixed;
      top: 14px;
      right: 22px;
      z-index: 99999;
      display: flex;
      gap: 10px;
      align-items: center;
      background: rgba(19, 35, 59, 0.94);
      color: #f5f0e4;
      padding: 8px 14px;
      border-radius: 10px;
      border: 1px solid rgba(226, 178, 86, 0.6);
      box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 0.84rem;
    }
    @media print {
      body { padding: 0 !important; background-color: ${bgSolid} !important; }
      #pdf-floating-bar { display: none !important; }
      .pagedjs_pages { display: block !important; width: auto !important; margin: 0 !important; }
      .pagedjs_page {
        margin: 0 !important;
        border: none !important;
        border-radius: 0 !important;
        box-shadow: none !important;
        background-color: ${bgSolid} !important;
        background-image: ${starBgSvg} !important;
      }
    }
    ${hiddenSecCss}
  </style>
</head>
<body>
  <div class="report-sheet">

    <!-- CAPA -->
    <section class="pdf-cover" data-cms-sec="capa">
      <img src="/images/uploads/enif.png" onerror="this.onerror=null;this.src='/enif.ico';" alt="Emblema Pégasus" class="cover-emblem" data-cms-img="brand_logo" />
      <span class="kicker" style="letter-spacing:0.16em;">KHARĪṬAT AL-MAWLID WA-L-IKHTIYĀRĀT</span>
      <h1 class="serif-title" style="font-size:2.05rem; margin-top:10px; letter-spacing:0.04em;">MAPA NATAL — PÉGASUS</h1>
      <p class="serif-title" style="font-size:1.12rem; color:var(--accent-strong); margin-top:4px;" data-cms-global="brand_kicker">ASTROLOGIA ÁRABE &amp; MEDIEVAL</p>
      ${capaImg ? `<img src="${capaImg}" alt="Ilustração Clássica" class="cover-art" />` : `<div style="height:28px;"></div>`}
      <p class="kicker" style="font-size:1.05rem; margin-top:10px; color:var(--accent-strong);">${mapa.nome.toUpperCase()}</p>
      <p class="muted" style="margin-top:8px; font-size:0.86rem;">
        ${fmtDataBR(mapa.dataNascimento)} ${mapa.horaNascimento ? `às ${mapa.horaNascimento}` : "(sem hora exata)"} · ${mapa.cidade} (UTC${mapa.fusoHorario}) · Seita ${c.seita}
      </p>
    </section>

    <!-- SUMÁRIO -->
    <section class="pdf-chapter page-break">
      <span class="kicker">FIHRIS AL-KITĀB · ESTRUTURA DA OBRA</span>
      <h2 class="chapter-title">Sumário</h2>
      <div class="toc-list">
        ${tocItems.map((item) => `
          <a href="#${item.id}" class="toc-row" data-toc-link="${item.id}">
            <span data-cms-global="${item.key}">${item.titulo}</span>
            <span class="toc-dots"></span>
            <span class="toc-page" data-toc-page="${item.id}">—</span>
          </a>`).join("")}
      </div>
    </section>

    <!-- INTRODUÇÃO POR PÉGASUS -->
    <section id="sec-intro" class="pdf-chapter page-break" data-cms-sec="intro">
      <span class="kicker">MUQADDIMA · PÉGASUS</span>
      <h2 class="chapter-title" data-cms-global="title_intro">Introdução ao Mapa Natal por Pégasus</h2>
      <p class="prose">${c.introducaoParagrafos.abertura}</p>
      <p class="prose"><strong>O que é e para que serve o Mapa Natal:</strong> ${c.introducaoParagrafos.paraQueServe}</p>
      <div class="editorial-plain">
        <h3>O que será abordado neste tratado</h3>
        <p>${c.introducaoParagrafos.abordado}</p>
      </div>
      <p class="prose">${c.introducaoParagrafos.encerramento}</p>
    </section>

    <!-- VISÃO DO CÉU NO NASCIMENTO -->
    <section id="sec-visao" class="pdf-chapter page-break" data-cms-sec="visao">
      <span class="kicker">KHARĪṬAT AL-MAWLID</span>
      <h2 class="chapter-title" data-cms-global="title_visao">Mapa Natal: Visão do Céu no Nascimento</h2>
      <div class="native-banner-line">
        <strong>${mapa.nome}</strong> · ${SEXO_LABEL[mapa.sexo] || "Não informado"} · Nascido(a) em <strong>${fmtDataBR(mapa.dataNascimento)}</strong>${mapa.horaNascimento ? ` às <strong>${mapa.horaNascimento}</strong>` : ""} em <strong>${mapa.cidade}</strong> (UTC${mapa.fusoHorario}) · Carta de <strong>Seita ${c.seita}</strong>.
      </div>
      <div class="editorial-block" style="margin-bottom:8px;">
        <h3>Parâmetros Técnicos Utilizados</h3>
        <p>Zodíaco Tropical · Coordenadas Geocêntricas · Regentes Tradicionais (7 planetas clássicos) · Casas de Signos Inteiros (regências) + Alcabitius Semi-Arco c/ Regra dos 5° (força acidental e direções) · Nodos Médios · Termos Egípcios · Triplicidades de Doroteu · Inversão de Partes por Seita · Estrelas Fixas com Precessão para ${String(mapa.dataNascimento).slice(0, 4)}.</p>
      </div>
      <div class="chart-box-pdf">${buildWholeSignDiagramSVG(cParaSvg, { theme })}</div>

      <div class="visao-twin-grid">
        <div class="visao-box">
          <span class="kicker">TEMPERAMENTO DA NATIVIDADE (AL-MIZĀJ)</span>
          <h3 style="margin:5px 0; font-size:1rem;">${c.temperamentoInfo.principal} (${c.temperamentoInfo.subtitulo})</h3>
          <p style="font-size:0.78rem; line-height:1.45; text-align:justify;">${c.temperamentoInfo.resumo}</p>
          <hr class="divider" style="margin:8px 0 6px;" />
          <p style="font-size:0.74rem;"><strong>Qualidades:</strong> Quente ${c.temperamento.contagem.quente} · Úmido ${c.temperamento.contagem.umido} · Frio ${c.temperamento.contagem.frio} · Seco ${c.temperamento.contagem.seco}</p>
        </div>
        <div class="visao-box">
          <span class="kicker" style="color:#60a5fa;">PRINCIPAIS ASPECTOS DO MAPA (${aspectosFiltrados.length} EXIBIDOS)</span>
          <div class="compact-aspects-grid">
            ${aspectosFiltrados.map((a) => `
              <div class="compact-asp-row">
                <span><strong>${a.p1}</strong> ${ASP_GLYPH[a.aspecto] || ""} <strong>${a.p2}</strong>${a.recepcao ? ` <em style="color:var(--success);">(Rec.)</em>` : ""}</span>
                <span class="muted" style="font-size:0.71rem; white-space:nowrap;">${fmtOrbDM(a.orb)}${a.orb <= 1 ? " (P)" : ""}</span>
              </div>`).join("")}
          </div>
        </div>
      </div>

      <div class="triad-box keep-block">
        <span class="kicker">PRIMEIRA LEITURA DO MAPA — A TRÍADE PESSOAL DE ${mapa.nome.toUpperCase()}</span>
        <div class="triad-item"><h4>${c.triadePessoal.asc.titulo}</h4><p>${c.triadePessoal.asc.texto}</p></div>
        <div class="triad-item"><h4>${c.triadePessoal.sol.titulo}</h4><p>${c.triadePessoal.sol.texto}</p></div>
        <div class="triad-item"><h4>${c.triadePessoal.lua.titulo}</h4><p>${c.triadePessoal.lua.texto}</p></div>
        ${c.triadePessoal.sintese ? `<div class="triad-item" style="border-top:1px dashed var(--border); padding-top:8px; margin-top:6px;"><p style="font-style:italic; margin:0;">${c.triadePessoal.sintese}</p></div>` : ""}
      </div>
    </section>

    <!-- CAPÍTULO 1 -->
    <section id="sec-cap1" class="pdf-chapter page-break" data-cms-sec="cap1">
      <span class="kicker">CAPÍTULO 1</span>
      <h2 class="chapter-title" data-cms-global="title_cap1">Capítulo 1: Pilares Estruturais e Escopo Geral do Mapa</h2>
      <p class="prose">${c.chapterIntros.cap1}</p>

      <div class="keep-block">
        <h3 class="sub-heading">Ângulos-Chave &amp; Sizígia Pré-Natal</h3>
        <div class="table-card">
          <table class="data-table">
            <thead><tr><th style="width:20%;">Ponto</th><th style="width:15%;">Posição</th><th style="width:14%;">Regente</th><th style="width:51%;">Significado Clássico</th></tr></thead>
            <tbody>
              ${c.angulosTextos.map((a) => `<tr><td><strong>${a.nome}</strong></td><td class="col-nowrap">${a.pos}</td><td class="col-nowrap">${a.regente || "—"}</td><td>${a.texto}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>

      <div class="editorial-block"><h3>A Seita da Carta (${c.seita})</h3><p>${c.textoSeita}</p></div>
      <div class="editorial-block"><h3>Lote da Fortuna (${c.partes[0].formatado} · Casa ${c.partes[0].house})</h3><p>${c.partes[0].texto}</p></div>
      <div class="editorial-block"><h3>Almuten da Natividade (Al-Mubtazz): ${c.almuten.vencedor} (${c.almuten.pontos} pts)</h3><p>${c.textoAlmuten}</p></div>
      ${buildAlmutenChartSVG(c.almuten.ranking, theme)}

      <div class="keep-block">
        <h3 class="sub-heading">Matriz dos 5 Lugares Hilegíacos (Almuten Figuris)</h3>
        <p class="prose">${c.almuten.notaDesempate || ""}</p>
        <div class="table-card">
          <table class="data-table">
            <thead><tr><th style="width:16%;">Lugar</th><th style="width:15%;">Posição</th><th style="width:14%;">Dom. (+5)</th><th style="width:14%;">Exalt. (+4)</th><th style="width:15%;">Tripl. (+3)</th><th style="width:13%;">Termo (+2)</th><th style="width:13%;">Face (+1)</th></tr></thead>
            <tbody>
              ${(c.almuten.matriz || []).map((m) => `<tr><td><strong>${m.lugar}</strong></td><td class="col-nowrap">${m.posicao}</td><td>${m.domicilio}</td><td>${m.exaltacao}</td><td>${m.triplicidade}</td><td>${m.termo}</td><td>${m.face}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>

      ${c.almuten.honra ? `
      <div class="editorial-block">
        <h3>Honra ao teu Almuten (al-ʿIlāj) — ${c.almuten.vencedor} (${c.almuten.honra.arabe} · Anjo ${c.almuten.honra.anjo})</h3>
        <p><strong>Dia:</strong> ${c.almuten.honra.diaSemana} · <strong>Metal:</strong> ${c.almuten.honra.metal} · <strong>Pedra:</strong> ${c.almuten.honra.pedra} · <strong>Cor:</strong> ${c.almuten.honra.cor} · <strong>Incenso:</strong> ${c.almuten.honra.incenso} · <strong>Estrelas Afins:</strong> ${c.almuten.honra.estrelasAfins}.</p>
        <p style="margin-top:4px;"><strong>Como honrar:</strong> ${c.almuten.honra.honra}</p>
        <p style="margin-top:3px;"><strong>O que moderar:</strong> ${c.almuten.honra.moderacao}</p>
      </div>` : ""}

      ${c.cadeiaDispositores ? `
      <div class="editorial-block">
        <h3>Cadeia de Dispositores (Dispositor Tree)</h3>
        <p>${c.cadeiaDispositores.resumo}</p>
        <p style="margin-top:4px; font-size:0.78rem;">${(c.cadeiaDispositores.cadeias || []).map((cd) => cd.texto).join(" · ")}</p>
      </div>` : ""}

      ${c.doriforia ? `
      <div class="editorial-block">
        <h3>Doriforia — Escolta Solar e Lunar (${c.doriforia.nivel})</h3>
        <p>${c.doriforia.resumo}</p>
      </div>` : ""}

      ${c.horaNatal ? `
      <div class="editorial-block">
        <h3>Hora Planetária &amp; Anjo do Nascimento</h3>
        <p><strong>Dia Natal:</strong> regido por ${c.horaNatal.regenteDia} (Anjo ${c.horaNatal.anjoDia}) · <strong>Hora Natal (${c.horaNatal.numeroHora}ª hora ${c.horaNatal.periodo} · ${c.horaNatal.intervalo}):</strong> regida por ${c.horaNatal.regenteHora} (Anjo ${c.horaNatal.anjoHora}). ${c.horaNatal.guiaHora}</p>
      </div>` : ""}

      <div class="qe-section keep-block">
        <h3 class="qe-heading">As Qualidades</h3>
        <div class="qe-grid-3">
          <div class="qe-card"><h4 style="color:#3b82f6;">${c.distribuicao.qualidades.Cardeal}% Cardeal (Áries, Câncer, Libra, Capricórnio)</h4><p>Impulso para começar projetos, iniciativa direta e liderança.</p></div>
          <div class="qe-card"><h4 style="color:#f59e0b;">${c.distribuicao.qualidades.Fixo}% Fixo (Touro, Leão, Escorpião, Aquário)</h4><p>Perseverança, foco constante, lealdade e construção duradoura.</p></div>
          <div class="qe-card"><h4 style="color:#10b981;">${c.distribuicao.qualidades.Mutável}% Mutável (Gêmeos, Virgem, Sagitário, Peixes)</h4><p>Flexibilidade, adaptação, versatilidade e mediação.</p></div>
        </div>
        <h3 class="qe-heading" style="margin-top:12px;">Os Elementos</h3>
        <div class="qe-grid-2">
          <div class="qe-card"><h4 style="color:#ef4444;">${c.distribuicao.elementos.Fogo}% Fogo (Áries, Leão, Sagitário)</h4><p>Coragem, entusiasmo, franqueza e energia proativa.</p></div>
          <div class="qe-card"><h4 style="color:#f59e0b;">${c.distribuicao.elementos.Terra}% Terra (Touro, Virgem, Capricórnio)</h4><p>Pragmatismo, segurança material, paciência e realidade concreta.</p></div>
          <div class="qe-card"><h4 style="color:#38bdf8;">${c.distribuicao.elementos.Ar}% Ar (Gêmeos, Libra, Aquário)</h4><p>Raciocínio claro, comunicação, sociabilidade e ideias.</p></div>
          <div class="qe-card"><h4 style="color:#60a5fa;">${c.distribuicao.elementos.Água}% Água (Câncer, Escorpião, Peixes)</h4><p>Sensibilidade, intuição, memória afetiva e empatia.</p></div>
        </div>
        <h3 class="qe-heading" style="margin-top:12px;">O Temperamento</h3>
        <p class="prose">${c.temperamentoInfo.textoDetalhado}</p>
      </div>
    </section>

    <!-- CAPÍTULO 2 -->
    <section id="sec-cap2" class="pdf-chapter page-break" data-cms-sec="cap2">
      ${planetasImg ? `<img src="${planetasImg}" alt="Sol, Lua e Ascendente" class="chapter-banner" />` : ""}
      <span class="kicker">CAPÍTULO 2</span>
      <h2 class="chapter-title" data-cms-global="title_cap2">Capítulo 2: Sol, Lua e Ascendente</h2>
      <p class="prose">${c.chapterIntros.cap2}</p>

      <div class="editorial-block">
        <div style="margin-bottom:6px; line-height:1.35;">
          <h3 style="margin:0;">${c.ascendenteTitulo || `Ascendente em ${c.angulos.asc.formatado}`}</h3>
          ${c.ascendenteSubtitulo ? `<div style="font-size:0.86em; opacity:0.8;">${c.ascendenteSubtitulo}</div>` : ""}
        </div>
        <div>${c.ascendenteTextoFluido || c.angulosTextos[0].texto}</div>
      </div>

      ${["Sol", "Lua"].map((k) => {
    const p = c.planetas[k];
    if (!p) return "";
    return `
        <div class="editorial-block">
          <div style="margin-bottom:6px; line-height:1.35;">
            <h3 style="margin:0;">${p.tituloCabecalho || `${p.nome} em ${p.formatado} · Casa ${p.house}`}</h3>
            <div style="font-size:0.86em; opacity:0.8;">${p.subtituloCabecalho || `Regente: ${p.dispositor || ""}`}</div>
          </div>
          <div>${p.textoSigno || ""}</div>
          <div style="margin-top:6px;">${p.textoCasa || ""}</div>
        </div>`;
  }).join("")}
    </section>

    <!-- CAPÍTULO 3 -->
    <section id="sec-cap3" class="pdf-chapter page-break" data-cms-sec="cap3">
      <span class="kicker">CAPÍTULO 3</span>
      <h2 class="chapter-title" data-cms-global="title_cap3">Capítulo 3: Mercúrio, Vênus e Marte</h2>
      <p class="prose">${c.chapterIntros.cap3}</p>
      ${["Mercúrio", "Vênus", "Marte"].map((k) => {
    const p = c.planetas[k];
    if (!p) return "";
    return `
        <div class="editorial-block">
          <div style="margin-bottom:6px; line-height:1.35;">
            <h3 style="margin:0;">${p.tituloCabecalho || `${p.nome} em ${p.formatado} · Casa ${p.house}`}</h3>
            <div style="font-size:0.86em; opacity:0.8;">${p.subtituloCabecalho || `Regente: ${p.dispositor || ""}`}</div>
          </div>
          <div>${p.textoSigno || ""}</div>
          <div style="margin-top:6px;">${p.textoCasa || ""}</div>
        </div>`;
  }).join("")}
    </section>

    <!-- CAPÍTULO 4 -->
    <section id="sec-cap4" class="pdf-chapter page-break" data-cms-sec="cap4">
      <span class="kicker">CAPÍTULO 4</span>
      <h2 class="chapter-title" data-cms-global="title_cap4">Capítulo 4: Júpiter, Saturno e Nodos Lunares</h2>
      <p class="prose">${c.chapterIntros.cap4}</p>
      ${["Júpiter", "Saturno"].map((k) => {
    const p = c.planetas[k];
    if (!p) return "";
    return `
        <div class="editorial-block">
          <div style="margin-bottom:6px; line-height:1.35;">
            <h3 style="margin:0;">${p.tituloCabecalho || `${p.nome} em ${p.formatado} · Casa ${p.house}`}</h3>
            <div style="font-size:0.86em; opacity:0.8;">${p.subtituloCabecalho || `Regente: ${p.dispositor || ""}`}</div>
          </div>
          <div>${p.textoSigno || ""}</div>
          <div style="margin-top:6px;">${p.textoCasa || ""}</div>
        </div>`;
  }).join("")}

      <div class="editorial-block">
        <div>${c.nodosTextos?.norte || `<strong>Nodo Norte (${c.angulos.nodoNorte.formatado}):</strong> Natureza amplificadora e expansiva.`}</div>
        <div>${c.nodosTextos?.sul || `<strong>Nodo Sul (${c.angulos.nodoSul.formatado}):</strong> Natureza redutora que convida à sobriedade.`}</div>
      </div>
    </section>

    <!-- CAPÍTULO 5 -->
    <section id="sec-cap5" class="pdf-chapter page-break" data-cms-sec="cap5">
      ${partesImg ? `<img src="${partesImg}" alt="Casas, Estrelas Fixas e Partes Árabes" class="chapter-banner" />` : ""}
      <span class="kicker">CAPÍTULO 5</span>
      <h2 class="chapter-title" data-cms-global="title_cap5">Capítulo 5: As 12 Casas, Estrelas Fixas e Partes Árabes</h2>
      <p class="prose">${c.chapterIntros.cap5}</p>

      <div class="keep-block">
        <h3 class="sub-heading">Tabela de Dignidades e Condições Planetárias</h3>
        <div class="table-card">
          <table class="data-table">
            <thead><tr><th style="width:11%;">Planeta</th><th style="width:16%;">Posição</th><th style="width:15%;">Casa (SI / Alc.)</th><th style="width:23%;">Dignidades</th><th style="width:19%;">Condições</th><th style="width:16%;">Força Total</th></tr></thead>
            <tbody>
              ${listaPlanetas.map((p) => {
      const alcTag = p.houseAlcabitius && p.houseAlcabitius !== p.house
        ? ` (C.${p.houseAlcabitius} Alc.${p.promovidaPor5Graus ? " 5°" : ""})`
        : p.promovidaPor5Graus
          ? " (Alc. 5°)"
          : "";
      return `
                <tr>
                  <td><strong>${p.nome}</strong></td>
                  <td class="col-nowrap">${p.formatado}${p.retrograde ? " ℞" : ""}</td>
                  <td>Casa ${p.house}${alcTag}${p.inJoy ? " ★" : ""}</td>
                  <td>${p.dignidades.join(", ")}</td>
                  <td>${[p.solarCondition !== "Livre" ? p.solarCondition : null, p.pitted ? "Grau Poço" : null, p.estacionario ? "Estacionário ★" : (p.velocidadeStatus === "Rápido" || p.velocidadeStatus === "Lento" ? p.velocidadeStatus : null)].filter(Boolean).join(" · ") || "Normal"}</td>
                  <td><strong>${p.totalScore > 0 ? `+${p.totalScore}` : p.totalScore}</strong><div class="muted" style="font-size:0.64rem;">Ess. ${p.essentialScore > 0 ? `+${p.essentialScore}` : (p.essentialScore ?? 0)} · Acid. ${(p.totalScore - (p.essentialScore ?? 0)) > 0 ? `+${p.totalScore - (p.essentialScore ?? 0)}` : (p.totalScore - (p.essentialScore ?? 0))}</div></td>
                </tr>`;
    }).join("")}
            </tbody>
          </table>
        </div>
      </div>

      ${c.condicoesFigura ? `
      <h3 class="sub-heading">Condições da Figura (al-Aḥwāl)</h3>
      ${(c.condicoesFigura.fortunas || []).map((f) => `<div class="editorial-block"><h3>✓ ${f.titulo}</h3><p>${f.texto}</p></div>`).join("")}
      ${(c.condicoesFigura.cautelas || []).map((ct) => `<div class="editorial-block"><h3>⚠ ${ct.titulo}</h3><p>${ct.texto}</p></div>`).join("")}
      ${(c.condicoesFigura.rejeicoesMutuas || []).map((rm) => `<div class="editorial-block"><h3>⇄ Rejeição Mútua (al-Waḥsha): ${rm.par}</h3><p>${rm.texto}</p></div>`).join("")}
      ` : ""}

      ${c.dozeCasas.map((casa) => `
        <div class="editorial-block">
          <h3>Casa ${casa.numero}: ${casa.titulo}</h3>
          <p style="font-size:0.78rem; color:var(--accent-strong); font-weight:600; margin-bottom:4px;">${casa.subtitulo}</p>
          <p>${stripUnselectedStars(casa.leitura)}</p>
        </div>`).join("")}

      <h3 class="sub-heading">Estrelas Fixas em Conjunção (${estrelasFiltradas.length} exibidas · Precessão ${String(mapa.dataNascimento).slice(0, 4)})</h3>
      <p class="prose">${c.chapterIntros.estrelas}</p>
      <div class="table-card allow-split">
        ${estrelasFiltradas.length ? `
          <table class="data-table tbl-estrelas">
            <colgroup>
              <col style="width:19%;" />
              <col style="width:7%;" />
              <col style="width:15%;" />
              <col style="width:13%;" />
              <col style="width:9%;" />
              <col style="width:37%;" />
            </colgroup>
            <thead>
              <tr>
                <th>Estrela</th>
                <th>Mag.</th>
                <th>Posição</th>
                <th>Contato</th>
                <th>Orbe</th>
                <th>Natureza &amp; Influência</th>
              </tr>
            </thead>
            <tbody>
              ${estrelasFiltradas.map((s) => `
                <tr>
                  <td><strong>${s.estrela}</strong><div class="muted" style="font-size:0.68rem;">${s.constelacao}</div></td>
                  <td class="col-nowrap">${s.mag ? `${s.mag}ª` : "—"}</td>
                  <td class="col-nowrap">${s.posicao}</td>
                  <td>${s.alvo === `Casa ${s.casa}` ? `Casa ${s.casa}` : `${s.alvo} (C.${s.casa})`}</td>
                  <td class="col-nowrap">${s.orb !== null && s.orb !== undefined ? `${s.orb}°${s.partil ? " (P)" : ""}` : "—"}</td>
                  <td><strong>${s.natureza}:</strong> ${s.texto}</td>
                </tr>`).join("")}
            </tbody>
          </table>` : `<p class="muted">Nenhuma estrela fixa selecionada.</p>`}
      </div>

      <h3 class="sub-heading">Partes Árabes (al-Sihām · ${partesFiltradas.length} exibidas)</h3>
      <p class="prose">${c.chapterIntros.partes}</p>
      <div class="table-card allow-split">
        ${partesFiltradas.length ? `
          <table class="data-table tbl-partes">
            <colgroup>
              <col style="width:23%;" />
              <col style="width:17%;" />
              <col style="width:13%;" />
              <col style="width:47%;" />
            </colgroup>
            <thead><tr><th>Parte</th><th>Posição &amp; Casa</th><th>Regente</th><th>Significado Prático</th></tr></thead>
            <tbody>
              ${partesFiltradas.map((pt) => `
                <tr>
                  <td><strong>${pt.nome}</strong><div class="muted" style="font-size:0.68rem;">${pt.arabe}</div></td>
                  <td>${pt.formatado} (C.${pt.house})</td>
                  <td>${pt.regente} (C.${pt.regenteCasa})</td>
                  <td>${pt.texto}</td>
                </tr>`).join("")}
            </tbody>
          </table>` : `<p class="muted">Nenhuma Parte Árabe selecionada.</p>`}
      </div>

      ${c.cenarioGeralCap5 ? `
      <div class="keep-block">
        <h3 class="sub-heading">O Cenário Geral, Propósito e Temas Importantes no Mapa</h3>
        <div class="editorial-block">
          <p><strong>Contexto Geral, Seita, Temperamento e Almuten:</strong> ${c.cenarioGeralCap5.contextoGeral}</p>
          <p style="margin-top:5px;"><strong>Temas Mais Importantes e Eixo dos Nodos:</strong> ${stripUnselectedStars(c.cenarioGeralCap5.temasENodos)}</p>
          <p style="margin-top:5px;"><strong>Propósito e Direção (Espírito, Fortuna e Meio do Céu):</strong> ${c.cenarioGeralCap5.propositoEDirecao}</p>
          <p style="margin-top:5px;"><strong>Desafios e Pontos de Amadurecimento:</strong> ${c.cenarioGeralCap5.desafios}</p>
          <p style="margin-top:5px;"><strong>Compreensão das Dinâmicas da Vida:</strong> ${c.cenarioGeralCap5.dinamicasVida}</p>
        </div>
      </div>` : ""}
    </section>

    <!-- CAPÍTULO 6 -->
    <section id="sec-cap6" class="pdf-chapter page-break" data-cms-sec="cap6">
      ${interpImg ? `<img src="${interpImg}" alt="Aspectos, Recepção e Contraste de Naturezas" class="chapter-banner" />` : ""}
      <span class="kicker">CAPÍTULO 6 · AL-NAẒAR &amp; AL-QABŪL</span>
      <h2 class="chapter-title" data-cms-global="title_cap6">Capítulo 6: Aspectos, Recepção e Contraste de Naturezas</h2>
      <p class="prose">${c.chapterIntros.cap6}</p>
      ${aspectosFiltrados.length ? aspectosFiltrados.map((a) => `
        <div class="editorial-block">
          <h3>${a.tituloLinha1}</h3>
          <p style="font-size:0.76rem; color:var(--accent-strong); font-weight:600; margin-bottom:4px;">${a.tituloLinha2}</p>
          <p>${a.texto}</p>
        </div>`).join("") : `<p class="muted">Nenhum aspecto encontrado para os filtros selecionados.</p>`}

      <div class="keep-block">
        <h3 class="sub-heading">Translação e Coleção</h3>
        ${(c.dinamicasLuz || []).length
      ? c.dinamicasLuz.map((dl) => `<div class="editorial-block"><h3>${dl.titulo}</h3><p>${dl.texto}</p></div>`).join("")
      : `<p class="prose">Não foram identificadas dinâmicas ativas de Translação ou Coleção de Luz dentro dos orbes selecionados.</p>`}
      </div>

      <div class="keep-block">
        <h3 class="sub-heading">Contraste de Naturezas Planetárias</h3>
        <div class="table-card">
          <table class="data-table">
            <thead><tr><th style="width:15%;">Par</th><th style="width:21%;">Contraste de Naturezas</th><th style="width:30%;">Posição neste Mapa</th><th style="width:34%;">Equilíbrio na Vida Prática</th></tr></thead>
            <tbody>
              ${(c.contrastesNatureza || []).map((cn) => `<tr><td><strong>${cn.numero}. ${cn.par}</strong></td><td>${cn.contraste}</td><td>${cn.posicao}</td><td>${cn.equilibrio}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- CAPÍTULO 7 -->
    <section id="sec-cap7" class="pdf-chapter page-break" data-cms-sec="cap7">
      <span class="kicker">CAPÍTULO 7</span>
      <h2 class="chapter-title" data-cms-global="title_cap7">Capítulo 7: Relacionamentos, Carreira e Raízes</h2>
      <p class="prose">${c.chapterIntros.cap7}</p>
      <div class="editorial-block allow-flow"><h3>Relacionamentos e Parcerias</h3><div>${c.capitulo7.relacionamentos}</div><p style="margin-top:7px;">${c.capitulo7.relacionamentosGuia}</p></div>
      <div class="editorial-block allow-flow"><h3>Mentalidade, Vocação e Carreira</h3><div>${c.capitulo7.carreira}</div></div>
      <div class="editorial-block allow-flow"><h3>Questões Familiares e Raízes</h3><div>${c.capitulo7.raizes}</div></div>
    </section>

    <!-- CAPÍTULO 8 -->
    <section id="sec-cap8" class="pdf-chapter page-break" data-cms-sec="cap8">
      <span class="kicker">CAPÍTULO 8</span>
      <h2 class="chapter-title" data-cms-global="title_cap8">Capítulo 8: Corpo Físico e Saúde</h2>
      <p class="prose">${c.chapterIntros.cap8}</p>

      <h3 class="sub-heading">Fisionomia e Porte Físico</h3>
      <div class="table-card allow-split">
        <table class="data-table tbl-fisionomia">
          <thead><tr><th>Dimensão</th><th>Testemunhos</th><th>Interpretação</th></tr></thead>
          <tbody>
            ${(c.capitulo8.fisionomiaTabela || []).map((r) => `<tr><td><strong>${r.dimensao}</strong></td><td>${r.testemunhos}</td><td>${r.leitura}</td></tr>`).join("")}
          </tbody>
        </table>
      </div>

      <div class="keep-block">
        <h3 class="sub-heading">Eixos de Análise da Saúde</h3>
        <div class="table-card">
          <table class="data-table">
            <thead><tr><th style="width:20%;">Eixo Vital</th><th style="width:15%;">Regente</th><th style="width:65%;">Foco e Cuidados com a Saúde</th></tr></thead>
            <tbody>
              ${c.capitulo8.eixosSaude.map((e) => `<tr><td><strong>${e.eixo}</strong></td><td class="col-nowrap">${e.regente || "—"}</td><td>${e.foco}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>

      <div class="editorial-block"><h3>Recomendações pelo Temperamento (${c.temperamento.principal})</h3><p>${stripUnselectedStars(c.capitulo8.recomendacoes)}</p></div>
    </section>

    <!-- CAPÍTULO 9 -->
    <section id="sec-cap9" class="pdf-chapter page-break" data-cms-sec="cap9">
      <span class="kicker">CAPÍTULO 9 · MANĀZIL AL-QAMAR, AL-ṬILASMĀT &amp; DUODÉCIMAS</span>
      <h2 class="chapter-title" data-cms-global="title_cap9">Capítulo 9: Mansões Lunares, Talismãs e Duodécimas</h2>
      <p class="prose">${c.chapterIntros.cap9}</p>

      <div class="editorial-block">
        <h3>Mansão Lunar Natal (Significador Primário): Mansão ${c.mansaoLunar.numero} — ${c.mansaoLunar.nome} (${c.mansaoLunar.titulo})</h3>
        <p style="margin-bottom:6px;">${c.capitulo9Extras.mansaoExplicacao}</p>
        <div class="mansion-media">
          ${mansaoImg ? `<img src="${mansaoImg}" alt="Mansão ${c.mansaoLunar.numero}" class="mansion-img" />` : ""}
          <div>
            <p><strong>Faixa Tropical:</strong> ${c.mansaoLunar.faixaTropical || "—"} · <strong>Natureza:</strong> ${c.mansaoLunar.natureza} · <strong>Anjo regente:</strong> ${c.mansaoLunar.anjo}</p>
            <p style="margin-top:5px;"><strong>Leitura Natal:</strong> ${c.mansaoLunar.texto}</p>
            <p style="margin-top:4px;"><strong>Favorece (Saʿd):</strong> ${c.mansaoLunar.sad || "—"}</p>
            <p style="margin-top:4px;"><strong>Evitar (Naḥs):</strong> ${c.mansaoLunar.evitar}</p>
          </div>
        </div>
      </div>

      ${c.mansoesPrioritariasCap9 ? `
      <h3 class="sub-heading">Quadro dos Emissores Físicos do Mapa (Ótica dos Raios · Al-Kindī)</h3>
      <p class="prose">${c.mansoesPrioritariasCap9.notaTradicao}</p>
      <div class="table-card allow-split">
        <table class="data-table tbl-mansoes-prio">
          <thead><tr><th>Planeta Físico</th><th>Papel Estrutural</th><th>Posição</th><th>Mansão Lunar</th><th>Estrela Fixa Associada</th></tr></thead>
          <tbody>
            ${(c.mansoesPrioritariasCap9.pontosPrioritarios || []).map((pt) => `
              <tr>
                <td><strong>${pt.ponto}</strong></td>
                <td>${pt.papelEstrutural}</td>
                <td class="col-nowrap">${pt.posicao}</td>
                <td><strong>${pt.mansaoNum}ª (${pt.mansaoNome})</strong>${pt.emTransicao ? " <em>(Transição)</em>" : ""}<div class="muted" style="font-size:0.65rem;">${pt.faixaTropical}</div></td>
                <td>${pt.estrelaColuna}</td>
              </tr>`).join("")}
          </tbody>
        </table>
      </div>

      ${(c.mansoesPrioritariasCap9.pontosPrioritarios || []).map((pt) => `
      <div class="editorial-block">
        <h3>${pt.ponto} (${pt.papelEstrutural}) — ${pt.mansaoNum}ª Mansão: ${pt.mansaoNome} (${pt.mansaoTitulo})</h3>
        <p style="font-size:0.75rem; color:var(--accent-strong); margin-bottom:4px;">Estrelas determinantes (anwāʾ): ${pt.anwa} · Natureza: ${pt.naturezaElementar}</p>
        <p>${pt.leitura}</p>
        ${pt.notaUsoTalisma ? `<p style="margin-top:4px;"><strong>${pt.notaUsoTalisma.split(":")[0]}:</strong>${pt.notaUsoTalisma.slice(pt.notaUsoTalisma.indexOf(":") + 1)}</p>` : ""}
      </div>`).join("")}

      <div class="editorial-block">
        <h3>Síntese dos Emissores Físicos no Mapa</h3>
        <p>${c.mansoesPrioritariasCap9.sinteseFinal}</p>
      </div>

      <h3 class="sub-heading">Talismãs de Ressonância Natal &amp; Eleições Periódicas (Picatrix · De Radiis)</h3>
      <p class="prose">Trabalhar com as mansões ocupadas por planetas corporais angulares e benéficos no mapa natal funciona por ressonância direta, amplificando canais já abertos na natividade.</p>
      ${(c.mansoesPrioritariasCap9.talismasRessonancia || []).map((tl, idx) => `
      <div class="editorial-block">
        <h3>${idx + 1}. ${tl.mansaoNum}ª Mansão: ${tl.mansaoNome} (${tl.faixaTropical}) · ${tl.planetaAtivado}</h3>
        <p>${tl.motivoRessonancia}</p>
        <p style="margin-top:4px;"><strong>Finalidade (Picatrix):</strong> ${tl.finalidade}</p>
        <p style="margin-top:3px;"><strong>Imagem e Material:</strong> ${tl.imagemMaterial}</p>
        <p style="margin-top:3px;"><strong>Fumigação e Anjo:</strong> ${tl.fumigacaoAnjo}</p>
        <p style="margin-top:3px;"><strong>Eleições Periódicas (sem talismã físico):</strong> ${tl.eleicaoPeriodica}</p>
      </div>`).join("")}

      ${(c.mansoesPrioritariasCap9.talismasRessonancia || []).length ? `
      <div class="keep-block">
        <div class="table-card">
          <table class="data-table tbl-talismas-comp">
            <thead><tr><th>Mansão</th><th>Planeta Natal</th><th>Foco Principal da Eleição</th><th>Melhores Dias do Mês Lunar</th></tr></thead>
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
        </div>
      </div>` : ""}

      ${c.mansoesPrioritariasCap9.guiaFinanceiroFortuna ? `
      <h3 class="sub-heading">Eleições Financeiras pelo Senhor da Parte da Fortuna (Ṣāḥib al-Sahm: ${c.mansoesPrioritariasCap9.guiaFinanceiroFortuna.dispositorNome})</h3>
      <div class="editorial-block allow-flow">
        <p><strong>1. Ativação na Mansão Natal:</strong> ${c.mansoesPrioritariasCap9.guiaFinanceiroFortuna.regra1}</p>
        <p style="margin-top:5px;"><strong>2. Transferência de Luz à Parte da Fortuna:</strong> ${c.mansoesPrioritariasCap9.guiaFinanceiroFortuna.regra2}</p>
        <p style="margin-top:5px;"><strong>3. Integração com a 2ª Casa Natal:</strong> ${c.mansoesPrioritariasCap9.guiaFinanceiroFortuna.regra4}</p>
      </div>
      <div class="keep-block">
        <div class="table-card">
          <table class="data-table">
            <thead><tr><th style="width:26%;">Condição na Carta Eletiva</th><th style="width:74%;">Regra Tradicional para Eleições Financeiras (Al-Khayyāṭ / Sahl)</th></tr></thead>
            <tbody>
              ${c.mansoesPrioritariasCap9.guiaFinanceiroFortuna.regrasQualidadeLua.map((rq) => `
                <tr><td><strong>${rq.condicao}</strong></td><td>${rq.regra}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>` : ""}

      <div class="editorial-block">
        <h3>Checklist Rápido de Vetos (5 Travas Clássicas para Eleições e al-Wafq)</h3>
        ${(c.mansoesPrioritariasCap9.checklistVetos || []).map((v, i) => `<p style="margin-top:3px;"><strong>${i + 1}. ${v.titulo}:</strong> ${v.texto}</p>`).join("")}
        <p style="margin-top:5px;"><strong>Nota de execução:</strong> ${c.mansoesPrioritariasCap9.notaExecucao}</p>
      </div>` : ""}

      <div class="editorial-block">
        <h3>Daemon (Natureza Perfeita / al-Ṭibāʿ al-Tāmm) — Esfera de ${c.daemonInfo.planeta} (${c.daemonInfo.anjo})</h3>
        <p>${c.capitulo9Extras.daemonExplicacao}</p>
        <p style="margin-top:5px;">${c.daemonInfo.texto}</p>
      </div>

      <h3 class="sub-heading">Duodécimas Partes (al-Ithnā ʿAshariyyāt)</h3>
      <p class="prose">${c.capitulo9Extras.duodecimasExplicacao}</p>

      <div class="table-card allow-split">
        <table class="data-table tbl-duodecimas">
          <thead><tr><th>Ponto</th><th>Posição</th><th>Porção (2°30')</th><th>12ª Parte</th><th>Nuance Interna</th></tr></thead>
          <tbody>
            ${(c.duodecimasPuras || []).map((d) => `
              <tr>
                <td><strong>${d.ponto}</strong></td>
                <td class="col-nowrap">${d.posicao}</td>
                <td>${d.faixa}</td>
                <td><strong>${d.signo12}</strong><div class="muted" style="font-size:0.68rem;">${d.regente12}</div></td>
                <td>${d.nuance}</td>
              </tr>`).join("")}
          </tbody>
        </table>
      </div>
    </section>

    <!-- CAPÍTULO 10 -->
    <section id="sec-cap10" class="pdf-chapter page-break" data-cms-sec="cap10">
      ${ciclosImg ? `<img src="${ciclosImg}" alt="Firdaria e Ciclos Planetários" class="chapter-banner" />` : ""}
      <span class="kicker">CAPÍTULO 10 · FARDĀRĀT &amp; CICLOS LENTOS</span>
      <h2 class="chapter-title" data-cms-global="title_cap10">Capítulo 10: Firdaria, Subfirdarias e Retornos Planetários</h2>

      <div class="editorial-block"><h3>A Técnica das Firdarias (Fardārāt)</h3><p>${c.firdaria.explicacaoTecnica}</p></div>
      ${c.firdaria.anterior ? `
      <div class="editorial-block">
        <h3>1. Ciclo Anterior — Firdaria de ${c.firdaria.anterior.planeta} (${c.firdaria.anterior.inicioCurto || c.firdaria.anterior.inicio} a ${c.firdaria.anterior.fimCurto || c.firdaria.anterior.fim}) • ${c.firdaria.anterior.idadeFaixa || ""}</h3>
        <p><strong>Período maior de ${c.firdaria.anterior.planeta} (${c.firdaria.anterior.anos} anos):</strong> ${stripUnselectedStars(c.firdaria.anterior.leitura)}</p>
        ${c.firdaria.ultimaSubAnterior ? `<p style="margin-top:5px;"><strong>Última Subfirdaria (${c.firdaria.ultimaSubAnterior.regente}/${c.firdaria.ultimaSubAnterior.subRegente} — ${c.firdaria.ultimaSubAnterior.inicioCurto || c.firdaria.ultimaSubAnterior.inicio} a ${c.firdaria.ultimaSubAnterior.fimCurto || c.firdaria.ultimaSubAnterior.fim} • ${c.firdaria.ultimaSubAnterior.idadeFaixa || ""}):</strong> ${stripUnselectedStars(c.firdaria.ultimaSubAnterior.leitura)}</p>` : ""}
      </div>` : ""}

      <div class="editorial-block">
        <h3>2. Ciclo Vigente — Firdaria de ${c.firdaria.ativo.planeta} (${c.firdaria.ativo.inicioCurto || c.firdaria.ativo.inicio} a ${c.firdaria.ativo.fimCurto || c.firdaria.ativo.fim}) • ${c.firdaria.ativo.idadeFaixa || ""}</h3>
        <p><strong>Período Maior de ${c.firdaria.ativo.planeta} (${c.firdaria.ativo.inicioCurto || c.firdaria.ativo.inicio} a ${c.firdaria.ativo.fimCurto || c.firdaria.ativo.fim} • Idade: ${c.firdaria.ativo.idadeFaixa || ""}):</strong> ${stripUnselectedStars(c.firdaria.leituraAtual)}</p>
        ${c.firdaria.subAtivo ? `<p style="margin-top:5px;"><strong>Subfirdaria Atual (${c.firdaria.subAtivo.regente}/${c.firdaria.subAtivo.subRegente} — ${c.firdaria.subAtivo.inicioCurto || c.firdaria.subAtivo.inicio} a ${c.firdaria.subAtivo.fimCurto || c.firdaria.subAtivo.fim} • ${c.firdaria.subAtivo.idadeFaixa || ""}):</strong> ${stripUnselectedStars(c.firdaria.subAtivo.leitura)}</p>` : ""}
      </div>

      <div class="editorial-block">
        <h3>3. Próximas Etapas — Subfirdaria e Firdaria Seguintes</h3>
        ${c.firdaria.proximaSub ? `<p><strong>Próxima Subfirdaria (${c.firdaria.proximaSub.regente}/${c.firdaria.proximaSub.subRegente} — ${c.firdaria.proximaSub.inicioCurto || c.firdaria.proximaSub.inicio} a ${c.firdaria.proximaSub.fimCurto || c.firdaria.proximaSub.fim} • ${c.firdaria.proximaSub.idadeFaixa || ""}):</strong> ${stripUnselectedStars(c.firdaria.proximaSub.leitura)}</p>` : ""}
        ${c.firdaria.proximaFirdaria ? `<p style="margin-top:5px;"><strong>Próxima Firdaria Maior (${c.firdaria.proximaFirdaria.planeta} — ${c.firdaria.proximaFirdaria.inicioCurto || c.firdaria.proximaFirdaria.inicio} a ${c.firdaria.proximaFirdaria.fimCurto || c.firdaria.proximaFirdaria.fim} • Idade: ${c.firdaria.proximaFirdaria.idadeFaixa || ""}):</strong> ${stripUnselectedStars(c.firdaria.proximaFirdaria.leitura)}</p>` : ""}
      </div>

      <div class="keep-block">
        <h3 class="sub-heading">Linha do Tempo da Firdaria (Ciclo de 75 Anos)</h3>
        <div class="table-card">
          <table class="data-table">
            <thead><tr><th style="width:24%;">Regente Maior</th><th style="width:16%;">Duração</th><th style="width:24%;">Início</th><th style="width:24%;">Término</th><th style="width:12%;">Status</th></tr></thead>
            <tbody>
              ${c.firdaria.periodos.map((p) => `<tr style="${p.ativo ? "font-weight:700;" : ""}"><td><strong>${p.planeta}</strong></td><td class="col-nowrap">${p.anos} anos</td><td class="col-nowrap">${p.inicio}</td><td class="col-nowrap">${p.fim}</td><td>${p.ativo ? "Ativo" : "—"}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>

      <div class="editorial-block">
        <h3>Retornos de Saturno (~29,5 anos) &amp; Júpiter (~12 anos)</h3>
        <p>${c.retornosPlanetarios.explicacaoTecnica}</p>
        <p style="margin-top:5px;"><strong>Saturno Natal (${c.retornosPlanetarios.saturno.natal}):</strong> ${c.retornosPlanetarios.saturno.notaSeita}</p>
        ${c.retornosPlanetarios.saturno.retornos.map((r) => `<p style="margin-top:3px;">• <strong>${r.ciclo} (~${r.dataAprox}):</strong> ${r.descricao}</p>`).join("")}
        <p style="margin-top:7px;"><strong>Júpiter Natal (${c.retornosPlanetarios.jupiter.natal}):</strong> ${c.retornosPlanetarios.jupiter.notaSeita}</p>
        <p style="margin-top:3px;">${c.retornosPlanetarios.jupiter.retornos.slice(0, 5).map((r) => `${r.ciclo}: ~${r.dataAprox} (${r.idadeAprox} anos)`).join(" · ")}</p>
      </div>
    </section>

    <!-- CAPÍTULO 11 -->
    <section id="sec-cap11" class="pdf-chapter page-break" data-cms-sec="cap11">
      <span class="kicker">CAPÍTULO 11 · AL-INTIHĀʾ, TAḤWĪL AL-SANA &amp; TASYĪR</span>
      <h2 class="chapter-title" data-cms-global="title_cap11">Capítulo 11: Profecções, Revoluções, Direções e Trânsitos</h2>

      <div class="editorial-block">
        <h3>Síntese Integrada dos Relógios Temporais (Regra da Repetição)</h3>
        <p>${c.sintesePreditiva.resumoIntegrado}</p>
      </div>

      <div class="editorial-block">
        <h3>Direções Primárias (Tasyīr) &amp; Divisor (al-Qāsim): ${c.direcoesPrimarias.divisor}</h3>
        <p>${c.direcoesPrimarias.explicacaoTecnica}</p>
        <p style="margin-top:4px;">${c.direcoesPrimarias.leituraAtual}</p>
      </div>

      <div class="editorial-block">
        <h3>Ano Profectado Atual: Casa ${c.profeccoes.atual.casa} em ${c.profeccoes.atual.signo} (${c.profeccoes.atual.inicio} a ${c.profeccoes.atual.fim})</h3>
        <p><strong>Senhor do Ano (Chronokratōr):</strong> ${c.profeccoes.atual.senhorAno} (Casa ${c.profeccoes.atual.senhorAnoCasa} em ${c.profeccoes.atual.senhorAnoSigno}).</p>
        <p style="margin-top:5px;">${c.profeccoes.atual.leitura}</p>
      </div>

      <div class="editorial-block">
        <h3>Revolução Solar Vigente (${c.revolucaoSolar.ano} · ${c.revolucaoSolar.dataFormatada})</h3>
        <p>${c.revolucaoSolar.explicacaoTecnica}</p>
        <p style="margin-top:5px;"><strong>Leitura do Ano:</strong> ${c.revolucaoSolar.leitura}</p>
      </div>

      <h3 class="sub-heading">Guia de Mapeamento dos 4 Temas (Carreira, Relacionamentos, Finanças e Saúde)</h3>
      <div class="table-card allow-split">
        <table class="data-table tbl-temas">
          <thead><tr><th>Tema</th><th>Casas</th><th>Significadores</th><th>Diagnóstico no Ciclo Vigente</th></tr></thead>
          <tbody>
            ${c.guiaQuatroTemas.map((g) => `<tr><td><strong>${g.tema}</strong></td><td>${g.casas}</td><td>${g.significadores}</td><td>${g.leitura}</td></tr>`).join("")}
          </tbody>
        </table>
      </div>

      <div class="keep-block">
        <h3 class="sub-heading">Próximos 3 Anos Profectados</h3>
        <div class="table-card">
          <table class="data-table">
            <thead><tr><th style="width:16%;">Idade</th><th style="width:30%;">Período</th><th style="width:28%;">Casa &amp; Signo</th><th style="width:26%;">Senhor do Ano</th></tr></thead>
            <tbody>
              ${c.profeccoes.proximosAnos.map((y) => `<tr><td class="col-nowrap"><strong>${y.idade} anos</strong></td><td class="col-nowrap">${y.inicio} – ${y.fim}</td><td>Casa ${y.casa} (${y.signo})</td><td>${y.senhorAno} (Casa ${y.senhorAnoCasa})</td></tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>

      ${(() => {
        let rlAtual = null;
        let rlProx = null;
        try {
          rlAtual = calculateLunarReturn(c, mapa, new Date());
          const dtProx = rlAtual && rlAtual.dataFimIso
            ? new Date(new Date(rlAtual.dataFimIso).getTime() + 86400000)
            : new Date(Date.now() + 28 * 86400000);
          rlProx = calculateLunarReturn(c, mapa, dtProx);
        } catch (_) {
          rlAtual = null;
          rlProx = null;
        }
        const renderRlPdf = (rl, label) => {
          if (!rl) return "";
          let svgRl = "";
          try {
            if (rl.chartRL && typeof buildWholeSignDiagramSVG === "function") {
              svgRl = buildWholeSignDiagramSVG({ ...rl.chartRL, nomeMapa: `RL ${mapa.nome} (${rl.dataInicioBR})` }, { theme });
            }
          } catch (_) { svgRl = ""; }
          return `
            <div class="editorial-block allow-flow" style="margin-top:10px;">
              <h3>${label} · al-Taḥwīl al-Shahrī (${rl.dataInicioBR} a ${rl.dataFimBR} · Seita ${rl.seitaRL})</h3>
              <p>${rl.sinteseMensal || ""}</p>
              <p style="margin-top:4px;"><strong>ASC da RL:</strong> ${rl.ascRL} (Casa ${rl.ascRLNaCasaNatal} natal) · <strong>Regente do Mês:</strong> ${rl.regenteAscRL} (C.${rl.regenteAscRLCasa} RL) · <strong>Senhor do Ano na RL:</strong> ${rl.senhorAno} (${rl.senhorAnoPosRL}, C.${rl.senhorAnoCasaRL} RL) · <strong>Lua:</strong> ${rl.luaRLPos} (C.${rl.luaRLCasa} RL).</p>
              ${(rl.ordemPrioridade || []).length ? `
                <div style="margin-top:6px;">
                  <p style="margin:2px 0;"><strong>Ordem de Prioridade (Os 4 Fatores que Mandam no Mês):</strong></p>
                  ${rl.ordemPrioridade.map((f) => `<p style="margin:2px 0;"><strong>${f.ordem}. ${f.titulo}:</strong> ${f.texto}</p>`).join("")}
                </div>` : ""}
              ${svgRl ? `<div class="chart-box-pdf" style="margin:8px auto;">${svgRl}</div>` : ""}
              ${rl.luaRetornoAnalise ? `
                <p style="margin:5px 0 2px;"><strong>Lua de Retorno (Casa ${rl.luaRetornoAnalise.casaRL} RL · Dignidade Natal: ${rl.luaRetornoAnalise.dignidadeNatal}):</strong> ${rl.luaRetornoAnalise.resumoInterpretativo || ""}</p>
                ${(rl.luaRetornoAnalise.separativos || []).map((a) => `<p style="margin:2px 0;">• <strong>${a.titulo || a.planeta}:</strong> ${a.interpretacao || a.texto}</p>`).join("")}
                ${(rl.luaRetornoAnalise.aplicativos || []).map((a) => `<p style="margin:2px 0;">• <strong>${a.titulo || a.planeta}:</strong> ${a.interpretacao || a.texto}</p>`).join("")}` : ""}
              ${(rl.sobreposicoes || []).length ? `
                <p style="margin:5px 0 2px;"><strong>Sobreposições Exatas (RL × Natal &amp; Solar):</strong></p>
                ${rl.sobreposicoes.map((s) => `<p style="margin:2px 0;">★ ${s}</p>`).join("")}` : ""}
            </div>
            ${(rl.cronologiaInterna || []).length ? `
              <div class="table-card allow-split" style="margin-top:6px;">
                <table class="data-table tbl-rl-crono">
                  <thead><tr><th>Data &amp; Hora</th><th>Gatilho &amp; Prioridade</th><th>Leitura Prática</th></tr></thead>
                  <tbody>
                    ${rl.cronologiaInterna.map((ev) => `
                      <tr>
                        <td><strong>${ev.dataBR}</strong><br/><span style="font-size:0.85em; opacity:0.8;">${ev.horaBR}</span></td>
                        <td><strong>${ev.simbolo} ${ev.alvo}</strong><br/><span style="font-size:0.82em; font-weight:600;">${ev.prioridadeLabel || ev.papel}</span><br/><span style="font-size:0.8em; opacity:0.82;">${ev.papel} · Lua ${ev.luaPos}</span></td>
                        <td>${ev.descricao || ""}</td>
                      </tr>`).join("")}
                  </tbody>
                </table>
              </div>` : ""}`;
        };
        if (!rlAtual && !rlProx) return "";
        return `
          <h3 class="sub-heading">Revolução Lunar Mensal (al-Taḥwīl al-Shahrī · Ciclo Atual e Próximo)</h3>
          ${renderRlPdf(rlAtual, "Revolução Lunar Atual")}
          ${renderRlPdf(rlProx, "Próxima Revolução Lunar")}`;
      })()}

      <h3 class="sub-heading">Trânsitos e Profecções Mensais — Próximos 12 Meses</h3>
      <p class="prose" style="font-size:0.8rem;">Os trânsitos prioritários marcados como Cronocrator envolvem o Senhor do Ano da Profecção, o regente da Firdaria ou o Regente Mensal vigente, possuindo maior força para produzir acontecimentos concretos.</p>
      <div class="pdf-months-grid">
        ${(c.proximos12Meses || []).map((m) => `
          <div class="pdf-month-card">
            <div class="pdf-month-head">
              <span>${m.rotuloMes} · ${m.etiqueta}</span>
              <span class="pdf-month-sub">${m.cabecalhoCurto}</span>
            </div>
            <p class="pdf-month-resumo">${m.resumo}</p>
            <ul class="pdf-month-list">
              ${formatMonthAspectsForPdf(m.aspectos)}
            </ul>
            <div class="pdf-month-foot">
              <div><strong>Oportunidade:</strong> ${m.oportunidade}</div>
              <div><strong>Atenção:</strong> ${m.atencao}</div>
            </div>
          </div>
        `).join("")}
      </div>
    </section>

    <!-- CAPÍTULO 12 -->
    <section id="sec-cap12" class="pdf-chapter page-break" data-cms-sec="cap12">
      <span class="kicker">CAPÍTULO 12</span>
      <h2 class="chapter-title" data-cms-global="title_cap12">Capítulo 12: Conclusão e Reflexões Finais</h2>
      ${c.conclusaoParagrafos.map((p) => `<p class="prose">${p}</p>`).join("")}
    </section>

    <!-- BIBLIOGRAFIA -->
    <section id="sec-bib" class="pdf-chapter page-break" data-cms-sec="bib">
      <span class="kicker">FONTES CLÁSSICAS</span>
      <h2 class="chapter-title" data-cms-global="title_bib">Bibliografia Básica: Fontes e Referências de Estudo</h2>
      ${c.bibliografia.map((b, i) => `<div class="editorial-block"><p><strong>${i + 1}.</strong> ${b}</p></div>`).join("")}
    </section>
  </div>

  <script>
    (function () {
      const cmsData = ${JSON.stringify(cmsSnapshot).replace(/</g, "\\u003c")};
      const mapId = ${JSON.stringify(mapa.id)};
      if (cmsData.global) {
        document.querySelectorAll("[data-cms-global]").forEach((el) => {
          const k = el.dataset.cmsGlobal;
          if (cmsData.global[k] !== undefined) el.innerHTML = cmsData.global[k];
        });
      }
      if (cmsData.images) {
        document.querySelectorAll("[data-cms-img]").forEach((img) => {
          const k = img.dataset.cmsImg;
          if (cmsData.images[k]) img.src = cmsData.images[k];
        });
      }
      const mapEdits = cmsData.mapas && cmsData.mapas[mapId];
      if (mapEdits) {
        document.querySelectorAll("[data-cms-sec]").forEach((sec) => {
          const secName = sec.dataset.cmsSec;
          sec.querySelectorAll("h3, h4, p, th, td, .kicker, .native-banner-line").forEach((el, idx) => {
            if (el.hasAttribute("data-cms-global")) return;
            const k = secName + "_txt_" + idx;
            if (mapEdits.texts && mapEdits.texts[k] !== undefined) el.innerHTML = mapEdits.texts[k];
          });
          sec.querySelectorAll("img.chapter-banner, img.mansion-img, img.cover-art").forEach((img, idx) => {
            const k = secName + "_img_" + idx;
            if (mapEdits.images && mapEdits.images[k]) img.src = mapEdits.images[k];
          });
        });
      }

      document.querySelectorAll("details.planet-tech-details").forEach((d) => d.setAttribute("open", "open"));
      document.querySelectorAll("section[id^='sec-']").forEach((sec) => {
        const h2 = sec.querySelector("h2.chapter-title");
        if (h2) h2.setAttribute("data-toc-target", sec.id);
      });

      function preencherSumarioPorPagedJS() {
        const pages = Array.from(document.querySelectorAll(".pagedjs_page"));
        if (!pages.length) return false;
        const pageMap = {};
        pages.forEach((pg, idx) => {
          const num = Number(pg.getAttribute("data-page-number")) || (idx + 1);
          pg.querySelectorAll("[data-toc-target]").forEach((el) => {
            const id = el.getAttribute("data-toc-target");
            if (id && !pageMap[id]) pageMap[id] = num;
          });
        });
        document.querySelectorAll("[data-toc-page]").forEach((span) => {
          const id = span.getAttribute("data-toc-page");
          if (pageMap[id]) span.textContent = String(pageMap[id]).padStart(2, "0");
        });
        return true;
      }

      function preencherSumarioFallback() {
        const PAGE_H = 1020;
        const blocks = Array.from(document.querySelectorAll(".pdf-cover, .pdf-chapter"));
        let curPage = 1;
        const pageMap = {};
        blocks.forEach((el, idx) => {
          if (idx > 0 && el.classList.contains("page-break")) curPage += 1;
          if (el.id) pageMap[el.id] = curPage;
          const extra = Math.max(0, Math.ceil(el.getBoundingClientRect().height / PAGE_H) - 1);
          curPage += extra;
        });
        document.querySelectorAll("[data-toc-page]").forEach((span) => {
          const id = span.getAttribute("data-toc-page");
          if (pageMap[id]) span.textContent = String(pageMap[id]).padStart(2, "0");
        });
      }

      function montarBarraImpressao(pronto, totalPaginas) {
        let bar = document.getElementById("pdf-floating-bar");
        if (!bar) {
          bar = document.createElement("div");
          bar.id = "pdf-floating-bar";
          document.body.appendChild(bar);
        }
        if (pronto) {
          const rotulo = totalPaginas ? (totalPaginas + " páginas prontas") : "Relatório pronto";
          bar.innerHTML =
            '<span>' + rotulo + '</span>' +
            '<button type="button" class="btn btn-primary" style="cursor:pointer;" onclick="window.print()">🖨 Salvar / Imprimir PDF</button>';
        } else {
          bar.innerHTML = '<span>⏳ Calculando numeração das páginas...</span>';
        }
      }

      montarBarraImpressao(false, 0);

      window.addEventListener("load", () => {
        async function iniciarPaginacao() {
          let total = 0;
          try {
            if (window.PagedPolyfill && typeof window.PagedPolyfill.preview === "function") {
              await window.PagedPolyfill.preview();
              preencherSumarioPorPagedJS();
              total = document.querySelectorAll(".pagedjs_page").length;
            } else {
              preencherSumarioFallback();
            }
          } catch (err) {
            console.error("Erro ao paginar:", err);
            preencherSumarioFallback();
          }
          montarBarraImpressao(true, total);
        }
        const script = document.createElement("script");
        script.src = "/js/paged.polyfill.js";
        script.async = true;
        script.onload = iniciarPaginacao;
        script.onerror = () => {
          const fallbackScript = document.createElement("script");
          fallbackScript.src = "https://unpkg.com/pagedjs/dist/paged.polyfill.js";
          fallbackScript.async = true;
          fallbackScript.onload = iniciarPaginacao;
          fallbackScript.onerror = () => {
            preencherSumarioFallback();
            montarBarraImpressao(true, 0);
          };
          document.head.appendChild(fallbackScript);
        };
        document.head.appendChild(script);
      });
    })();
  </script>
</body>
</html>`;

  // Pós-processamento editorial seguro: aplica sanitizeAstroText e envolve glifos em .astro-glyph
  // preservando integralmente tags HTML, <svg>, <style> e <script>
  const finalizePdfHtml = (rawHtml) => {
    const protectedBlocks = [];
    let work = String(rawHtml).replace(/<(svg|style|script)[^>]*>[\s\S]*?<\/\1>/gi, (m) => {
      const idx = protectedBlocks.push(m) - 1;
      return `<!--__PEGASUS_BLOCK_${idx}__-->`;
    });
    work = work.replace(/>([^<]+)</g, (full, txt) => {
      if (!txt || !txt.trim()) return full;
      let clean = sanitizeAstroText(txt);
      // Preserva espaços nas bordas do nó de texto
      const lead = /^\s+/.test(txt) ? " " : "";
      const trail = /\s+$/.test(txt) ? " " : "";
      clean = clean.replace(/([☉☽☿♀♂♃♄☊☋☌⚹∗□△☍♈♉♊♋♌♍♎♏♐♑♒♓])︎?/g, '<span class="astro-glyph" aria-hidden="true">$1&#xFE0E;</span>');
      return `>${lead}${clean}${trail}<`;
    });
    work = work.replace(/<!--__PEGASUS_BLOCK_(\d+)__-->/g, (_, idx) => protectedBlocks[Number(idx)] || "");
    return work;
  };

  res.send(finalizePdfHtml(html));
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
  });
}

module.exports = app;