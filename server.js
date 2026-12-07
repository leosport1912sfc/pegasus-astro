const express = require("express");
const fs = require("fs");
const path = require("path");
const db = require("./db/database");
const cms = require("./db/cms");

const { calculateChartPositions, norm360 } = require("./engine/ephemeris");
const { analyzeTraditionalChart } = require("./engine/traditional");
const { analyzeToday } = require("./engine/today");
const {
    PURPOSES,
    BEHENIAN_STARS,
    KAMEAS,
    evaluateSpecificMoment,
    searchBestElections,
    searchPlanetaryElections,
    searchFixedStarElections,
    searchVertexTransits,
    searchTalismans
} = require("./engine/elections");
const { enrichChartWithTexts } = require("./engine/texts");
const { buildWholeSignDiagramSVG } = require("./public/js/chart-wheel");

const app = express();
const PORT = process.env.PORT || 3000;

const SEXO_LABEL = {
    masculino: "Masculino",
    feminino: "Feminino",
    nao_informado: "Não informado"
};

/* ==========================================================================
   RESOLVEDOR DE IMAGENS (MANSÕES LUNARES E CAPÍTULOS)
   ========================================================================== */
const IMG_EXTS = [".webp", ".png", ".jpg", ".jpeg"];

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
    const chapterKeys = ["capa", "planetas", "partes", "interpretacoes", "ciclos", "hoje", "eleicoes", "talismas"];
    const capitulos = {};
    for (const k of chapterKeys) {
        const url = getChapterImageUrl(k);
        if (url) capitulos[k] = url;
    }
    return { mansoes, capitulos };
}

/* ==========================================================================
   GRÁFICO HORIZONTAL DO ALMUTEN FIGURIS (SVG)
   ========================================================================== */
