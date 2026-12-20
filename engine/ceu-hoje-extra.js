const Astronomy = require("astronomy-engine");
const { calculateChartPositions, norm360, getPlanetLon } = require("./ephemeris");
const { SIGNS, decomposeLon, getDignityRulersAt } = require("./traditional");
const { angularDiff, calcPlanetaryHours } = require("./today");

const RECOMENDACOES_HORA = {
    Sol: "Reuniões com autoridades, pedir reconhecimento, liderar projetos, tratar de carreira e assuntos públicos.",
    Vênus: "Encontros afetivos, reconciliações, diplomacia, compras de valor estético, artes e eventos sociais.",
    Mercúrio: "Escrever, estudar, enviar mensagens, negociar contratos, fazer cálculos, viagens curtas e comércio.",
    Lua: "Assuntos domésticos, contato com o público, cuidados com o corpo, nutrição e tarefas cotidianas adaptáveis.",
    Saturno: "Planejamento de longo prazo, auditoria, organização, estudos profundos, agricultura e tarefas que exigem paciência.",
    Júpiter: "Acordos financeiros, questões jurídicas, ensino, pedidos de apoio, expansão de negócios e aconselhamento.",
    Marte: "Resolver pendências difíceis, exercícios físicos intensos, defender limites, cortes necessários e ações rápidas."
};

const MANSIONS_HOJE = [
    [1, "al-Sharaṭān", "Inícios rápidos, viagens e coragem", "Contratos de longo prazo sem revisão"],
    [2, "al-Buṭayn", "Finanças práticas, bens e firmeza", "Disputas impulsivas"],
    [3, "al-Thurayyā", "Comércio, artes, estudos e viagens", "Confrontos domésticos"],
    [4, "al-Dabarān", "Construção, disciplina e trabalho duro", "Acordos afetivos apressados"],
    [5, "al-Haqʿa", "Estudos, ensino, viagens e saúde", "Decisões sob cansaço"],
    [6, "al-Hanʿa", "Amor, união, amizade e concórdia", "Isolamento excessivo"],
    [7, "al-Dhirāʿ", "Ganhos, comércio e favor de autoridades", "Desperdício de recursos"],
    [8, "al-Nathra", "Proteção, família e harmonia no lar", "Conflitos com chefias"],
    [9, "al-Ṭarf", "Recolhimento e proteção silenciosa", "Iniciar projetos novos ou viagens"],
    [10, "al-Jabha", "Saúde, vínculos sólidos e liderança", "Teimosia e orgulho rígido"],
    [11, "al-Zubra", "Prosperidade, comércio e visibilidade", "Excesso de exposição sem preparo"],
    [12, "al-Ṣarfa", "Trabalho contínuo, colheita e parcerias", "Pressa em negociações"],
    [13, "al-ʿAwwāʾ", "Amor, diplomacia, negócios e viagens", "Críticas severas"],
    [14, "al-Simāk", "Amizade, reconciliação e justiça", "Assumir riscos sem garantias"],
    [15, "al-Ghafr", "Acordos diplomáticos, estudos e finanças", "Atritos desnecessários"],
    [16, "al-Zubānā", "Revisão, limpeza e cautela estratégica", "Grandes compras ou sociedades"],
    [17, "al-Iklīl", "Proteção de bens, estabilidade e lealdade", "Improvisos financeiros"],
    [18, "al-Qalb", "Defesa estratégica e foco profundo", "Discussões afetivas"],
    [19, "al-Shawla", "Viagens, resolução de pendências e ação", "Decisões precipitadas"],
    [20, "al-Naʿāʾim", "Reuniões, redes de apoio e movimento", "Dispersão de energia"],
    [21, "al-Balda", "Imóveis, estudos, construção e ganhos", "Rompimentos impulsivos"],
    [22, "Saʿd al-Dhābiḥ", "Saúde, cura e libertação de bloqueios", "Conflitos familiares"],
    [23, "Saʿd Bulaʿ", "Tratamentos, renovação e discernimento", "Contratos mal explicados"],
    [24, "Saʿd al-Suʿūd", "Casamento, negócios, honras e expansão", "Inércia diante de boas portas"],
    [25, "Saʿd al-Akhbiya", "Proteção do lar, pesquisa e discrição", "Exposição pública prematura"],
    [26, "al-Fargh al-Awwal", "União afetiva, saúde e comércio", "Indecisão prolongada"],
    [27, "al-Fargh al-Thānī", "Finanças, cura, comércio e alianças", "Descuido com prazos"],
    [28, "Baṭn al-Ḥūt", "Casamento, lucros, viagens e paz", "Empréstimos sem garantia"]
];

