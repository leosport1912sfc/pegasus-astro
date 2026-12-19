/**
 * engine/predictive.js
 * Módulo Preditivo Clássico Árabe-Medieval Integrado:
 * - Firdarias & Subfirdarias (Fardārāt — Abū Maʿshar & Bonatti)
 * - Direções Primárias / Tasyīr por Ascensão Oblíqua (ASC) e Ascensão Reta (MC) · Chave de Naibod
 * - Profecções Anuais e Mensais (al-Intihāʾ)
 * - Revolução Solar (Taḥwīl al-Sana — precisão de segundos e data formatada no fuso local)
 * - Retornos de Saturno & Júpiter (datas refinadas)
 * - Síntese Integrada pela Regra da Repetição
 */

const { calculateChartPositions, norm360, signedDiff, toUtcDate } = require("./ephemeris");
const { analyzeTraditionalChart, SIGNS, EGYPTIAN_TERMS, decomposeLon } = require("./traditional");

const CHALDEAN_ORDER = ["Sol", "Vênus", "Mercúrio", "Lua", "Saturno", "Júpiter", "Marte"];

const OBLIQUITY_DEG = 23.4392911;
const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;
const NAIBOD_KEY = 0.98564733; // 0° 59' 08.33" = 1 ano solar

const FIRDARIA_DIURNAL = [
    { planeta: "Sol", anos: 10, isNode: false },
    { planeta: "Vênus", anos: 8, isNode: false },
    { planeta: "Mercúrio", anos: 13, isNode: false },
    { planeta: "Lua", anos: 9, isNode: false },
    { planeta: "Saturno", anos: 11, isNode: false },
    { planeta: "Júpiter", anos: 12, isNode: false },
    { planeta: "Marte", anos: 7, isNode: false },
    { planeta: "Nodo Norte", anos: 3, isNode: true },
    { planeta: "Nodo Sul", anos: 2, isNode: true }
];

/* Padrão Abū Maʿshar / Al-Bīrūnī: Nodos sempre ao final (70–75 anos) */
const FIRDARIA_NOCTURNAL_ABUMASHAR = [
    { planeta: "Lua", anos: 9, isNode: false },
    { planeta: "Saturno", anos: 11, isNode: false },
    { planeta: "Júpiter", anos: 12, isNode: false },
    { planeta: "Marte", anos: 7, isNode: false },
    { planeta: "Sol", anos: 10, isNode: false },
    { planeta: "Vênus", anos: 8, isNode: false },
    { planeta: "Mercúrio", anos: 13, isNode: false },
    { planeta: "Nodo Norte", anos: 3, isNode: true },
    { planeta: "Nodo Sul", anos: 2, isNode: true }
];

/* Variante latina associada a Guido Bonatti: Nodos inseridos após Marte (39–44 anos) */
const FIRDARIA_NOCTURNAL_BONATTI = [
    { planeta: "Lua", anos: 9, isNode: false },
    { planeta: "Saturno", anos: 11, isNode: false },
    { planeta: "Júpiter", anos: 12, isNode: false },
    { planeta: "Marte", anos: 7, isNode: false },
    { planeta: "Nodo Norte", anos: 3, isNode: true },
    { planeta: "Nodo Sul", anos: 2, isNode: true },
    { planeta: "Sol", anos: 10, isNode: false },
    { planeta: "Vênus", anos: 8, isNode: false },
    { planeta: "Mercúrio", anos: 13, isNode: false }
];

const HOUSE_THEMES_SHORT = {
    1: "identidade pessoal, vitalidade, aparência e iniciativas próprias",
    2: "finanças, sustento material, bens móveis e segurança prática",
    3: "comunicação, estudos práticos, escrita, irmãos e pequenas viagens",
    4: "lar, família de origem, raízes, casa própria e patrimônio imóvel",
    5: "alegria, criatividade, prazeres honestos, romances e filhos",
    6: "rotina de trabalho, saúde do corpo, organização diária e serviço técnico",
    7: "relacionamentos, parcerias duradouras, contratos e vida a dois",
    8: "recursos compartilhados, finanças conjuntas, heranças e transições",
    9: "estudos superiores, fé, filosofia, leis, concursos e viagens longas",
    10: "carreira, profissão, reputação pública, liderança e legado",
    11: "amizades fiéis, grupos, alianças profissionais e realização de projetos",
    12: "vida interior, privacidade, recolhimento, bastidores e superação de limites ocultos"
};