function buildAlmutenChartSVG(ranking, theme = "light") {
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

    const width = 680, leftPad = 86, chartW = 430, topPad = 56, rowH = 30, barH = 19;
    const height = topPad + order.length * rowH + 34;

    const ticks = [];
    for (let v = 0; v <= maxPts; v += 5) ticks.push(v);
    if (ticks[ticks.length - 1] !== maxPts) ticks.push(maxPts);

    const gridLines = ticks.map((v) => {
        const x = leftPad + (v / maxPts) * chartW;
        return `<line x1="${x.toFixed(1)}" y1="${topPad - 6}" x2="${x.toFixed(1)}" y2="${topPad + order.length * rowH}" stroke="${pal.grid}" stroke-width="1" />
                <text x="${x.toFixed(1)}" y="${topPad + order.length * rowH + 18}" text-anchor="middle" font-size="11" fill="${pal.axis}">${v}</text>`;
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

    return `<div style="border:1px solid ${pal.border}; border-radius:12px; padding:12px 14px; margin:12px 0 14px; break-inside:avoid;">
      <svg viewBox="0 0 ${width} ${height}" style="width:100%; height:auto; display:block;" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Pontuação do Almuten Figuris">
        <text x="12" y="22" font-size="13" font-weight="700" fill="${pal.title}">Pontuação do Almuten Figuris</text>
        <line x1="12" y1="34" x2="${width - 12}" y2="34" stroke="${pal.border}" stroke-width="1" />
        ${gridLines}
        <line x1="${leftPad}" y1="${topPad + order.length * rowH}" x2="${leftPad + chartW}" y2="${topPad + order.length * rowH}" stroke="${pal.border}" stroke-width="1" />
        ${bars}
      </svg>
    </div>`;
}

/* ==========================================================================
   ENRIQUECIMENTO DO CÉU DE HOJE
   ========================================================================== */
const SHARAF_DEGREES = {
    Sol: { signo: "Áries", grau: 19, lon: 19, texto: "No 19º de Áries, o Sol atinge sua exaltação suprema: liderança, clareza de propósito, honra pública e iniciativa soberana." },
    Lua: { signo: "Touro", grau: 3, lon: 33, texto: "No 3º de Touro, a Lua encontra estabilidade, abundância material, acolhimento emocional e fertilidade duradoura." },
    Mercúrio: { signo: "Virgem", grau: 15, lon: 165, texto: "No 15º de Virgem, Mercúrio une domicílio e exaltação: precisão analítica máxima, contratos claros e domínio técnico." },
    Vênus: { signo: "Peixes", grau: 27, lon: 357, texto: "No 27º de Peixes, Vênus alcança o ápice da graça, concórdia afetiva, inspiração artística e magnetismo." },
    Marte: { signo: "Capricórnio", grau: 28, lon: 298, texto: "No 28º de Capricórnio, Marte converte ímpeto em estratégia disciplinada, resistência e execução decisiva." },
    Júpiter: { signo: "Câncer", grau: 15, lon: 105, texto: "No 15º de Câncer, Júpiter atinge seu zênite de fortuna protetora, sabedoria, abundância doméstica e vitórias justas." },
    Saturno: { signo: "Libra", grau: 21, lon: 201, texto: "No 21º de Libra, Saturno exerce justiça equilibrada, estrutura institucional sólida e compromissos de longo prazo." }
};

function angularDiff(a, b) {
    let d = Math.abs(norm360(a) - norm360(b));
    return d > 180 ? 360 - d : d;
}

function fmtDataBR(isoDate) {
    if (!isoDate || !/^\d{4}-\d{2}-\d{2}/.test(isoDate)) return isoDate || "";
    const [ano, mes, dia] = isoDate.slice(0, 10).split("-");
    return `${dia}-${mes}-${ano}`;
}

function enrichTodayData(dadosHoje) {
    const { transito, transitosAtivos, lua } = dadosHoje;
    const sunLon = transito.planetas.Sol.lon;
    const isDiurnalSky = transito.seita === "Diurna";

    const condicoesPlanetarias = Object.values(transito.planetas).map((p) => {
        let orientacao = "Centro solar";
        let orientacaoDesc = "O Sol é o eixo de referência da orientalidade e ocidentalidade.";
        let isOriental = true;
        if (p.nome !== "Sol") {
            const diff = norm360(sunLon - p.lon);
            isOriental = diff > 0 && diff < 180;
            orientacao = isOriental ? "Oriental (yashkur)" : "Ocidental (yaʾkhur)";
            orientacaoDesc = isOriental
                ? "Nasce antes do Sol: favorece rapidez, superação de obstáculos e conclusão expedita."
                : "Põe-se depois do Sol: tende a trazer demora, cautela e prolongamento dos assuntos.";
        }
        const isMasculineSign = p.signIndex % 2 === 0;
        const isAboveHorizon = p.house >= 7 && p.house <= 12;
        const isDiurnalPlanet = ["Sol", "Júpiter", "Saturno"].includes(p.nome) || (p.nome === "Mercúrio" && isOriental);
        const inHayz = isDiurnalSky
            ? (isDiurnalPlanet && isMasculineSign && isAboveHorizon) || (!isDiurnalPlanet && !isMasculineSign && !isAboveHorizon)
            : (!isDiurnalPlanet && !isMasculineSign && isAboveHorizon) || (isDiurnalPlanet && isMasculineSign && !isAboveHorizon);

        const tags = [];
        if (inHayz) tags.push({ label: "Hayz", tipo: "ok" });
        if (p.nome !== "Sol") tags.push({ label: isOriental ? "Oriental" : "Ocidental", tipo: isOriental ? "ok" : "neutral" });
        if (p.retrograde) tags.push({ label: "Retrógrado (Rājiʿ)", tipo: "warn" });
        if (p.solarCondition && p.solarCondition !== "Livre") tags.push({ label: p.solarCondition, tipo: "warn" });
        if (p.dignidades.some((d) => d.includes("Exílio") || d.includes("Queda"))) tags.push({ label: "Debilitado", tipo: "warn" });

        return {
            nome: p.nome, arabe: p.arabe, signo: p.signo, formatado: p.formatado,
            casa: p.house, orientacao, orientacaoDesc, inHayz,
            retrograde: p.retrograde, solarCondition: p.solarCondition, tags
        };
    });

    const grausNobres = Object.values(transito.planetas).map((p) => {
        const ref = SHARAF_DEGREES[p.nome];
        const dist = Number(angularDiff(p.lon, ref.lon).toFixed(1));
        return {
            planeta: p.nome, arabe: p.arabe, signoAtual: p.signo,
            signoSharaf: ref.signo, grauSharaf: ref.grau,
            distancia: dist, proximo: dist <= 15, texto: ref.texto
        };
    }).sort((a, b) => a.distancia - b.distancia);

    const areaDefs = [
        { id: "riqueza", nome: "Riqueza", arabe: "al-Māl", planetas: ["Júpiter", "Vênus", "Mercúrio"], casas: [2, 8], sug: { Favorável: "Bom momento para organizar finanças, negociar valores, cobrar pendências e estruturar novos ganhos.", Neutro: "Mantenha a gestão financeira rotineira, revise orçamento e evite riscos fora do planejado.", Precaução: "Adie compras impulsivas, empréstimos ou apostas arriscadas; priorize conservar recursos." } },
        { id: "amor", nome: "Amor", arabe: "al-Ḥubb", planetas: ["Vênus", "Lua"], casas: [5, 7], sug: { Favorável: "Propício para conversas sinceras, encontros, conciliações e gestos de apreço.", Neutro: "Cultive leveza e diálogo objetivo, sem forçar definições apressadas.", Precaução: "Evite cobranças ríspidas, ciúmes ou decisões definitivas no calor do momento; escute antes de reagir." } },
        { id: "carreira", nome: "Carreira", arabe: "al-ʿAmal", planetas: ["Sol", "Júpiter", "Saturno"], casas: [10, 11], sug: { Favorável: "Avance em entregas importantes, apresente ideias a superiores e formalize metas profissionais.", Neutro: "Cumpra tarefas em andamento com método e organize pendências de médio prazo.", Precaução: "Redobre o cuidado com prazos, hierarquia e exposição pública; revise documentos antes de enviar." } },
        { id: "saude", nome: "Saúde", arabe: "al-Ṣiḥḥa", planetas: ["Sol", "Lua", "Marte"], casas: [1, 6], sug: { Favorável: "Ótimo dia para treinar, ajustar alimentação, realizar check-ups e fortalecer a vitalidade.", Neutro: "Preserve o ritmo regular de sono, hidratação e pausas ao longo do expediente.", Precaução: "Evite sobrecarga física, estresse desnecessário e excessos; priorize descanso reparador." } },
        { id: "familia", nome: "Família", arabe: "al-Usra", planetas: ["Lua", "Vênus", "Saturno"], casas: [4], sug: { Favorável: "Excelente para reunir próximos, cuidar da casa, tratar de imóveis e harmonizar o lar.", Neutro: "Conduza os assuntos domésticos com serenidade e atenção às tarefas práticas.", Precaução: "Evite reabrir mágoas antigas ou impor rigidez no ambiente doméstico; prefira calma e reserva." } },
        { id: "espiritualidade", nome: "Espiritualidade", arabe: "al-Rūḥāniyya", planetas: ["Júpiter", "Sol", "Lua"], casas: [9, 12], sug: { Favorável: "Favorável para estudo filosófico, leitura clássica, meditação, oração e planejamento de longo prazo.", Neutro: "Reserve um intervalo silencioso de reflexão e organização interior.", Precaução: "Afaste-se de dispersão mental e ruído excessivo; busque sobriedade e recolhimento." } }
    ];

    const areasDaVida = areaDefs.map((area) => {
        let score = 0;
        const fatores = [];
        for (const pName of area.planetas) {
            const p = transito.planetas[pName];
            if (!p) continue;
            if (p.essentialScore > 0) { score += 2; fatores.push(`${pName} dignificado em ${p.signo}`); }
            else if (p.essentialScore < 0) { score -= 2; fatores.push(`${pName} debilitado em ${p.signo}`); }
            if (p.retrograde) { score -= 1; fatores.push(`${pName} retrógrado`); }
        }
        if (area.casas.includes(lua.casaIluminada)) { score += 2; fatores.push(`Lua transitando na sua Casa ${lua.casaIluminada}`); }
        for (const t of transitosAtivos) {
            if (area.planetas.includes(t.transito) || area.planetas.includes(t.natal)) {
                if (t.natureza === "benéfico" || t.natureza === "foco") { score += 1; fatores.push(`${t.transito} ${t.aspecto.toLowerCase()} ${t.natal} natal`); }
                else if (t.natureza === "tensão") { score -= 1; fatores.push(`tensão de ${t.transito} (${t.aspecto.toLowerCase()}) com ${t.natal} natal`); }
            }
        }
        const status = score >= 2 ? "Favorável" : score <= -2 ? "Precaução" : "Neutro";
        const motivo = fatores.length ? `Influência principal: ${fatores.slice(0, 3).join("; ")}.` : `Os significadores (${area.planetas.join(", ")}) operam em equilíbrio moderado hoje.`;
        return { id: area.id, nome: area.nome, arabe: area.arabe, planetas: area.planetas, casas: area.casas, score, status, motivo, sugestao: area.sug[status] };
    });

    const favoraveis = areasDaVida.filter((a) => a.status === "Favorável").map((a) => a.nome);
    const precaucoes = areasDaVida.filter((a) => a.status === "Precaução").map((a) => a.nome);
    const resumoAreas = (favoraveis.length ? `Hoje se favorece ${favoraveis.join(", ").toLowerCase()}` : "Dia de ritmo equilibrado nas áreas centrais") +
        (precaucoes.length ? `; convém agir com cautela em ${precaucoes.join(", ").toLowerCase()}.` : ".");

    return { ...dadosHoje, condicoesPlanetarias, grausNobres, areasDaVida, resumoAreas };
}

/* ==========================================================================
   MIDDLEWARES & ROTAS API (INCLUINDO CMS EM db/cms.json)
   ========================================================================== */
app.use(express.json({ limit: "15mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/cms", (req, res) => res.json(cms.getCms()));
app.post("/api/cms", (req, res) => res.json(cms.saveCms(req.body)));
app.delete("/api/cms", (req, res) => {
    const { scope, mapId } = req.query;
    res.json(cms.resetCms(scope || "all", mapId || null));
});

app.get("/api/imagens", (req, res) => res.json(getAllImagesManifest()));
app.get("/api/mapas", (req, res) => res.json(db.listarMapas()));

app.get("/api/mapas/:id", (req, res) => {
    const mapa = db.buscarPorId(req.params.id);
    if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
    res.json(mapa);
});

app.post("/api/mapas", (req, res) => {
    const { nome, dataNascimento, cidade, latitude, longitude } = req.body;
    if (!nome || !dataNascimento || !cidade || latitude === undefined || longitude === undefined) {
        return res.status(400).json({ erro: "Preencha nome, data, cidade, latitude e longitude." });
    }
    res.status(201).json(db.criarMapa(req.body));
});

app.put("/api/mapas/:id", (req, res) => {
    const atualizado = db.atualizarMapa(req.params.id, req.body);
    if (!atualizado) return res.status(404).json({ erro: "Mapa não encontrado." });
    res.json(atualizado);
});

app.delete("/api/mapas/:id", (req, res) => {
    const removido = db.excluirMapa(req.params.id);
    if (!removido) return res.status(404).json({ erro: "Mapa não encontrado." });
    res.status(204).send();
});

app.get("/api/mapas/:id/calcular", (req, res) => {
    const mapa = db.buscarPorId(req.params.id);
    if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
    const raw = calculateChartPositions(mapa);
    const base = analyzeTraditionalChart(raw, { seitaModo: mapa.seitaModo });
    const calculo = enrichChartWithTexts(base, mapa);
    res.json({ mapa, calculo });
});

app.get("/api/mapas/:id/previsoes", (req, res) => {
    const mapa = db.buscarPorId(req.params.id);
    if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
    const refDate = req.query.data ? new Date(`${req.query.data}T12:00:00Z`) : new Date();
    const safeDate = Number.isNaN(refDate.getTime()) ? new Date() : refDate;
    const raw = calculateChartPositions(mapa);
    const base = analyzeTraditionalChart(raw, { seitaModo: mapa.seitaModo });
    const c = enrichChartWithTexts(base, mapa, safeDate);
    res.json({
        mapa,
        dataReferencia: safeDate.toISOString().slice(0, 10),
        firdaria: c.firdaria,
        profeccoes: c.profeccoes,
        revolucaoSolar: c.revolucaoSolar,
        retornosPlanetarios: c.retornosPlanetarios
    });
});

app.get("/api/mapas/:id/hoje", (req, res) => {
    const mapa = db.buscarPorId(req.params.id);
    if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
    res.json({ mapa, hoje: enrichTodayData(analyzeToday(mapa, req.query.data)) });
});

app.get("/api/eleicoes/propositos", (req, res) => res.json(PURPOSES));
app.get("/api/estrelas", (req, res) => res.json(BEHENIAN_STARS));

app.post("/api/mapas/:id/eleicoes/avaliar", (req, res) => {
    const mapa = db.buscarPorId(req.params.id);
    if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
    const ev = evaluateSpecificMoment(mapa, req.body.dataHora, req.body.proposito);
    ev.kamea = KAMEAS[ev.horaRegente] || null;
    res.json(ev);
});

app.post("/api/mapas/:id/eleicoes/buscar", (req, res) => {
    const mapa = db.buscarPorId(req.params.id);
    if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
    const { de, ate, proposito, ordenarPor } = req.body;
    const lista = searchBestElections(mapa, de, ate, proposito, 12, ordenarPor || "qualidade").map((item) => ({
        ...item, kamea: KAMEAS[item.horaRegente] || null
    }));
    res.json(lista);
});

app.post("/api/mapas/:id/eleicoes/planetas", (req, res) => {
    const mapa = db.buscarPorId(req.params.id);
    if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
    res.json(searchPlanetaryElections(mapa, req.body));
});

app.post("/api/mapas/:id/eleicoes/estrelas", (req, res) => {
    const mapa = db.buscarPorId(req.params.id);
    if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
    res.json(searchFixedStarElections(mapa, req.body));
});

app.post("/api/mapas/:id/eleicoes/vertice", (req, res) => {
    const mapa = db.buscarPorId(req.params.id);
    if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
    res.json(searchVertexTransits(mapa, req.body.de, req.body.ate));
});

app.post("/api/mapas/:id/talismas/buscar", (req, res) => {
    const mapa = db.buscarPorId(req.params.id);
    if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
    res.json(searchTalismans(mapa, req.body.tipo, req.body.de, req.body.ate));
});

/* ==========================================================================
   ROTA DE RELATÓRIO / EXPORTAÇÃO PDF — PADRÃO EDITORIAL PÉGASUS
   ========================================================================== */
app.get("/relatorio/:id", (req, res) => {
    const mapa = db.buscarPorId(req.params.id);
    if (!mapa) return res.status(404).send("Mapa não encontrado.");

    const raw = calculateChartPositions(mapa);
    const base = analyzeTraditionalChart(raw, { seitaModo: mapa.seitaModo });
    const c = enrichChartWithTexts(base, mapa);
    const cmsSnapshot = cms.getCms();

    const selectedStars = req.query.stars !== undefined ? req.query.stars.split(",").map((s) => s.trim()).filter(Boolean) : null;
    const selectedParts = req.query.parts !== undefined ? req.query.parts.split(",").map((s) => s.trim()).filter(Boolean) : null;
    const maxAspects = Number(req.query.maxAspects) || 0;

    const estrelasFiltradas = selectedStars !== null ? c.estrelasConjuncoes.filter((s) => selectedStars.includes(s.estrela)) : c.estrelasConjuncoes;
    const partesFiltradas = selectedParts !== null ? c.partes.filter((p) => selectedParts.includes(p.nome)) : c.partes;
    const aspectosFiltrados = maxAspects > 0 ? c.aspectosDetalhados.slice(0, maxAspects) : c.aspectosDetalhados;
    const cParaSvg = { ...c, nomeMapa: mapa.nome, estrelasConjuncoes: estrelasFiltradas };

    const theme = req.query.theme === "dark" ? "dark" : "light";
    const bgSolid = theme === "dark" ? "#0a1931" : "#f5eedc";
    const pageNumColor = theme === "dark" ? "#d4a94e" : "#7d5313";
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

    const tocItems = [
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
        { id: "sec-cap9", key: "title_cap9", titulo: "Capítulo 9: Mansão Lunar, Daemons e Duodécimas" },
        { id: "sec-cap10", key: "title_cap10", titulo: "Capítulo 10: Firdaria, Subfirdarias e Retornos Planetários" },
        { id: "sec-cap11", key: "title_cap11", titulo: "Capítulo 11: Profecções, Revolução Solar, Direções e Trânsitos" },
        { id: "sec-cap12", key: "title_cap12", titulo: "Capítulo 12: Conclusão e Reflexões Finais" },
        { id: "sec-bib", key: "title_bib", titulo: "Bibliografia Básica: Fontes e Referências de Estudo" }
    ];

    const html = `<!DOCTYPE html>
<html lang="pt-BR" data-theme="${theme}">
<head>
  <meta charset="UTF-8" />
  <link rel="icon" href="/enif.ico" type="image/x-icon" />
  <title>Relatório Natal — ${mapa.nome}</title>
  <link rel="stylesheet" href="/css/styles.css" />
  <style>
    @page {
      size: A4 portrait;
      margin: 17mm 15mm 19mm 15mm;
      background-color: ${bgSolid};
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
    body { padding: 24px 0 48px !important; }
    .report-sheet { max-width: 820px; margin: 0 auto; display: flex; flex-direction: column; gap: 22px; position: relative; z-index: 2; }
    .report-actions { display: flex; justify-content: flex-end; gap: 10px; padding: 0 8px; }
    .pdf-cover { min-height: 90vh; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; padding: 40px 32px; border-radius: 16px; background: var(--bg-card); border: 1.5px solid var(--border-strong); box-shadow: var(--shadow-card); }
    .pdf-cover .cover-emblem { width: 82px; height: 82px; object-fit: contain; border-radius: 16px; background: #070b14; padding: 8px; border: 1.5px solid var(--border-strong); margin-bottom: 22px; }
    .pdf-cover .cover-art { max-width: 280px; width: 100%; border-radius: 14px; border: 2px solid var(--border-strong); margin: 22px auto; display: block; }
    .pdf-chapter { background: var(--bg-card); border: 1px solid var(--border); border-radius: 14px; padding: 26px 28px; box-shadow: var(--shadow-card); }
    .chapter-title { font-family: Georgia, serif; font-size: 1.35rem; font-weight: 500; color: var(--text-primary); border-left: 3.5px solid var(--accent); padding-left: 12px; margin: 6px 0 14px; }
    .sub-heading { font-family: Georgia, serif; font-size: 1.05rem; color: var(--accent-strong); margin: 16px 0 6px; }
    .prose { font-size: 0.89rem; line-height: 1.62; color: var(--text-primary); text-align: justify; margin-bottom: 12px; }
    .toc-list { display: flex; flex-direction: column; gap: 10px; margin-top: 16px; }
    .toc-row { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; padding: 4px 2px; text-decoration: none; color: var(--text-primary); font-size: 0.92rem; }
    .toc-dots { flex: 1; border-bottom: 1px dotted var(--border-strong); margin: 0 8px; }
    .editorial-block { background: transparent; border: none; border-left: 3.5px solid var(--accent); padding: 4px 0 4px 14px; margin-bottom: 14px; break-inside: avoid; page-break-inside: avoid; }
    .editorial-block h3 { font-family: Georgia, serif; font-size: 0.96rem; color: var(--accent-strong); margin-bottom: 5px; }
    .editorial-block p { font-size: 0.85rem; line-height: 1.6; color: var(--text-primary); text-align: justify; }
    .editorial-plain { margin-bottom: 14px; }
    .editorial-plain h3 { font-family: Georgia, serif; font-size: 0.98rem; color: var(--accent-strong); margin-bottom: 6px; }
    .editorial-plain p { font-size: 0.88rem; line-height: 1.62; color: var(--text-primary); text-align: justify; }
    .native-banner-line { font-size: 0.88rem; line-height: 1.55; color: var(--text-primary); border-left: 3.5px solid var(--accent); padding: 4px 0 4px 14px; margin-bottom: 12px; }
    .table-card { background: var(--bg-elevated); border: 1px solid var(--border); border-radius: 10px; padding: 10px 12px; margin: 8px 0 14px; }
    .report-sheet .data-table { width: 100% !important; max-width: 100% !important; table-layout: fixed; border-collapse: collapse; background: var(--bg-elevated); }
    .report-sheet .data-table th, .report-sheet .data-table td { padding: 6px 7px; font-size: 0.77rem; line-height: 1.38; overflow-wrap: break-word; word-break: break-word; vertical-align: top; }
    .chart-box-pdf { width: 100%; max-width: 100%; margin: 10px auto 0; text-align: center; }
    .chart-box-pdf svg { max-width: 450px !important; width: 100% !important; height: auto !important; }
    .chart-box-pdf p { max-width: 96%; margin: 8px auto 0 !important; white-space: normal !important; line-height: 1.45; font-size: 0.74rem !important; }
    .page-break { break-before: page; page-break-before: always; }
    @media print {
      body { padding: 0 !important; background-color: ${bgSolid} !important; }
      .report-actions { display: none !important; }
      .report-sheet { width: 100%; max-width: 100%; margin: 0; gap: 0; }
      .pdf-cover { min-height: 297mm; height: 297mm; padding: 24mm 18mm; border: none; border-radius: 0; box-shadow: none; background: transparent; }
      .pdf-chapter { border: none; border-radius: 0; box-shadow: none; background: transparent; padding: 0; width: 100%; }
      .editorial-block, .table-card, tr { break-inside: avoid; page-break-inside: avoid; }
      .table-card.allow-split { break-inside: auto; page-break-inside: auto; }
    }
  </style>
</head>
<body>
  <div class="report-sheet">
    <div class="report-actions">
      <button class="btn btn-primary" onclick="window.print()">Salvar / Imprimir PDF</button>
    </div>

    <!-- CAPA -->
    <section class="pdf-cover" data-cms-sec="capa">
      <img src="/enif.ico" alt="Emblema Pégasus" class="cover-emblem" />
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
        ${tocItems.map((item, idx) => `
          <a href="#${item.id}" class="toc-row">
            <span data-cms-global="${item.key}">${item.titulo}</span>
            <span class="toc-dots"></span>
            <span class="muted">${String(idx + 1).padStart(2, "0")}</span>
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
      <div class="editorial-block" style="margin-bottom:10px;">
        <h3>Parâmetros Técnicos Utilizados</h3>
        <p>Zodíaco Tropical · Coordenadas Geocêntricas · Regentes Tradicionais (7 planetas clássicos) · Casas de Signos Inteiros · Nodos Médios · Orbes por Mediedades · Termos Egípcios · Triplicidades de Doroteu · Faces Caldeias · Inversão de Partes por Seita.</p>
      </div>
      <div class="chart-box-pdf">${buildWholeSignDiagramSVG(cParaSvg, { theme })}</div>

      <div class="visao-twin-grid">
        <div class="visao-box">
          <span class="kicker">TEMPERAMENTO DA NATIVIDADE (AL-MIZĀJ)</span>
          <h3 style="margin:6px 0; font-family:Georgia,serif; font-size:1.05rem;">${c.temperamentoInfo.principal} (${c.temperamentoInfo.subtitulo})</h3>
          <p style="font-size:0.8rem; line-height:1.5; text-align:justify;">${c.temperamentoInfo.resumo}</p>
          <hr class="divider" style="margin:10px 0 8px;" />
          <p style="font-size:0.76rem;"><strong>Qualidades:</strong> Quente ${c.temperamento.contagem.quente} · Úmido ${c.temperamento.contagem.umido} · Frio ${c.temperamento.contagem.frio} · Seco ${c.temperamento.contagem.seco}</p>
        </div>
        <div class="visao-box">
          <span class="kicker" style="color:#60a5fa;">PRINCIPAIS ASPECTOS DO MAPA (ORBE POR MEDIEDADE)</span>
          <div class="compact-aspects-grid">
            ${aspectosFiltrados.slice(0, 12).map((a) => `
              <div class="compact-asp-row">
                <span><strong>${a.p1}</strong> ${ASP_GLYPH[a.aspecto] || ""} <strong>${a.p2}</strong>${a.recepcao ? ` <em style="color:var(--success);">(Rec.)</em>` : ""}</span>
                <span class="muted" style="font-size:0.72rem; white-space:nowrap;">${fmtOrbDM(a.orb)}${a.orb <= 1 ? " (P)" : ""}</span>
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
    <section id="sec-cap1" class="pdf-chapter page-break" data-cms-sec="cap1">
      <span class="kicker">CAPÍTULO 1</span>
      <h2 class="chapter-title" data-cms-global="title_cap1">Capítulo 1: Pilares Estruturais e Escopo Geral do Mapa</h2>
      <p class="prose">${c.chapterIntros.cap1}</p>

      <h3 class="sub-heading">Ângulos-Chave &amp; Sizígia Pré-Natal</h3>
      <div class="table-card">
        <table class="data-table">
          <thead><tr><th style="width:24%;">Ponto</th><th style="width:17%;">Posição</th><th style="width:15%;">Regente</th><th style="width:44%;">Significado Clássico</th></tr></thead>
          <tbody>
            ${c.angulosTextos.map((a) => `<tr><td><strong>${a.nome}</strong></td><td>${a.pos}</td><td>${a.regente || "—"}</td><td>${a.texto}</td></tr>`).join("")}
          </tbody>
        </table>
      </div>

      <div class="editorial-block">
        <h3>A Seita da Carta (${c.seita})</h3>
        <p>${c.textoSeita}</p>
      </div>

      <div class="editorial-block">
        <h3>Lote da Fortuna (${c.partes[0].formatado} · Casa ${c.partes[0].house})</h3>
        <p>${c.partes[0].texto}</p>
      </div>

      <div class="editorial-block">
        <h3>Almuten da Natividade (Al-Mubtazz): ${c.almuten.vencedor} (${c.almuten.pontos} pts)</h3>
        <p>${c.textoAlmuten}</p>
      </div>
      ${buildAlmutenChartSVG(c.almuten.ranking, theme)}

      <div class="qe-section">
        <h3 class="qe-heading">As Qualidades</h3>
        <p class="prose">As três qualidades (Cardeal, Fixo e Mutável) mostram como você inicia projetos, sustenta o esforço e se adapta às mudanças:</p>
        <div class="qe-grid-3">
          <div class="qe-card"><h4 style="color:#3b82f6;">${c.distribuicao.qualidades.Cardeal}% Cardeal (Áries, Câncer, Libra, Capricórnio)</h4><p>Indica impulso para começar coisas novas, iniciativa direta e vontade de assumir o controle. Quanto maior esta marca, mais você busca movimento e liderança, precisando apenas cuidar para concluir tudo o que inicia.</p></div>
          <div class="qe-card"><h4 style="color:#f59e0b;">${c.distribuicao.qualidades.Fixo}% Fixo (Touro, Leão, Escorpião, Aquário)</h4><p>Representa perseverança, foco constante e lealdade às próprias decisões. Uma marca forte aqui garante grande capacidade de construir resultados duradouros, pedindo apenas cuidado contra a teimosia ou rigidez excessiva.</p></div>
          <div class="qe-card"><h4 style="color:#10b981;">${c.distribuicao.qualidades.Mutável}% Mutável (Gêmeos, Virgem, Sagitário, Peixes)</h4><p>Mostra flexibilidade, facilidade de adaptação e talento para mediar situações e pessoas. Em destaque, traz versatilidade e rapidez de aprendizado; convém apenas manter metas firmes para não se dispersar.</p></div>
        </div>

        <h3 class="qe-heading" style="margin-top:14px;">Os Elementos</h3>
        <p class="prose">Os quatro elementos revelam a fonte principal da sua motivação no dia a dia — ação, segurança prática, intelecto ou vida emocional:</p>
        <div class="qe-grid-2">
          <div class="qe-card"><h4 style="color:#ef4444;">${c.distribuicao.elementos.Fogo}% Fogo (Áries, Leão, Sagitário)</h4><p>Ligado à coragem, entusiasmo, franqueza e desejo de conquista. Dá energia proativa e confiança para enfrentar desafios, pedindo apenas paciência quando os resultados demoram a aparecer.</p></div>
          <div class="qe-card"><h4 style="color:#f59e0b;">${c.distribuicao.elementos.Terra}% Terra (Touro, Virgem, Capricórnio)</h4><p>Ligado ao pragmatismo, segurança material, paciência e senso de realidade. Permite transformar ideias em realizações concretas e estáveis, cuidando apenas para não se apegar demais à rotina.</p></div>
          <div class="qe-card"><h4 style="color:#38bdf8;">${c.distribuicao.elementos.Ar}% Ar (Gêmeos, Libra, Aquário)</h4><p>Ligado ao raciocínio claro, comunicação, sociabilidade e liberdade de ideias. Estimula o aprendizado e as conexões humanas, pedindo apenas equilíbrio entre pensar e agir na prática.</p></div>
          <div class="qe-card"><h4 style="color:#60a5fa;">${c.distribuicao.elementos.Água}% Água (Câncer, Escorpião, Peixes)</h4><p>Ligado à sensibilidade, intuição, memória afetiva e profundidade emocional. Traz empatia e percepção fina das pessoas, recomendando proteger o equilíbrio emocional de ambientes desgastantes.</p></div>
        </div>

        <h3 class="qe-heading" style="margin-top:14px;">O Temperamento</h3>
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
        <h3>Ascendente em ${c.angulos.asc.formatado}</h3>
        <p>${c.angulosTextos[0].texto} ${c.triadePessoal.asc.texto}</p>
      </div>
      <div class="editorial-block">
        <h3>Sol (${c.planetas.Sol.arabe}) em ${c.planetas.Sol.formatado} · Casa ${c.planetas.Sol.house}</h3>
        <p>${c.planetas.Sol.textoSigno}</p>
        <p style="margin-top:5px;">${c.planetas.Sol.textoCasa}</p>
      </div>
      <div class="editorial-block">
        <h3>Lua (${c.planetas.Lua.arabe}) em ${c.planetas.Lua.formatado} · Casa ${c.planetas.Lua.house}</h3>
        <p>${c.planetas.Lua.textoSigno}</p>
        <p style="margin-top:5px;">${c.planetas.Lua.textoCasa}</p>
      </div>
    </section>

    <!-- CAPÍTULO 3 -->
    <section id="sec-cap3" class="pdf-chapter page-break" data-cms-sec="cap3">
      <span class="kicker">CAPÍTULO 3</span>
      <h2 class="chapter-title" data-cms-global="title_cap3">Capítulo 3: Mercúrio, Vênus e Marte</h2>
      <p class="prose">${c.chapterIntros.cap3}</p>
      ${["Mercúrio", "Vênus", "Marte"].map((k) => `
        <div class="editorial-block">
          <h3>${c.planetas[k].nome} (${c.planetas[k].arabe}) em ${c.planetas[k].formatado} · Casa ${c.planetas[k].house}</h3>
          <p>${c.planetas[k].textoSigno}</p>
          <p style="margin-top:5px;">${c.planetas[k].textoCasa}</p>
        </div>`).join("")}
    </section>

    <!-- CAPÍTULO 4 -->
    <section id="sec-cap4" class="pdf-chapter page-break" data-cms-sec="cap4">
      <span class="kicker">CAPÍTULO 4</span>
      <h2 class="chapter-title" data-cms-global="title_cap4">Capítulo 4: Júpiter, Saturno e Nodos Lunares</h2>
      <p class="prose">${c.chapterIntros.cap4}</p>
      ${["Júpiter", "Saturno"].map((k) => `
        <div class="editorial-block">
          <h3>${c.planetas[k].nome} (${c.planetas[k].arabe}) em ${c.planetas[k].formatado} · Casa ${c.planetas[k].house}</h3>
          <p>${c.planetas[k].textoSigno}</p>
          <p style="margin-top:5px;">${c.planetas[k].textoCasa}</p>
        </div>`).join("")}
      <div class="editorial-block">
        <h3>Nodos Lunares — Cabeça (al-Raʾs) e Cauda do Dragão (al-Dhanab)</h3>
        <p><strong>Nodo Norte (${c.angulos.nodoNorte.formatado}):</strong> Na tradição árabe, a Cabeça do Dragão é de natureza quente e amplificadora: aumenta o volume, o apetite e a visibilidade dos assuntos do signo e da casa onde cai, convidando a canalizar essa expansão com critério.</p>
        <p style="margin-top:6px;"><strong>Nodo Sul (${c.angulos.nodoSul.formatado}):</strong> A Cauda do Dragão é de natureza fria e redutora: enxuga excessos, filtra o supérfluo e exige sobriedade e maturidade para conservar apenas o que é verdadeiramente sólido.</p>
      </div>
    </section>

    <!-- CAPÍTULO 5 -->
    <section id="sec-cap5" class="pdf-chapter page-break" data-cms-sec="cap5">
      ${partesImg ? `<img src="${partesImg}" alt="Casas, Estrelas Fixas e Partes Árabes" class="chapter-banner" />` : ""}
      <span class="kicker">CAPÍTULO 5</span>
      <h2 class="chapter-title" data-cms-global="title_cap5">Capítulo 5: As 12 Casas, Estrelas Fixas e Partes Árabes</h2>
      <p class="prose">${c.chapterIntros.cap5}</p>

      <h3 class="sub-heading">Tabela de Dignidades e Condições Planetárias</h3>
      <div class="table-card">
        <table class="data-table">
          <thead><tr><th style="width:14%;">Planeta</th><th style="width:17%;">Posição</th><th style="width:11%;">Casa</th><th style="width:28%;">Dignidades</th><th style="width:18%;">Condições</th><th style="width:12%;">Score</th></tr></thead>
          <tbody>
            ${listaPlanetas.map((p) => `
              <tr>
                <td><strong>${p.nome}</strong></td>
                <td>${p.formatado}${p.retrograde ? " ℞" : ""}</td>
                <td>Casa ${p.house}${p.inJoy ? " ★" : ""}</td>
                <td>${p.dignidades.join(", ")}</td>
                <td>${p.solarCondition !== "Livre" ? p.solarCondition : p.pitted ? "Grau Poço" : "Normal"}</td>
                <td><strong>${p.totalScore > 0 ? `+${p.totalScore}` : p.totalScore}</strong></td>
              </tr>`).join("")}
          </tbody>
        </table>
      </div>

      ${c.dozeCasas.map((casa) => `
        <div class="editorial-block">
          <h3>Casa ${casa.numero}: ${casa.titulo}</h3>
          <p style="font-size:0.79rem; color:var(--accent-strong); font-weight:600; margin-bottom:5px;">${casa.subtitulo}</p>
          <p>${casa.leitura}</p>
        </div>`).join("")}

      <h3 class="sub-heading">Estrelas Fixas em Conjunção (${estrelasFiltradas.length} exibidas)</h3>
      <p class="prose">${c.chapterIntros.estrelas}</p>
      <div class="table-card allow-split">
        ${estrelasFiltradas.length ? `
          <table class="data-table">
            <thead><tr><th style="width:18%;">Estrela</th><th style="width:15%;">Posição</th><th style="width:16%;">Contato</th><th style="width:11%;">Orbe</th><th style="width:40%;">Natureza &amp; Influência</th></tr></thead>
            <tbody>
              ${estrelasFiltradas.map((s) => `
                <tr>
                  <td><strong>${s.estrela}</strong><div class="muted" style="font-size:0.7rem;">${s.constelacao}</div></td>
                  <td>${s.posicao}</td>
                  <td>${s.alvo} (C.${s.casa})</td>
                  <td>${s.orb}°${s.partil ? " (P)" : ""}</td>
                  <td><strong>${s.natureza}:</strong> ${s.texto}</td>
                </tr>`).join("")}
            </tbody>
          </table>` : `<p class="muted">Nenhuma estrela fixa selecionada em conjunção corporal dentro dos orbes tradicionais.</p>`}
      </div>

      <h3 class="sub-heading">Partes Árabes (al-Sihām · ${partesFiltradas.length} exibidas)</h3>
      <p class="prose">${c.chapterIntros.partes}</p>
      <div class="table-card allow-split">
        ${partesFiltradas.length ? `
          <table class="data-table">
            <thead><tr><th style="width:18%;">Parte</th><th style="width:19%;">Posição &amp; Casa</th><th style="width:15%;">Regente</th><th style="width:48%;">Significado Prático</th></tr></thead>
            <tbody>
              ${partesFiltradas.map((pt) => `
                <tr>
                  <td><strong>${pt.nome}</strong><div class="muted" style="font-size:0.7rem;">${pt.arabe}</div></td>
                  <td>${pt.formatado} (C.${pt.house})</td>
                  <td>${pt.regente} (C.${pt.regenteCasa})</td>
                  <td>${pt.texto}</td>
                </tr>`).join("")}
            </tbody>
          </table>` : `<p class="muted">Nenhuma Parte Árabe selecionada nos filtros de exibição.</p>`}
      </div>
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
          <p style="font-size:0.78rem; color:var(--accent-strong); font-weight:600; margin-bottom:5px;">${a.tituloLinha2}</p>
          <p>${a.texto}</p>
        </div>`).join("") : `<p class="muted">Nenhum aspecto ptolemaico dentro das mediedades clássicas.</p>`}
    </section>

    <!-- CAPÍTULO 7 -->
    <section id="sec-cap7" class="pdf-chapter page-break" data-cms-sec="cap7">
      <span class="kicker">CAPÍTULO 7</span>
      <h2 class="chapter-title" data-cms-global="title_cap7">Capítulo 7: Relacionamentos, Carreira e Raízes</h2>
      <p class="prose">${c.chapterIntros.cap7}</p>
      <div class="editorial-block">
        <h3>Relacionamentos e Parcerias</h3>
        <p>${c.capitulo7.relacionamentos}</p>
        <p style="margin-top:6px;">${c.capitulo7.relacionamentosGuia}</p>
      </div>
      <div class="editorial-block">
        <h3>Mentalidade, Vocação e Carreira</h3>
        <p>${c.capitulo7.carreira}</p>
      </div>
      <div class="editorial-block">
        <h3>Questões Familiares e Raízes</h3>
        <p>${c.capitulo7.raizes}</p>
      </div>
    </section>

    <!-- CAPÍTULO 8 -->
    <section id="sec-cap8" class="pdf-chapter page-break" data-cms-sec="cap8">
      <span class="kicker">CAPÍTULO 8</span>
      <h2 class="chapter-title" data-cms-global="title_cap8">Capítulo 8: Corpo Físico e Saúde</h2>
      <p class="prose">${c.chapterIntros.cap8}</p>

      <h3 class="sub-heading">Fisionomia e Porte Físico</h3>
      <div class="table-card allow-split">
        <table class="data-table">
          <thead>
            <tr>
              <th style="width:20%;">Dimensão</th>
              <th style="width:24%;">Testemunhos no Mapa</th>
              <th style="width:56%;">Leitura Clássica</th>
            </tr>
          </thead>
          <tbody>
            ${(c.capitulo8.fisionomiaTabela || []).map((r) => `
              <tr>
                <td><strong>${r.dimensao}</strong></td>
                <td>${r.testemunhos}</td>
                <td>${r.leitura}</td>
              </tr>`).join("")}
          </tbody>
        </table>
      </div>

      <h3 class="sub-heading">Os Quatro Eixos da Saúde</h3>
      <div class="table-card">
        <table class="data-table">
          <thead>
            <tr>
              <th style="width:24%;">Eixo Vital</th>
              <th style="width:18%;">Regente</th>
              <th style="width:58%;">Foco Orgânico &amp; Cuidados Clássicos</th>
            </tr>
          </thead>
          <tbody>
            ${c.capitulo8.eixosSaude.map((e) => `
              <tr>
                <td><strong>${e.eixo}</strong></td>
                <td>${e.regente || "—"}</td>
                <td>${e.foco}</td>
              </tr>`).join("")}
          </tbody>
        </table>
      </div>

      <div class="editorial-block">
        <h3>Recomendações pelo Temperamento (${c.temperamento.principal})</h3>
        <p>${c.capitulo8.recomendacoes}</p>
      </div>
    </section>

    <!-- CAPÍTULO 9 -->
    <section id="sec-cap9" class="pdf-chapter page-break" data-cms-sec="cap9">
      <span class="kicker">CAPÍTULO 9 · CAMADAS SUTIS DA TRADIÇÃO ÁRABE</span>
      <h2 class="chapter-title" data-cms-global="title_cap9">Capítulo 9: Mansão Lunar, Daemons e Duodécimas</h2>
      <p class="prose">${c.chapterIntros.cap9}</p>

      <div class="editorial-block">
        <h3>Mansão Lunar Natal: Mansão ${c.mansaoLunar.numero} — ${c.mansaoLunar.nome} (${c.mansaoLunar.titulo})</h3>
        <p style="margin-bottom:8px;">${c.capitulo9Extras.mansaoExplicacao}</p>
        <div class="mansion-media">
          ${mansaoImg ? `<img src="${mansaoImg}" alt="Mansão ${c.mansaoLunar.numero}" class="mansion-img" />` : ""}
          <div>
            <p><strong>Faixa Tropical:</strong> ${c.mansaoLunar.faixaTropical || "—"} · <strong>Natureza:</strong> ${c.mansaoLunar.natureza} · <strong>Anjo regente:</strong> ${c.mansaoLunar.anjo}</p>
            <p style="margin-top:6px;"><strong>Leitura Natal:</strong> ${c.mansaoLunar.texto}</p>
            <p style="margin-top:5px;"><strong>Favorece (Saʿd):</strong> ${c.mansaoLunar.sad || "—"}</p>
            <p style="margin-top:5px;"><strong>Evitar (Naḥs):</strong> ${c.mansaoLunar.evitar}</p>
          </div>
        </div>
      </div>

      <div class="editorial-block">
        <h3>Daemon (Natureza Perfeita / al-Ṭibāʿ al-Tāmm) — Esfera de ${c.daemonInfo.planeta} (${c.daemonInfo.anjo})</h3>
        <p>${c.capitulo9Extras.daemonExplicacao}</p>
        <p style="margin-top:6px;">${c.daemonInfo.texto}</p>
      </div>

      <h3 class="sub-heading">Duodécimas Partes (al-Ithnā ʿAshariyyāt) &amp; Faces Caldeias (al-Wujūh)</h3>
      <p class="prose">${c.capitulo9Extras.duodecimasExplicacao}</p>

      <div class="table-card">
        <table class="data-table">
          <thead><tr><th style="width:14%;">Planeta</th><th style="width:16%;">Posição</th><th style="width:18%;">12ª Parte</th><th style="width:18%;">Face Caldeia</th><th style="width:34%;">Síntese da Face</th></tr></thead>
          <tbody>
            ${listaPlanetas.map((p) => `
              <tr>
                <td><strong>${p.nome}</strong></td>
                <td>${p.formatado}</td>
                <td>${p.duodecima.signo} (${p.duodecima.regente})</td>
                <td>${p.decanato ? `${p.decanato.face}ª Face (${p.decanato.regente})` : "—"}</td>
                <td>${p.decanato ? p.decanato.texto : "—"}</td>
              </tr>`).join("")}
          </tbody>
        </table>
      </div>

      ${listaPlanetas.map((p) => `
        <div class="editorial-block">
          <h3>Dinâmica de ${p.nome}: Face Caldeia &amp; Duodécima Parte</h3>
          <p>${p.dinamicaDuoFace}</p>
        </div>`).join("")}
    </section>

    <!-- CAPÍTULO 10 -->
    <section id="sec-cap10" class="pdf-chapter page-break" data-cms-sec="cap10">
      ${ciclosImg ? `<img src="${ciclosImg}" alt="Firdaria e Ciclos Planetários" class="chapter-banner" />` : ""}
      <span class="kicker">CAPÍTULO 10 · FARDĀRĀT &amp; CICLOS LENTOS</span>
      <h2 class="chapter-title" data-cms-global="title_cap10">Capítulo 10: Firdaria, Subfirdarias e Retornos Planetários</h2>

      <div class="editorial-block">
        <h3>A Técnica das Firdarias (Fardārāt)</h3>
        <p>${c.firdaria.explicacaoTecnica}</p>
      </div>

      ${c.firdaria.anterior ? `
      <div class="editorial-block">
        <h3>1. Ciclo Anterior — Firdaria de ${c.firdaria.anterior.planeta} (${c.firdaria.anterior.inicio} a ${c.firdaria.anterior.fim})</h3>
        <p>${c.firdaria.anterior.leitura}</p>
        ${c.firdaria.ultimaSubAnterior ? `<p style="margin-top:5px;"><strong>Última Subfirdaria antes da mudança (${c.firdaria.ultimaSubAnterior.regente} / ${c.firdaria.ultimaSubAnterior.subRegente} · ${c.firdaria.ultimaSubAnterior.inicio} a ${c.firdaria.ultimaSubAnterior.fim}):</strong> ${c.firdaria.ultimaSubAnterior.leitura}</p>` : ""}
      </div>` : ""}

      <div class="editorial-block">
        <h3>2. Ciclo Vigente — Firdaria de ${c.firdaria.ativo.planeta} (${c.firdaria.ativo.inicio} a ${c.firdaria.ativo.fim})</h3>
        <p>${c.firdaria.leituraAtual}</p>
      </div>

      <div class="editorial-block">
        <h3>3. Próximas Etapas — Subfirdaria e Firdaria Seguintes</h3>
        ${c.firdaria.proximaSub ? `<p><strong>Próxima Subfirdaria (${c.firdaria.proximaSub.regente} / ${c.firdaria.proximaSub.subRegente} · ${c.firdaria.proximaSub.inicio} a ${c.firdaria.proximaSub.fim}):</strong> ${c.firdaria.proximaSub.leitura}</p>` : ""}
        ${c.firdaria.proximaFirdaria ? `<p style="margin-top:5px;"><strong>Próxima Firdaria Maior (${c.firdaria.proximaFirdaria.planeta} · ${c.firdaria.proximaFirdaria.inicio} a ${c.firdaria.proximaFirdaria.fim}):</strong> ${c.firdaria.proximaFirdaria.leitura}</p>` : ""}
      </div>

      <h3 class="sub-heading">Linha do Tempo da Firdaria (Ciclo de 75 Anos)</h3>
      <div class="table-card">
        <table class="data-table">
          <thead><tr><th style="width:24%;">Regente Maior</th><th style="width:14%;">Duração</th><th style="width:26%;">Início</th><th style="width:26%;">Término</th><th style="width:10%;">Status</th></tr></thead>
          <tbody>
            ${c.firdaria.periodos.map((p) => `<tr style="${p.ativo ? "font-weight:700;" : ""}"><td>${p.planeta}</td><td>${p.anos} anos</td><td>${p.inicio}</td><td>${p.fim}</td><td>${p.ativo ? "Ativo" : "—"}</td></tr>`).join("")}
          </tbody>
        </table>
      </div>

      <div class="editorial-block">
        <h3>Retornos de Saturno (~29,5 anos) &amp; Júpiter (~12 anos)</h3>
        <p>${c.retornosPlanetarios.explicacaoTecnica}</p>
        <p style="margin-top:6px;"><strong>Saturno Natal (${c.retornosPlanetarios.saturno.natal}):</strong> ${c.retornosPlanetarios.saturno.notaSeita}</p>
        ${c.retornosPlanetarios.saturno.retornos.map((r) => `<p style="margin-top:4px;">• <strong>${r.ciclo} (~${r.dataAprox}):</strong> ${r.descricao}</p>`).join("")}
        <p style="margin-top:8px;"><strong>Júpiter Natal (${c.retornosPlanetarios.jupiter.natal}):</strong> ${c.retornosPlanetarios.jupiter.notaSeita}</p>
        <p style="margin-top:4px;">${c.retornosPlanetarios.jupiter.retornos.slice(0, 5).map((r) => `${r.ciclo}: ~${r.dataAprox} (${r.idadeAprox} anos)`).join(" · ")}</p>
      </div>
    </section>

    <!-- CAPÍTULO 11 -->
    <section id="sec-cap11" class="pdf-chapter page-break" data-cms-sec="cap11">
      <span class="kicker">CAPÍTULO 11 · AL-INTIHĀʾ, TAḤWĪL AL-SANA &amp; SÍNTESE PREDITIVA</span>
      <h2 class="chapter-title" data-cms-global="title_cap11">Capítulo 11: Profecções, Revolução Solar, Direções e Trânsitos</h2>

      <h3 class="sub-heading">A Hierarquia da Previsão Tradicional</h3>
      <p class="prose">Na astrologia árabe-medieval, um evento de peso confirma-se pela <strong>Regra da Repetição</strong> em camadas complementares — do relógio maior até o gatilho exato no calendário:</p>
      <div class="table-card">
        <table class="data-table">
          <thead>
            <tr>
              <th style="width:22%;">Camada</th>
              <th style="width:26%;">Técnicas</th>
              <th style="width:52%;">Função na Leitura</th>
            </tr>
          </thead>
          <tbody>
            <tr><td><strong>1. Cenário de Fundo</strong></td><td>Firdaria e Direções Primárias</td><td>Define o "capítulo" da vida (décadas/anos) e os grandes eventos estruturais.</td></tr>
            <tr><td><strong>2. Tema do Ano</strong></td><td>Profecção Anual</td><td>Indica qual área da vida e qual planeta ("Senhor do Ano") comandam os próximos 12 meses.</td></tr>
            <tr><td><strong>3. Mapa do Ano</strong></td><td>Revolução Solar</td><td>Funciona como lupa: mostra como a promessa da Profecção e da Firdaria se desenrola naquele ano.</td></tr>
            <tr><td><strong>4. Gatilho (Timing)</strong></td><td>Trânsitos e Profecções Mensais</td><td>Aponta o mês, a semana ou o dia exato em que o evento engatilha sobre os Senhores do Tempo.</td></tr>
          </tbody>
        </table>
      </div>

      <div class="editorial-block">
        <h3>Ano Profectado Atual: Casa ${c.profeccoes.atual.casa} em ${c.profeccoes.atual.signo} (${c.profeccoes.atual.inicio} a ${c.profeccoes.atual.fim})</h3>
        <p><strong>Senhor do Ano (Chronokratōr):</strong> ${c.profeccoes.atual.senhorAno} (Casa ${c.profeccoes.atual.senhorAnoCasa} em ${c.profeccoes.atual.senhorAnoSigno}).</p>
        <p style="margin-top:6px;">${c.profeccoes.atual.leitura}</p>
      </div>

      <div class="editorial-block">
        <h3>Revolução Solar Vigente (${c.revolucaoSolar.ano} · ${c.revolucaoSolar.dataFormatada})</h3>
        <p>${c.revolucaoSolar.explicacaoTecnica}</p>
        <p style="margin-top:6px;"><strong>Leitura do Ano:</strong> ${c.revolucaoSolar.leitura}</p>
        <p style="margin-top:6px;"><strong>Síntese Integrada:</strong> ${c.revolucaoSolar.sinteseIntegrada}</p>
      </div>

      <h3 class="sub-heading">Guia de Mapeamento dos 4 Temas (Carreira, Relacionamentos, Finanças e Saúde)</h3>
      <p class="prose">Para cruzar as técnicas sem dispersão, cada área abaixo reúne suas casas natais, significadores e o diagnóstico integrado para o ciclo vigente:</p>
      <div class="table-card allow-split">
        <table class="data-table">
          <thead>
            <tr>
              <th style="width:16%;">Tema</th>
              <th style="width:20%;">Casas</th>
              <th style="width:24%;">Significadores</th>
              <th style="width:40%;">Diagnóstico no Ciclo Vigente</th>
            </tr>
          </thead>
          <tbody>
            ${c.guiaQuatroTemas.map((g) => `
              <tr>
                <td><strong>${g.tema}</strong></td>
                <td>${g.casas}</td>
                <td>${g.significadores}</td>
                <td>${g.leitura}</td>
              </tr>`).join("")}
          </tbody>
        </table>
      </div>

      <h3 class="sub-heading">Próximos 3 Anos Profectados</h3>
      <div class="table-card">
        <table class="data-table">
          <thead><tr><th>Idade</th><th>Período</th><th>Casa &amp; Signo</th><th>Senhor do Ano</th></tr></thead>
          <tbody>
            ${c.profeccoes.proximosAnos.map((y) => `<tr><td>${y.idade} anos</td><td>${y.inicio} – ${y.fim}</td><td>Casa ${y.casa} (${y.signo})</td><td>${y.senhorAno} (Casa ${y.senhorAnoCasa})</td></tr>`).join("")}
          </tbody>
        </table>
      </div>

      <h3 class="sub-heading">Profecções Mensais do Ano Atual</h3>
      <div class="table-card allow-split">
        <table class="data-table">
          <thead><tr><th style="width:14%;">Mês</th><th style="width:18%;">Início</th><th style="width:16%;">Casa</th><th style="width:24%;">Signo &amp; Regente</th><th style="width:28%;">Foco Mensal</th></tr></thead>
          <tbody>
            ${c.profeccoes.mensais.map((m) => `<tr style="${m.ativo ? "font-weight:700;" : ""}"><td>${m.mesNumero}º mês</td><td>${m.inicio}</td><td>Casa ${m.casa}</td><td>${m.signo} (${m.regente})</td><td>${m.tema.split(",")[0]}</td></tr>`).join("")}
          </tbody>
        </table>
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
      const mapEdits = cmsData.mapas && cmsData.mapas[mapId];
      if (!mapEdits) return;
      document.querySelectorAll("[data-cms-sec]").forEach((sec) => {
        const secName = sec.dataset.cmsSec;
        sec.querySelectorAll("h3, h4, p, th, td, .kicker, .native-banner-line").forEach((el, idx) => {
          if (el.hasAttribute("data-cms-global")) return;
          const k = secName + "_txt_" + idx;
          if (mapEdits.texts && mapEdits.texts[k] !== undefined) el.innerHTML = mapEdits.texts[k];
        });
          const k = secName + "_txt_" + idx;
          if (mapEdits.texts && mapEdits.texts[k] !== undefined) el.innerHTML = mapEdits.texts[k];
        });
        sec.querySelectorAll("img.chapter-banner, img.mansion-img, img.cover-art").forEach((img, idx) => {
          const k = secName + "_img_" + idx;
          if (mapEdits.images && mapEdits.images[k]) img.src = mapEdits.images[k];
        });
      });
    })();
  </script>
</body>
</html>`;

    res.send(html);
});

const multer = require("multer");

// Garante que a pasta de uploads existe dentro de public/images
const uploadDir = path.join(__dirname, "public", "images", "uploads");
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        const safeName = `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;
        cb(null, safeName);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 8 * 1024 * 1024 }, // Limite de 8 MB
    fileFilter: (req, file, cb) => {
        const permitidos = ["image/png", "image/jpeg", "image/webp", "image/gif", "image/svg+xml", "image/x-icon"];
        cb(null, permitidos.includes(file.mimetype));
    }
});

// Rota de upload de imagens do Modo Editor
app.post("/api/cms/upload", upload.single("image"), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: "Arquivo inválido ou não enviado." });
    }
    res.json({ url: `/images/uploads/${req.file.filename}` });
});

// Rota para salvar personalizações visuais (fontes, tamanhos, imagens trocadas e textos HTML)
const cmsVisualPath = path.join(__dirname, "db", "cms-visual.json");

app.get("/api/cms/visual", (req, res) => {
    if (!fs.existsSync(cmsVisualPath)) {
        return res.json({ styles: {}, images: {}, htmlBlocks: {} });
    }
    res.json(JSON.parse(fs.readFileSync(cmsVisualPath, "utf-8")));
});

app.post("/api/cms/visual", (req, res) => {
    const payload = {
        styles: req.body.styles || {},
        images: req.body.images || {},
        htmlBlocks: req.body.htmlBlocks || {}
    };
    fs.writeFileSync(cmsVisualPath, JSON.stringify(payload, null, 2), "utf-8");
    res.json({ ok: true });
});

if (!process.env.VERCEL) {
    app.listen(PORT, () => {
        console.log(`Servidor rodando em http://localhost:${PORT}`);
    });
}

module.exports = app;