const BODY_MAP = {
    Sol: "Sun", Lua: "Moon", Mercúrio: "Mercury", Vênus: "Venus",
    Marte: "Mars", Júpiter: "Jupiter", Saturno: "Saturn"
};

const ASPECTS_PTOLEMAIC = [
    { nome: "Conjunção", glyph: "☌", deg: 0, tipo: "conj" },
    { nome: "Sextil", glyph: "∗", deg: 60, tipo: "harm" },
    { nome: "Quadratura", glyph: "□", deg: 90, tipo: "tens" },
    { nome: "Trígono", glyph: "△", deg: 120, tipo: "harm" },
    { nome: "Oposição", glyph: "☍", deg: 180, tipo: "tens" }
];

function getHouseSI(ascLon, lon) {
    return ((Math.floor(norm360(lon) / 30) - Math.floor(norm360(ascLon) / 30) + 12) % 12) + 1;
}

function toLocalParts(dateObj, fusoStr = "-03:00") {
    const m = String(fusoStr || "-03:00").match(/^([+-])(\d{2}):(\d{2})$/);
    const offMin = m ? (m[1] === "+" ? 1 : -1) * (Number(m[2]) * 60 + Number(m[3])) : -180;
    const d = new Date(dateObj.getTime() + offMin * 60000);
    const pad = (n) => String(n).padStart(2, "0");
    return {
        dataNascimento: `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`,
        horaNascimento: `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`,
        dataBR: `${pad(d.getUTCDate())}/${pad(d.getUTCMonth() + 1)}/${d.getUTCFullYear()} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`
    };
}

function calcDailyVelocities(dateUtc) {
    const tmNow = Astronomy.MakeTime(dateUtc);
    const tmNext = Astronomy.MakeTime(new Date(dateUtc.getTime() + 3600000)); // +1h
    const vel = {};
    for (const [nome, body] of Object.entries(BODY_MAP)) {
        const l1 = getPlanetLon(body, tmNow);
        const l2 = getPlanetLon(body, tmNext);
        const diffPerHour = ((l2 - l1 + 540) % 360) - 180;
        vel[nome] = Number((diffPerHour * 24).toFixed(4)); // graus por dia
    }
    return vel;
}

function getPlanetDignityLabel(pNome, lon, isDiurnal) {
    const r = getDignityRulersAt(lon, isDiurnal);
    const sigIdx = Math.floor(norm360(lon) / 30);
    const oppIdx = (sigIdx + 6) % 12;
    const tags = [];
    if (r.domicilio === pNome) tags.push("Domicílio");
    if (r.exaltacao === pNome) tags.push("Exaltação");
    if (r.triplicidade === pNome && !tags.length) tags.push("Triplicidade");
    if (SIGNS[oppIdx].regente === pNome) tags.push("Exílio");
    return tags.length ? tags.join(" / ") : "Peregrino";
}

function parseHHMMToMinutes(str = "00:00") {
    const [h = 0, m = 0] = String(str).split(":").map(Number);
    return h * 60 + m;
}

