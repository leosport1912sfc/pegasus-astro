const DEFAULT_FILTROS = { estrelas: null, partes: null, limiteAspectos: 0 };

function loadSavedFiltros() {
  try {
    const raw = localStorage.getItem("pegasus_filtros");
    return raw ? { ...DEFAULT_FILTROS, ...JSON.parse(raw) } : { ...DEFAULT_FILTROS };
  } catch (_) {
    return { ...DEFAULT_FILTROS };
  }
}

function saveFiltros() {
  localStorage.setItem("pegasus_filtros", JSON.stringify(State.filtros));
}

const State = {
  mapas: [],
  activeId: null,
  activeTab: "natal",
  calculoAtivo: null,
  hojeAtivo: null,
  previsoesAtivo: null,
  talismasSemana: null,
  dataHoje: "",
  dataPrevisoes: new Date().toISOString().slice(0, 10),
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
  talismasSubTab: "planetarios",
  eleicoesResultados: [],
  eleicoesIntervaloMeses: 3,
  eleicoesOrdenarPor: "proximo",
  theme: localStorage.getItem("pegasus_theme") || "dark",
  filtros: loadSavedFiltros(),
  editMode: false,
  showToc: false
};

const SEXO_LABEL = { masculino: "Masculino", feminino: "Feminino", nao_informado: "Não informado" };
const ASP_GLYPH = { Conjunção: "☌", Sextil: "∗", Quadratura: "□", Trígono: "△", Oposição: "☍" };
const PLANETAS_LISTA = ["Sol", "Lua", "Mercúrio", "Vênus", "Marte", "Júpiter", "Saturno"];
const BEHENIANAS_LISTA = [
  "Algol", "Alcíone", "Aldebarã", "Capella", "Sírius", "Prócion", "Regulus",
  "Alkaid", "Algorab", "Spica", "Arcturus", "Alphecca", "Antares", "Vega", "Deneb Algedi"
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
  return url ? `<img src="${url}" alt="Mansão ${num} — ${nome}" class="mansion-img" onerror="this.style.display='none'" />` : "";
}

function getChapterBannerTag(key, alt = "") {
  const url = State.imagens?.capitulos?.[key];
  return url ? `<img src="${url}" alt="${alt}" class="chapter-banner" onerror="this.style.display='none'" />` : "";
}

function getFilteredStars(c) {
  const all = c?.estrelasConjuncoes || [];
  return State.filtros.estrelas === null ? all : all.filter((s) => State.filtros.estrelas.includes(s.estrela));
}

function getFilteredParts(c) {
  const all = c?.partes || [];
  return State.filtros.partes === null ? all : all.filter((p) => State.filtros.partes.includes(p.nome));
}

function getFilteredAspects(c) {
  const all = c?.aspectosDetalhados || [];
  const lim = Number(State.filtros.limiteAspectos) || 0;
  return lim > 0 ? all.slice(0, lim) : all;
}

function getActiveMap() {
  return State.mapas.find((m) => m.id === State.activeId) || null;
}

/* ==========================================================================
   GRÁFICO SVG HORIZONTAL DO ALMUTEN FIGURIS (ESPELHANDO O PDF)
   ========================================================================== */
