const Astronomy = require("astronomy-engine");
const { calculateChartPositions, norm360, getPlanetLon } = require("./ephemeris");
const { SIGNS, decomposeLon, getDignityRulersAt } = require("./traditional");
const { angularDiff, calcPlanetaryHours } = require("./today");
const { KAMEAS, BEHENIAN_STARS } = require("./elections");

const OBJECTIVES_CONFIG = {
    comunicacao: { label: "Comunicação, Mensagem & Escritos", casa: 3, significador: "Mercúrio", faseIdeal: "crescente" },
    amor: { label: "Amor, Encontro & Casamento", casa: 7, significador: "Vênus", faseIdeal: "crescente" },
    negocios: { label: "Negócios, Finanças & Contratos", casa: 2, significador: "Júpiter", faseIdeal: "crescente" },
    carreira: { label: "Carreira, Autoridade & Aprovação", casa: 10, significador: "Sol", faseIdeal: "crescente" },
    viagem: { label: "Viagens & Mudanças", casa: 9, significador: "Mercúrio", faseIdeal: "crescente" },
    saude: { label: "Saúde, Cirurgia & Encerramentos", casa: 6, significador: "Marte", faseIdeal: "minguante" }
};

const EXALTACOES = { 0: "Sol", 1: "Lua", 3: "Júpiter", 5: "Mercúrio", 6: "Saturno", 9: "Marte", 11: "Vênus" };
const QUEDAS = { 6: "Sol", 7: "Lua", 9: "Júpiter", 11: "Mercúrio", 0: "Saturno", 3: "Marte", 5: "Vênus" };
const EXILIOS = { 6: "Marte", 7: "Vênus", 8: "Mercúrio", 9: "Lua", 10: "Sol", 11: "Mercúrio", 0: "Vênus", 1: "Marte", 2: "Júpiter", 3: "Saturno", 4: "Saturno", 5: "Júpiter" };

const CORRESPONDENCIAS_AL_MUNASABAT = {
    Saturno: { arabe: "Zuḥal", anjo: "Kasfiyāʾīl", dia: "Sábado", ordem: "3×3", constante: 15, somaTotal: 45, metal: "Chumbo (al-Raṣāṣ)", pedra: "Ônix / Obsidiana", cor: "Preto e índigo profundo", incenso: "Mirra e benjoim" },
    Júpiter: { arabe: "al-Mushtarī", anjo: "Ṣarfiyāʾīl", dia: "Quinta-feira", ordem: "4×4", constante: 34, somaTotal: 136, metal: "Estanho (al-Qaṣdīr)", pedra: "Safira / Ametista", cor: "Azul-real e púrpura", incenso: "Açafrão, cedro e aloés" },
    Marte: { arabe: "al-Mirrīkh", anjo: "Samsamāʾīl", dia: "Terça-feira", ordem: "5×5", constante: 65, somaTotal: 325, metal: "Ferro (al-Ḥadīd)", pedra: "Jaspe vermelho / Rubi", cor: "Vermelho rubi", incenso: "Sangue-de-dragão e pimenta" },
    Sol: { arabe: "al-Shams", anjo: "Rūqiyāʾīl", dia: "Domingo", ordem: "6×6", constante: 111, somaTotal: 666, metal: "Ouro (al-Dhahab)", pedra: "Topázio / Citrino / Rubi", cor: "Dourado e amarelo-real", incenso: "Olíbano (incenso macho) e canela" },
    Vênus: { arabe: "al-Zuhrah", anjo: "ʿAnyāʾīl", dia: "Sexta-feira", ordem: "7×7", constante: 175, somaTotal: 1225, metal: "Cobre (al-Nuḥās)", pedra: "Esmeralda / Lápis-lazúli", cor: "Verde-esmeralda e rosa", incenso: "Rosa, mirto e sândalo vermelho" },
    Mercúrio: { arabe: "ʿUṭārid", anjo: "Mīkāʾīl", dia: "Quarta-feira", ordem: "8×8", constante: 260, somaTotal: 2080, metal: "Ligas de prata / azougue", pedra: "Ágata / Opala", cor: "Azul-esverdeado mesclado", incenso: "Mástique e lavanda" },
    Lua: { arabe: "al-Qamar", anjo: "Jibrāʾīl", dia: "Segunda-feira", ordem: "9×9", constante: 369, somaTotal: 3321, metal: "Prata (al-Fiḍḍa)", pedra: "Pedra-da-lua / Cristal", cor: "Branco perolado e prata", incenso: "Cânfora e jasmim" }
};