const PROFECTION_HOUSE_TEXTS = {
    1: "Ano de reinício pessoal: o foco recai sobre identidade, saúde física, aparência, autonomia e novas iniciativas.",
    2: "Ano de finanças e sustento: destaca renda, organização patrimonial e decisões práticas sobre ganhos e despesas.",
    3: "Ano de estudos, comunicação e movimento: evidencia escrita, aprendizado técnico, contratos cotidianos e irmãos.",
    4: "Ano de raízes, lar e patrimônio: concentra a atenção em família, residência, imóveis e fundações duradouras.",
    5: "Ano de criação, prazer e afetos: favorece projetos autorais, romances, lazer honesto e filhos.",
    6: "Ano de rotina, trabalho e saúde: pede disciplina no serviço diário, ajustes físicos e organização de processos.",
    7: "Ano de parcerias e compromissos: coloca em evidência relacionamentos afetivos, sociedades e contratos formais.",
    8: "Ano de recursos compartilhados e transição: envolve finanças conjuntas, heranças, acordos e encerramento de ciclos.",
    9: "Ano de horizonte amplo e saber superior: favorece estudos avançados, concursos, leis, filosofia e viagens longas.",
    10: "Ano de carreira, honra e visibilidade: ativa profissão, reputação pública, liderança e reconhecimento por mérito.",
    11: "Ano de alianças, redes e colheita: destaca amizades estratégicas, apoio de grupos e realização de projetos.",
    12: "Ano de recolhimento, bastidores e preparo: convida à revisão silenciosa, proteção da privacidade e preparo para o novo ciclo."
};

const MS_PER_YEAR = 365.2425 * 86400000;

function addYearsExact(dateObj, years) {
    return new Date(dateObj.getTime() + years * MS_PER_YEAR);
}

function fmtDateBR(d) {
    return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" });
}

function parseOffsetMinutes(fusoStr = "-03:00") {
    const m = String(fusoStr || "-03:00").trim().match(/^([+-])(\d{2}):(\d{2})$/);
    if (!m) return -180;
    return (m[1] === "+" ? 1 : -1) * (Number(m[2]) * 60 + Number(m[3]));
}

function fmtLocalDateBR(dateUtc, fusoStr = "-03:00") {
    const offMin = parseOffsetMinutes(fusoStr);
    const localDt = new Date(dateUtc.getTime() + offMin * 60000);
    return fmtDateBR(localDt);
}

/* Trigonometria Esférica Clássica (Ascensão Reta e Ascensão Oblíqua — Alcabitius / Placidus) */
function eclipticToSpherical(lonDeg, latDeg = 0) {
    const lam = norm360(lonDeg) * DEG2RAD;
    const eps = OBLIQUITY_DEG * DEG2RAD;
    const phi = Math.max(-62, Math.min(62, Number(latDeg) || 0)) * DEG2RAD;

    const ra = norm360(Math.atan2(Math.sin(lam) * Math.cos(eps), Math.cos(lam)) * RAD2DEG);
    const dec = Math.asin(Math.max(-1, Math.min(1, Math.sin(lam) * Math.sin(eps)))) * RAD2DEG;
    const ad = Math.asin(Math.max(-0.98, Math.min(0.98, Math.tan(phi) * Math.tan(dec * DEG2RAD)))) * RAD2DEG;
    const oa = norm360(ra - ad);
    return { ra, dec, ad, oa };
}

function invertRightAscensionToLon(targetRA) {
    const raRad = norm360(targetRA) * DEG2RAD;
    const eps = OBLIQUITY_DEG * DEG2RAD;
    return norm360(Math.atan2(Math.sin(raRad), Math.cos(raRad) * Math.cos(eps)) * RAD2DEG);
}

function invertObliqueAscensionToLon(targetOA, latDeg = 0) {
    const target = norm360(targetOA);
    let lon = target;
    for (let i = 0; i < 16; i++) {
        const curOA = eclipticToSpherical(lon, latDeg).oa;
        const err = signedDiff(target, curOA);
        if (Math.abs(err) < 0.0002) break;
        lon = norm360(lon + err * 0.7);
    }
    return lon;
}

function parseBirthDate(mapa) {
    const dt = toUtcDate(mapa.dataNascimento, mapa.horaNascimento, mapa.fusoHorario);
    return Number.isNaN(dt.getTime()) ? new Date(`${mapa.dataNascimento}T12:00:00Z`) : dt;
}

function getCompletedAge(birthDate, refDate) {
    let age = refDate.getUTCFullYear() - birthDate.getUTCFullYear();
    const mDiff = refDate.getUTCMonth() - birthDate.getUTCMonth();
    if (mDiff < 0 || (mDiff === 0 && refDate.getUTCDate() < birthDate.getUTCDate())) age--;
    return Math.max(0, age);
}

function getEgyptianTermRulerAt(lon) {
    const pos = decomposeLon(lon);
    const entry = EGYPTIAN_TERMS[pos.signIndex].find(([limit]) => pos.degInSign < limit);
    return entry ? entry[1] : EGYPTIAN_TERMS[pos.signIndex][4][1];
}