function buildAlmutenChartSVG(ranking, theme = "dark") {
  const isDark = theme === "dark";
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
function applyTheme(theme) {
  State.theme = theme;
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("pegasus_theme", theme);
  elBtnTheme.textContent = theme === "dark" ? "Tema Claro" : "Tema Escuro";
  if (State.calculoAtivo || State.hojeAtivo) render();
}

elBtnTheme.addEventListener("click", () => applyTheme(State.theme === "dark" ? "light" : "dark"));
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
  const q = State.dataPrevisoes ? `?data=${encodeURIComponent(State.dataPrevisoes)}` : "";
  const res = await fetch(`/api/mapas/${State.activeId}/previsoes${q}`);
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

async function carregarCalculoAtivo() {
  if (!State.activeId) {
    State.calculoAtivo = null;
    State.hojeAtivo = null;
    State.previsoesAtivo = null;
    State.talismasSemana = null;
    render();
    return;
  }

  const queryData = State.dataHoje ? `?data=${encodeURIComponent(new Date(State.dataHoje).toISOString())}` : "";
  const queryPrev = State.dataPrevisoes ? `?data=${encodeURIComponent(State.dataPrevisoes)}` : "";

  const [resNatal, resHoje, resPrev] = await Promise.all([
    fetch(`/api/mapas/${State.activeId}/calcular`),
    fetch(`/api/mapas/${State.activeId}/hoje${queryData}`),
    fetch(`/api/mapas/${State.activeId}/previsoes${queryPrev}`)
  ]);

  State.calculoAtivo = resNatal.ok ? (await resNatal.json()).calculo : null;
  State.hojeAtivo = resHoje.ok ? (await resHoje.json()).hoje : null;
  State.previsoesAtivo = resPrev.ok ? await resPrev.json() : null;
  State.talismasSemana = null;
  render();
}

async function carregarMapas() {
  await Promise.all([carregarImagens(), carregarCms()]);
  const res = await fetch("/api/mapas");
  State.mapas = await res.json();
  if (!State.activeId || !State.mapas.some((m) => m.id === State.activeId)) {
    State.activeId = State.mapas[0]?.id || null;
  }
  await carregarCalculoAtivo();
}

/* ==========================================================================
   MODAIS DE DETALHES (ELEIÇÕES, TALISMÃS, TRÂNSITOS & LEITURA DIÁRIA)
   ========================================================================== */
function abrirModalGenerico(kicker, titulo, bodyHtml) {
  document.getElementById("det-kicker").textContent = kicker;
  document.getElementById("det-titulo").textContent = titulo;
  document.getElementById("det-body").innerHTML = bodyHtml;
  document.getElementById("modal-eleicao-detalhe").classList.remove("hidden");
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
  abrirModalGenerico(
    `TRÂNSITO ATIVO · ${t.aspectoArabe.toUpperCase()}`,
    `${t.transito} ${t.glyph || ""} ${t.aspecto} ${t.natal} Natal (${t.orb}°${t.partil ? " · Partil" : ""})`,
    `
        <div class="angles-grid" style="margin-bottom:14px;">
          <div class="angle-box"><span class="kicker">Estado</span><strong>${t.applying ? "→ Em aplicação (crescente)" : "← Em separação (diminuindo)"}</strong></div>
          <div class="angle-box"><span class="kicker">Força / Orbe</span><strong>${t.partil ? "Partil (Máxima)" : "Ativo"} · ${fmtOrbDM(t.orb)}</strong></div>
          <div class="angle-box"><span class="kicker">Ângulo / Natureza</span><strong>${t.angle}° · ${t.natureza}</strong></div>
          <div class="angle-box"><span class="kicker">Casa Natal Ativada</span><strong>Casa ${t.natalCasa}ª</strong></div>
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
  abrirModalGenerico(
    `LEITURA COMPLETA · ${h.dataHijri ? h.dataHijri.toUpperCase() : "HOJE"}`,
    `Dia regido por ${h.horasPlanetarias.regenteDia} (${h.horasPlanetarias.anjoDia.anjo})`,
    `
        <div class="interp-list">
          <div class="interp-item"><strong>Resumo Narrativo</strong><p>${h.leituraDiariaNarrativa}</p></div>
          <div class="interp-item"><strong>Condição da Lua (${h.lua.fase})</strong><p>${h.lua.guiaFase}</p><p><strong>Mansão #${h.lua.mansao.n} — ${h.lua.mansao.nome} (Anjo ${h.lua.mansao.anjo}):</strong> Favorece: ${h.lua.mansao.sad} · Evitar: ${h.lua.mansao.nahs}</p></div>
          <div class="interp-item"><strong>Trânsitos pelas suas 12 Casas</strong>
            ${h.transitosCasas.map((tc) => `<p>• <strong>${tc.planeta} em ${tc.signo} (Casa ${tc.casaNatal}ª · ${tc.dignidades.join(", ")}):</strong> ${tc.texto}</p>`).join("")}
          </div>
          <div class="interp-item"><strong>Cruzamentos Diários do Vértice (${h.verticeDiario.verticeNatal})</strong>
            ${h.verticeDiario.cruzamentosHoje.map((cz) => `<p>• ${cz.texto}</p>`).join("") || "<p>Sem cruzamentos calculados.</p>"}
          </div>
          <div class="interp-item"><strong>A Semana pela Frente</strong>
            ${(h.semanaPelaFrente || []).map((ev) => `<p>• <strong>[${ev.tipo}]</strong> ${ev.titulo} — ${ev.data}</p>`).join("")}
          </div>
        </div>`
  );
}

function renderResultadosEleicoes(lista, containerId = "el-resultados-busca") {
  const box = document.getElementById(containerId);
  if (!box) return;
  if (!lista.length) {
    box.innerHTML = `<p class="muted">Nenhuma janela qualificada encontrada no intervalo e filtros selecionados.</p>`;
    return;
  }

  box.innerHTML = lista.map((item, idx) => {
    const dt = new Date(item.dataIso).toLocaleString("pt-BR", {
      weekday: "short", day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit"
    });

    if (item.modo === "planeta" || item.modo === "talisma_planeta") {
      return `<div class="election-card" data-election-idx="${idx}">
              <div class="election-card-top">
                <div class="score-circle">${item.score}%</div>
                <div style="flex:1;">
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                    <strong>${item.alvo} (${item.alvoArabe}) · ${dt}</strong>
                    <span class="pill ${item.aptoTalisma ? "pill-ok" : ""}">${item.aptoTalisma ? "✓ Apto Talismã" : item.label}</span>
                  </div>
                  <div class="muted" style="font-size:0.8rem; margin-top:2px;">${item.signoPlaneta} · ${item.anguloTag} · Lua ${item.faseLua} · Janela ${item.janelaHora} (Exato: ${item.horaExata})</div>
                </div>
              </div>
              <div class="election-bridge"><strong>No seu mapa:</strong> ${item.natalBridge}</div>
            </div>`;
    }

    if (item.modo === "estrela" || item.modo === "talisma_estrela") {
      return `<div class="election-card" data-election-idx="${idx}">
              <div class="election-card-top">
                <div class="score-circle">${item.score}%</div>
                <div style="flex:1;">
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                    <strong>★ ${item.alvo} (${item.alvoArabe}) · ${dt}</strong>
                    <span class="pill ${item.aptoTalisma ? "pill-ok" : ""}">${item.anguloTag} · ${item.aptoTalisma ? "✓ Apto Talismã" : item.label}</span>
                  </div>
                  <div class="muted" style="font-size:0.8rem; margin-top:2px;">${item.natureza} · Pedra: ${item.pedra} · Janela ${item.janelaHora} · Lua: ${item.luaAspectoEstrela}</div>
                </div>
              </div>
              ${item.natalBridge ? `<div class="election-bridge"><strong>No seu mapa:</strong> ${item.natalBridge}</div>` : ""}
            </div>`;
    }

    return `<div class="election-card" data-election-idx="${idx}">
          <div class="election-card-top">
            <div class="score-circle">${item.score}%</div>
            <div style="flex:1;">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                <strong>${dt}</strong>
                <span class="pill">${item.label}</span>
              </div>
              <div class="muted" style="font-size:0.8rem; margin-top:2px;">ASC: ${item.ascFormatado} · MC: ${item.mcFormatado} · Hora: ${item.horaRegente} (${item.horaRegenteArabe})</div>
            </div>
          </div>
          ${item.highlights?.length ? `<div class="election-checks">${item.highlights.map((h) => `<div>✓ ${h.label} (+${h.delta})</div>`).join("")}</div>` : ""}
          ${item.natalBridge ? `<div class="election-bridge"><strong>No seu mapa:</strong> ${item.natalBridge}</div>` : ""}
        </div>`;
  }).join("");
}

/* ==========================================================================
   RENDERIZAÇÃO PRINCIPAL DAS 5 ABAS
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

  /* ----------------------------------------------------------------------
     ABA 1: MAPA NATAL COMPLETO (100% ESPELHADO COM O PDF + SUMÁRIO CORRIGIDO)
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
    const partesFiltradas = getFilteredParts(c);
    const aspectosFiltrados = getFilteredAspects(c);
    const diagramaSvg = ChartWheel.buildWholeSignDiagramSVG(
      { ...c, nomeMapa: mapa.nome, estrelasConjuncoes: estrelasFiltradas },
      { theme: State.theme }
    );
    const mansaoNatalImg = getMansionImgTag(c.mansaoLunar.numero, c.mansaoLunar.nome);

    elContent.innerHTML = `
      <div class="doc-sheet">
        <section class="doc-section" style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; padding:14px 20px;">
          <div class="muted" style="font-size:0.82rem;">
            Exibição: <strong>${estrelasFiltradas.length}/${(c.estrelasConjuncoes || []).length}</strong> estrelas ·
            <strong>${partesFiltradas.length}/${(c.partes || []).length}</strong> partes ·
            <strong>${aspectosFiltrados.length}/${(c.aspectosDetalhados || []).length}</strong> aspectos
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:8px;">
            <button type="button" class="btn btn-sm ${State.showToc ? "btn-primary" : "btn-ghost"}" id="btn-toggle-toc">
              ${State.showToc ? "✕ Ocultar Sumário" : "☰ Mostrar Sumário"}
            </button>
            <button type="button" class="btn btn-sm btn-ghost" id="btn-ir-filtros">⚙ Filtros (Estrelas / Partes / Aspectos)</button>
          </div>
        </section>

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
            <a href="#doc-cap9" class="toc-link"><span class="toc-num">11</span><span>Cap. 9: Mansão Lunar, Daemon e Duodécimas</span></a>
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
            <strong>Parâmetros Técnicos Utilizados:</strong> Zodíaco Tropical · Coordenadas Geocêntricas · Regentes Tradicionais (7 planetas clássicos) · Casas de Signos Inteiros · Nodos Médios · Orbes por Mediedades · Termos Egípcios · Triplicidades de Doroteu · Faces Caldeias · Inversão de Partes por Seita.
          </div>

          <div style="margin:14px 0;">${diagramaSvg}</div>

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
          <div class="guide-note" style="color:var(--text-primary);"><strong>Ascendente em ${c.angulos.asc.formatado}</strong><p style="margin-top:4px;">${c.angulosTextos[0].texto} ${c.triadePessoal.asc.texto}</p></div>
          ${["Sol", "Lua"].map((k) => `<div class="guide-note" style="color:var(--text-primary);"><strong>${c.planetas[k].nome} (${c.planetas[k].arabe}) em ${c.planetas[k].formatado} · Casa ${c.planetas[k].house}</strong><p style="margin-top:4px;">${c.planetas[k].textoSigno}</p><p style="margin-top:4px;">${c.planetas[k].textoCasa}</p></div>`).join("")}
        </section>

        <!-- CAPÍTULO 3 -->
        <section id="doc-cap3" class="doc-section" data-cms-sec="cap3">
          <span class="kicker">CAPÍTULO 3</span>
          <h2 class="serif-title" data-cms-global="title_cap3" style="margin:6px 0 12px; border-left:3.5px solid var(--accent); padding-left:12px;">Capítulo 3: Mercúrio, Vênus e Marte</h2>
          <p class="muted" style="color:var(--text-primary); margin-bottom:10px;">${c.chapterIntros.cap3}</p>
          ${["Mercúrio", "Vênus", "Marte"].map((k) => `<div class="guide-note" style="color:var(--text-primary);"><strong>${c.planetas[k].nome} (${c.planetas[k].arabe}) em ${c.planetas[k].formatado} · Casa ${c.planetas[k].house}</strong><p style="margin-top:4px;">${c.planetas[k].textoSigno}</p><p style="margin-top:4px;">${c.planetas[k].textoCasa}</p></div>`).join("")}
        </section>

        <!-- CAPÍTULO 4 -->
        <section id="doc-cap4" class="doc-section" data-cms-sec="cap4">
          <span class="kicker">CAPÍTULO 4</span>
          <h2 class="serif-title" data-cms-global="title_cap4" style="margin:6px 0 12px; border-left:3.5px solid var(--accent); padding-left:12px;">Capítulo 4: Júpiter, Saturno e Nodos Lunares</h2>
          <p class="muted" style="color:var(--text-primary); margin-bottom:10px;">${c.chapterIntros.cap4}</p>
          ${["Júpiter", "Saturno"].map((k) => `<div class="guide-note" style="color:var(--text-primary);"><strong>${c.planetas[k].nome} (${c.planetas[k].arabe}) em ${c.planetas[k].formatado} · Casa ${c.planetas[k].house}</strong><p style="margin-top:4px;">${c.planetas[k].textoSigno}</p><p style="margin-top:4px;">${c.planetas[k].textoCasa}</p></div>`).join("")}
          <div class="guide-note" style="color:var(--text-primary);">
            <strong>Nodos Lunares — Cabeça (al-Raʾs) e Cauda do Dragão (al-Dhanab)</strong>
            <p style="margin-top:4px;"><strong>Nodo Norte (${c.angulos.nodoNorte.formatado}):</strong> Natureza quente e amplificadora, expandindo os assuntos do signo e da casa onde cai.</p>
            <p style="margin-top:4px;"><strong>Nodo Sul (${c.angulos.nodoSul.formatado}):</strong> Natureza fria e redutora, convidando à sobriedade e ao refinamento do essencial.</p>
          </div>
        </section>

        <!-- CAPÍTULO 5 -->
        <section id="doc-cap5" class="doc-section" data-cms-sec="cap5">
          ${getChapterBannerTag("partes", "Casas, Estrelas e Partes")}
          <span class="kicker">CAPÍTULO 5</span>
          <h2 class="serif-title" data-cms-global="title_cap5" style="margin:6px 0 12px; border-left:3.5px solid var(--accent); padding-left:12px;">Capítulo 5: As 12 Casas, Estrelas Fixas e Partes Árabes</h2>
          <p class="muted" style="color:var(--text-primary); margin-bottom:12px;">${c.chapterIntros.cap5}</p>
          <div class="table-wrap" style="margin-bottom:16px;">
            <table class="data-table">
              <thead><tr><th>Planeta</th><th>Posição</th><th>Casa</th><th>Dignidades</th><th>Condições</th><th>Score</th></tr></thead>
              <tbody>${listaPlanetas.map((p) => `<tr><td><strong>${p.nome}</strong></td><td>${p.formatado}${p.retrograde ? " ℞" : ""}</td><td>Casa ${p.house}${p.inJoy ? " ★" : ""}</td><td>${p.dignidades.join(", ")}</td><td>${p.solarCondition !== "Livre" ? p.solarCondition : p.pitted ? "Grau Poço" : "Normal"}</td><td><strong>${p.totalScore > 0 ? `+${p.totalScore}` : p.totalScore}</strong></td></tr>`).join("")}</tbody>
            </table>
          </div>
          ${c.dozeCasas.map((casa) => `<div class="guide-note" style="color:var(--text-primary);"><strong>Casa ${casa.numero}: ${casa.titulo}</strong><p style="font-size:0.79rem; color:var(--accent-strong); font-weight:600; margin:2px 0 4px;">${casa.subtitulo}</p><p>${casa.leitura}</p></div>`).join("")}

          <h3 class="qe-heading" style="margin-top:16px;">Estrelas Fixas em Conjunção (${estrelasFiltradas.length} exibidas)</h3>
          <p class="muted" style="margin-bottom:8px;">${c.chapterIntros.estrelas}</p>
          <div class="table-wrap" style="margin-bottom:16px;">
            ${estrelasFiltradas.length ? `<table class="data-table"><thead><tr><th>Estrela</th><th>Posição</th><th>Contato</th><th>Orbe</th><th>Natureza &amp; Influência</th></tr></thead><tbody>${estrelasFiltradas.map((s) => `<tr><td><strong>${s.estrela}</strong><div class="muted" style="font-size:0.74rem;">${s.constelacao}</div></td><td>${s.posicao}</td><td>${s.alvo} (C.${s.casa})</td><td>${s.orb}°${s.partil ? " (P)" : ""}</td><td><strong>${s.natureza}:</strong> ${s.texto}</td></tr>`).join("")}</tbody></table>` : `<p class="muted">Nenhuma estrela fixa selecionada.</p>`}
          </div>

          <h3 class="qe-heading">Partes Árabes (al-Sihām · ${partesFiltradas.length} exibidas)</h3>
          <p class="muted" style="margin-bottom:8px;">${c.chapterIntros.partes}</p>
          <div class="table-wrap">
            ${partesFiltradas.length ? `<table class="data-table"><thead><tr><th>Parte</th><th>Posição &amp; Casa</th><th>Regente</th><th>Significado Prático</th></tr></thead><tbody>${partesFiltradas.map((pt) => `<tr><td><strong>${pt.nome}</strong><div class="muted" style="font-size:0.74rem;">${pt.arabe}</div></td><td>${pt.formatado} (C.${pt.house})</td><td>${pt.regente} (C.${pt.regenteCasa})</td><td>${pt.texto}</td></tr>`).join("")}</tbody></table>` : `<p class="muted">Nenhuma Parte Árabe selecionada.</p>`}
          </div>
        </section>

        <!-- CAPÍTULO 6 -->
        <section id="doc-cap6" class="doc-section" data-cms-sec="cap6">
          ${getChapterBannerTag("interpretacoes", "Aspectos e Recepção")}
          <span class="kicker">CAPÍTULO 6 · AL-NAẒAR &amp; AL-QABŪL</span>
          <h2 class="serif-title" data-cms-global="title_cap6" style="margin:6px 0 12px; border-left:3.5px solid var(--accent); padding-left:12px;">Capítulo 6: Aspectos, Recepção e Contraste de Naturezas</h2>
          <p class="muted" style="color:var(--text-primary); margin-bottom:10px;">${c.chapterIntros.cap6}</p>
          ${aspectosFiltrados.map((a) => `<div class="guide-note" style="color:var(--text-primary);"><strong>${a.tituloLinha1}</strong><p style="font-size:0.78rem; color:var(--accent-strong); font-weight:600; margin:2px 0 4px;">${a.tituloLinha2}</p><p>${a.texto}</p></div>`).join("")}
        </section>

        <!-- CAPÍTULO 7 -->
        <section id="doc-cap7" class="doc-section" data-cms-sec="cap7">
          <span class="kicker">CAPÍTULO 7</span>
          <h2 class="serif-title" data-cms-global="title_cap7" style="margin:6px 0 12px; border-left:3.5px solid var(--accent); padding-left:12px;">Capítulo 7: Relacionamentos, Carreira e Raízes</h2>
          <p class="muted" style="color:var(--text-primary); margin-bottom:10px;">${c.chapterIntros.cap7}</p>
          <div class="guide-note" style="color:var(--text-primary);"><strong>Relacionamentos e Parcerias:</strong> ${c.capitulo7.relacionamentos}<p style="margin-top:5px;">${c.capitulo7.relacionamentosGuia}</p></div>
          <div class="guide-note" style="color:var(--text-primary);"><strong>Mentalidade, Vocação e Carreira:</strong> ${c.capitulo7.carreira}</div>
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
          <div class="guide-note" style="color:var(--text-primary);"><strong>Recomendações pelo Temperamento (${c.temperamento.principal}):</strong> ${c.capitulo8.recomendacoes}</div>
        </section>

        <!-- CAPÍTULO 9 -->
        <section id="doc-cap9" class="doc-section" data-cms-sec="cap9">
          <span class="kicker">CAPÍTULO 9 · CAMADAS SUTIS</span>
          <h2 class="serif-title" data-cms-global="title_cap9" style="margin:6px 0 12px; border-left:3.5px solid var(--accent); padding-left:12px;">Capítulo 9: Mansão Lunar, Daemons e Duodécimas</h2>
          <p class="muted" style="color:var(--text-primary); margin-bottom:10px;">${c.chapterIntros.cap9}</p>
          <div class="guide-note" style="color:var(--text-primary);">
            <strong>Mansão Lunar Natal: Mansão ${c.mansaoLunar.numero} — ${c.mansaoLunar.nome} (${c.mansaoLunar.titulo})</strong>
            <div class="mansion-media">${mansaoNatalImg}
              <div>
                <p><strong>Natureza:</strong> ${c.mansaoLunar.natureza} · <strong>Anjo:</strong> ${c.mansaoLunar.anjo} · <strong>Faixa:</strong> ${c.mansaoLunar.faixaTropical || "—"}</p>
                <p style="margin-top:4px;"><strong>Leitura Natal:</strong> ${c.mansaoLunar.texto}</p>
                <p style="margin-top:4px;"><strong>Favorece (Saʿd):</strong> ${c.mansaoLunar.sad || "—"} · <strong>Evitar (Naḥs):</strong> ${c.mansaoLunar.evitar}</p>
              </div>
            </div>
          </div>
          <div class="guide-note" style="color:var(--text-primary);"><strong>Daemon (Natureza Perfeita) — Esfera de ${c.daemonInfo.planeta} (${c.daemonInfo.anjo})</strong><p style="margin-top:4px;">${c.capitulo9Extras.daemonExplicacao}</p></div>
          <div class="table-wrap" style="margin:12px 0;">
            <table class="data-table">
              <thead><tr><th>Planeta</th><th>Posição</th><th>12ª Parte</th><th>Face Caldeia</th><th>Síntese da Face</th></tr></thead>
              <tbody>${listaPlanetas.map((p) => `<tr><td><strong>${p.nome}</strong></td><td>${p.formatado}</td><td>${p.duodecima.signo} (${p.duodecima.regente})</td><td>${p.decanato ? `${p.decanato.face}ª Face (${p.decanato.regente})` : "—"}</td><td>${p.decanato ? p.decanato.texto : "—"}</td></tr>`).join("")}</tbody>
            </table>
          </div>
          ${listaPlanetas.map((p) => `<div class="guide-note" style="color:var(--text-primary);"><strong>Dinâmica de ${p.nome}:</strong> ${p.dinamicaDuoFace}</div>`).join("")}
        </section>

        <!-- CAPÍTULO 10 (ESPELHANDO 100% O PDF) -->
        <section id="doc-cap10" class="doc-section" data-cms-sec="cap10">
          ${getChapterBannerTag("ciclos", "Firdaria e Ciclos Planetários")}
          <span class="kicker">CAPÍTULO 10 · FARDĀRĀT &amp; CICLOS LENTOS</span>
          <h2 class="serif-title" data-cms-global="title_cap10" style="margin:6px 0 12px; border-left:3.5px solid var(--accent); padding-left:12px;">Capítulo 10: Firdaria, Subfirdarias e Retornos Planetários</h2>
          <div class="guide-note" style="color:var(--text-primary);"><strong>A Técnica das Firdarias (Fardārāt):</strong> ${c.firdaria.explicacaoTecnica}</div>
          ${c.firdaria.anterior ? `<div class="guide-note" style="color:var(--text-primary);"><strong>1. Ciclo Anterior — ${c.firdaria.anterior.planeta} (${c.firdaria.anterior.inicio} a ${c.firdaria.anterior.fim}):</strong> ${c.firdaria.anterior.leitura}</div>` : ""}
          <div class="guide-note" style="color:var(--text-primary);"><strong>2. Ciclo Vigente — ${c.firdaria.ativo.planeta} (${c.firdaria.ativo.inicio} a ${c.firdaria.ativo.fim}):</strong> ${c.firdaria.leituraAtual}</div>
          <div class="guide-note" style="color:var(--text-primary);"><strong>3. Próximas Etapas:</strong> ${c.firdaria.proximaSub ? `Próxima Subfirdaria: ${c.firdaria.proximaSub.regente}/${c.firdaria.proximaSub.subRegente} (${c.firdaria.proximaSub.inicio} a ${c.firdaria.proximaSub.fim}). ` : ""}${c.firdaria.proximaFirdaria ? `Próxima Firdaria Maior: ${c.firdaria.proximaFirdaria.planeta} (${c.firdaria.proximaFirdaria.inicio} a ${c.firdaria.proximaFirdaria.fim}).` : ""}</div>
          <h3 class="qe-heading">Linha do Tempo da Firdaria (Ciclo de 75 Anos)</h3>
          <div class="table-wrap" style="margin-bottom:14px;">
            <table class="data-table">
              <thead><tr><th>Regente Maior</th><th>Duração</th><th>Início</th><th>Término</th><th>Status</th></tr></thead>
              <tbody>${c.firdaria.periodos.map((p) => `<tr style="${p.ativo ? "background:var(--accent-soft); font-weight:700;" : ""}"><td>${p.planeta}</td><td>${p.anos} anos</td><td>${p.inicio}</td><td>${p.fim}</td><td>${p.ativo ? "Ativo" : "—"}</td></tr>`).join("")}</tbody>
            </table>
          </div>
          <div class="guide-note" style="color:var(--text-primary);">
            <strong>Retornos de Saturno &amp; Júpiter:</strong> ${c.retornosPlanetarios.explicacaoTecnica}
            <p style="margin-top:5px;"><strong>Saturno Natal (${c.retornosPlanetarios.saturno.natal}):</strong> ${c.retornosPlanetarios.saturno.notaSeita}</p>
            ${c.retornosPlanetarios.saturno.retornos.map((r) => `<p style="margin-top:3px;">• <strong>${r.ciclo} (~${r.dataAprox}):</strong> ${r.descricao}</p>`).join("")}
            <p style="margin-top:6px;"><strong>Júpiter Natal (${c.retornosPlanetarios.jupiter.natal}):</strong> ${c.retornosPlanetarios.jupiter.retornos.slice(0, 5).map((r) => `${r.ciclo}: ~${r.dataAprox}`).join(" · ")}</p>
          </div>
        </section>

        <!-- CAPÍTULO 11 (ESPELHANDO 100% O PDF) -->
        <section id="doc-cap11" class="doc-section" data-cms-sec="cap11">
          <span class="kicker">CAPÍTULO 11 · AL-INTIHĀʾ, TAḤWĪL AL-SANA &amp; TASYĪR</span>
          <h2 class="serif-title" data-cms-global="title_cap11" style="margin:6px 0 12px; border-left:3.5px solid var(--accent); padding-left:12px;">Capítulo 11: Profecções, Revolução Solar, Direções e Trânsitos</h2>
          ${c.sintesePreditiva ? `<div class="guide-note" style="color:var(--text-primary);"><strong>Síntese Integrada (Regra da Repetição):</strong> ${c.sintesePreditiva.resumoIntegrado}</div>` : ""}
          ${c.direcoesPrimarias ? `<div class="guide-note" style="color:var(--text-primary);"><strong>Direções Primárias (Tasyīr) &amp; Divisor (${c.direcoesPrimarias.divisor}):</strong> ${c.direcoesPrimarias.leituraAtual}</div>` : ""}
          <div class="guide-note" style="color:var(--text-primary);"><strong>Ano Profectado Atual (Casa ${c.profeccoes.atual.casa} · ${c.profeccoes.atual.signo} · ${c.profeccoes.atual.inicio} a ${c.profeccoes.atual.fim}):</strong> ${c.profeccoes.atual.leitura}</div>
          <div class="guide-note" style="color:var(--text-primary);"><strong>Revolução Solar (${c.revolucaoSolar.ano} · ${c.revolucaoSolar.dataFormatada}):</strong> ${c.revolucaoSolar.leitura} ${c.revolucaoSolar.sinteseIntegrada}</div>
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
          <h3 class="qe-heading">Profecções Mensais do Ano Atual</h3>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Mês</th><th>Início</th><th>Casa</th><th>Signo &amp; Regente</th><th>Foco Mensal</th></tr></thead>
              <tbody>${c.profeccoes.mensais.map((m) => `<tr style="${m.ativo ? "background:var(--accent-soft); font-weight:700;" : ""}"><td>${m.mesNumero}º mês</td><td>${m.inicio}</td><td>Casa ${m.casa}</td><td>${m.signo} (${m.regente})</td><td>${m.tema.split(",")[0]}</td></tr>`).join("")}</tbody>
            </table>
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
      </div>`;

    applyCmsEdits(mapa.id);

    /* ----------------------------------------------------------------------
       ABA: FILTROS DE EXIBIÇÃO
       ---------------------------------------------------------------------- */
  } else if (State.activeTab === "filtros") {
    const c = State.calculoAtivo;
    if (!c) { elContent.innerHTML = `<section class="card col-12"><p class="muted">Carregando...</p></section>`; applyCmsEdits(mapa.id); return; }
    const estrelasUnicas = Array.from(new Map((c.estrelasConjuncoes || []).map((s) => [s.estrela, s])).values());
    const todasPartes = c.partes || [];
    const limAtual = Number(State.filtros.limiteAspectos) || 0;

    elContent.innerHTML = `
      <section class="card col-12">
        <div class="card-header">
          <div><span class="kicker">PERSONALIZAÇÃO</span><h2 class="serif-title">Filtros: Estrelas Fixas, Partes Árabes &amp; Aspectos</h2></div>
          <div style="display:flex; gap:8px;">
            <button type="button" class="btn btn-sm btn-ghost" id="btn-filtros-reset">Restaurar Padrão</button>
            <button type="button" class="btn btn-sm btn-primary" id="btn-filtros-voltar">Aplicar e Voltar</button>
          </div>
        </div>
      </section>
      <section class="card col-4">
        <div class="card-header"><div><span class="kicker">LIMITE</span><h2 class="serif-title">Limite de Aspectos</h2></div></div>
        <div class="field">
          <label for="filtro-limite-aspectos">Máximo de aspectos exibidos</label>
          <select id="filtro-limite-aspectos">
            <option value="0" ${limAtual === 0 ? "selected" : ""}>Todos (${(c.aspectosDetalhados || []).length})</option>
            <option value="5" ${limAtual === 5 ? "selected" : ""}>Top 5</option>
            <option value="8" ${limAtual === 8 ? "selected" : ""}>Top 8</option>
            <option value="10" ${limAtual === 10 ? "selected" : ""}>Top 10</option>
            <option value="15" ${limAtual === 15 ? "selected" : ""}>Top 15</option>
            <option value="20" ${limAtual === 20 ? "selected" : ""}>Top 20</option>
          </select>
        </div>
      </section>
      <section class="card col-8">
        <div class="card-header">
          <div><span class="kicker">AL-SIHĀM</span><h2 class="serif-title">Partes Árabes Exibidas</h2></div>
          <div style="display:flex; gap:6px;"><button type="button" class="btn btn-sm btn-ghost" id="btn-partes-todas">Todas</button><button type="button" class="btn btn-sm btn-ghost" id="btn-partes-nenhuma">Limpar</button></div>
        </div>
        <div class="checks-inline" id="filtro-partes-checks">
          ${todasPartes.map((pt) => `<label><input type="checkbox" value="${pt.nome}" ${State.filtros.partes === null || State.filtros.partes.includes(pt.nome) ? "checked" : ""} /> <strong>${pt.nome}</strong></label>`).join("")}
        </div>
      </section>
      <section class="card col-12">
        <div class="card-header">
          <div><span class="kicker">AL-NUJŪM</span><h2 class="serif-title">Estrelas Fixas (${estrelasUnicas.length} encontradas)</h2></div>
          <div style="display:flex; gap:6px;"><button type="button" class="btn btn-sm btn-ghost" id="btn-estrelas-todas">Todas</button><button type="button" class="btn btn-sm btn-ghost" id="btn-estrelas-nenhuma">Limpar</button></div>
        </div>
        ${estrelasUnicas.length ? `<div class="checks-inline" id="filtro-estrelas-checks">
          ${estrelasUnicas.map((s) => `<label><input type="checkbox" value="${s.estrela}" ${State.filtros.estrelas === null || State.filtros.estrelas.includes(s.estrela) ? "checked" : ""} /> ★ <strong>${s.estrela}</strong> <span class="muted">(${s.alvo} · ${s.orb}°)</span></label>`).join("")}</div>` : `<p class="muted">Nenhuma estrela fixa em conjunção.</p>`}
      </section>`;
    applyCmsEdits(mapa.id);

    /* ----------------------------------------------------------------------
       ABA 2: CÉU DE HOJE & TRÂNSITOS (REFORMADA COM RECURSOS DIÁRIOS COMPLETOS)
       ---------------------------------------------------------------------- */
  } else if (State.activeTab === "hoje") {
    const h = State.hojeAtivo;
    if (!h) { elContent.innerHTML = `<section class="card col-12"><p class="muted">Calculando céu atual...</p></section>`; applyCmsEdits(mapa.id); return; }
    const biWheelSvg = ChartWheel.buildBiWheelSVG(h.natal, h.transito, { theme: State.theme, size: 410 });
    const hp = h.horasPlanetarias;
    const m = h.lua.mansao;

    elContent.innerHTML = `
      ${getChapterBannerTag("hoje", "Céu de Hoje") ? `<section class="card col-12" style="padding:14px;">${getChapterBannerTag("hoje", "Céu de Hoje")}</section>` : ""}

      <!-- Cabeçalho Diário: Regente do Dia, Data Hijri, Anjo e Hora Planetária -->
      <section class="card col-12">
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:14px;">
          <div>
            <span class="kicker">REGENTE DO DIA · ${hp.regenteDia.toUpperCase()} (${hp.anjoDia.anjo})${h.dataHijri ? ` · ${h.dataHijri.toUpperCase()}` : ""}</span>
            <h2 class="serif-title" style="margin-top:2px;">Hora Planetária Ativa: ${hp.currentHour.planeta} (${hp.currentHour.inicio} – ${hp.currentHour.fim})</h2>
            <p class="muted">Anjo da hora: <strong>${hp.currentHour.anjo}</strong> · Anjo natal: <strong>${h.anjoNatal}</strong> · Sol ${hp.nascerSol}–${hp.porSol} · Hora ${hp.currentHour.numero} de 24 (${hp.currentHour.periodo})</p>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
            <input type="datetime-local" id="input-data-hoje" value="${State.dataHoje}" style="background:var(--bg-elevated); color:var(--text-primary); border:1px solid var(--border); border-radius:9px; padding:7px 10px; font-size:0.84rem;" />
            <button type="button" class="btn btn-sm btn-primary" id="btn-atualizar-hoje">Atualizar</button>
            <button type="button" class="btn btn-sm btn-ghost" id="btn-agora-hoje">Agora</button>
            <button type="button" class="btn btn-sm btn-ghost" id="btn-hoje-leitura-completa">📖 Leitura Completa</button>
          </div>
        </div>
        <div class="guide-note" style="margin-top:12px; margin-bottom:0; color:var(--text-primary);">
          <strong>Síntese de Hoje:</strong> ${h.leituraDiariaNarrativa}
          <div class="muted" style="font-size:0.8rem; margin-top:4px;"><strong>Guia da Hora (${hp.currentHour.planeta}):</strong> ${hp.currentHour.guiaHora}</div>
        </div>
      </section>

      <!-- Deck de Atalhos Rápidos da Leitura Diária -->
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

      <!-- Panorama Diário por Área (Saʿd / Naḥs) -->
      <section id="hoje-areas" class="card col-12">
        <div class="card-header"><div><span class="kicker">HOJE · SAʿD &amp; NAḤS</span><h2 class="serif-title">Panorama Diário por Área da Vida</h2></div></div>
        <p class="muted">${h.resumoAreas}</p>
        <div class="life-areas-grid">
          ${(h.areasDaVida || []).map((area) => {
      const cls = area.status === "Favorável" ? "pill-ok" : area.status === "Precaução" ? "pill-warn" : "";
      return `<div class="life-area-box">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                  <div><span class="kicker">${area.arabe}</span><strong>${area.nome}</strong></div>
                  <span class="pill ${cls}">${area.status}</span>
                </div>
                <p class="muted" style="font-size:0.78rem; margin-top:4px;">${area.motivo}</p>
                <p style="font-size:0.79rem; margin-top:4px; color:var(--text-primary);"><strong>Sugestão:</strong> ${area.sugestao}</p>
              </div>`;
    }).join("")}
        </div>
      </section>

      <!-- Roda Dupla + A Lua no seu Céu & Mansão Lunar -->
      <section class="card col-5">
        <div class="card-header"><div><span class="kicker">ʿUBŪRĀT AL-YAWM</span><h2 class="serif-title">Roda Dupla (Natal &amp; Trânsito)</h2></div></div>
        <div style="margin:auto 0;">${biWheelSvg}</div>
      </section>

      <section id="hoje-lua" class="card col-7">
        <div class="card-header">
          <div><span class="kicker">A LUA NO SEU CÉU</span><h2 class="serif-title">Casa ${h.lua.casaIluminada}ª · ${h.lua.formatado}</h2></div>
          <div>
            <span class="pill">${h.lua.fase}</span>
            ${h.lua.alMuhaq ? `<span class="pill pill-warn">al-Muḥāq</span>` : ""}
            ${h.lua.viaCombusta ? `<span class="pill pill-warn">Via Combusta</span>` : ""}
            ${h.lua.foraDeCurso ? `<span class="pill pill-warn">Fora de Curso</span>` : `<span class="pill pill-ok">Em Curso</span>`}
          </div>
        </div>
        <div class="guide-note" style="color:var(--text-primary);">
          <p><strong>Casa ${h.lua.casaIluminada}ª natal:</strong> A Lua ${h.lua.temaCasa}</p>
          <p style="margin-top:4px;">${h.lua.guiaFase}</p>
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

      <!-- Trânsitos Ativos ao Mapa Natal (Clicáveis!) & Trânsitos pelas 12 Casas -->
      <section id="hoje-transitos" class="card col-6">
        <div class="card-header"><div><span class="kicker">ASPECTOS DO DIA (CLIQUE PARA DETALHES)</span><h2 class="serif-title">Trânsitos Ativos ao Mapa Natal (${h.transitosAtivos.length})</h2></div></div>
        <div class="card-scroll">
          ${h.transitosAtivos.length ? h.transitosAtivos.map((t, i) => `
            <div class="aspect-row clickable" data-transit-idx="${i}">
              <div><strong>${t.transito}</strong> ${t.glyph || ""} ${t.aspecto} <strong>${t.natal}</strong> <span class="muted">natal (C.${t.natalCasa})</span><div class="muted" style="font-size:0.75rem;">${t.aspectoArabe} · ${t.applying ? "Aplicando" : "Separando"}${t.partil ? " · Partil" : ""}</div></div>
              <span class="pill ${t.natureza === "tensão" ? "pill-warn" : "pill-ok"}">${t.orb}° ▸</span>
            </div>`).join("") : `<p class="muted">Nenhum trânsito ptolemaico dentro dos orbes clássicos.</p>`}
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

      <!-- Cruzamentos do Vértice Hoje + Almuten & Partes Ativadas -->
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
        <h3 class="qe-heading">Partes Árabes Natais Ativadas Hoje</h3>
        ${(h.ativacaoPartes || []).length
        ? h.ativacaoPartes.map((ap) => `<div class="aspect-row"><div><strong>Parte de ${ap.parte}</strong> <span class="muted">(${ap.partePos})</span><div class="muted" style="font-size:0.76rem;">${ap.texto}</div></div><span class="pill pill-ok">${ap.orb}°</span></div>`).join("")
        : `<p class="muted">Nenhuma Parte Árabe natal em conjunção estreita (≤ 3°) hoje.</p>`}
      </section>

      <!-- Estrelas Fixas Hoje + Condições & Recepções -->
      <section id="hoje-estrelas" class="card col-6">
        <div class="card-header"><div><span class="kicker">AL-NUJŪM AL-THĀBITA</span><h2 class="serif-title">Estrelas Fixas Ativas Hoje</h2></div></div>
        <div class="card-scroll">
          ${(h.estrelasFixasHoje || []).length ? h.estrelasFixasHoje.map((ef) => `
            <div class="aspect-row" style="align-items:flex-start;">
              <div><strong>${ef.planeta}</strong> ${ef.aspecto.toLowerCase()} <strong>★ ${ef.estrela}</strong> <span class="muted">(${ef.natureza})</span><div class="muted" style="font-size:0.76rem;">${ef.texto}</div></div>
              <span class="pill ${ef.favoravel ? "pill-ok" : "pill-warn"}">${ef.orb}°</span>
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

      <!-- Graus Nobres (Sharaf) + Semana pela Frente + 24 Horas Planetárias -->
      <section class="card col-6">
        <div class="card-header"><div><span class="kicker">DARAJAT AL-SHARAF</span><h2 class="serif-title">Graus Nobres (Exaltações)</h2></div></div>
        <div class="card-scroll">
          ${(h.grausNobres || []).map((gn) => `
            <div class="aspect-row" style="align-items:flex-start;">
              <div><strong>${gn.planeta}</strong> <span class="muted">· ${gn.signoSharaf} ${gn.grauSharaf}°</span><div class="muted" style="font-size:0.76rem;">${gn.texto}</div></div>
              <span class="pill ${gn.proximo ? "pill-ok" : ""}">A ${gn.distancia}°</span>
            </div>`).join("")}
        </div>
      </section>

      <section class="card col-6">
        <div class="card-header"><div><span class="kicker">PRÓXIMOS 7 DIAS</span><h2 class="serif-title">A Semana pela Frente (Ingressos, Fases &amp; Estações)</h2></div></div>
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
       ABA 3: ELEIÇÕES ASTROLÓGICAS (4 SUB-ABAS COMPLETAS E FUNCIONAIS)
       ---------------------------------------------------------------------- */
  } else if (State.activeTab === "eleicoes") {
    const agora = new Date();
    const hojeStr = agora.toISOString().slice(0, 16);
    const hojeDataStr = agora.toISOString().slice(0, 10);
    const ateDataStr = addMonthsToDateStr(agora, State.eleicoesIntervaloMeses);

    const subNavHtml = `
      ${getChapterBannerTag("eleicoes", "Eleições Astrológicas") ? `<section class="card col-12" style="padding:14px;">${getChapterBannerTag("eleicoes", "Eleições Astrológicas")}</section>` : ""}
      <section class="card col-12" style="padding:14px 20px;">
        <div class="subtabs">
          <button type="button" class="btn btn-sm ${State.eleicoesSubTab === "acontecimentos" ? "btn-primary" : "btn-ghost"}" data-el-subtab="acontecimentos">Acontecimentos (Waqāʾiʿ)</button>
          <button type="button" class="btn btn-sm ${State.eleicoesSubTab === "planetas" ? "btn-primary" : "btn-ghost"}" data-el-subtab="planetas">Planetas (Kawākib)</button>
          <button type="button" class="btn btn-sm ${State.eleicoesSubTab === "estrelas" ? "btn-primary" : "btn-ghost"}" data-el-subtab="estrelas">Estrelas Fixas (Nujūm)</button>
          <button type="button" class="btn btn-sm ${State.eleicoesSubTab === "vertice" ? "btn-primary" : "btn-ghost"}" data-el-subtab="vertice">Ponto do Destino (Nuqṭat al-Qadar)</button>
        </div>
      </section>`;

    if (State.eleicoesSubTab === "acontecimentos") {
      elContent.innerHTML = `
        ${subNavHtml}
        <section class="card col-12"><div class="guide-note" style="margin:0;"><strong>Eleições de Acontecimentos (al-Ikhtiyārāt — Sahl ibn Bishr &amp; Doroteu):</strong> Seleciona o melhor instante para iniciar uma ação concreta cruzando Ascendente, casa do assunto, Mansão Lunar, Hora Planetária e o seu mapa natal. Clique em qualquer resultado para ver a Roda Dupla, Regentes das Casas, Correspondências e Kamea.</div></section>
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
            <div class="field field-full"><button type="button" class="btn btn-primary" id="btn-buscar-eleicoes">Buscar melhores momentos</button></div>
          </div>
          <div id="el-resultados-busca" style="margin-top:16px;"></div>
        </section>
        <section class="card col-5">
          <div class="card-header"><div><span class="kicker">DIAGNÓSTICO</span><h2 class="serif-title">Avaliar Momento Específico</h2></div></div>
          <div class="form-grid">
            <div class="field field-full"><label for="el-data-especifica">Data e hora</label><input type="datetime-local" id="el-data-especifica" value="${hojeStr}" /></div>
            <div class="field field-full"><button type="button" class="btn btn-ghost" id="btn-avaliar-especifico">Avaliar momento específico</button></div>
          </div>
          <div id="el-resultado-especifico" style="margin-top:16px;"></div>
        </section>`;
      if (State.eleicoesResultados.length && State.eleicoesResultados[0]?.modo === "acontecimento") renderResultadosEleicoes(State.eleicoesResultados);

    } else if (State.eleicoesSubTab === "planetas") {
      const fimMes = addMonthsToDateStr(agora, 1);
      elContent.innerHTML = `
        ${subNavHtml}
        <section class="card col-12"><div class="guide-note" style="margin:0;"><strong>Eleições Planetárias (al-Ikhtiyārāt al-Kawākib):</strong> Calcula o instante exato de cruzamento angular (ASC/MC) de cada planeta selecionado com filtros de dignidade, casa, fase lunar e mansão.</div></section>
        <section class="card col-5">
          <div class="card-header"><div><span class="kicker">KAWĀKIB</span><h2 class="serif-title">Eleições Planetárias</h2></div></div>
          <div class="form-grid">
            <div class="field field-full"><label>Planetas</label><div class="checks-inline" id="el-planetas-checks">${PLANETAS_LISTA.map((p) => `<label><input type="checkbox" value="${p}" checked /> ${p}</label>`).join("")}</div></div>
            <div class="field"><label for="elp-fase">Fase da Lua</label><select id="elp-fase"><option value="qualquer">Qualquer</option><option value="crescente">Crescente</option><option value="minguante">Minguante</option></select></div>
            <div class="field"><label for="elp-mov">Movimento Lunar</label><select id="elp-mov"><option value="qualquer">Qualquer</option><option value="aplicando">Aplicando</option><option value="separando">Separando</option></select></div>
            <div class="field"><label for="elp-angulo">Ângulo</label><select id="elp-angulo"><option value="qualquer">ASC ou MC</option><option value="asc">ASC</option><option value="mc">MC</option></select></div>
            <div class="field"><label for="elp-dignidade">Dignidade</label><select id="elp-dignidade"><option value="qualquer">Qualquer</option><option value="domicilio">Domicílio</option><option value="exaltacao">Exaltação</option><option value="dom_ou_exalt">Dom. ou Exalt.</option></select></div>
            <div class="field"><label for="elp-casa">Casa</label><select id="elp-casa"><option value="qualquer">Qualquer</option>${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">Casa ${i + 1}</option>`).join("")}</select></div>
            <div class="field"><label for="elp-mansao">Mansão</label><select id="elp-mansao"><option value="qualquer">Qualquer</option>${Array.from({ length: 28 }, (_, i) => `<option value="${i + 1}">Mansão #${i + 1}</option>`).join("")}</select></div>
            <div class="field"><label for="elp-de">De</label><input type="date" id="elp-de" value="${hojeDataStr}" /></div>
            <div class="field"><label for="elp-ate">Até</label><input type="date" id="elp-ate" value="${fimMes}" /></div>
            <div class="field field-full"><label for="elp-ordenar">Ordenar</label><select id="elp-ordenar"><option value="proximo">Mais próximo</option><option value="qualidade">Melhor pontuação</option></select></div>
            <div class="field field-full"><button type="button" class="btn btn-primary" id="btn-buscar-el-planetas">Buscar eleições planetárias</button></div>
          </div>
        </section>
        <section class="card col-7">
          <div class="card-header"><div><span class="kicker">RESULTADOS (CLIQUE PARA DETALHES)</span><h2 class="serif-title">Janelas, Roda Dupla &amp; Kameas</h2></div></div>
          <div id="el-planetas-resultados"><p class="muted">Configure os filtros ao lado e clique em buscar.</p></div>
        </section>`;

    } else if (State.eleicoesSubTab === "estrelas") {
      const fimMes = addMonthsToDateStr(agora, 1);
      elContent.innerHTML = `
        ${subNavHtml}
        <section class="card col-12"><div class="guide-note" style="margin:0;"><strong>Estrelas Fixas Behenianas (al-Nujūm):</strong> Solver exato que encontra o minuto preciso em que cada estrela selecionada nasce (ASC) ou culmina (MC), avaliando aspecto lunar, mansão e ponte com seu mapa natal.</div></section>
        <section class="card col-5">
          <div class="card-header">
            <div><span class="kicker">AL-NUJŪM · 15 BEHENIANAS</span><h2 class="serif-title">Filtros Estelares</h2></div>
            <div style="display:flex; gap:5px;"><button type="button" class="btn btn-sm btn-ghost" id="btn-el-est-todas">Todas</button><button type="button" class="btn btn-sm btn-ghost" id="btn-el-est-nenhuma">Limpar</button></div>
          </div>
          <div class="form-grid">
            <div class="field field-full"><label>Estrelas</label><div class="checks-inline" id="el-estrelas-checks">${BEHENIANAS_LISTA.map((s) => `<label><input type="checkbox" value="${s}" checked /> ${s}</label>`).join("")}</div></div>
            <div class="field"><label for="ele-fase">Fase da Lua</label><select id="ele-fase"><option value="qualquer">Qualquer</option><option value="crescente">Crescente</option><option value="minguante">Minguante</option></select></div>
            <div class="field"><label for="ele-mov">Movimento Lunar</label><select id="ele-mov"><option value="qualquer">Qualquer</option><option value="aplicando">Aplicando à Estrela</option><option value="separando">Sem aplicação</option></select></div>
            <div class="field"><label for="ele-angulo">Ângulo</label><select id="ele-angulo"><option value="qualquer">ASC ou MC</option><option value="asc">ASC</option><option value="mc">MC</option></select></div>
            <div class="field"><label for="ele-mansao">Mansão</label><select id="ele-mansao"><option value="qualquer">Qualquer</option>${Array.from({ length: 28 }, (_, i) => `<option value="${i + 1}">Mansão #${i + 1}</option>`).join("")}</select></div>
            <div class="field"><label for="ele-de">De</label><input type="date" id="ele-de" value="${hojeDataStr}" /></div>
            <div class="field"><label for="ele-ate">Até</label><input type="date" id="ele-ate" value="${fimMes}" /></div>
            <div class="field field-full"><label for="ele-ordenar">Ordenar</label><select id="ele-ordenar"><option value="proximo">Mais próximo</option><option value="qualidade">Melhor pontuação</option></select></div>
            <div class="field field-full"><button type="button" class="btn btn-primary" id="btn-buscar-el-estrelas">Buscar janelas estelares</button></div>
          </div>
        </section>
        <section class="card col-7">
          <div class="card-header"><div><span class="kicker">RESULTADOS (CLIQUE PARA DETALHES)</span><h2 class="serif-title">Momentos Behenianos</h2></div></div>
          <div id="el-estrelas-resultados"><p class="muted">Selecione as estrelas e o período ao lado e clique em buscar.</p></div>
        </section>`;

    } else if (State.eleicoesSubTab === "vertice") {
      const fim90 = addMonthsToDateStr(agora, 3);
      const vtx = State.calculoAtivo?.angulos?.vertex;
      const avtx = State.calculoAtivo?.angulos?.antivertex;
      elContent.innerHTML = `
        ${subNavHtml}
        <section class="card col-12"><div class="guide-note" style="margin:0;"><strong>Ponto do Destino — Vértice (recurso geométrico auxiliar):</strong> Calcula os 2 cruzamentos diários exatos do ASC/MC sobre o Vértice natal (${vtx ? vtx.formatado : "—"}) e mapeia sem duplicações todas as conjunções ao Vértice e oposições ao Antivértice (${avtx ? avtx.formatado : "—"}).</div></section>
        <section class="card col-5">
          <div class="card-header"><div><span class="kicker">NUQṬAT AL-QADAR</span><h2 class="serif-title">Trânsitos ao Vértice</h2></div></div>
          <div class="form-grid">
            <div class="field"><label for="vtx-de">De</label><input type="date" id="vtx-de" value="${hojeDataStr}" /></div>
            <div class="field"><label for="vtx-ate">Até</label><input type="date" id="vtx-ate" value="${fim90}" /></div>
            <div class="field field-full"><button type="button" class="btn btn-primary" id="btn-buscar-vertice">Buscar trânsitos ao Vértice</button></div>
          </div>
        </section>
        <section class="card col-7">
          <div class="card-header"><div><span class="kicker">ATIVAÇÕES EXATAS</span><h2 class="serif-title">Cruzamentos &amp; Janelas Destinadas</h2></div></div>
          <div id="el-vertice-resultados"><p class="muted">Clique em buscar para mapear os cruzamentos diários e passagens planetárias.</p></div>
        </section>`;
    }
    applyCmsEdits(mapa.id);

    /* ----------------------------------------------------------------------
       ABA 4: PREVISÕES ASTROLÓGICAS INTEGRADAS (PASSADO / PRESENTE / FUTURO)
       ---------------------------------------------------------------------- */
  } else if (State.activeTab === "previsoes") {
    const pv = State.previsoesAtivo;
    if (!pv) { elContent.innerHTML = `<section class="card col-12"><p class="muted">Calculando relógios preditivos...</p></section>`; applyCmsEdits(mapa.id); return; }
    const { firdaria: f, direcoesPrimarias: dir, profeccoes: pr, revolucaoSolar: sr, retornosPlanetarios: ret, sintesePreditiva: sin } = pv;

    elContent.innerHTML = `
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
        <div class="guide-note" style="margin:0; color:var(--text-primary);">
          <strong>Síntese Integrada (Regra da Repetição):</strong> ${sin.resumoIntegrado}
          ${sin.convergenciasPlanetarias.length ? `<div style="margin-top:6px;">${sin.convergenciasPlanetarias.map((cv) => `<span class="pill pill-ok">★ ${cv.planeta}: ${cv.fontes.join(" + ")}</span>`).join("")}</div>` : ""}
          <div style="margin-top:6px;">${sin.convergenciasCasas.map((ch) => `<span class="pill ${ch.destaque ? "pill-ok" : ""}">Casa ${ch.casa} (${ch.fontes.join(" + ")})</span>`).join("")}</div>
        </div>
      </section>

      <!-- FIRDARIA + SUBFIRDARIAS EXPANSÍVEIS -->
      <section class="card col-12">
        <div class="card-header">
          <div><span class="kicker">FARDĀRĀT · CICLO ${f.ciclo} (75 ANOS)</span><h2 class="serif-title">Firdaria &amp; Todas as Subfirdarias</h2></div>
          <span class="pill pill-ok">${f.ativo.planeta}${f.subAtivo ? ` / ${f.subAtivo.subRegente}` : ""}</span>
        </div>
        <div class="guide-note">${f.explicacaoTecnica}</div>
        <div class="qe-grid-3" style="margin-bottom:14px;">
          <div class="qe-card"><h4 style="color:var(--text-secondary);">1. Ciclo Anterior</h4>${f.anterior ? `<p><strong>${f.anterior.planeta}</strong> (${f.anterior.inicio} a ${f.anterior.fim})</p><p style="margin-top:4px;">${f.anterior.leitura}</p>` : `<p>Primeiro período do ciclo.</p>`}</div>
          <div class="qe-card" style="border-color:var(--accent);"><h4 style="color:var(--accent-strong);">2. Ciclo Vigente</h4><p><strong>${f.ativo.planeta}${f.subAtivo ? ` / ${f.subAtivo.subRegente}` : ""}</strong></p><p style="margin-top:4px;">${f.leituraAtual}</p></div>
          <div class="qe-card"><h4 style="color:#60a5fa;">3. Próximas Etapas</h4>${f.proximaSub ? `<p><strong>Próxima Sub (${f.proximaSub.regente}/${f.proximaSub.subRegente}):</strong> ${f.proximaSub.inicio} a ${f.proximaSub.fim}</p>` : ""}${f.proximaFirdaria ? `<p style="margin-top:6px;"><strong>Próxima Firdaria (${f.proximaFirdaria.planeta}):</strong> ${f.proximaFirdaria.inicio} a ${f.proximaFirdaria.fim}</p>` : ""}</div>
        </div>
        <div class="interp-list">
          ${f.periodos.map((p) => `
            <details class="interp-item" ${p.ativo ? "open" : ""}>
              <summary style="cursor:pointer; display:flex; justify-content:space-between; align-items:center; gap:8px; list-style:none;">
                <span><strong>${p.planeta}</strong> (${p.anos} anos · ${p.inicio} – ${p.fim} · idades ${p.idadeInicio}–${p.idadeFim})</span>
                <span class="pill ${p.ativo ? "pill-ok" : ""}">${p.status.toUpperCase()} ${p.subperiodos.length ? "▾" : ""}</span>
              </summary>
              <p style="margin-top:6px;">${p.leitura}</p>
              ${p.subperiodos.length ? `<div class="table-wrap" style="margin-top:8px;"><table class="data-table"><thead><tr><th>Sub-regente</th><th>Período</th><th>Status</th><th>Leitura Natal</th></tr></thead><tbody>${p.subperiodos.map((sp) => `<tr style="${sp.ativo ? "background:var(--accent-soft); font-weight:700;" : ""}"><td>${sp.regente} / <strong>${sp.subRegente}</strong></td><td>${sp.inicio} – ${sp.fim}</td><td>${sp.status}</td><td>${sp.leitura}</td></tr>`).join("")}</tbody></table></div>` : ""}
            </details>`).join("")}
        </div>
      </section>

      <!-- DIREÇÕES PRIMÁRIAS (TASYĪR & DIVISOR) -->
      <section class="card col-6">
        <div class="card-header"><div><span class="kicker">TASYĪR &amp; AL-QĀSIM</span><h2 class="serif-title">Direções Primárias &amp; Divisor</h2></div><span class="pill pill-ok">Divisor: ${dir.divisor}</span></div>
        <div class="angles-grid" style="margin-bottom:10px;">
          <div class="angle-box"><span class="kicker">ASC Dirigido</span><strong>${dir.ascDirigido}</strong></div>
          <div class="angle-box"><span class="kicker">MC Dirigido</span><strong>${dir.mcDirigido}</strong></div>
        </div>
        <p style="font-size:0.85rem;">${dir.leituraAtual}</p>
        <hr class="divider" />
        <h3 class="qe-heading">Contatos Dirigidos (−3 a +5 anos)</h3>
        <div class="card-scroll" style="max-height:240px;">
          ${dir.eventos.map((ev) => `<div class="aspect-row" style="align-items:flex-start;"><div><strong>${ev.ponto}</strong> ${ev.aspecto} <strong>${ev.planeta}</strong><div class="muted" style="font-size:0.76rem;">${ev.texto}</div></div><span class="pill ${ev.status === "ativo" ? "pill-ok" : ""}">${ev.dataAprox} (${ev.idade}a)</span></div>`).join("") || `<p class="muted">Nenhum contato exato nesta janela.</p>`}
        </div>
      </section>

      <!-- PROFECÇÃO ANUAL (PASSADO, PRESENTE E FUTURO) -->
      <section class="card col-6">
        <div class="card-header"><div><span class="kicker">AL-INTIHĀʾ</span><h2 class="serif-title">Profecção Anual (${pr.idadeAtual} anos)</h2></div><span class="pill pill-ok">Casa ${pr.atual.casa} · ${pr.atual.signo}</span></div>
        <div class="stat-hero">${pr.atual.senhorAno}</div>
        <p class="muted" style="margin-top:4px;"><strong>Vigência:</strong> ${pr.atual.inicio} a ${pr.atual.fim}</p>
        <p style="font-size:0.85rem; margin-top:6px;">${pr.atual.leitura}</p>
        <hr class="divider" />
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Idade</th><th>Período</th><th>Casa / Signo</th><th>Senhor</th></tr></thead>
            <tbody>
              ${[...pr.anosPassados, pr.atual, ...pr.proximosAnos].map((y) => `<tr style="${y.status === "ativo" ? "background:var(--accent-soft); font-weight:700;" : ""}"><td>${y.idade}a</td><td>${y.inicio.slice(6)}–${y.fim.slice(6)}</td><td>Casa ${y.casa} (${y.signo})</td><td>${y.senhorAno} (C.${y.senhorAnoCasa})</td></tr>`).join("")}
            </tbody>
          </table>
        </div>
      </section>

      <!-- REVOLUÇÃO SOLAR COMPLETA -->
      <section class="card col-6">
        <div class="card-header"><div><span class="kicker">TAḤWĪL AL-SANA</span><h2 class="serif-title">Revolução Solar (${sr.ano})</h2></div><span class="pill">Seita ${sr.seitaSR}</span></div>
        <p style="font-size:0.86rem;"><strong>Retorno:</strong> ${sr.dataFormatada} · <strong>ASC:</strong> ${sr.ascendenteSR} (Casa ${sr.ascSRNaCasaNatal} natal) · <strong>MC:</strong> ${sr.mcSR || "—"}</p>
        <div class="guide-note" style="color:var(--text-primary); margin-top:8px;">${sr.sinteseIntegrada}</div>
        <div class="table-wrap card-scroll" style="max-height:240px;">
          <table class="data-table">
            <thead><tr><th>Planeta</th><th>Posição SR</th><th>Casa SR / Natal</th><th>Dignidades</th></tr></thead>
            <tbody>${(sr.planetasSR || []).map((p) => `<tr><td><strong>${p.nome}</strong></td><td>${p.formatado}${p.retrograde ? " ℞" : ""}</td><td>C.${p.casaSR} / C.${p.casaNoNatal}</td><td>${p.dignidades}</td></tr>`).join("")}</tbody>
          </table>
        </div>
      </section>

      <!-- PROFECÇÕES MENSAIS + RETORNOS -->
      <section class="card col-6">
        <div class="card-header"><div><span class="kicker">GATILHOS MENSAIS &amp; CICLOS SUPERIORES</span><h2 class="serif-title">Profecções Mensais &amp; Retornos</h2></div></div>
        <div class="card-scroll" style="max-height:210px;">
          <table class="data-table"><thead><tr><th>Mês</th><th>Início</th><th>Casa</th><th>Signo (Regente)</th></tr></thead><tbody>${pr.mensais.map((m) => `<tr style="${m.ativo ? "background:var(--accent-soft); font-weight:700;" : ""}"><td>${m.mesNumero}º</td><td>${m.inicio}</td><td>Casa ${m.casa}</td><td>${m.signo} (${m.regente})</td></tr>`).join("")}</tbody></table>
        </div>
        <hr class="divider" />
        <p style="font-size:0.83rem;"><strong>Saturno (${ret.saturno.natal}):</strong> ${ret.saturno.retornos.map((r) => `${r.ciclo.split(" ")[0]} ~${r.dataAprox}`).join(" · ")}</p>
        <p style="font-size:0.83rem; margin-top:5px;"><strong>Júpiter (${ret.jupiter.natal}):</strong> ${ret.jupiter.retornos.slice(0, 5).map((r) => `${r.ciclo.split(" ")[0]} ~${r.dataAprox}`).join(" · ")}</p>
      </section>`;
    applyCmsEdits(mapa.id);

    /* ----------------------------------------------------------------------
       ABA 5: TALISMÃS (REFORMADA COM PADRÃO CANOPY + SEMANA PELA FRENTE)
       ---------------------------------------------------------------------- */
  } else if (State.activeTab === "talismas") {
    const agora = new Date();
    const hojeDataStr = agora.toISOString().slice(0, 10);
    const fimMesStr = addMonthsToDateStr(agora, 1);

    if (!State.talismasSemana) {
      carregarTalismasSemana().then(() => { if (State.activeTab === "talismas") render(); });
    }

    const semJanelas = State.talismasSemana?.janelas || [];

    elContent.innerHTML = `
      ${getChapterBannerTag("talismas", "Talismãs") ? `<section class="card col-12" style="padding:14px;">${getChapterBannerTag("talismas", "Talismãs")}</section>` : ""}

      <section class="card col-12">
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px;">
          <div>
            <span class="kicker">AL-ṬILASMĀT · GHĀYAT AL-ḤAKĪM (PICATRIX)</span>
            <h2 class="serif-title">Arte Eletiva dos Talismãs</h2>
          </div>
          <div class="subtabs">
            <button type="button" class="btn btn-sm ${State.talismasSubTab === "planetarios" ? "btn-primary" : "btn-ghost"}" data-tal-subtab="planetarios">Talismãs Planetários (Ṭilasmāt al-Kawākib)</button>
            <button type="button" class="btn btn-sm ${State.talismasSubTab === "estrelas" ? "btn-primary" : "btn-ghost"}" data-tal-subtab="estrelas">Estrelas Fixas (Ṭilasmāt al-Thābita)</button>
          </div>
        </div>
        <details style="margin-top:10px;">
          <summary style="cursor:pointer; font-size:0.84rem; color:var(--accent-strong); font-weight:600;">ⓘ Método Clássico para Escolher o Momento</summary>
          <p class="muted" style="margin-top:6px; font-size:0.83rem;">Na tradição árabe-medieval, um talismán exige condições mais rigorosas do que uma eleição comum: o planeta deve ter dignidade essencial por signo, estar angular (ASC ou MC), direto e livre de combustão; a Lua deve estar livre de curso vazio e Via Combusta, idealmente aplicando aspecto benéfico ao significador ou à estrela fixa beheniana.</p>
        </details>
      </section>

      <section class="card col-12">
        <div class="card-header"><div><span class="kicker">PRÓXIMOS 7 DIAS</span><h2 class="serif-title">A Semana pela Frente (Janelas Talismânicas)</h2></div></div>
        ${State.talismasSemana === null
        ? `<p class="muted">Varrendo janelas talismânicas desta semana...</p>`
        : semJanelas.length
          ? `<div class="canopy-deck-grid">${semJanelas.map((j, idx) => `<button type="button" class="canopy-deck-card" data-semana-tal-idx="${idx}"><span class="kicker">${j.anguloTag} · ${j.score}%</span><strong>${j.alvo}</strong><div class="muted" style="font-size:0.75rem; margin-top:3px;">${fmtDataBR(j.dataIso)} · ${j.janelaHora}</div></button>`).join("")}</div>`
          : `<p class="muted">Nenhum momento rigoroso de talismã nos próximos 7 dias. Use o buscador abaixo para intervalos maiores.</p>`}
      </section>

      <section class="card col-5">
        <div class="card-header"><div><span class="kicker">${State.talismasSubTab === "planetarios" ? "ṬILASMĀT AL-KAWĀKIB" : "15 ESTRELAS BEHENIANAS"}</span><h2 class="serif-title">Filtros de Busca</h2></div></div>
        <div class="form-grid">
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
          <div class="field field-full"><label for="tal-ordenar">Ordenar por</label><select id="tal-ordenar"><option value="proximo">Mais próximo</option><option value="qualidade">Melhor valorados</option></select></div>
          <div class="field field-full"><button type="button" class="btn btn-primary" id="btn-buscar-talismas">Buscar janelas talismânicas</button></div>
        </div>
      </section>

      <section class="card col-7">
        <div class="card-header"><div><span class="kicker">RESULTADOS (CLIQUE PARA KAMEA &amp; SIGILO)</span><h2 class="serif-title">Janelas Qualificadas</h2></div></div>
        <div id="tal-resultados"><p class="muted">Selecione os filtros ao lado e clique em buscar.</p></div>
      </section>`;
    applyCmsEdits(mapa.id);
  }
}

/* ==========================================================================
   EVENTOS GLOBAIS (NAVEGAÇÃO, CRUD, MODO EDITOR UNIFICADO, SUMÁRIO & PDF)
   ========================================================================== */
elSelectMapa.addEventListener("change", (e) => {
  State.activeId = e.target.value || null;
  State.eleicoesResultados = [];
  carregarCalculoAtivo();
});

document.getElementById("top-tabs").addEventListener("click", (e) => {
  if (State.editMode && e.target.closest("[contenteditable='true']")) return;
  const btn = e.target.closest(".tab-btn");
  if (!btn) return;
  State.activeTab = btn.dataset.tab;
  document.querySelectorAll(".tab-btn").forEach((el) => el.classList.toggle("active", el === btn));
  render();
});

// Modo Editor Unificado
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

// Controles de formatação rica (Negrito, Itálico, Sublinhado, Cor)
document.getElementById("editor-rich-tools")?.addEventListener("mousedown", (e) => {
  const btn = e.target.closest("button[data-cmd]");
  if (!btn) return;
  e.preventDefault();
  document.execCommand(btn.dataset.cmd, false, btn.dataset.val || null);
  const active = document.activeElement;
  if (active) active.dispatchEvent(new Event("input", { bubbles: true }));
});

// Controles de Fonte e Tamanho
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

// Troca de qualquer imagem no Modo Editor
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

// Salvamento automático de edições de texto no Modo Editor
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

// CRUD de Mapas & PDF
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
    document.getElementById("modal-mapa").classList.add("hidden");
    await carregarMapas();
  }
});

document.getElementById("btn-abrir-pdf").addEventListener("click", () => {
  if (!getActiveMap()) return;
  document.getElementById("pdf-theme").value = State.theme;
  document.getElementById("modal-pdf").classList.remove("hidden");
});

document.getElementById("btn-gerar-pdf").addEventListener("click", () => {
  const mapa = getActiveMap();
  if (!mapa) return;
  const theme = document.getElementById("pdf-theme").value;
  const secoes = Array.from(document.querySelectorAll("#modal-pdf input[type=checkbox]:checked")).map((c) => c.value).join(",");
  const params = new URLSearchParams({ theme, secoes });
  if (State.filtros.estrelas !== null) params.set("stars", State.filtros.estrelas.join(","));
  if (State.filtros.partes !== null) params.set("parts", State.filtros.partes.join(","));
  if (Number(State.filtros.limiteAspectos) > 0) params.set("maxAspects", String(State.filtros.limiteAspectos));
  window.open(`/relatorio/${mapa.id}?${params.toString()}`, "_blank");
  document.getElementById("modal-pdf").classList.add("hidden");
});

document.addEventListener("click", (e) => {
  const closeId = e.target.closest("[data-close]")?.dataset.close;
  if (closeId) document.getElementById(closeId).classList.add("hidden");
});

elContent.addEventListener("change", (e) => {
  if (e.target.id === "filtro-limite-aspectos") {
    State.filtros.limiteAspectos = Number(e.target.value) || 0;
    saveFiltros();
  } else if (e.target.closest("#filtro-partes-checks")) {
    State.filtros.partes = Array.from(document.querySelectorAll("#filtro-partes-checks input:checked")).map((c) => c.value);
    saveFiltros();
  } else if (e.target.closest("#filtro-estrelas-checks")) {
    State.filtros.estrelas = Array.from(document.querySelectorAll("#filtro-estrelas-checks input:checked")).map((c) => c.value);
    saveFiltros();
  }
});

// Delegação unificada de cliques dentro da área principal
elContent.addEventListener("click", async (e) => {
  // Links do Sumário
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

  if (e.target.id === "btn-toggle-toc") { State.showToc = !State.showToc; render(); return; }
  if (e.target.id === "btn-fechar-toc") { State.showToc = false; render(); return; }
  if (e.target.id === "btn-ir-filtros") { State.activeTab = "filtros"; document.querySelectorAll(".tab-btn").forEach((el) => el.classList.remove("active")); render(); return; }
  if (e.target.id === "btn-filtros-voltar") { State.activeTab = "natal"; document.querySelectorAll(".tab-btn").forEach((el) => el.classList.toggle("active", el.dataset.tab === "natal")); render(); return; }
  if (e.target.id === "btn-filtros-reset") { State.filtros = { ...DEFAULT_FILTROS }; saveFiltros(); render(); return; }
  if (e.target.id === "btn-partes-todas") { State.filtros.partes = null; saveFiltros(); render(); return; }
  if (e.target.id === "btn-partes-nenhuma") { State.filtros.partes = []; saveFiltros(); render(); return; }
  if (e.target.id === "btn-estrelas-todas") { State.filtros.estrelas = null; saveFiltros(); render(); return; }
  if (e.target.id === "btn-estrelas-nenhuma") { State.filtros.estrelas = []; saveFiltros(); render(); return; }

  // Hoje: Leitura completa e clique nos trânsitos
  if (e.target.id === "btn-hoje-leitura-completa") { abrirModalLeituraCompletaHoje(); return; }
  const transitRow = e.target.closest("[data-transit-idx]");
  if (transitRow) { abrirModalDetalheTransito(Number(transitRow.dataset.transitIdx)); return; }

  // Previsões: navegação passado / presente / futuro
  const btnShift = e.target.closest("[data-prev-shift]");
  if (btnShift) {
    State.dataPrevisoes = addYearsToIso(State.dataPrevisoes, Number(btnShift.dataset.prevShift));
    await carregarPrevisoes();
    return;
  }
  if (e.target.id === "btn-atualizar-previsoes") { State.dataPrevisoes = document.getElementById("input-data-previsoes")?.value || new Date().toISOString().slice(0, 10); await carregarPrevisoes(); return; }
  if (e.target.id === "btn-hoje-previsoes") { State.dataPrevisoes = new Date().toISOString().slice(0, 10); await carregarPrevisoes(); return; }

  // Sub-abas de Eleições & Talismãs
  const btnSubTab = e.target.closest("[data-el-subtab]");
  if (btnSubTab) { State.eleicoesSubTab = btnSubTab.dataset.elSubtab; State.eleicoesResultados = []; render(); return; }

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

  // Botões de ação (Hoje, Eleições e Talismãs)
  if (e.target.id === "btn-atualizar-hoje") { State.dataHoje = document.getElementById("input-data-hoje")?.value || ""; await carregarCalculoAtivo(); }
  else if (e.target.id === "btn-agora-hoje") { State.dataHoje = ""; await carregarCalculoAtivo(); }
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
    document.getElementById("el-estrelas-resultados").innerHTML = `<p class="muted">Calculando nascimentos e culminações behenianas...</p>`;
    const res = await fetch(`/api/mapas/${State.activeId}/eleicoes/estrelas`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    State.eleicoesResultados = await res.json();
    renderResultadosEleicoes(State.eleicoesResultados, "el-estrelas-resultados");
  } else if (e.target.id === "btn-buscar-vertice") {
    const payload = { de: document.getElementById("vtx-de").value, ate: document.getElementById("vtx-ate").value };
    const box = document.getElementById("el-vertice-resultados");
    box.innerHTML = `<p class="muted">Calculando cruzamentos e conjunções ao Ponto do Destino...</p>`;
    const res = await fetch(`/api/mapas/${State.activeId}/eleicoes/vertice`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const data = await res.json();
    const cruzHtml = (data.cruzamentosDiarios || []).length
      ? `<div class="guide-note" style="color:var(--text-primary);"><strong>Cruzamentos Diários no Início do Intervalo:</strong>${data.cruzamentosDiarios.map((cz) => `<p style="margin-top:3px;">• <strong>${cz.angulo} (${cz.horario}):</strong> ${cz.texto}</p>`).join("")}</div>`
      : "";
    box.innerHTML = `
          <p class="muted" style="margin-bottom:8px;">Vértice: <strong>${data.vertice.formatado}</strong> (Casa ${data.casaNatal}ª · ${data.temaCasa}) · Antivértice: <strong>${data.antivertex?.formatado || "—"}</strong></p>
          ${cruzHtml}
          ${!data.transitos?.length
        ? `<p class="muted">Nenhum trânsito planetário em conjunção ou oposição exata ao Vértice neste intervalo.</p>`
        : `<div class="interp-list">${data.transitos.map((t) => `<div class="interp-item"><div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;"><strong>${t.planeta} (${t.arabe})${t.retrograde ? " ℞" : ""} · ${t.aspecto}</strong><span class="pill ${t.tag.includes("BENÉFICO") ? "pill-ok" : ""}">${fmtDataBR(t.dataIso)} às ${t.horario} · ${t.orb}°</span></div><p>${t.texto}</p></div>`).join("")}</div>`}`;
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

applyTheme(State.theme);
carregarMapas();