const MANSIONS_SAD = [
    [1, "al-Sharaṭān", "Viagens, inícios rápidos e coragem"],
    [2, "al-Buṭayn", "Tesouros, agricultura e firmeza"],
    [3, "al-Thurayyā", "Comércio, viagens marítimas e artes"],
    [4, "al-Dabarān", "Construções sólidas e disciplina (evitar conflitos)"],
    [5, "al-Haqʿa", "Estudos, ensino e viagens seguras"],
    [6, "al-Hanʿa", "Amor, união, amizade e concórdia"],
    [7, "al-Dhirāʿ", "Ganhos, comércio e favor de autoridades"],
    [8, "al-Nathra", "Vitória, proteção em viagens e harmonia familiar"],
    [9, "al-Ṭarf", "Cautela e recolhimento (desfavorável a inícios)"],
    [10, "al-Jabha", "Saúde, fortalecimento de vínculos e construções"],
    [11, "al-Zubra", "Comércio, prosperidade e respeito público"],
    [12, "al-Ṣarfa", "Colheitas, trabalho persistente e alianças"],
    [13, "al-ʿAwwāʾ", "Amor, diplomacia, negócios e viagens"],
    [14, "al-Simāk", "Amizade, reconciliação e favor de autoridades"],
    [15, "al-Ghafr", "Acordos diplomáticos, estudos e finanças"],
    [16, "al-Zubānā", "Revisão e proteção (evitar grandes riscos)"],
    [17, "al-Iklīl", "Proteção de bens, estabilidade e amizades fiéis"],
    [18, "al-Qalb", "Defesa estratégica e foco (evitar disputas afetivas)"],
    [19, "al-Shawla", "Viagens, resolução de pendências e coragem"],
    [20, "al-Naʿāʾim", "Reuniões, alianças sociais e viagens rápidas"],
    [21, "al-Balda", "Construções, imóveis, estudos e prosperidade"],
    [22, "Saʿd al-Dhābiḥ", "Saúde, recuperação e libertação de entraves"],
    [23, "Saʿd Bulaʿ", "Cura, tratamento médico e renovação"],
    [24, "Saʿd al-Suʿūd", "Máxima fortuna em casamento, negócios e honras"],
    [25, "Saʿd al-Akhbiya", "Proteção do lar, estudos secretos e estabilidade"],
    [26, "al-Fargh al-Awwal", "União afetiva, saúde e sucesso comercial"],
    [27, "al-Fargh al-Thānī", "Comércio, finanças, cura e expansão"],
    [28, "Baṭn al-Ḥūt", "Casamento, lucros, viagens e proteção espiritual"]
];

function getHouseSI(ascLon, lon) {
    return ((Math.floor(norm360(lon) / 30) - Math.floor(norm360(ascLon) / 30) + 12) % 12) + 1;
}

function toLocalParts(dateObj, fusoStr = "-03:00") {
    const m = String(fusoStr || "-03:00").match(/^([+-])(\d{2}):(\d{2})$/);
    const offMin = m ? (m[1] === "+" ? 1 : -1) * (Number(m[2]) * 60 + Number(m[3])) : -180;
    const localMs = dateObj.getTime() + offMin * 60000;
    const d = new Date(localMs);
    const pad = (n) => String(n).padStart(2, "0");
    return {
        dataNascimento: `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`,
        horaNascimento: `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`
    };
}

function getMomentChart(dateUtc, mapa) {
    const parts = toLocalParts(dateUtc, mapa.fusoHorario);
    const raw = calculateChartPositions({
        ...mapa,
        dataNascimento: parts.dataNascimento,
        horaNascimento: parts.horaNascimento
    });
    const ph = calcPlanetaryHours(dateUtc, mapa.latitude, mapa.longitude, mapa.fusoHorario);
    return { raw, ph, parts };
}