function findExactReturnDate(mapa, planetKey, natalLon, approxDate, degPerDay) {
    let ts = approxDate.getTime();
    for (let i = 0; i < 9; i++) {
        const dt = new Date(ts);
        const testMap = {
            ...mapa,
            dataNascimento: dt.toISOString().slice(0, 10),
            horaNascimento: dt.toISOString().slice(11, 19),
            fusoHorario: "+00:00"
        };
        const raw = calculateChartPositions(testMap);
        const curLon = raw?.planets?.[planetKey]?.lon;
        if (curLon === undefined) break;

        const diff = signedDiff(natalLon, curLon);
        if (Math.abs(diff) < 0.0008) break;
        ts += (diff / degPerDay) * 86400000;
    }
    return new Date(ts);
}

function describePlanetInNatal(calculo, planetName) {
    const p = calculo.planetas?.[planetName];
    if (!p) {
        if (planetName === "Nodo Norte") return "amplifica experiências e traz expansão rápida aos temas da casa onde reside no mapa natal";
        if (planetName === "Nodo Sul") return "convida à sobriedade, ao encerramento de excessos e ao refinamento do que é essencial";
        return "atua conforme a estrutura geral da natividade";
    }
    const casaTema = HOUSE_THEMES_SHORT[p.house] || "";
    const dig = p.dignidades?.join(", ") || "Peregrino";
    return `ocupa a Casa ${p.house} em ${p.signo} (${dig}), ativando diretamente os assuntos de ${casaTema}`;
}

/* ==========================================================================
   1) FIRDARIA & SUBFIRDARIAS COMPLETAS (CICLO DE 75 ANOS)
   Suporta opção firdariaNocturna: "abumashar" (padrão) | "bonatti"
   ========================================================================== */
function calculateFirdaria(calculo, mapa, refDate = new Date(), options = {}) {
    const birthDate = parseBirthDate(mapa);
    const isDiurna = calculo.seita === "Diurna";
    const firdariaNocturna = options?.firdariaNocturna === "bonatti" ? "bonatti" : "abumashar";
    const seq = isDiurna
        ? FIRDARIA_DIURNAL
        : (firdariaNocturna === "bonatti" ? FIRDARIA_NOCTURNAL_BONATTI : FIRDARIA_NOCTURNAL_ABUMASHAR);

    const ageFloat = Math.max(0, (refDate.getTime() - birthDate.getTime()) / MS_PER_YEAR);
    const cycleIndex = Math.floor(ageFloat / 75);
    const cycleStart = addYearsExact(birthDate, cycleIndex * 75);

    const periodos = [];
    let cursor = new Date(cycleStart.getTime());
    let ativoIdx = 0;
    let subAtivoIdx = -1;

    for (let pIdx = 0; pIdx < seq.length; pIdx++) {
        const item = seq[pIdx];
        const inicio = new Date(cursor.getTime());
        const fim = addYearsExact(inicio, item.anos);
        const isCurrentMajor = refDate >= inicio && refDate < fim;
        if (isCurrentMajor) ativoIdx = pIdx;

        const subperiodos = [];
        if (!item.isNode) {
            const subDurationYears = item.anos / 7;
            const startIdx = CHALDEAN_ORDER.indexOf(item.planeta);
            let subCursor = new Date(inicio.getTime());

            for (let i = 0; i < 7; i++) {
                const subPlaneta = CHALDEAN_ORDER[(startIdx + i) % 7];
                const subIni = new Date(subCursor.getTime());
                const subFim = addYearsExact(subIni, subDurationYears);
                const isCurrentSub = isCurrentMajor && refDate >= subIni && refDate < subFim;
                if (isCurrentSub) subAtivoIdx = i;

                subperiodos.push({
                    regente: item.planeta,
                    subRegente: subPlaneta,
                    inicio: fmtDateBR(subIni),
                    fim: fmtDateBR(subFim),
                    anoInicio: subIni.getUTCFullYear(),
                    anoFim: subFim.getUTCFullYear(),
                    ativo: isCurrentSub,
                    status: subFim <= refDate ? "passado" : isCurrentSub ? "ativo" : "futuro",
                    leitura: `Sub-regência de ${subPlaneta}: ${describePlanetInNatal(calculo, subPlaneta)}.`
                });
                subCursor = subFim;
            }
        }

        periodos.push({
            planeta: item.planeta,
            anos: item.anos,
            isNode: item.isNode,
            inicio: fmtDateBR(inicio),
            fim: fmtDateBR(fim),
            anoInicio: inicio.getUTCFullYear(),
            anoFim: fim.getUTCFullYear(),
            idadeInicio: Math.round((inicio - birthDate) / MS_PER_YEAR),
            idadeFim: Math.round((fim - birthDate) / MS_PER_YEAR),
            ativo: isCurrentMajor,
            status: fim <= refDate ? "passado" : isCurrentMajor ? "ativo" : "futuro",
            leitura: `Período maior de ${item.planeta} (${item.anos} anos): ${describePlanetInNatal(calculo, item.planeta)}.`,
            subperiodos
        });
        cursor = fim;
    }

    const ativo = periodos[ativoIdx] || periodos[0];
    const subAtivo = subAtivoIdx >= 0 ? ativo.subperiodos[subAtivoIdx] : null;
    const anterior = ativoIdx > 0 ? periodos[ativoIdx - 1] : null;
    const ultimaSubAnterior = anterior && anterior.subperiodos.length ? anterior.subperiodos[anterior.subperiodos.length - 1] : null;
    const proximaFirdaria = ativoIdx < periodos.length - 1 ? periodos[ativoIdx + 1] : null;

    let proximaSub = null;
    if (subAtivoIdx >= 0 && subAtivoIdx < ativo.subperiodos.length - 1) proximaSub = ativo.subperiodos[subAtivoIdx + 1];
    else if (proximaFirdaria && proximaFirdaria.subperiodos.length) proximaSub = proximaFirdaria.subperiodos[0];

    const escolaNodosLabel = isDiurna
        ? "Carta Diurna (Nodos ao final · 70–75a)"
        : firdariaNocturna === "bonatti"
            ? "Bonatti (Nodos após Marte · 39–44a)"
            : "Abū Maʿshar (Nodos ao final · 70–75a)";

    const explicacaoTecnica = `A Firdaria (Fardārāt — Abū Maʿshar e Al-Bīrūnī) divide a vida em ciclos de 75 anos regidos pelos 7 planetas e Nodos Lunares conforme a Seita da carta (${escolaNodosLabel}). Cada período planetário maior atua como "rei" da estação e divide-se em 7 Subfirdarias em ordem caldeia ("ministros" que executam os assuntos natais).`;

    let leituraAtual = `Na data selecionada (${fmtDateBR(refDate)}), vigora o período maior de ${ativo.planeta} (${ativo.inicio} a ${ativo.fim})`;
    leituraAtual += subAtivo
        ? `, sob a sub-regência de ${subAtivo.subRegente} (${subAtivo.inicio} a ${subAtivo.fim}). `
        : ` (períodos nodais não possuem sub-regentes). `;
    leituraAtual += `No mapa natal, ${ativo.planeta} ${describePlanetInNatal(calculo, ativo.planeta)}.`;
    if (subAtivo) leituraAtual += ` Como ministro imediato, ${subAtivo.subRegente} ${describePlanetInNatal(calculo, subAtivo.subRegente)}.`;

    const casaFocoAtual = calculo.planetas?.[ativo.planeta]?.house || 1;

    return {
        seita: calculo.seita,
        firdariaNocturna,
        escolaNodosLabel,
        ciclo: cycleIndex + 1,
        idadeAtual: Math.floor(ageFloat),
        explicacaoTecnica,
        anterior,
        ultimaSubAnterior,
        ativo,
        subAtivo,
        proximaSub,
        proximaFirdaria,
        casaFocoAtual,
        temaFocoAtual: HOUSE_THEMES_SHORT[casaFocoAtual] || "",
        leituraAtual,
        periodos
    };
}