/* 1. Relógio da Lua nas Próximas 24 Horas + Status Void of Course / Via Combusta */
function buildMoonClock24h(raw, vel) {
    const luaLon = raw.planets.Lua.lon;
    const solLon = raw.planets.Sol.lon;
    const velLua = Math.max(10.0, vel.Lua || 13.2);
    const grausRestantesSigno = 30 - (luaLon % 30);

    const eventos24h = [];
    const appsNoSigno = [];

    for (const [pNome, pObj] of Object.entries(raw.planets)) {
        if (pNome === "Lua") continue;
        const velRel = Math.max(0.1, velLua - (vel[pNome] || 0));
        for (const asp of ASPECTS_PTOLEMAIC) {
            const alvos = asp.deg === 0 || asp.deg === 180
                ? [norm360(pObj.lon + asp.deg)]
                : [norm360(pObj.lon + asp.deg), norm360(pObj.lon - asp.deg)];

            for (const alvo of alvos) {
                const distFrente = norm360(alvo - luaLon);
                const emHoras = (distFrente / velRel) * 24;
                if (distFrente > 0.05 && distFrente <= grausRestantesSigno) {
                    appsNoSigno.push({
                        planeta: pNome,
                        aspecto: asp.nome,
                        glyph: asp.glyph,
                        emHoras: Number(emHoras.toFixed(1)),
                        grauEncontro: decomposeLon(alvo).formatado
                    });
                }
                if (emHoras >= 0 && emHoras <= 24) {
                    eventos24h.push({
                        planeta: pNome,
                        aspecto: asp.nome,
                        glyph: asp.glyph,
                        tipo: asp.tipo,
                        emHoras: Number(emHoras.toFixed(1)),
                        grauEncontro: decomposeLon(alvo).formatado
                    });
                }
            }
        }
    }

    appsNoSigno.sort((a, b) => a.emHoras - b.emHoras);
    eventos24h.sort((a, b) => a.emHoras - b.emHoras);

    const elong = norm360(luaLon - solLon);
    const iluminacaoPct = Math.round(((1 - Math.cos((elong * Math.PI) / 180)) / 2) * 100);
    const fase = elong < 15 || elong > 345 ? "Lua Nova"
        : elong < 85 ? "Crescente"
            : elong < 95 ? "Quarto Crescente"
                : elong < 170 ? "Gibosa Crescente"
                    : elong < 190 ? "Lua Cheia"
                        : elong < 265 ? "Gibosa Minguante"
                            : elong < 275 ? "Quarto Minguante"
                                : "Minguante";

    const inViaCombusta = luaLon >= 195 && luaLon <= 225 && angularDiff(luaLon, 203.85) > 1.5;
    const voidOfCourse = appsNoSigno.length === 0;

    let statusBadge = { cor: "verde", texto: appsNoSigno[0] ? `🟢 Lua Livre e Ativa (próximo aspecto: ${appsNoSigno[0].aspecto} ${appsNoSigno[0].planeta} em ~${appsNoSigno[0].emHoras}h)` : "🟢 Lua Livre e Ativa" };
    if (inViaCombusta) {
        statusBadge = { cor: "vermelho", texto: "🔴 Lua na Via Combusta (15° Libra–15° Escorpião) — recomenda cautela emocional" };
    } else if (voidOfCourse) {
        statusBadge = { cor: "amarelo", texto: "🟡 Lua Fora de Curso (Void of Course) — evite iniciar assuntos novos agora" };
    }

    const mIdx = Math.floor(luaLon / (360 / 28));
    const mData = MANSIONS_HOJE[mIdx] || MANSIONS_HOJE[0];

    return {
        posicao: decomposeLon(luaLon).formatado,
        signo: SIGNS[Math.floor(luaLon / 30)].nome,
        fase,
        iluminacaoPct,
        voidOfCourse,
        inViaCombusta,
        statusBadge,
        mansao: { numero: mData[0], nome: mData[1], favorece: mData[2], evitar: mData[3] },
        proximoAspecto: appsNoSigno[0] || null,
        eventos24h
    };
}

/* 2. Trânsitos Pessoais do Dia (Aplicativo vs Separativo + Prioridade Senhor do Ano / Almuten) */
function buildPersonalDailyTransits(raw, vel, calculoNatal) {
    if (!calculoNatal) return [];
    const senhorAno = calculoNatal.profeccoes?.atual?.senhorAno || "";
    const almuten = calculoNatal.almuten?.vencedor || "";
    const ascNatal = calculoNatal.angulos.asc.lon;

    const alvos = [
        { nome: "Ascendente", lon: ascNatal },
        { nome: "Descendente", lon: calculoNatal.angulos.dsc.lon },
        { nome: "Meio do Céu", lon: calculoNatal.angulos.mc.lon },
        ...Object.values(calculoNatal.planetas).map((p) => ({ nome: p.nome, lon: p.lon })),
        ...(calculoNatal.partes || []).slice(0, 6).map((pt) => ({ nome: `Lote de ${pt.nome}`, lon: pt.lon }))
    ];

    const lista = [];
    for (const [pTr, pObj] of Object.entries(raw.planets)) {
        const velTr = vel[pTr] || 0;
        const orbLim = ["Lua", "Sol", "Mercúrio", "Vênus", "Marte"].includes(pTr) ? 1.2 : 2.2;
        const casaTrNoNatal = getHouseSI(ascNatal, pObj.lon);

        for (const alvo of alvos) {
            const diff = angularDiff(pObj.lon, alvo.lon);
            for (const asp of ASPECTS_PTOLEMAIC) {
                const orb = Math.abs(diff - asp.deg);
                if (orb > orbLim) continue;

                // Simula +1 hora para determinar Aplicativo vs Separativo
                const lonFuturo = norm360(pObj.lon + velTr / 24);
                const orbFuturo = Math.abs(angularDiff(lonFuturo, alvo.lon) - asp.deg);
                const aplicativo = orbFuturo < orb;

                const tags = [];
                let peso = 10 - orb;
                if (pTr === senhorAno || alvo.nome === senhorAno) { tags.push("COMANDANTE DO ANO"); peso += 20; }
                if (pTr === almuten || alvo.nome === almuten) { tags.push("Almuten Figuris"); peso += 15; }
                if (alvo.nome.startsWith("Lote")) { tags.push("Lote Árabe"); peso += 10; }
                if (orb <= 0.3) { tags.push("Partil (Exato)"); peso += 15; }

                lista.push({
                    planetaTransito: pTr,
                    casaNatalTransito: casaTrNoNatal,
                    aspecto: asp.nome,
                    glyph: asp.glyph,
                    tipo: asp.tipo,
                    alvoNatal: alvo.nome,
                    orbe: Number(orb.toFixed(2)),
                    aplicativo,
                    movimento: aplicativo ? "Aplicativo (Crescendo)" : "Separativo (Dissipando)",
                    tagsDestaque: tags,
                    prioridade: Number(peso.toFixed(2))
                });
            }
        }
    }

    return lista.sort((a, b) => b.prioridade - a.prioridade).slice(0, 24);
}