/* Auditoria da Lua: Void of Course, Via Combusta (com exceção Spica), Combustão/Cazimi, Fase e Mansão */
function evaluateElectionMoon(raw, objetivoCfg) {
    const luaLon = raw.planets.Lua.lon;
    const solLon = raw.planets.Sol.lon;
    const verdes = [], amarelos = [], vermelhos = [];
    let score = 50;

    // 1. Via Combusta (195° a 225° — exceção Spica ~203.85°)
    const inViaCombusta = luaLon >= 195 && luaLon <= 225;
    const nearSpica = angularDiff(luaLon, 203.85) <= 1.5;
    if (inViaCombusta && !nearSpica) {
        score -= 30;
        vermelhos.push("Lua na Via Combusta (15° Libra a 15° Escorpião) — instabilidade e imprevistos.");
    } else if (nearSpica) {
        score += 15;
        verdes.push("Lua em conjunção protetora com Spica (~23°50' Libra), anulando a Via Combusta.");
    }

    // 2. Fase e Combustão/Cazimi
    const elong = norm360(luaLon - solLon);
    const crescente = elong > 0 && elong < 180;
    const distSol = angularDiff(luaLon, solLon);
    if (distSol <= 0.28) {
        score += 20;
        verdes.push("Lua em Cazimi (coração do Sol) — momento raríssimo de fortalecimento.");
    } else if (distSol <= 12.0) {
        score -= 25;
        vermelhos.push(`Lua Combusta / Nova (${distSol.toFixed(1)}° do Sol) — reduz a força inicial.`);
    } else if (Math.abs(distSol - 180) <= 5.0 && objetivoCfg?.faseIdeal === "crescente") {
        score -= 10;
        amarelos.push("Lua Cheia exata — melhor para culminações do que para inícios discretos.");
    } else if ((objetivoCfg?.faseIdeal === "crescente" && crescente) || (objetivoCfg?.faseIdeal === "minguante" && !crescente)) {
        score += 12;
        verdes.push(`Fase Lunar ${crescente ? "Crescente" : "Minguante"} alinhada ao objetivo.`);
    } else {
        amarelos.push(`Lua ${crescente ? "Crescente" : "Minguante"} (o objetivo costuma preferir fase ${objetivoCfg?.faseIdeal || "crescente"}).`);
    }

    // 3. Void of Course (próximo aspecto aplicativo antes de sair do signo)
    const grausRestantes = 30 - (luaLon % 30);
    const apps = [];
    for (const [pNome, pObj] of Object.entries(raw.planets)) {
        if (pNome === "Lua") continue;
        for (const ang of [0, 60, 90, 120, 180]) {
            const alvos = ang === 0 || ang === 180 ? [norm360(pObj.lon + ang)] : [norm360(pObj.lon + ang), norm360(pObj.lon - ang)];
            for (const alvo of alvos) {
                const distFrente = norm360(alvo - luaLon);
                if (distFrente > 0.05 && distFrente <= grausRestantes) {
                    const horas = Number(((distFrente / 13.0) * 24).toFixed(1));
                    apps.push({ planeta: pNome, angulo: ang, dist: Number(distFrente.toFixed(2)), horas });
                }
            }
        }
    }
    apps.sort((a, b) => a.dist - b.dist);

    const voidOfCourse = apps.length === 0;
    if (voidOfCourse) {
        score -= 35;
        vermelhos.push("Lua Fora de Curso (Void of Course) — na tradição, 'nada resultará do assunto'.");
    } else {
        const prox = apps[0];
        if (["Júpiter", "Vênus"].includes(prox.planeta) && [0, 60, 120].includes(prox.angulo)) {
            score += 20;
            verdes.push(`Próximo aspecto lunar harmônico com ${prox.planeta} (${prox.angulo}° em ~${prox.horas}h).`);
        } else if (["Saturno", "Marte"].includes(prox.planeta) && [0, 90, 180].includes(prox.angulo)) {
            score -= 18;
            vermelhos.push(`Próximo aspecto lunar tenso com ${prox.planeta} (${prox.angulo}° em ~${prox.horas}h).`);
        } else {
            verdes.push(`Lua em curso, aplicando ${prox.angulo}° a ${prox.planeta} em ~${prox.horas}h.`);
        }
    }

    const mansaoIdx = Math.floor(luaLon / (360 / 28));
    const mansao = MANSIONS_SAD[mansaoIdx] || MANSIONS_SAD[0];

    return {
        scoreLua: Math.max(0, Math.min(100, score)),
        fase: crescente ? "Crescente" : "Minguante",
        voidOfCourse,
        inViaCombusta: inViaCombusta && !nearSpica,
        mansao: { numero: mansao[0], nome: mansao[1], sad: mansao[2] },
        proximoAspecto: apps[0] || null,
        verdes, amarelos, vermelhos
    };
}