/* ==========================================================================
   2) DIREÇÕES PRIMÁRIAS / TASYĪR (ASCENSÃO OBLÍQUA PARA ASC · RETA PARA MC)
   ========================================================================== */
function calculatePrimaryDirections(calculo, mapa, refDate = new Date()) {
    const birthDate = parseBirthDate(mapa);
    const ageFloat = Math.max(0, (refDate.getTime() - birthDate.getTime()) / MS_PER_YEAR);
    const lat = Number(mapa.latitude) || 0;
    const arcNow = ageFloat * NAIBOD_KEY;

    const ascSph = eclipticToSpherical(calculo.angulos.asc.lon, lat);
    const mcSph = eclipticToSpherical(calculo.angulos.mc.lon, lat);

    const dirAscLon = invertObliqueAscensionToLon(norm360(ascSph.oa + arcNow), lat);
    const dirMcLon = invertRightAscensionToLon(norm360(mcSph.ra + arcNow));

    const ascDirPos = decomposeLon(dirAscLon);
    const mcDirPos = decomposeLon(dirMcLon);
    const divisor = getEgyptianTermRulerAt(dirAscLon);
    const divisorNatal = calculo.planetas[divisor];

    const aspectDefs = [
        { deg: 0, nome: "Conjunção" },
        { deg: 60, nome: "Sextil" },
        { deg: 90, nome: "Quadratura" },
        { deg: 120, nome: "Trígono" },
        { deg: 180, nome: "Oposição" }
    ];

    const eventos = [];
    for (const p of Object.values(calculo.planetas)) {
        for (const asp of aspectDefs) {
            for (const dir of asp.deg === 0 || asp.deg === 180 ? [1] : [-1, 1]) {
                const targetLon = norm360(p.lon + dir * asp.deg);
                const tSph = eclipticToSpherical(targetLon, lat);

                // 1. Ascendente Dirigido (por Ascensão Oblíqua)
                const arcAsc = norm360(tSph.oa - ascSph.oa);
                const idadeAsc = arcAsc / NAIBOD_KEY;
                if (idadeAsc >= Math.max(0, ageFloat - 3) && idadeAsc <= ageFloat + 5) {
                    const dtEv = addYearsExact(birthDate, idadeAsc);
                    eventos.push({
                        ponto: "Ascendente Dirigido",
                        aspecto: asp.nome,
                        planeta: p.nome,
                        idade: Number(idadeAsc.toFixed(1)),
                        dataAprox: fmtDateBR(dtEv),
                        status: idadeAsc < ageFloat - 0.35 ? "passado" : idadeAsc <= ageFloat + 0.35 ? "ativo" : "futuro",
                        texto: `Ascendente Dirigido em ${asp.nome.toLowerCase()} com ${p.nome} natal (Casa ${p.house}): ativa ${HOUSE_THEMES_SHORT[p.house]}.`
                    });
                }

                // 2. Meio do Céu Dirigido (por Ascensão Reta)
                const arcMc = norm360(tSph.ra - mcSph.ra);
                const idadeMc = arcMc / NAIBOD_KEY;
                if (idadeMc >= Math.max(0, ageFloat - 3) && idadeMc <= ageFloat + 5) {
                    const dtEv = addYearsExact(birthDate, idadeMc);
                    eventos.push({
                        ponto: "Meio do Céu Dirigido",
                        aspecto: asp.nome,
                        planeta: p.nome,
                        idade: Number(idadeMc.toFixed(1)),
                        dataAprox: fmtDateBR(dtEv),
                        status: idadeMc < ageFloat - 0.35 ? "passado" : idadeMc <= ageFloat + 0.35 ? "ativo" : "futuro",
                        texto: `Meio do Céu Dirigido em ${asp.nome.toLowerCase()} com ${p.nome} natal (Casa ${p.house}): ativa ${HOUSE_THEMES_SHORT[p.house]}.`
                    });
                }
            }
        }
    }

    const mudancasDivisor = [];
    let prevDiv = getEgyptianTermRulerAt(calculo.angulos.asc.lon);
    for (let yr = 1; yr <= 75; yr++) {
        const lonYr = invertObliqueAscensionToLon(norm360(ascSph.oa + yr * NAIBOD_KEY), lat);
        const curDiv = getEgyptianTermRulerAt(lonYr);
        if (curDiv !== prevDiv) {
            const dtChange = addYearsExact(birthDate, yr);
            mudancasDivisor.push({
                idade: yr,
                data: fmtDateBR(dtChange),
                divisor: curDiv,
                grauDirigido: decomposeLon(lonYr).formatado,
                ativo: yr <= Math.floor(ageFloat) && (yr + 8 > Math.floor(ageFloat))
            });
            prevDiv = curDiv;
        }
    }

    return {
        explicacaoTecnica: `As Direções Primárias (Tasyīr — Al-Bīrūnī, Alcabitius e Abū Maʿshar) avançam o Ascendente por Ascensão Oblíqua e o Meio do Céu por Ascensão Reta segundo a Chave de Naibod (~0°59'08'' por ano). O regente do Termo Egípcio alcançado pelo Ascendente dirigido torna-se o Divisor (al-Qāsim), definindo o tom estrutural daquele bloco de anos.`,
        ascDirigido: ascDirPos.formatado,
        mcDirigido: mcDirPos.formatado,
        divisor,
        divisorCasaNatal: divisorNatal?.house || 1,
        leituraAtual: `Aos ${Math.floor(ageFloat)} anos, o Ascendente dirigido por Ascensão Oblíqua alcança ${ascDirPos.formatado} (Termo Egípcio de ${divisor}), elegendo ${divisor} como Divisor (al-Qāsim) do período. No mapa natal, ${divisor} ${describePlanetInNatal(calculo, divisor)}.`,
        eventos: eventos.sort((a, b) => a.idade - b.idade).slice(0, 10),
        mudancasDivisor: mudancasDivisor.slice(0, 12)
    };
}