/* 3. Aspectos Mundanos (Planetas entre si no céu de hoje) */
function buildMundaneAspects(raw) {
    const nomes = Object.keys(raw.planets);
    const out = [];
    for (let i = 0; i < nomes.length; i++) {
        for (let j = i + 1; j < nomes.length; j++) {
            const p1 = nomes[i], p2 = nomes[j];
            const diff = angularDiff(raw.planets[p1].lon, raw.planets[p2].lon);
            for (const asp of ASPECTS_PTOLEMAIC) {
                const orb = Math.abs(diff - asp.deg);
                if (orb <= 3.0) {
                    out.push({
                        p1, p2,
                        aspecto: asp.nome,
                        glyph: asp.glyph,
                        tipo: asp.tipo,
                        orbe: Number(orb.toFixed(2))
                    });
                }
            }
        }
    }
    return out.sort((a, b) => a.orbe - b.orbe);
}

/* Orquestrador Principal do Módulo Céu de Hoje Extra */
const MUNDANE_YEAR_CACHE = new Map();

function fmtDateBRUtc(ms) {
    const d = new Date(ms);
    const pad = (n) => String(n).padStart(2, "0");
    return `${pad(d.getUTCDate())}/${pad(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`;
}

function buildAnnualMundaneCalendar(year) {
    if (MUNDANE_YEAR_CACHE.has(year)) return MUNDANE_YEAR_CACHE.get(year);

    const DAY_MS = 86400000;
    const startYearMs = Date.UTC(year, 0, 1, 12, 0, 0);
    const endYearMs = Date.UTC(year, 11, 31, 12, 0, 0);

    // 1. Os 4 Ingressos Sazonais (0° Áries, 0° Câncer, 0° Libra, 0° Capricórnio)
    const ingressSpecs = [
        { nome: "Ingresso de Áries (Ano Novo Astrológico)", deg: 0, approxM: 2, approxD: 20 },
        { nome: "Ingresso de Câncer (Solstício de Junho)", deg: 90, approxM: 5, approxD: 21 },
        { nome: "Ingresso de Libra (Equinócio de Setembro)", deg: 180, approxM: 8, approxD: 22 },
        { nome: "Ingresso de Capricórnio (Solstício de Dezembro)", deg: 270, approxM: 11, approxD: 21 }
    ];

    const ingressos = ingressSpecs.map((sp) => {
        let lo = Date.UTC(year, sp.approxM, sp.approxD - 2, 0, 0, 0);
        let hi = Date.UTC(year, sp.approxM, sp.approxD + 2, 23, 59, 0);
        for (let i = 0; i < 16; i++) {
            const mid = (lo + hi) / 2;
            const lon = getPlanetLon("Sun", Astronomy.MakeTime(new Date(mid)));
            const diff = ((lon - sp.deg + 540) % 360) - 180;
            if (diff < 0) lo = mid;
            else hi = mid;
        }
        const ex = new Date((lo + hi) / 2);
        const pad = (n) => String(n).padStart(2, "0");
        return {
            nome: sp.nome,
            dataBR: fmtDateBRUtc(ex.getTime()),
            horaUtc: `${pad(ex.getUTCHours())}:${pad(ex.getUTCMinutes())} UTC`
        };
    });

    // 2. Janelas de Retrogradação do Ano (Mercúrio, Vênus e Marte)
    const retrogradações = [];
    for (const [pNome, body] of [["Mercúrio", "Mercury"], ["Vênus", "Venus"], ["Marte", "Mars"]]) {
        let inRx = false;
        let rxStartMs = null;
        let rxStartSign = "";
        for (let ms = startYearMs; ms <= endYearMs; ms += DAY_MS) {
            const l1 = getPlanetLon(body, Astronomy.MakeTime(new Date(ms - 12 * 3600000)));
            const l2 = getPlanetLon(body, Astronomy.MakeTime(new Date(ms + 12 * 3600000)));
            const spd = ((l2 - l1 + 540) % 360) - 180;
            if (spd < 0 && !inRx) {
                inRx = true;
                rxStartMs = ms;
                rxStartSign = SIGNS[Math.floor(norm360(l1) / 30)].nome;
            } else if (spd >= 0 && inRx) {
                const endSign = SIGNS[Math.floor(norm360(l2) / 30)].nome;
                retrogradações.push({
                    planeta: pNome,
                    inicioBR: fmtDateBRUtc(rxStartMs),
                    fimBR: fmtDateBRUtc(ms),
                    signos: rxStartSign === endSign ? rxStartSign : `${rxStartSign} → ${endSign}`
                });
                inRx = false;
                rxStartMs = null;
            }
        }
        if (inRx && rxStartMs) {
            const endLon = getPlanetLon(body, Astronomy.MakeTime(new Date(endYearMs)));
            const endSign = SIGNS[Math.floor(norm360(endLon) / 30)].nome;
            retrogradações.push({
                planeta: pNome,
                inicioBR: fmtDateBRUtc(rxStartMs),
                fimBR: `31/12/${year} (continua)`,
                signos: rxStartSign === endSign ? rxStartSign : `${rxStartSign} → ${endSign}`
            });
        }
    }

    // 3. Grande Conjunção Júpiter–Saturno vigente (De Magnis Coniunctionibus — Abū Maʿshar)
    const midYearTm = Astronomy.MakeTime(new Date(Date.UTC(year, 5, 15, 12, 0, 0)));
    const jupLon = getPlanetLon("Jupiter", midYearTm);
    const satLon = getPlanetLon("Saturn", midYearTm);
    const faseJS = norm360(jupLon - satLon);
    const faseLabel = faseJS < 90 ? "Crescente (1º quarto · expansão inicial)"
        : faseJS < 180 ? "Crescente (2º quarto · consolidação)"
            : faseJS < 270 ? "Minguante (3º quarto · revisão)"
                : "Minguante (4º quarto · fechamento de ciclo)";

    const grandeConjuncao = {
        cicloVigente: "Grande Conjunção de 21/12/2020 em Aquário 00°29' (Mutação para a Triplicidade de Ar · 2020–2040)",
        proximaConjuncao: "31/10/2040 em Libra 17°55'",
        distanciaAtual: `${faseJS.toFixed(1)}°`,
        faseCiclo: faseLabel
    };

    const result = { ano: year, ingressos, retrogradacoes: retrogradações, grandeConjuncao };
    MUNDANE_YEAR_CACHE.set(year, result);
    return result;
}