/* ==========================================================================
   PARTE 1: AUDITORIA COMPLETA DE ELEIÇÃO (10 REGRAS DE SAHL IBN BISHR)
   ========================================================================== */
function auditElectionMoment(dateUtc, mapa, calculoNatal, { objetivo = "negocios", cruzarNatal = true } = {}) {
    const cfg = OBJECTIVES_CONFIG[objetivo] || OBJECTIVES_CONFIG.negocios;
    const { raw, ph, parts } = getMomentChart(dateUtc, mapa);
    const ascLon = raw.angles.asc;
    const ascSignIdx = Math.floor(ascLon / 30);
    const regAscNome = SIGNS[ascSignIdx].regente;
    const regAsc = raw.planets[regAscNome];
    const sigNat = raw.planets[cfg.significador];
    const regCasaAssuntoNome = SIGNS[(ascSignIdx + cfg.casa - 1) % 12].regente;
    const regCasaAssunto = raw.planets[regCasaAssuntoNome];

    const luaInfo = evaluateElectionMoon(raw, cfg);
    const verdes = [...luaInfo.verdes];
    const amarelos = [...luaInfo.amarelos];
    const vermelhos = [...luaInfo.vermelhos];
    let score = Math.round(luaInfo.scoreLua * 0.45);

    // Regra 2: Força do Ascendente e seu Regente
    const distRegAscSol = regAscNome === "Sol" ? 99 : angularDiff(regAsc.lon, raw.planets.Sol.lon);
    const regAscSig = Math.floor(regAsc.lon / 30);
    const regAscDeb = QUEDAS[regAscSig] === regAscNome || EXILIOS[regAscSig] === regAscNome;
    if (regAsc.retrograde || (distRegAscSol <= 8.5 && distRegAscSol > 0.28) || regAscDeb) {
        score -= 15;
        vermelhos.push(`Regente do ASC (${regAscNome}) enfraquecido (${regAsc.retrograde ? "retrógrado" : regAscDeb ? "queda/exílio" : "combusto"}).`);
    } else {
        score += 15;
        verdes.push(`Regente do ASC (${regAscNome}) direto e livre de debilidade maior.`);
    }

    // Regra 3: Significador Natural angular/sucedente e dignificado
    const casaSig = getHouseSI(ascLon, sigNat.lon);
    if ([1, 10, 7, 4, 11, 5, 2].includes(casaSig)) {
        score += 12;
        verdes.push(`Significador natural (${cfg.significador}) bem colocado na Casa ${casaSig}.`);
    } else {
        amarelos.push(`Significador natural (${cfg.significador}) na Casa ${casaSig} (cadente/inativa).`);
    }

    // Regra 4: Limpeza dos Ângulos (Marte, Saturno e Nodo Sul fora de 1/4/7/10)
    const angulosSujos = [];
    for (const malNome of ["Marte", "Saturno"]) {
        if (malNome === cfg.significador) continue;
        const cMal = getHouseSI(ascLon, raw.planets[malNome].lon);
        if ([1, 4, 7, 10].includes(cMal)) angulosSujos.push(`${malNome} na Casa ${cMal}`);
    }
    const cNs = getHouseSI(ascLon, raw.nodes.south);
    if ([1, 4, 7, 10].includes(cNs)) angulosSujos.push(`Nodo Sul na Casa ${cNs}`);
    if (angulosSujos.length) {
        score -= 14;
        vermelhos.push(`Ângulos afligidos: ${angulosSujos.join(", ")}.`);
    } else {
        score += 12;
        verdes.push("Os 4 ângulos estão livres de Marte, Saturno e Nodo Sul.");
    }

    // Regra 5: Diálogo entre Regente do ASC e Regente da Casa do Assunto
    const diffSenhores = angularDiff(regAsc.lon, regCasaAssunto.lon);
    const harmSenhores = [0, 60, 120].some((a) => Math.abs(diffSenhores - a) <= 5.0);
    if (regAscNome === regCasaAssuntoNome || harmSenhores) {
        score += 10;
        verdes.push(`Diálogo favorável entre Regente do ASC (${regAscNome}) e Regente da Casa ${cfg.casa} (${regCasaAssuntoNome}).`);
    }

    // Regra 6: Sincronia com o Mapa Natal (Radix)
    if (cruzarNatal && calculoNatal) {
        const casaAscNoNatal = getHouseSI(calculoNatal.angulos.asc.lon, ascLon);
        if ([6, 8, 12].includes(casaAscNoNatal)) {
            score -= 18;
            vermelhos.push(`Ascendente da Eleição cai na Casa ${casaAscNoNatal} do seu Mapa Natal (evitar 6/8/12).`);
        } else {
            score += 10;
            verdes.push(`Ascendente da Eleição ativa a Casa ${casaAscNoNatal} do seu Mapa Natal.`);
        }
        for (const malN of ["Saturno", "Marte"]) {
            if (angularDiff(ascLon, calculoNatal.planetas[malN].lon) <= 3.0) {
                score -= 12;
                vermelhos.push(`Ascendente da Eleição coincide com ${malN} natal.`);
            }
        }
        for (const benN of ["Júpiter", "Vênus"]) {
            if (angularDiff(ascLon, calculoNatal.planetas[benN].lon) <= 4.0) {
                score += 10;
                verdes.push(`Ascendente da Eleição em conjunção a ${benN} natal!`);
            }
        }
    }

    // Regra 7: Concordância da Hora Planetária
    const horaReg = ph.currentHour.planeta;
    if (horaReg === cfg.significador || ["Júpiter", "Vênus"].includes(horaReg)) {
        score += 10;
        verdes.push(`Hora Planetária favorável de ${horaReg} (${ph.currentHour.inicio}–${ph.currentHour.fim}).`);
    } else {
        amarelos.push(`Hora Planetária atual pertence a ${horaReg} (${ph.currentHour.inicio}–${ph.currentHour.fim}).`);
    }

    score = Math.max(0, Math.min(100, score));
    const statusGeral = vermelhos.length === 0 && score >= 70
        ? "Excelente (Aprovada)"
        : vermelhos.length <= 1 && score >= 50
            ? "Aceitável (Com Ressalvas)"
            : "Desaconselhada";

    return {
        dataIso: dateUtc.toISOString(),
        dataLocal: `${parts.dataNascimento} ${parts.horaNascimento.slice(0, 5)}`,
        objetivo: cfg.label,
        score,
        statusGeral,
        ascFormatado: decomposeLon(ascLon).formatado,
        mcFormatado: decomposeLon(raw.angles.mc).formatado,
        horaPlanetaria: {
            regenteDia: ph.regenteDia,
            regenteHora: horaReg,
            intervalo: `${ph.currentHour.inicio}–${ph.currentHour.fim}`
        },
        lua: luaInfo,
        semaforo: { verdes, amarelos, vermelhos }
    };
}