/* ==========================================================================
   3) PROFECÇÕES ANUAIS E MENSAIS (PASSADO, PRESENTE E FUTURO)
   ========================================================================== */
function calculateProfections(calculo, mapa, refDate = new Date()) {
    const birthDate = parseBirthDate(mapa);
    const idade = getCompletedAge(birthDate, refDate);
    const ascSignIndex = calculo.angulos.asc.signIndex;

    const buildYearObj = (ageVal) => {
        const casa = (ageVal % 12) + 1;
        const signIndex = (ascSignIndex + casa - 1) % 12;
        const signMeta = SIGNS[signIndex];
        const senhorAno = calculo.planetas?.[signMeta.regente];
        const ocupantes = Object.values(calculo.planetas || {}).filter((p) => p.house === casa);

        const anoInicio = new Date(birthDate.getTime());
        anoInicio.setUTCFullYear(birthDate.getUTCFullYear() + ageVal);
        const anoFim = new Date(anoInicio.getTime());
        anoFim.setUTCFullYear(anoInicio.getUTCFullYear() + 1);

        let leitura = PROFECTION_HOUSE_TEXTS[casa];
        if (senhorAno) {
            leitura += ` O Senhor do Ano (Chronokratōr) é ${senhorAno.nome}, que no mapa natal ${describePlanetInNatal(calculo, senhorAno.nome)}.`;
        }
        if (ocupantes.length) {
            leitura += ` Planetas natais residentes nesta casa: ${ocupantes.map((o) => `${o.nome} (${o.formatado})`).join(", ")}.`;
        }

        return {
            idade: ageVal,
            casa,
            signo: signMeta.nome,
            senhorAno: signMeta.regente,
            senhorAnoCasa: senhorAno?.house || 1,
            senhorAnoSigno: senhorAno?.signo || signMeta.nome,
            ocupantes: ocupantes.map((o) => o.nome),
            inicio: fmtDateBR(anoInicio),
            fim: fmtDateBR(anoFim),
            status: ageVal < idade ? "passado" : ageVal === idade ? "ativo" : "futuro",
            leitura
        };
    };

    const atual = buildYearObj(idade);
    const anosPassados = [-3, -2, -1].map((off) => idade + off).filter((a) => a >= 0).map(buildYearObj);
    const proximosAnos = [1, 2, 3].map((off) => buildYearObj(idade + off));

    const inicioAnoAtual = new Date(birthDate.getTime());
    inicioAnoAtual.setUTCFullYear(birthDate.getUTCFullYear() + idade);

    const mensais = Array.from({ length: 12 }, (_, m) => {
        const casaMes = ((atual.casa - 1 + m) % 12) + 1;
        const signIdxMes = (ascSignIndex + casaMes - 1) % 12;
        const sMeta = SIGNS[signIdxMes];
        const dtMes = new Date(inicioAnoAtual.getTime());
        dtMes.setUTCMonth(inicioAnoAtual.getUTCMonth() + m);
        const dtFim = new Date(dtMes.getTime());
        dtFim.setUTCMonth(dtFim.getUTCMonth() + 1);
        const ativoMes = refDate >= dtMes && refDate < dtFim;

        return {
            mesNumero: m + 1,
            inicio: fmtDateBR(dtMes),
            casa: casaMes,
            signo: sMeta.nome,
            regente: sMeta.regente,
            tema: HOUSE_THEMES_SHORT[casaMes],
            ativo: ativoMes
        };
    });

    return {
        idadeAtual: idade,
        explicacaoTecnica: `As Profecções Anuais (al-Intihāʾ — Doroteu e Abū Maʿshar) avançam o Ascendente um signo por ano de vida, elegendo a Casa em destaque e o Senhor do Ano (Chronokratōr). As Profecções Mensais avançam um signo a cada mês a partir da casa anual, marcando os gatilhos no calendário.`,
        atual,
        anosPassados,
        proximosAnos,
        mensais
    };
}