function buildCeuHojeExtra(mapa, calculoNatal, { dataIso = null, lat = null, lng = null, fuso = null } = {}) {
    const dt = dataIso ? new Date(dataIso) : new Date();
    const safeDt = Number.isNaN(dt.getTime()) ? new Date() : dt;

    const effMapa = {
        ...mapa,
        latitude: lat !== null && lat !== "" && !Number.isNaN(Number(lat)) ? Number(lat) : mapa.latitude,
        longitude: lng !== null && lng !== "" && !Number.isNaN(Number(lng)) ? Number(lng) : mapa.longitude,
        fusoHorario: fuso || mapa.fusoHorario || "-03:00"
    };

    const parts = toLocalParts(safeDt, effMapa.fusoHorario);
    const raw = calculateChartPositions({
        ...effMapa,
        dataNascimento: parts.dataNascimento,
        horaNascimento: parts.horaNascimento
    });
    const vel = calcDailyVelocities(safeDt);
    const ph = calcPlanetaryHours(safeDt, effMapa.latitude, effMapa.longitude, effMapa.fusoHorario);
    const moonClock = buildMoonClock24h(raw, vel);

    // Dignidades e Alertas do Dia (Al-Aḥwāl)
    const dignidadesHoje = {};
    const fortesHoje = [];
    const alertasHoje = [];
    const sunLon = raw.planets.Sol.lon;

    for (const [pNome, pObj] of Object.entries(raw.planets)) {
        const dig = getPlanetDignityLabel(pNome, pObj.lon, raw.isDiurnal);
        dignidadesHoje[pNome] = dig;
        if (dig.includes("Domicílio") || dig.includes("Exaltação")) fortesHoje.push(`${pNome} (${dig} em ${SIGNS[Math.floor(pObj.lon / 30)].nome})`);
        if (pObj.retrograde && !["Sol", "Lua"].includes(pNome)) alertasHoje.push(`${pNome} Retrógrado ℞`);
        if (pNome !== "Sol" && pNome !== "Lua") {
            const dSol = angularDiff(pObj.lon, sunLon);
            if (dSol > 0.28 && dSol <= 8.5) alertasHoje.push(`${pNome} Combusto (${dSol.toFixed(1)}°)`);
        }
    }

    // Enriquece as 24 horas planetárias + barra de progresso e próxima hora
    const allHours = (ph.hours || []).map((hr, idx) => ({
        ...hr,
        idx,
        dignidadeHoje: dignidadesHoje[hr.planeta] || "—",
        recomendacao: RECOMENDACOES_HORA[hr.planeta] || hr.guiaHora || ""
    }));
    const activeIdx = allHours.findIndex((h) => h.active);
    const horaAtual = allHours[activeIdx] || allHours[0];
    const proximaHora = activeIdx >= 0 ? allHours[(activeIdx + 1) % allHours.length] : null;

    let progressoPct = 50;
    if (horaAtual) {
        const iniM = parseHHMMToMinutes(horaAtual.inicio);
        let fimM = parseHHMMToMinutes(horaAtual.fim);
        if (fimM <= iniM) fimM += 1440;
        const dur = Math.max(1, fimM - iniM);
        const rest = Number(horaAtual.minutosRestantes ?? (dur / 2));
        progressoPct = Math.max(2, Math.min(100, Math.round(((dur - rest) / dur) * 100)));
    }

    // Síntese Automática do Clima do Dia (3 linhas)
    const proxLuaTxt = moonClock.proximoAspecto
        ? `o próximo aspecto lunar é ${moonClock.proximoAspecto.aspecto.toLowerCase()} com ${moonClock.proximoAspecto.planeta} em ~${moonClock.proximoAspecto.emHoras}h`
        : "a Lua segue fora de curso até mudar de signo, favorecendo revisão em vez de novos inícios";

    const sinteseDia = `Dia regido por ${ph.regenteDia}, com a Lua ${moonClock.fase.toLowerCase()} (${moonClock.iluminacaoPct}%) em ${moonClock.signo} na Mansão #${moonClock.mansao.numero} ${moonClock.mansao.nome}. O clima favorece ${moonClock.mansao.favorece.toLowerCase()}, e ${proxLuaTxt}. Na hora vigente de ${horaAtual?.planeta || ph.regenteDia}, priorize: ${RECOMENDACOES_HORA[horaAtual?.planeta || ph.regenteDia]}`;

    const transitosPessoais = buildPersonalDailyTransits(raw, vel, calculoNatal);
    const aspectosMundanos = buildMundaneAspects(raw);
    const calendarioMundanoAnual = buildAnnualMundaneCalendar(safeDt.getUTCFullYear());

    return {
        dataIso: safeDt.toISOString(),
        dataLocal: parts.dataBR,
        localizacao: { cidade: effMapa.cidade, latitude: effMapa.latitude, longitude: effMapa.longitude, fuso: effMapa.fusoHorario },
        regenteDia: ph.regenteDia,
        nascerSol: ph.nascerSol,
        porSol: ph.porSol,
        horaAtual: { ...horaAtual, progressoPct },
        proximaHora,
        horasDiurnas: allHours.filter((h) => h.periodo === "Diurna" || h.numero <= 12),
        horasNoturnas: allHours.filter((h) => h.periodo === "Noturna" || h.numero > 12),
        climaLunar: moonClock,
        condicoesDia: { fortesHoje, alertasHoje, dignidadesHoje },
        sinteseDia,
        senhorAno: calculoNatal?.profeccoes?.atual?.senhorAno || "",
        almutenFiguris: calculoNatal?.almuten?.vencedor || "",
        transitosPessoais,
        aspectosMundanos,
        calendarioMundanoAnual
    };
}

module.exports = { buildCeuHojeExtra };