function searchTopElectionsExtra(mapa, calculoNatal, { objetivo = "negocios", dias = 15, cruzarNatal = true, dataInicio = null } = {}) {
    const start = dataInicio ? new Date(`${dataInicio}T08:00:00Z`) : new Date();
    const totalDias = Math.max(1, Math.min(30, Number(dias) || 15));
    const resultados = [];

    // Varre de 2 em 2 horas ao longo do período
    for (let h = 0; h < totalDias * 24; h += 2) {
        const dt = new Date(start.getTime() + h * 3600000);
        const ev = auditElectionMoment(dt, mapa, calculoNatal, { objetivo, cruzarNatal });
        if (ev.score >= 55 && ev.semaforo.vermelhos.length <= 1) {
            resultados.push(ev);
        }
    }

    resultados.sort((a, b) => b.score - a.score || a.semaforo.vermelhos.length - b.semaforo.vermelhos.length);
    // Evita resultados no mesmo intervalo de 6h
    const top10 = [];
    for (const r of resultados) {
        const ms = new Date(r.dataIso).getTime();
        if (!top10.some((x) => Math.abs(new Date(x.dataIso).getTime() - ms) < 6 * 3600000)) {
            top10.push(r);
        }
        if (top10.length >= 10) break;
    }
    return top10;
}