/* ==========================================================================
   4) REVOLUÇÃO SOLAR (TAḤWĪL AL-SANA — FORMATADA NO FUSO LOCAL DO MAPA)
   ========================================================================== */
function calculateSolarReturn(calculo, mapa, profecAtual, refDate = new Date()) {
    const birthDate = parseBirthDate(mapa);
    const idade = getCompletedAge(birthDate, refDate);
    const approxSR = new Date(birthDate.getTime());
    approxSR.setUTCFullYear(birthDate.getUTCFullYear() + idade);

    const exactSRDate = findExactReturnDate(mapa, "Sol", calculo.planetas.Sol.lon, approxSR, 0.9856);
    const srMap = {
        ...mapa,
        dataNascimento: exactSRDate.toISOString().slice(0, 10),
        horaNascimento: exactSRDate.toISOString().slice(11, 19),
        fusoHorario: "+00:00"
    };

    const rawSR = calculateChartPositions(srMap);
    const chartSR = analyzeTraditionalChart(rawSR, { seitaModo: "auto" });
    const senhorAnoNome = profecAtual.senhorAno;
    const senhorNaSR = chartSR.planetas[senhorAnoNome];
    const ascSRNoNatal = ((chartSR.angulos.asc.signIndex - calculo.angulos.asc.signIndex + 12) % 12) + 1;

    const offMin = parseOffsetMinutes(mapa.fusoHorario);
    const localSRDate = new Date(exactSRDate.getTime() + offMin * 60000);
    const dataFormatadaLocal = fmtLocalDateBR(exactSRDate, mapa.fusoHorario);
    const anoLocal = localSRDate.getUTCFullYear();

    const planetasSR = Object.values(chartSR.planetas).map((p) => ({
        nome: p.nome,
        lon: p.lon,
        formatado: p.formatado,
        casaSR: p.house,
        casaNoNatal: ((p.signIndex - calculo.angulos.asc.signIndex + 12) % 12) + 1,
        dignidades: p.dignidades.join(", "),
        retrograde: p.retrograde
    }));

    const explicacaoTecnica = `A Revolução Solar (Taḥwīl al-Sana — Abū Maʿshar) levanta a carta do retorno exato do Sol ao grau natal. Deve ser lida em conjunto com a Profecção Anual: avalia-se a força do Senhor do Ano na carta anual e qual Casa do mapa natal ascende no horizonte da Revolução.`;

    const sinteseIntegrada = `A Profecção ativa a Casa ${profecAtual.casa} (${profecAtual.signo}) sob comando de ${senhorAnoNome}. Na Revolução Solar de ${anoLocal}, ${senhorAnoNome} ocupa a Casa ${senhorNaSR?.house || 1} em ${senhorNaSR?.signo || ""} (${senhorNaSR?.dignidades?.join(", ") || "Peregrino"}${senhorNaSR?.retrograde ? ", Retrógrado" : ""}), enquanto o Ascendente anual (${chartSR.angulos.asc.formatado}) traz os temas da Casa ${ascSRNoNatal} natal (${HOUSE_THEMES_SHORT[ascSRNoNatal]}) ao centro do ano.`;

    return {
        ano: anoLocal,
        dataExataUtc: exactSRDate.toISOString(),
        dataFormatada: dataFormatadaLocal,
        ascendenteSR: chartSR.angulos.asc.formatado,
        mcSR: chartSR.angulos.mc.formatado,
        ascSRNaCasaNatal: ascSRNoNatal,
        temaAscSRNatal: HOUSE_THEMES_SHORT[ascSRNoNatal],
        seitaSR: chartSR.seita,
        senhorAno: senhorAnoNome,
        senhorAnoNaSR: senhorNaSR ? {
            signo: senhorNaSR.signo,
            formatado: senhorNaSR.formatado,
            casaSR: senhorNaSR.house,
            dignidades: senhorNaSR.dignidades,
            retrograde: senhorNaSR.retrograde
        } : null,
        planetasSR,
        explicacaoTecnica,
        sinteseIntegrada,
        leitura: `A Revolução Solar de ${anoLocal} (${dataFormatadaLocal}) traz o Ascendente em ${chartSR.angulos.asc.formatado}, projetando os assuntos da Casa ${ascSRNoNatal} natal (${HOUSE_THEMES_SHORT[ascSRNoNatal]}). O Senhor do Ano (${senhorAnoNome}) encontra-se na Casa ${senhorNaSR?.house || 1} em ${senhorNaSR?.signo || ""} (${senhorNaSR?.dignidades?.join(", ") || "Peregrino"}).`
    };
}