/* ==========================================================================
   PARTE 2: VALIDADOR RÍGIDO DE TALISMÃS (PICATRIX / AGRIPPA — 3 MODOS)
   ========================================================================== */
function validatePlanetaryTalismanMoment(dateUtc, mapa, planetaAlvo = "Vênus") {
    const { raw, ph, parts } = getMomentChart(dateUtc, mapa);
    const pObj = raw.planets[planetaAlvo];
    const ascLon = raw.angles.asc;
    const sigIdx = Math.floor(pObj.lon / 30);
    const casaAlvo = getHouseSI(ascLon, pObj.lon);
    const distSol = planetaAlvo === "Sol" ? 99 : angularDiff(pObj.lon, raw.planets.Sol.lon);
    const luaInfo = evaluateElectionMoon(raw, { faseIdeal: "crescente" });

    const impedimentos = [];
    const pontosFortes = [];
    let score = 0;

    // 1. Movimento Direto
    if (pObj.retrograde && !["Sol", "Lua"].includes(planetaAlvo)) {
        impedimentos.push(`${planetaAlvo} está Retrógrado (proibido para talismãs).`);
    } else {
        score += 15;
        pontosFortes.push(`${planetaAlvo} em movimento direto.`);
    }

    // 2. Combustão / Cazimi
    if (planetaAlvo !== "Sol") {
        if (distSol <= 0.28) {
            score += 25;
            pontosFortes.push(`${planetaAlvo} em CAZIMI (coração do Sol) — força máxima!`);
        } else if (distSol < 15.0) {
            impedimentos.push(`${planetaAlvo} está Combusto ou Sob os Raios (${distSol.toFixed(1)}° do Sol).`);
        } else {
            score += 10;
            pontosFortes.push(`${planetaAlvo} livre dos raios solares (${distSol.toFixed(1)}°).`);
        }
    } else {
        score += 10;
    }

    // 3. Dignidade Essencial
    const r = getDignityRulersAt(pObj.lon, raw.isDiurnal);
    const inDomOrExalt = r.domicilio === planetaAlvo || r.exaltacao === planetaAlvo;
    const inTripTerm = r.triplicidade === planetaAlvo || r.termo === planetaAlvo;
    if (QUEDAS[sigIdx] === planetaAlvo || EXILIOS[sigIdx] === planetaAlvo) {
        impedimentos.push(`${planetaAlvo} debilitado em ${SIGNS[sigIdx].nome} (Queda ou Exílio).`);
    } else if (inDomOrExalt) {
        score += 25;
        pontosFortes.push(`${planetaAlvo} em Domicílio ou Exaltação em ${SIGNS[sigIdx].nome}.`);
    } else if (inTripTerm) {
        score += 15;
        pontosFortes.push(`${planetaAlvo} com dignidade menor (Triplicidade/Termo) em ${SIGNS[sigIdx].nome}.`);
    } else {
        impedimentos.push(`${planetaAlvo} peregrino em ${SIGNS[sigIdx].nome} (Picatrix exige dignidade essencial).`);
    }

    // 4. Posição Angular (Casa 1 ou 10)
    if ([1, 10].includes(casaAlvo)) {
        score += 25;
        pontosFortes.push(`${planetaAlvo} angular na Casa ${casaAlvo} (subindo ou culminando).`);
    } else if ([11, 5, 7, 4].includes(casaAlvo)) {
        score += 10;
        pontosFortes.push(`${planetaAlvo} na Casa ${casaAlvo} (aceitável, inferior às Casas 1 e 10).`);
    } else {
        impedimentos.push(`${planetaAlvo} na Casa ${casaAlvo} (cadente/inativa para talismãs).`);
    }

    // 5. Hora Planetária Correspondente
    if (ph.currentHour.planeta === planetaAlvo) {
        score += 20;
        pontosFortes.push(`Hora Planetária exata de ${planetaAlvo} (${ph.currentHour.inicio}–${ph.currentHour.fim}).`);
    } else {
        impedimentos.push(`Hora atual pertence a ${ph.currentHour.planeta}, não a ${planetaAlvo}.`);
    }

    // 6. Lua livre de VoC e em aspecto harmônico ao planeta alvo
    if (luaInfo.voidOfCourse) impedimentos.push("Lua Fora de Curso no momento escolhido.");
    const dLuaAlvo = angularDiff(raw.planets.Lua.lon, pObj.lon);
    if (planetaAlvo !== "Lua" && [0, 60, 120].some((a) => Math.abs(dLuaAlvo - a) <= 4.0)) {
        score += 15;
        pontosFortes.push(`Lua em aspecto harmônico com ${planetaAlvo}.`);
    }

    const aprovado = impedimentos.length === 0 && score >= 70;
    return {
        aprovadoTalisma: aprovado,
        scoreTalismanico: impedimentos.length === 0 ? Math.min(100, score) : Math.min(40, score),
        planeta: planetaAlvo,
        dataLocal: `${parts.dataNascimento} ${parts.horaNascimento.slice(0, 5)}`,
        posicao: `${decomposeLon(pObj.lon).formatado} (Casa ${casaAlvo})`,
        horaPlanetaria: `${ph.currentHour.planeta} (${ph.currentHour.inicio}–${ph.currentHour.fim})`,
        pontosFortes,
        impedimentosFatais: impedimentos,
        correspondencias: CORRESPONDENCIAS_AL_MUNASABAT[planetaAlvo] || {},
        kamea: KAMEAS?.[planetaAlvo] || null
    };
}