/* ==========================================================================
   5) RETORNOS DE SATURNO E JÚPITER (COM REFINAMENTO)
   ========================================================================== */
function calculatePlanetaryReturns(calculo, mapa, refDate = new Date()) {
    const birthDate = parseBirthDate(mapa);
    const isDiurna = calculo.seita === "Diurna";
    const saturnCycle = 29.457;
    const jupiterCycle = 11.862;

    const satDesc = [
        "1º Retorno (~29–30 anos): marco de transição para a maturidade plena, consolidação de carreira e revisão de estruturas frágeis.",
        "2º Retorno (~58–60 anos): estação de colheita do legado construído, autoridade madura e organização patrimonial.",
        "3º Retorno (~88–89 anos): fechamento de grandes ciclos de vida e transmissão de memória e valores."
    ];

    const saturnReturns = [1, 2, 3].map((n, i) => {
        const approx = addYearsExact(birthDate, saturnCycle * n);
        const dt = n <= 2 ? findExactReturnDate(mapa, "Saturno", calculo.planetas.Saturno.lon, approx, 0.0334) : approx;
        return {
            ciclo: `${n}º Retorno de Saturno`,
            idadeAprox: Math.round((dt - birthDate) / MS_PER_YEAR),
            dataAprox: fmtLocalDateBR(dt, mapa.fusoHorario),
            passado: dt < refDate,
            descricao: satDesc[i]
        };
    });

    const jupiterReturns = [1, 2, 3, 4, 5, 6].map((n) => {
        const approx = addYearsExact(birthDate, jupiterCycle * n);
        const dt = n <= 4 ? findExactReturnDate(mapa, "Júpiter", calculo.planetas.Júpiter.lon, approx, 0.0831) : approx;
        return {
            ciclo: `${n}º Retorno de Júpiter`,
            idadeAprox: Math.round((dt - birthDate) / MS_PER_YEAR),
            dataAprox: fmtLocalDateBR(dt, mapa.fusoHorario),
            passado: dt < refDate
        };
    });

    const sat = calculo.planetas.Saturno;
    const jup = calculo.planetas.Júpiter;

    return {
        explicacaoTecnica: `Os retornos dos planetas superiores — Saturno (~29,5 anos) e Júpiter (~11,9 anos) — marcam grandes estágios de amadurecimento, julgados segundo a Seita da carta, a Dignidade Essencial natal e a Casa onde residem.`,
        saturno: {
            natal: `${sat.formatado} · Casa ${sat.house} (${sat.dignidades.join(", ")})`,
            casaTema: HOUSE_THEMES_SHORT[sat.house],
            notaSeita: isDiurna
                ? `Em carta diurna, Saturno atua em seita: seus retornos consolidam estrutura e autoridade com mais equilíbrio na Casa ${sat.house} (${HOUSE_THEMES_SHORT[sat.house]}).`
                : `Em carta noturna, Saturno atua fora de seita: seus retornos funcionam como testes rigorosos que cobram disciplina paciente na Casa ${sat.house} (${HOUSE_THEMES_SHORT[sat.house]}).`,
            retornos: saturnReturns
        },
        jupiter: {
            natal: `${jup.formatado} · Casa ${jup.house} (${jup.dignidades.join(", ")})`,
            casaTema: HOUSE_THEMES_SHORT[jup.house],
            notaSeita: isDiurna
                ? `Em carta diurna, Júpiter é o grande benéfico em seita: abre janelas de expansão, estudos e proteção ligadas à Casa ${jup.house} (${HOUSE_THEMES_SHORT[jup.house]}).`
                : `Em carta noturna, Júpiter renova a confiança e traz crescimento concreto especialmente nos temas da Casa ${jup.house} (${HOUSE_THEMES_SHORT[jup.house]}).`,
            retornos: jupiterReturns
        }
    };
}

/* ==========================================================================
   6) SÍNTESE INTEGRADA (REGRA DA REPETIÇÃO — TODOS OS MÉTODOS JUNTOS)
   ========================================================================== */
function buildIntegratedPredictiveSynthesis(calculo, firdaria, direcoes, profeccoes, revolucaoSolar) {
    const planetCounts = {};
    const addPlanet = (p, fonte) => {
        if (!p || p.includes("Nodo")) return;
        if (!planetCounts[p]) planetCounts[p] = [];
        planetCounts[p].push(fonte);
    };

    addPlanet(firdaria.ativo.planeta, "Firdaria Maior");
    if (firdaria.subAtivo) addPlanet(firdaria.subAtivo.subRegente, "Subfirdaria");
    addPlanet(direcoes.divisor, "Divisor (Direção Primária)");
    addPlanet(profeccoes.atual.senhorAno, "Senhor do Ano (Profecção)");

    const convergenciasPlanetarias = Object.entries(planetCounts)
        .filter(([, fontes]) => fontes.length >= 2)
        .map(([planeta, fontes]) => ({
            planeta,
            fontes,
            texto: `${planeta} converge simultaneamente como ${fontes.join(" + ")} — forte confirmação pela Regra da Repetição, ativando a Casa ${calculo.planetas[planeta]?.house || 1} natal.`
        }));

    const houseCounts = {};
    const addHouse = (h, fonte) => {
        if (!h) return;
        if (!houseCounts[h]) houseCounts[h] = [];
        houseCounts[h].push(fonte);
    };
    addHouse(firdaria.casaFocoAtual, `Firdaria (${firdaria.ativo.planeta})`);
    addHouse(direcoes.divisorCasaNatal, `Divisor (${direcoes.divisor})`);
    addHouse(profeccoes.atual.casa, "Profecção Anual");
    addHouse(revolucaoSolar.ascSRNaCasaNatal, "ASC da Revolução Solar");

    const convergenciasCasas = Object.entries(houseCounts)
        .sort((a, b) => b[1].length - a[1].length)
        .slice(0, 3)
        .map(([casa, fontes]) => ({
            casa: Number(casa),
            fontes,
            tema: HOUSE_THEMES_SHORT[Number(casa)],
            destaque: fontes.length >= 2
        }));

    const resumoIntegrado = `Na convergência das quatro camadas temporais: o cenário de fundo é regido pela Firdaria de ${firdaria.ativo.planeta}${firdaria.subAtivo ? ` / ${firdaria.subAtivo.subRegente}` : ""} e pelo Divisor ${direcoes.divisor} (${direcoes.ascDirigido}); o tema anual corre pela Profecção da Casa ${profeccoes.atual.casa} (${profeccoes.atual.signo}, Senhor do Ano ${profeccoes.atual.senhorAno}); e a lupa da Revolução Solar (${revolucaoSolar.ano}) coloca a Casa ${revolucaoSolar.ascSRNaCasaNatal} natal no Ascendente. ${convergenciasPlanetarias.length
        ? `Destaque pela Regra da Repetição: ${convergenciasPlanetarias.map((c) => `${c.planeta} (${c.fontes.join(" e ")})`).join("; ")}.`
        : `Cada relógio ilumina um setor complementar — priorize as datas em que a Profecção Mensal ativa a Casa ${profeccoes.atual.casa} ou a Casa ${revolucaoSolar.ascSRNaCasaNatal}.`
        }`;

    return {
        resumoIntegrado,
        convergenciasPlanetarias,
        convergenciasCasas
    };
}

module.exports = {
    calculateFirdaria,
    calculatePrimaryDirections,
    calculateProfections,
    calculateSolarReturn,
    calculatePlanetaryReturns,
    buildIntegratedPredictiveSynthesis
};