function searchMansionTalismanWindows(mapa, mansaoNum = 6, dias = 28) {
    const targetNum = Math.max(1, Math.min(28, Number(mansaoNum) || 6));
    const start = new Date();
    const janelas = [];

    for (let h = 0; h < Math.min(30, dias) * 24; h += 2) {
        const dt = new Date(start.getTime() + h * 3600000);
        const { raw, ph, parts } = getMomentChart(dt, mapa);
        const luaLon = raw.planets.Lua.lon;
        const mNum = Math.floor(luaLon / (360 / 28)) + 1;
        if (mNum !== targetNum) continue;

        const casaLua = getHouseSI(raw.angles.asc, luaLon);
        if (![1, 10, 11, 5].includes(casaLua)) continue;

        const tensoMal = ["Marte", "Saturno"].some((mN) => {
            const d = angularDiff(luaLon, raw.planets[mN].lon);
            return [0, 90, 180].some((a) => Math.abs(d - a) <= 4.0);
        });
        if (tensoMal) continue;

        const infoM = MANSIONS_SAD[targetNum - 1];
        janelas.push({
            dataIso: dt.toISOString(),
            dataLocal: `${parts.dataNascimento} ${parts.horaNascimento.slice(0, 5)}`,
            mansao: `#${infoM[0]} ${infoM[1]}`,
            proposito: infoM[2],
            posicaoLua: `${decomposeLon(luaLon).formatado} (Casa ${casaLua})`,
            horaRegente: `${ph.currentHour.planeta} (${ph.currentHour.inicio}–${ph.currentHour.fim})`
        });
        if (janelas.length >= 6) break;
    }
    return janelas;
}

function getTalismanRitualSheet(planeta = "Vênus") {
    const p = CORRESPONDENCIAS_AL_MUNASABAT[planeta] ? planeta : "Vênus";
    return {
        planeta: p,
        correspondencias: CORRESPONDENCIAS_AL_MUNASABAT[p],
        kamea: KAMEAS?.[p] || null,
        estrelasBehenianas: BEHENIAN_STARS || [],
        mansoes: MANSIONS_SAD.map(([n, nome, sad]) => ({ numero: n, nome, sad }))
    };
}

module.exports = {
    OBJECTIVES_CONFIG,
    auditElectionMoment,
    searchTopElectionsExtra,
    validatePlanetaryTalismanMoment,
    searchMansionTalismanWindows,
    getTalismanRitualSheet
};