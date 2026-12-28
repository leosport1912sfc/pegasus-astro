const { norm360 } = require("./ephemeris");

const SIGNS = [
    { nome: "Áries", arabe: "al-Ḥamal", regente: "Marte", elemento: "Fogo", qualidades: ["quente", "seco"] },
    { nome: "Touro", arabe: "al-Thawr", regente: "Vênus", elemento: "Terra", qualidades: ["frio", "seco"] },
    { nome: "Gêmeos", arabe: "al-Jawzāʾ", regente: "Mercúrio", elemento: "Ar", qualidades: ["quente", "umido"] },
    { nome: "Câncer", arabe: "al-Saraṭān", regente: "Lua", elemento: "Água", qualidades: ["frio", "umido"] },
    { nome: "Leão", arabe: "al-Asad", regente: "Sol", elemento: "Fogo", qualidades: ["quente", "seco"] },
    { nome: "Virgem", arabe: "al-Sunbula", regente: "Mercúrio", elemento: "Terra", qualidades: ["frio", "seco"] },
    { nome: "Libra", arabe: "al-Mīzān", regente: "Vênus", elemento: "Ar", qualidades: ["quente", "umido"] },
    { nome: "Escorpião", arabe: "al-ʿAqrab", regente: "Marte", elemento: "Água", qualidades: ["frio", "umido"] },
    { nome: "Sagitário", arabe: "al-Qaws", regente: "Júpiter", elemento: "Fogo", qualidades: ["quente", "seco"] },
    { nome: "Capricórnio", arabe: "al-Jady", regente: "Saturno", elemento: "Terra", qualidades: ["frio", "seco"] },
    { nome: "Aquário", arabe: "al-Dalw", regente: "Saturno", elemento: "Ar", qualidades: ["quente", "umido"] },
    { nome: "Peixes", arabe: "al-Ḥūt", regente: "Júpiter", elemento: "Água", qualidades: ["frio", "umido"] }
];

const EXALTATION = {
    Sol: { sign: 0, deg: 19 },
    Lua: { sign: 1, deg: 3 },
    Mercúrio: { sign: 5, deg: 15 },
    Vênus: { sign: 11, deg: 27 },
    Marte: { sign: 9, deg: 28 },
    Júpiter: { sign: 3, deg: 15 },
    Saturno: { sign: 6, deg: 21 }
};

/* Triplicidades de Doroteu / Abū Maʿshar / Al-Bīrūnī */
const TRIPLICITY = {
    Fogo: { day: "Sol", night: "Júpiter", part: "Saturno" },
    Terra: { day: "Vênus", night: "Lua", part: "Marte" },
    Ar: { day: "Saturno", night: "Mercúrio", part: "Júpiter" },
    Água: { day: "Vênus", night: "Marte", part: "Lua" }
};

const EGYPTIAN_TERMS = [
    [[6, "Júpiter"], [12, "Vênus"], [20, "Mercúrio"], [25, "Marte"], [30, "Saturno"]],
    [[8, "Vênus"], [14, "Mercúrio"], [22, "Júpiter"], [27, "Saturno"], [30, "Marte"]],
    [[6, "Mercúrio"], [12, "Júpiter"], [17, "Vênus"], [24, "Marte"], [30, "Saturno"]],
    [[7, "Marte"], [13, "Vênus"], [19, "Mercúrio"], [26, "Júpiter"], [30, "Saturno"]],
    [[6, "Júpiter"], [11, "Vênus"], [18, "Saturno"], [24, "Mercúrio"], [30, "Marte"]],
    [[7, "Mercúrio"], [17, "Vênus"], [21, "Júpiter"], [28, "Marte"], [30, "Saturno"]],
    [[6, "Saturno"], [14, "Mercúrio"], [21, "Júpiter"], [28, "Vênus"], [30, "Marte"]],
    [[7, "Marte"], [11, "Vênus"], [19, "Mercúrio"], [24, "Júpiter"], [30, "Saturno"]],
    [[12, "Júpiter"], [17, "Vênus"], [21, "Mercúrio"], [26, "Saturno"], [30, "Marte"]],
    [[7, "Mercúrio"], [14, "Júpiter"], [22, "Vênus"], [26, "Saturno"], [30, "Marte"]],
    [[7, "Mercúrio"], [13, "Vênus"], [20, "Júpiter"], [25, "Marte"], [30, "Saturno"]],
    [[12, "Vênus"], [16, "Júpiter"], [19, "Mercúrio"], [28, "Marte"], [30, "Saturno"]]
];

const CHALDEAN_FACES = [
    ["Marte", "Sol", "Vênus"],
    ["Mercúrio", "Lua", "Saturno"],
    ["Júpiter", "Marte", "Sol"],
    ["Vênus", "Mercúrio", "Lua"],
    ["Saturno", "Júpiter", "Marte"],
    ["Sol", "Vênus", "Mercúrio"],
    ["Lua", "Saturno", "Júpiter"],
    ["Marte", "Sol", "Vênus"],
    ["Mercúrio", "Lua", "Saturno"],
    ["Júpiter", "Marte", "Sol"],
    ["Vênus", "Mercúrio", "Lua"],
    ["Saturno", "Júpiter", "Marte"]
];

const PLANETARY_JOYS = {
    Mercúrio: 1, Lua: 3, Vênus: 5, Marte: 6, Sol: 9, Júpiter: 11, Saturno: 12
};

const PITTED_DEGREES = [
    [6, 11, 17, 23, 29], [5, 12, 18, 24, 25, 26], [2, 12, 17, 26, 30],
    [12, 17, 23, 26, 30], [6, 13, 15, 22, 23, 28], [8, 13, 16, 21, 25],
    [1, 7, 20, 30], [9, 10, 17, 22, 23, 27], [7, 12, 15, 24, 27, 30],
    [2, 12, 17, 22, 24, 25], [4, 13, 17, 20, 29], [4, 15, 24, 29]
];

const LUNAR_MANSIONS = [
    ["al-Sharaṭān", "Mista"], ["al-Buṭayn", "Neutra"], ["al-Thurayyā", "Saʿd"], ["al-Dabarān", "Naḥs"],
    ["al-Haqʿa", "Saʿd"], ["al-Hanʿa", "Saʿd"], ["al-Dhirāʿ", "Saʿd"], ["al-Nathra", "Saʿd"],
    ["al-Ṭarf", "Naḥs"], ["al-Jabha", "Saʿd"], ["al-Zubra", "Saʿd"], ["al-Ṣarfa", "Saʿd"],
    ["al-ʿAwwāʾ", "Saʿd"], ["al-Simāk", "Saʿd"], ["al-Ghafr", "Mista"], ["al-Zubānā", "Naḥs"],
    ["al-Iklīl", "Mista"], ["al-Qalb", "Naḥs"], ["al-Shawla", "Saʿd"], ["al-Naʿāʾim", "Saʿd"],
    ["al-Balda", "Saʿd"], ["Saʿd al-Dhābiḥ", "Saʿd"], ["Saʿd Bulaʿ", "Mista"], ["Saʿd al-Suʿūd", "Saʿd"],
    ["Saʿd al-Akhbiya", "Saʿd"], ["al-Fargh al-Awwal", "Mista"], ["al-Fargh al-Thānī", "Saʿd"], ["Baṭn al-Ḥūt", "Saʿd"]
];

const PLANET_NATURE = {
    Sol: ["quente", "seco"], Lua: ["frio", "umido"], Mercúrio: ["frio", "seco"],
    Vênus: ["frio", "umido"], Marte: ["quente", "seco"], Júpiter: ["quente", "umido"], Saturno: ["frio", "seco"]
};

/* Fichas tradicionais de Honra ao Almuten (al-ʿIlāj — Ghāyat al-Ḥakīm & Al-Bīrūnī) */
const ALMUTEN_HONOR_PROFILES = {
    Sol: {
        arabe: "al-Shams", anjo: "Rūqiyāʾīl", diaSemana: "Domingo",
        metal: "Ouro (al-Dhahab)", pedra: "Rubi ou diamante", cor: "Dourado e amarelo-real",
        incenso: "Olíbano puro e açafrão", erva: "Louro e açafrão",
        estrelasAfins: "Regulus (Coração do Leão) · Betelgeuse",
        honra: "Honre al-Shams pela retidão pública, generosidade serena, transparência nas decisões e cultivo de propósitos elevados durante o amanhecer e as horas do Sol.",
        moderacao: "Modere o orgulho rígido, a necessidade de controle absoluto e o desgaste por excesso de exposição."
    },
    Lua: {
        arabe: "al-Qamar", anjo: "Jibrāʾīl", diaSemana: "Segunda-feira",
        metal: "Prata (al-Fiḍḍa)", pedra: "Pérola ou pedra-da-lua", cor: "Branco perolado e prata",
        incenso: "Cânfora e sândalo branco", erva: "Jasmim, mirto e salgueiro",
        estrelasAfins: "Alcíone (Plêiades) · Sirius",
        honra: "Honre al-Qamar protegendo o ritmo do sono, o equilíbrio do lar, o cuidado com a família e o acompanhamento consciente das fases e mansões lunares.",
        moderacao: "Modere oscilações de humor, apego ao passado e decisões tomadas sob cansaço emocional."
    },
    Mercúrio: {
        arabe: "ʿUṭārid", anjo: "Mīkāʾīl", diaSemana: "Quarta-feira",
        metal: "Ligas prateadas / azougue", pedra: "Ágata ou esmeralda clara", cor: "Azul-esverdeado e tons mesclados",
        incenso: "Mástick e estoraque", erva: "Lavanda, funcho e manjerona",
        estrelasAfins: "Spica · Capella · Prócion",
        honra: "Honre ʿUṭārid pelo estudo metódico, clareza na escrita, cumprimento fiel de contratos, ensino e precisão técnica nas horas de Mercúrio.",
        moderacao: "Modere a dispersão mental, a ansiedade por excesso de informação e a crítica apressada."
    },
    Vênus: {
        arabe: "al-Zuhrah", anjo: "ʿAnyāʾīl", diaSemana: "Sexta-feira",
        metal: "Cobre (al-Nuḥās)", pedra: "Esmeralda ou lápis-lazúli", cor: "Verde-esmeralda e rosa suave",
        incenso: "Rosa, mirto e sândalo vermelho", erva: "Rosa, mirto e verbena",
        estrelasAfins: "Spica · Alphecca · Vega",
        honra: "Honre al-Zuhrah cultivando harmonia nas relações, apreço pelas artes, hospitalidade sincera, diplomacia e gestos de concórdia às sextas-feiras.",
        moderacao: "Modere a indulgência excessiva, a hesitação diante de limites firmes e a busca por aprovação a qualquer custo."
    },
    Marte: {
        arabe: "al-Mirrīkh", anjo: "Samsamāʾīl", diaSemana: "Terça-feira",
        metal: "Ferro (al-Ḥadīd)", pedra: "Rubi ou jaspe vermelho", cor: "Vermelho rubi e carmesim",
        incenso: "Sangue-de-dragão e pimenta", erva: "Arruda, gengibre e absinto",
        estrelasAfins: "Aldebarã · Antares · Regulus",
        honra: "Honre al-Mirrīkh pela coragem disciplinada, exercício físico regular, proteção dos vulneráveis e execução decidida de tarefas exigentes.",
        moderacao: "Modere a impaciência, respostas cortantes no calor do momento e desgastes em disputas sem valor estratégico."
    },
    Júpiter: {
        arabe: "al-Mushtarī", anjo: "Ṣarfiyāʾīl", diaSemana: "Quinta-feira",
        metal: "Estanho (al-Qaṣdīr)", pedra: "Safira ou ametista", cor: "Azul-real e púrpura",
        incenso: "Aloés (ʿŪd), cedro e açafrão", erva: "Sálvia, cravo e açafrão",
        estrelasAfins: "Sírius · Regulus · Arcturus",
        honra: "Honre al-Mushtarī pela justiça, magnanimidade, estudo filosófico, caridade discreta e manutenção da palavra empenhada às quintas-feiras.",
        moderacao: "Modere promessas grandiosas demais, excesso de confiança sem conferência prática e dispersão em projetos simultâneos."
    },
    Saturno: {
        arabe: "Zuḥal", anjo: "Kasfiyāʾīl", diaSemana: "Sábado",
        metal: "Chumbo (al-Raṣāṣ)", pedra: "Ônix ou obsidiana", cor: "Preto profundo e índigo escuro",
        incenso: "Mirra e estoraque negro", erva: "Cipreste, mirra e cominho negro",
        estrelasAfins: "Deneb Algedi · Rigel",
        honra: "Honre Zuḥal pela paciência construtiva, disciplina de longo prazo, respeito aos mais velhos, sobriedade e constância silenciosa aos sábados.",
        moderacao: "Modere o pessimismo, o isolamento excessivo e o rigor severo demais consigo mesmo ou com próximos."
    }
};

/* ==========================================================================
   SISTEMA DE CASAS ALCABITIUS SEMI-ARCO + REGRA CLÁSSICA DOS 5 GRAUS
   Fonte única do Pégasus para força acidental, angularidade real, Hyleg e
   Alcocoden, operando em paralelo a Signos Inteiros (regências e temas).
   ========================================================================== */
const OBLIQ_RAD = 23.4392911 * (Math.PI / 180);
const D2R = Math.PI / 180;
const R2D = 180 / Math.PI;

function eclLonToEq(lonDeg) {
    const lam = norm360(lonDeg) * D2R;
    const ra = norm360(Math.atan2(Math.sin(lam) * Math.cos(OBLIQ_RAD), Math.cos(lam)) * R2D);
    const dec = Math.asin(Math.max(-1, Math.min(1, Math.sin(lam) * Math.sin(OBLIQ_RAD)))) * R2D;
    return { ra, dec };
}

function raToEclLon(raDeg) {
    const r = norm360(raDeg) * D2R;
    return norm360(Math.atan2(Math.sin(r), Math.cos(r) * Math.cos(OBLIQ_RAD)) * R2D);
}

function calcAlcabitiusCusps(ascLon, mcLon, latDeg = 0) {
    const asc = norm360(ascLon);
    const mc = norm360(mcLon);
    const phi = Math.max(-62, Math.min(62, Number(latDeg) || 0)) * D2R;

    const eqAsc = eclLonToEq(asc);
    const eqMc = eclLonToEq(mc);
    const adAsc = Math.asin(Math.max(-0.98, Math.min(0.98, Math.tan(phi) * Math.tan(eqAsc.dec * D2R)))) * R2D;

    const dsaAsc = 90 + adAsc; // Semi-arco diurno do Ascendente (MC -> ASC)
    const nsaAsc = 90 - adAsc; // Semi-arco noturno do Ascendente (ASC -> IC)

    const ra11 = norm360(eqMc.ra + dsaAsc / 3);
    const ra12 = norm360(eqMc.ra + (2 * dsaAsc) / 3);
    const ra2 = norm360(eqAsc.ra + nsaAsc / 3);
    const ra3 = norm360(eqAsc.ra + (2 * nsaAsc) / 3);

    const c1 = asc;
    const c2 = raToEclLon(ra2);
    const c3 = raToEclLon(ra3);
    const c4 = norm360(mc + 180);
    const c5 = norm360(raToEclLon(ra11) + 180);
    const c6 = norm360(raToEclLon(ra12) + 180);
    const c7 = norm360(asc + 180);
    const c8 = norm360(c2 + 180);
    const c9 = norm360(c3 + 180);
    const c10 = mc;
    const c11 = raToEclLon(ra11);
    const c12 = raToEclLon(ra12);

    return { 1: c1, 2: c2, 3: c3, 4: c4, 5: c5, 6: c6, 7: c7, 8: c8, 9: c9, 10: c10, 11: c11, 12: c12 };
}

function getHouseAlcabitius(lon, cusps, fiveDegRule = true) {
    const p = norm360(lon);
    let houseRaw = 1;
    for (let h = 1; h <= 12; h++) {
        const start = cusps[h];
        const end = cusps[(h % 12) + 1];
        const span = norm360(end - start);
        const offset = norm360(p - start);
        if (offset < span) {
            houseRaw = h;
            break;
        }
    }

    const nextH = (houseRaw % 12) + 1;
    const distToNext = norm360(cusps[nextH] - p);
    const promovidaPor5Graus = fiveDegRule && distToNext <= 5.0;
    const casaEfetiva = promovidaPor5Graus ? nextH : houseRaw;

    return {
        casaEfetiva,
        casaBruta: houseRaw,
        promovidaPor5Graus,
        distProximaCuspide: Number(distToNext.toFixed(1))
    };
}

function isAboveHorizon(planetLon, ascLon) {
    const diff = norm360(ascLon - planetLon);
    return diff >= 0 && diff < 180;
}

function decomposeLon(lon) {
    const n = norm360(lon);
    const totalMin = Math.round(n * 60) % (360 * 60);
    const signIndex = Math.floor(totalMin / (30 * 60)) % 12;
    const remMin = totalMin % (30 * 60);
    const deg = Math.floor(remMin / 60);
    const min = remMin % 60;
    const degInSign = n % 30;
    return {
        lon: n,
        signIndex,
        signo: SIGNS[signIndex].nome,
        arabe: SIGNS[signIndex].arabe,
        degInSign,
        ordinalDeg: Math.min(30, Math.floor(degInSign) + 1),
        formatado: `${SIGNS[signIndex].nome} ${String(deg).padStart(2, "0")}°${String(min).padStart(2, "0")}'`
    };
}

function getDignityRulersAt(lon, isDiurnal) {
    const pos = decomposeLon(lon);
    const sign = SIGNS[pos.signIndex];
    const exaltPlanet = Object.keys(EXALTATION).find((p) => EXALTATION[p].sign === pos.signIndex) || null;
    const trip = TRIPLICITY[sign.elemento];
    const term = EGYPTIAN_TERMS[pos.signIndex].find(([limit]) => pos.degInSign < limit)[1];
    const face = CHALDEAN_FACES[pos.signIndex][Math.min(2, Math.floor(pos.degInSign / 10))];

    return {
        domicilio: sign.regente,
        exaltacao: exaltPlanet,
        triplicidade: isDiurnal ? trip.day : trip.night,
        triplicidadeParticipante: trip.part,
        termo: term,
        face
    };
}

function isPlanetDebilitatedInSign(planetName, signIndex) {
    const oppSign = (signIndex + 6) % 12;
    const inExile = SIGNS[oppSign].regente === planetName;
    const inFall = Boolean(EXALTATION[planetName] && (EXALTATION[planetName].sign + 6) % 12 === signIndex);
    return { inExile, inFall, debilitated: inExile || inFall };
}

const PLANET_SPEED_THRESHOLDS = {
    Sol: { stationary: 0, slow: 0.97, fast: 1.005 },
    Lua: { stationary: 0, slow: 12.2, fast: 13.6 },
    Mercúrio: { stationary: 0.12, slow: 0.85, fast: 1.55 },
    Vênus: { stationary: 0.08, slow: 0.75, fast: 1.22 },
    Marte: { stationary: 0.05, slow: 0.35, fast: 0.65 },
    Júpiter: { stationary: 0.015, slow: 0.06, fast: 0.16 },
    Saturno: { stationary: 0.008, slow: 0.03, fast: 0.09 }
};

function classifyPlanetMotion(planetName, speed, lon, sunLon) {
    const v = Number.isFinite(speed) ? speed : 0;
    const absV = Math.abs(v);
    const th = PLANET_SPEED_THRESHOLDS[planetName] || { stationary: 0.02, slow: 0.2, fast: 1.0 };

    let velocidadeStatus = "Médio";
    let velocidadeNota = "ritmo regular";
    if (th.stationary > 0 && absV <= th.stationary) {
        velocidadeStatus = "Estacionário";
        velocidadeNota = "ênfase intensa e marca duradoura no tema";
    } else if (v < 0) {
        velocidadeStatus = "Retrógrado";
        velocidadeNota = "movimento de revisão e amadurecimento interno";
    } else if (absV >= th.fast) {
        velocidadeStatus = "Rápido";
        velocidadeNota = "desenvolvimento ágil e resposta pronta";
    } else if (absV <= th.slow) {
        velocidadeStatus = "Lento";
        velocidadeNota = "amadurecimento gradual e passo cauteloso";
    }

    let faseVisibilidade = "";
    if (planetName !== "Sol") {
        const diffSun = norm360(sunLon - lon);
        const oriental = diffSun > 0 && diffSun < 180;
        faseVisibilidade = oriental ? "Oriental (Matinal)" : "Ocidental (Vespertino)";
    }

    return {
        velocidadeStatus,
        velocidadeNota,
        estacionario: velocidadeStatus === "Estacionário",
        faseVisibilidade
    };
}

/* Doriforia (Doryphory / Escolta Solar e Lunar — Ptolomeu, Vettius Valens, Abū Maʿshar) */
function calcDoryphory(evaluatedPlanets, isDiurnal) {
    const sol = evaluatedPlanets?.Sol;
    const lua = evaluatedPlanets?.Lua;
    if (!sol || !lua) {
        return { escoltaSolar: [], escoltaLunar: [], nivel: "Discreta", resumo: "Sem escolta planetária destacada.", aplicacaoCarreira: "" };
    }

    const escoltaSolar = [];
    const escoltaLunar = [];

    for (const p of Object.values(evaluatedPlanets)) {
        if (p.nome === "Sol" || p.nome === "Lua") continue;
        const combusto = String(p.solarCondition || "").includes("Combusto");
        const casaAlc = p.houseAlcabitius || p.house || 1;
        const boaCasa = [1, 2, 4, 5, 7, 9, 10, 11].includes(casaAlc);
        const dignificado = (p.essentialScore || 0) >= 2;
        const direto = !p.retrograde;

        // Escolta Solar: planeta oriental ao Sol (nasce antes do Sol, entre 15° e 120° antes do Sol)
        const distAntesSol = norm360(sol.lon - p.lon);
        if (distAntesSol >= 15 && distAntesSol <= 120 && !combusto && (boaCasa || dignificado)) {
            const forca = (dignificado ? 2 : 0) + (boaCasa ? 2 : 0) + (direto ? 1 : 0) + (isDiurnal ? 1 : 0) + (distAntesSol <= 60 ? 1 : 0);
            escoltaSolar.push({
                planeta: p.nome,
                posicao: p.formatado,
                casa: p.house,
                casaAlc,
                distancia: Number(distAntesSol.toFixed(1)),
                dignidades: (p.dignidades || []).join(", "),
                qualidade: forca >= 5 ? "Forte" : "Moderada",
                score: forca
            });
        }

        // Escolta Lunar: planeta ocidental à Lua (segue a Lua, entre 5° e 120° após a Lua)
        const distAposLua = norm360(p.lon - lua.lon);
        if (distAposLua >= 5 && distAposLua <= 120 && !combusto && (boaCasa || dignificado)) {
            const forca = (dignificado ? 2 : 0) + (boaCasa ? 2 : 0) + (direto ? 1 : 0) + (!isDiurnal ? 1 : 0) + (distAposLua <= 60 ? 1 : 0);
            escoltaLunar.push({
                planeta: p.nome,
                posicao: p.formatado,
                casa: p.house,
                casaAlc,
                distancia: Number(distAposLua.toFixed(1)),
                dignidades: (p.dignidades || []).join(", "),
                qualidade: forca >= 5 ? "Forte" : "Moderada",
                score: forca
            });
        }
    }

    escoltaSolar.sort((a, b) => b.score - a.score || a.distancia - b.distancia);
    escoltaLunar.sort((a, b) => b.score - a.score || a.distancia - b.distancia);

    const totalFortes = [...escoltaSolar, ...escoltaLunar].filter((x) => x.qualidade === "Forte").length;
    const nivel = totalFortes >= 2 ? "Forte" : (escoltaSolar.length + escoltaLunar.length) >= 2 ? "Moderada" : "Discreta";

    const solTxt = escoltaSolar.length
        ? `Escolta Solar (orientais ao Sol): ${escoltaSolar.slice(0, 3).map((x) => `${x.planeta} (${x.distancia}°, C.${x.casa})`).join(", ")}.`
        : "Sem escolta solar destacada.";
    const luaTxt = escoltaLunar.length
        ? `Escolta Lunar (ocidentais à Lua): ${escoltaLunar.slice(0, 3).map((x) => `${x.planeta} (${x.distancia}°, C.${x.casa})`).join(", ")}.`
        : "Sem escolta lunar destacada.";

    const aplicacaoCarreira = nivel === "Forte"
        ? "Na tradição de Ptolomeu, Valens e Abū Maʿshar, uma Doriforia forte indica proteção de aliados influentes, respaldo institucional e capacidade de ocupar posições de destaque e confiança."
        : nivel === "Moderada"
            ? "A Doriforia moderada sinaliza apoio concreto de colegas, mentores ou parceiros técnicos quando você cultiva constância e boa reputação."
            : "Com Doriforia discreta, o avanço profissional apoia-se sobretudo no mérito técnico próprio, na disciplina diária e na construção gradual de redes.";

    return {
        nivel,
        luminarPrincipal: isDiurnal ? "Sol" : "Lua",
        escoltaSolar: escoltaSolar.slice(0, 4),
        escoltaLunar: escoltaLunar.slice(0, 4),
        resumo: `${solTxt} ${luaTxt} ${aplicacaoCarreira}`,
        aplicacaoCarreira
    };
}

function calcDispositorTree(evaluatedPlanets) {
    const list = Object.values(evaluatedPlanets || {});
    const mapDisp = {};
    for (const p of list) {
        mapDisp[p.nome] = SIGNS[p.signIndex].regente;
    }

    const finais = list.filter((p) => mapDisp[p.nome] === p.nome).map((p) => p.nome);
    const cadeias = [];
    const ciclos = [];
    const ciclosKeys = new Set();

    for (const p of list) {
        const path = [p.nome];
        const visited = new Set([p.nome]);
        let cur = p.nome;
        while (true) {
            const next = mapDisp[cur];
            if (!next) break;
            if (next === cur) {
                break;
            }
            if (visited.has(next)) {
                const startIdx = path.indexOf(next);
                const cycleNodes = path.slice(startIdx);
                const sortedKey = [...cycleNodes].sort().join("_");
                if (!ciclosKeys.has(sortedKey)) {
                    ciclosKeys.add(sortedKey);
                    ciclos.push(cycleNodes);
                }
                path.push(next);
                break;
            }
            path.push(next);
            visited.add(next);
            cur = next;
        }
        const terminaEmFinal = finais.includes(path[path.length - 1]);
        cadeias.push({
            planeta: p.nome,
            dispositorDireto: mapDisp[p.nome],
            caminho: path,
            texto: path.join(" → ") + (terminaEmFinal ? " ★" : "")
        });
    }

    let resumo = "";
    if (finais.length === 1) {
        resumo = `${finais[0]} atua como Dispositor Final único, concentrando a palavra final sobre a cadeia de regências do mapa.`;
    } else if (finais.length > 1) {
        resumo = `${finais.join(" e ")} atuam como Dispositores Finais em seus próprios domicílios, dividindo a liderança estrutural das casas.`;
    } else if (ciclos.length) {
        resumo = `O mapa é sustentado por ${ciclos.length === 1 ? "um ciclo fechado de recepção mútua" : "ciclos fechados de recepção mútua"} (${ciclos.map((c) => c.join(" ⇄ ")).join("; ")}), criando interdependência entre esses setores.`;
    } else {
        resumo = "A cadeia de dispositores distribui a autoridade entre diferentes planetas conforme cada assunto da carta.";
    }

    return { finais, ciclos, cadeias, resumo };
}

function evaluatePlanet(planet, sunLon, ascSignIndex, isDiurnal, alcabitiusCusps = null) {
    const pos = decomposeLon(planet.lon);
    const rulers = getDignityRulersAt(planet.lon, isDiurnal);
    const house = ((pos.signIndex - ascSignIndex + 12) % 12) + 1;
    const alcInfo = alcabitiusCusps
        ? getHouseAlcabitius(planet.lon, alcabitiusCusps, true)
        : { casaEfetiva: house, casaBruta: house, promovidaPor5Graus: false, distProximaCuspide: null };
    const houseAlcabitius = alcInfo.casaEfetiva;

    const dignidades = [];
    let essentialScore = 0;

    if (rulers.domicilio === planet.nome) { dignidades.push("Domicílio (+5)"); essentialScore += 5; }
    if (rulers.exaltacao === planet.nome) { dignidades.push("Exaltação (+4)"); essentialScore += 4; }
    if (rulers.triplicidade === planet.nome) { dignidades.push("Triplicidade (+3)"); essentialScore += 3; }
    else if (rulers.triplicidadeParticipante === planet.nome) { dignidades.push("Triplicidade Part. (+2)"); essentialScore += 2; }
    if (rulers.termo === planet.nome) { dignidades.push("Termo (+2)"); essentialScore += 2; }
    if (rulers.face === planet.nome) { dignidades.push("Face (+1)"); essentialScore += 1; }

    const deb = isPlanetDebilitatedInSign(planet.nome, pos.signIndex);
    if (deb.inExile) { dignidades.push("Exílio (-5)"); essentialScore -= 5; }
    if (deb.inFall) { dignidades.push("Queda (-4)"); essentialScore -= 4; }
    if (dignidades.length === 0) dignidades.push("Peregrino");

    // Força acidental pela casa real em Alcabitius Semi-Arco (com Regra dos 5°)
    let houseScore = [1, 10].includes(houseAlcabitius) ? 8 : [4, 7].includes(houseAlcabitius) ? 6 : [2, 5, 8, 11].includes(houseAlcabitius) ? 3 : -5;
    const inJoy = PLANETARY_JOYS[planet.nome] === house || PLANETARY_JOYS[planet.nome] === houseAlcabitius;
    if (inJoy) {
        if (houseScore < 0) houseScore = 0;
        houseScore += 2;
    }

    /* Condições Solares padronizadas (Al-Bīrūnī / Abū Maʿshar / Guido Bonatti):
       Cazimi ≤ 17' · Combusto ≤ 8°30' (Lua ≤ 12°) · Sob os Raios ≤ 15° (17° para Lua) */
    let solarCondition = "Livre";
    let solarStatus = "livre";
    let inChariotFlag = false;
    if (planet.nome !== "Sol") {
        let dist = Math.abs(planet.lon - sunLon);
        if (dist > 180) dist = 360 - dist;
        const combustLimit = planet.nome === "Lua" ? 12.0 : 8.5;
        const raysLimit = planet.nome === "Lua" ? 17.0 : 15.0;
        const inChariot = rulers.domicilio === planet.nome || rulers.exaltacao === planet.nome;

        if (dist <= 17 / 60) {
            solarCondition = "Cazimi";
            solarStatus = "cazimi";
        } else if (dist <= combustLimit) {
            solarCondition = inChariot ? "Combusto (em sua carruagem)" : "Combusto";
            solarStatus = inChariot ? "chariot" : "combust";
            inChariotFlag = inChariot;
        } else if (dist <= raysLimit) {
            solarCondition = inChariot ? "Sob os raios (em sua carruagem)" : "Sob os raios";
            solarStatus = inChariot ? "chariot" : "under_beams";
            inChariotFlag = inChariot;
        }
    }
    const hasMajorDig = dignidades.some((d) => /Domicílio|Exaltação|Triplicidade/i.test(d));
    const hasMinorDig = !hasMajorDig && dignidades.some((d) => /Termo|Face/i.test(d));

    const pitted = PITTED_DEGREES[pos.signIndex].includes(pos.ordinalDeg);
    const motion = classifyPlanetMotion(planet.nome, planet.speed, planet.lon, sunLon);

    return {
        ...planet,
        ...pos,
        house,
        houseAlcabitius,
        houseAlcabitiusBruta: alcInfo.casaBruta,
        promovidaPor5Graus: alcInfo.promovidaPor5Graus,
        distProximaCuspide: alcInfo.distProximaCuspide,
        houseScore,
        inJoy,
        dignidades,
        essentialScore,
        totalScore: essentialScore + houseScore,
        forcaTotalDetalhe: `Ess. ${essentialScore >= 0 ? `+${essentialScore}` : essentialScore} · Acid. ${houseScore >= 0 ? `+${houseScore}` : houseScore}`,
        dignidadeMenor: hasMinorDig,
        inChariot: inChariotFlag,
        solarStatus,
        solarCondition,
        pitted,
        velocidadeStatus: motion.velocidadeStatus,
        velocidadeNota: motion.velocidadeNota,
        estacionario: motion.estacionario,
        faseVisibilidade: motion.faseVisibilidade,
        duodecima: calcTwelfthPart(planet.lon)
    };
}

function calcTwelfthPart(lon) {
    const pos = decomposeLon(lon);
    const projected = norm360(pos.signIndex * 30 + pos.degInSign * 12);
    const res = decomposeLon(projected);
    return {
        lon: res.lon,
        signIndex: res.signIndex,
        signo: res.signo,
        regente: SIGNS[res.signIndex].regente,
        formatado: res.formatado
    };
}

function calcArabicParts(asc, planets, isDiurnal, options = {}) {
    const ascSignIndex = options.ascSignIndex !== undefined
        ? options.ascSignIndex
        : Math.floor(norm360(asc) / 30);
    const evalPlanets = options.evaluatedPlanets || null;

    const enrichLot = (posObj, meta) => {
        const regente = SIGNS[posObj.signIndex].regente;
        const house = ((posObj.signIndex - ascSignIndex + 12) % 12) + 1;
        const regP = evalPlanets?.[regente];
        const regenteCasa = regP?.house
            ?? (planets[regente] ? ((Math.floor(norm360(planets[regente].lon) / 30) - ascSignIndex + 12) % 12) + 1 : 1);
        return {
            ...meta,
            ...posObj,
            house,
            regente,
            regenteCasa
        };
    };

    const part = (dayB, dayC) => {
        const b = isDiurnal ? dayB : dayC;
        const c = isDiurnal ? dayC : dayB;
        return decomposeLon(asc + b - c);
    };

    const fixedPart = (b, c) => decomposeLon(asc + b - c);

    const dsc = options.dsc !== undefined ? norm360(options.dsc) : norm360(asc + 180);
    const sexo = String(options.sexo || "nao_informado").toLowerCase();

    const fortuna = part(planets.Lua.lon, planets.Sol.lon);
    const espirito = part(planets.Sol.lon, planets.Lua.lon);

    const partes = [
        enrichLot(fortuna, { nome: "Fortuna", arabe: "Sahm al-Saʿāda" }),
        enrichLot(espirito, { nome: "Espírito", arabe: "Sahm al-Ghayb" }),
        enrichLot(part(planets.Mercúrio.lon, planets.Lua.lon), { nome: "Piedade", arabe: "Sahm al-Dīn" }),
        enrichLot(part(planets.Vênus.lon, espirito.lon), {
            nome: "Eros",
            arabe: "Sahm al-ʿIshq",
            isRelationshipLot: true,
            lotCategory: "romance",
            formula: isDiurnal ? "ASC + Vênus − Espírito (Diurno)" : "ASC + Espírito − Vênus (Noturno)"
        }),
        // Lote do Amor e Prazer (Abū Maʿshar 5.3 / Valens / Bonatti): Espírito − Fortuna (inverte à noite)
        enrichLot(part(espirito.lon, fortuna.lon), {
            nome: "Amor e Prazer (Abū Maʿshar)",
            arabe: "Sahm al-Maḥabba wa-l-Ladhdha",
            isRelationshipLot: true,
            lotCategory: "romance",
            formula: isDiurnal ? "ASC + Espírito − Fortuna (Diurno)" : "ASC + Fortuna − Espírito (Noturno)"
        }),
        enrichLot(part(planets.Júpiter.lon, espirito.lon), { nome: "Vitória", arabe: "Sahm al-Ghalaba" }),
        enrichLot(part(fortuna.lon, planets.Mercúrio.lon), { nome: "Necessidade", arabe: "Sahm al-Ḍarūra" }),
        // 1. Lote do Casamento Geral (Árabe: ASC + DSC − Vênus, sem inversão)
        enrichLot(fixedPart(dsc, planets.Vênus.lon), {
            nome: "Casamento (Árabe)",
            arabe: "Sahm al-Tazwīj",
            isRelationshipLot: true,
            lotCategory: "casamento",
            formula: "ASC + Cúspide VII − Vênus (Dia e Noite · sem inversão)"
        }),
        // 2. Lote do Casamento Geral (Vettius Valens, Livro II: Vênus − Júpiter, inverte por seita)
        enrichLot(part(planets.Vênus.lon, planets.Júpiter.lon), {
            nome: "Casamento (Valens)",
            arabe: "Sahm al-Tazwīj (Wālīs)",
            isRelationshipLot: true,
            lotCategory: "casamento",
            formula: isDiurnal ? "ASC + Vênus − Júpiter (Diurno)" : "ASC + Júpiter − Vênus (Noturno)"
        })
    ];

    // 3. Lotes Específicos por Gênero (Tradição Persa/Árabe · sem inversão noturna)
    if (sexo === "masculino") {
        partes.push(
            enrichLot(fixedPart(planets.Vênus.lon, planets.Saturno.lon), {
                nome: "Casamento (Homens · Hermes)",
                arabe: "Sahm al-Tazwīj li-l-Rijāl",
                isRelationshipLot: true,
                lotCategory: "casamento",
                formula: "ASC + Vênus − Saturno (Dia e Noite · Hermes / Abū Maʿshar)"
            })
        );
    } else if (sexo === "feminino") {
        partes.push(
            enrichLot(fixedPart(planets.Marte.lon, planets.Lua.lon), {
                nome: "Casamento (Mulheres · Valens)",
                arabe: "Sahm al-Tazwīj li-l-Nisāʾ (Wālīs)",
                isRelationshipLot: true,
                lotCategory: "casamento",
                formula: "ASC + Marte − Lua (Dia e Noite · Valens / Abū Maʿshar)"
            }),
            enrichLot(fixedPart(planets.Saturno.lon, planets.Vênus.lon), {
                nome: "Casamento (Mulheres · Hermes)",
                arabe: "Sahm al-Tazwīj li-l-Nisāʾ",
                isRelationshipLot: true,
                lotCategory: "casamento",
                formula: "ASC + Saturno − Vênus (Dia e Noite · Hermes / Abū Maʿshar)"
            })
        );
    }

    // 4. Lotes Específicos para Encontros, Facilidade e Celebração (Abū Maʿshar & Al-Bīrūnī)
    partes.push(
        enrichLot(part(planets.Vênus.lon, planets.Sol.lon), {
            nome: "União/Encontro (Abū Maʿshar)",
            arabe: "Pars Coniunctionis · Sahm al-Ijtimāʿ",
            isRelationshipLot: true,
            lotCategory: "encontro",
            formula: isDiurnal ? "ASC + Vênus − Sol (Diurno)" : "ASC + Sol − Vênus (Noturno)"
        }),
        // Facilidade no Casamento (Abū Maʿshar 7.4): ASC + Lua − Vênus (sem inversão)
        enrichLot(fixedPart(planets.Lua.lon, planets.Vênus.lon), {
            nome: "Facilidade no Casamento (Abū Maʿshar)",
            arabe: "Sahm Taysīr al-Tazwīj",
            isRelationshipLot: true,
            lotCategory: "encontro",
            formula: "ASC + Lua − Vênus (Dia e Noite · sem inversão)"
        }),
        enrichLot(part(planets.Júpiter.lon, planets.Vênus.lon), {
            nome: "Núpcias / Celebração (Al-Bīrūnī)",
            arabe: "Sahm al-ʿUrs",
            isRelationshipLot: true,
            lotCategory: "nupcias",
            formula: isDiurnal ? "ASC + Júpiter − Vênus (Diurno)" : "ASC + Vênus − Júpiter (Noturno)"
        }),
        enrichLot(part(fortuna.lon, planets.Saturno.lon), { nome: "Nêmesis", arabe: "Sahm al-Qiṣāṣ" }),
        enrichLot(part(fortuna.lon, planets.Marte.lon), { nome: "Coragem", arabe: "Sahm al-Shajāʿa" }),
        enrichLot(part(planets.Saturno.lon, planets.Júpiter.lon), { nome: "Filhos", arabe: "Sahm al-Awlād" })
    );

    return partes;
}

function calcLunarMansion(moonLon) {
    const idx = Math.floor(norm360(moonLon) / (360 / 28));
    const [nome, natureza] = LUNAR_MANSIONS[idx];
    return { numero: idx + 1, nome, natureza };
}

/* Almuten Figuris com Matriz Completa dos 5 Lugares Hilegíacos + Honra (al-ʿIlāj) */
function calcAlmuten(raw, fortuneLon) {
    const scores = { Sol: 0, Lua: 0, Mercúrio: 0, Vênus: 0, Marte: 0, Júpiter: 0, Saturno: 0 };
    const placeDefs = raw.hasTime
        ? [
            { nome: "Ascendente", lon: raw.angles.asc },
            { nome: "Sol", lon: raw.planets.Sol.lon },
            { nome: "Lua", lon: raw.planets.Lua.lon },
            { nome: "Lote da Fortuna", lon: fortuneLon },
            { nome: `Sizígia (${raw.syzygy.type})`, lon: raw.syzygy.lon }
        ]
        : [
            { nome: "Sol", lon: raw.planets.Sol.lon },
            { nome: "Lua", lon: raw.planets.Lua.lon },
            { nome: `Sizígia (${raw.syzygy.type})`, lon: raw.syzygy.lon }
        ];

    const matriz = [];
    for (const pl of placeDefs) {
        const pos = decomposeLon(pl.lon);
        const r = getDignityRulersAt(pl.lon, raw.isDiurnal);
        scores[r.domicilio] += 5;
        if (r.exaltacao) scores[r.exaltacao] += 4;
        scores[r.triplicidade] += 3;
        scores[r.termo] += 2;
        scores[r.face] += 1;

        matriz.push({
            lugar: pl.nome,
            posicao: pos.formatado,
            domicilio: r.domicilio,
            exaltacao: r.exaltacao || "—",
            triplicidade: r.triplicidade,
            termo: r.termo,
            face: r.face
        });
    }

    const ranking = Object.entries(scores)
        .map(([planeta, pontos]) => ({ planeta, pontos }))
        .sort((a, b) => b.pontos - a.pontos);

    const empate = ranking.length >= 2 && ranking[0].pontos === ranking[1].pontos;
    const vencedor = ranking[0].planeta;

    return {
        vencedor,
        pontos: ranking[0].pontos,
        provisorio: !raw.hasTime,
        empate,
        notaDesempate: empate
            ? `Empate técnico com ${ranking[1].planeta} (${ranking[0].pontos} pts): na regra de Ibn Ezra, prevalece o planeta com maior dignidade essencial, melhor posição angular ou regência do dia/hora natal.`
            : `${vencedor} lidera com folga sobre ${ranking[1]?.planeta || "os demais"} (${ranking[0].pontos} vs. ${ranking[1]?.pontos || 0} pts), atuando como Senhor Supremo (Al-Mubtazz) da carta.`,
        matriz,
        honra: ALMUTEN_HONOR_PROFILES[vencedor] || ALMUTEN_HONOR_PROFILES.Sol,
        ranking
    };
}

/* Condições da Figura (al-Aḥwāl) — Fortunas, Aflições, Hayz, Fortuna em Aversão, Poços e al-Waḥsha */
function calcChartConditions(raw, evaluatedPlanets, partes, ascPos, isDiurnal) {
    const list = Object.values(evaluatedPlanets);
    const sunLon = evaluatedPlanets.Sol.lon;
    const ascLon = ascPos.lon;

    const fortunas = [];
    const cautelas = [];

    const angulares = list.filter((p) => [1, 4, 7, 10].includes(p.houseAlcabitius || p.house));
    if (angulares.length) {
        fortunas.push({
            titulo: `Planetas Angulares em Alcabitius (${angulares.map((p) => `${p.nome} C.${p.houseAlcabitius || p.house}${p.promovidaPor5Graus ? " [5°]" : ""}`).join(", ")})`,
            texto: "Na tradição árabe (Al-Bīrūnī, Abū Maʿshar e Ibn Ezra), planetas nos quatro ângulos reais de Alcabitius (al-Awtād, incluindo a regra dos 5° antes da cúspide) possuem máxima capacidade de ação concreta e visibilidade ao longo da vida."
        });
    }
    const emJubilo = list.filter((p) => p.inJoy);
    for (const p of emJubilo) {
        fortunas.push({
            titulo: `${p.nome} em Júbilo (Faraḥ · Casa ${p.house})`,
            texto: `${p.nome} ocupa sua casa de regozijo clássico, atuando com afinidade natural e maior conforto em suas significações.`
        });
    }

    const emHayz = [];
    for (const p of list) {
        const diffSun = norm360(sunLon - p.lon);
        const isOriental = p.nome === "Sol" ? true : (diffSun > 0 && diffSun < 180);
        const isMasc = p.signIndex % 2 === 0;
        const aboveHor = isAboveHorizon(p.lon, ascLon);
        const isDiurnalP = ["Sol", "Júpiter", "Saturno"].includes(p.nome) || (p.nome === "Mercúrio" && isOriental);
        const inHayz = isDiurnal
            ? (isDiurnalP && isMasc && aboveHor) || (!isDiurnalP && !isMasc && !aboveHor)
            : (!isDiurnalP && !isMasc && aboveHor) || (isDiurnalP && isMasc && !aboveHor);
        if (inHayz) emHayz.push(p.nome);
    }
    if (emHayz.length) {
        fortunas.push({
            titulo: `Em Hayz (Domínio Próprio): ${emHayz.join(", ")}`,
            texto: "Harmonia simultânea de seita, hemisfério e gênero do signo: condição de excelência que fortalece o desempenho do planeta."
        });
    }

    const lua = evaluatedPlanets.Lua;
    const regLuaNome = SIGNS[lua.signIndex].regente;
    const regLua = evaluatedPlanets[regLuaNome];
    if (regLua) {
        const alvo = regLua.totalScore >= 0 ? fortunas : cautelas;
        alvo.push({
            titulo: `Dispositor da Lua: ${regLua.nome} em ${regLua.signo} (Casa ${regLua.house})`,
            texto: `Como a Lua está em ${lua.signo}, ${regLua.nome} governa seu sustento emocional e físico, operando com pontuação ${regLua.totalScore >= 0 ? `+${regLua.totalScore}` : regLua.totalScore} (${regLua.dignidades.join(", ")}).`
        });
    }

    const fortuna = partes[0];
    const fortHouse = ((fortuna.signIndex - ascPos.signIndex + 12) % 12) + 1;
    if ([2, 6, 8, 12].includes(fortHouse)) {
        cautelas.push({
            titulo: `Lote da Fortuna em Aversão ao Ascendente (Casa ${fortHouse} · ${fortuna.signo})`,
            texto: `A Casa ${fortHouse} não forma aspecto ptolemaico com o Ascendente. A prosperidade e os frutos materiais tendem a exigir esforço deliberado e construção gradual em vez de chegarem passivamente.`
        });
    } else {
        fortunas.push({
            titulo: `Lote da Fortuna em Testemunho ao Ascendente (Casa ${fortHouse} · ${fortuna.signo})`,
            texto: `O Ascendente enxerga diretamente o Lote da Fortuna na Casa ${fortHouse}, facilitando a conversão de iniciativas pessoais em resultados tangíveis.`
        });
    }

    const c12Sign = SIGNS[(ascPos.signIndex + 11) % 12];
    const reg12 = evaluatedPlanets[c12Sign.regente];
    if (reg12) {
        cautelas.push({
            titulo: `Senhor da Casa 12 (${c12Sign.nome}): ${reg12.nome} na Casa ${reg12.house}`,
            texto: `Regendo a casa dos bastidores e provas ocultas, ${reg12.nome} pede vigilância, discrição e preparo preventivo nos temas da Casa ${reg12.house}.`
        });
    }

    const emPoco = list.filter((p) => p.pitted);
    if (emPoco.length) {
        cautelas.push({
            titulo: `Graus Poços (al-Ḥufar): ${emPoco.map((p) => `${p.nome} (${p.ordinalDeg}º ${p.signo})`).join(", ")}`,
            texto: "Na doutrina árabe, planetas em graus poços (al-Ḥufar) podem sentir bloqueios pontuais e se beneficiam de apoio externo, paciência ou recepção por aspectos."
        });
    }

    const emCazimi = list.filter((p) => p.solarCondition === "Cazimi");
    for (const p of emCazimi) {
        fortunas.push({
            titulo: `✓ ${p.nome}: Cazimi (No Coração do Sol)`,
            texto: `${p.nome} encontra-se no coração do Sol (≤ 0°17'), condição rara de exaltação acidental em que a luz solar fortalece e distingue a atuação do astro na Casa ${p.house}.`
        });
    }

    const emCarruagem = list.filter((p) => String(p.solarCondition || "").includes("em sua carruagem"));
    for (const p of emCarruagem) {
        fortunas.push({
            titulo: `✓ ${p.nome}: ${p.solarCondition}`,
            texto: `Por habitar sua própria dignidade maior (domicílio ou exaltação), ${p.nome} está "em sua carruagem" (in curru suo): o calor solar não destrói seus significados, convertendo a visibilidade reduzida em proteção, autonomia e atuação estratégica na Casa ${p.house}.`
        });
    }

    const combustosOuRx = list.filter((p) =>
        p.retrograde || (p.solarCondition && !["Livre", "Cazimi"].includes(p.solarCondition) && !p.solarCondition.includes("em sua carruagem"))
    );
    for (const p of combustosOuRx) {
        if (p.retrograde) {
            cautelas.push({
                titulo: `${p.nome}: Retrógrado (Rājiʿ)`,
                texto: `${p.nome} caminha em movimento retrógrado, pedindo revisão cuidadosa, paciência e tempo extra de amadurecimento antes de concluir assuntos da Casa ${p.house}.`
            });
        }
        if (p.solarCondition && !["Livre", "Cazimi"].includes(p.solarCondition) && !p.solarCondition.includes("em sua carruagem")) {
            const isComb = p.solarCondition === "Combusto";
            cautelas.push({
                titulo: `${p.nome}: ${p.solarCondition}`,
                texto: isComb
                    ? `${p.nome} atua sob forte ofuscamento solar (≤ 8°30'), exigindo discrição, prudência diante de autoridades e atuação nos bastidores nos temas da Casa ${p.house}.`
                    : `${p.nome} encontra-se sob os raios solares (entre 8°30' e 15°), o que reduz sua visibilidade imediata e favorece o amadurecimento gradual nos bastidores da Casa ${p.house}.`
            });
        }
    }

    // Bonificação & Maltrato (al-Suʿūd wa-l-Nuḥūs): Cerco (Besieging) e Superação (Overcoming)
    const isBetweenShortArc = (lonTarget, lonA, lonB, maxSpan = 60) => {
        const spanAB = norm360(lonB - lonA);
        if (spanAB <= maxSpan) {
            const off = norm360(lonTarget - lonA);
            return off > 0.2 && off < spanAB - 0.2;
        }
        const spanBA = norm360(lonA - lonB);
        if (spanBA <= maxSpan) {
            const off = norm360(lonTarget - lonB);
            return off > 0.2 && off < spanBA - 0.2;
        }
        return false;
    };

    const pVen = evaluatedPlanets.Vênus;
    const pJup = evaluatedPlanets.Júpiter;
    const pMar = evaluatedPlanets.Marte;
    const pSat = evaluatedPlanets.Saturno;

    const cercadosBeneficos = [];
    const cercadosMaleficos = [];
    for (const p of list) {
        if (!["Vênus", "Júpiter"].includes(p.nome) && pVen && pJup) {
            if (isBetweenShortArc(p.lon, pVen.lon, pJup.lon, 60)) {
                const malNoMeio = [pMar, pSat].some((m) => m && isBetweenShortArc(m.lon, pVen.lon, pJup.lon, 60));
                if (!malNoMeio) cercadosBeneficos.push(p.nome);
            }
        }
        if (!["Marte", "Saturno"].includes(p.nome) && pMar && pSat) {
            if (isBetweenShortArc(p.lon, pMar.lon, pSat.lon, 60)) {
                const benNoMeio = [pVen, pJup].some((b) => b && isBetweenShortArc(b.lon, pMar.lon, pSat.lon, 60));
                if (!benNoMeio) cercadosMaleficos.push(p.nome);
            }
        }
    }

    if (cercadosBeneficos.length) {
        fortunas.push({
            titulo: `Cerco Benéfico (Bonificação): ${cercadosBeneficos.join(", ")}`,
            texto: "Posicionado entre Vênus e Júpiter sem interferência maléfica no intervalo — testemunho clássico de proteção, amparo e boa vontade ao redor desses temas."
        });
    }
    if (cercadosMaleficos.length) {
        cautelas.push({
            titulo: `Cerco Maléfico (Besieging): ${cercadosMaleficos.join(", ")}`,
            texto: "Posicionado entre Marte e Saturno sem mediação benéfica — na tradição árabe (Abū Maʿshar / Bonatti), sinaliza área que pede prudência, planejamento extra e rede de apoio."
        });
    }

    // Superação (Overcoming): planeta no 10º signo contado a partir do outro (quadratura destra dominante)
    const superacoesBen = [];
    const superacoesMal = [];
    const regAscNomeCond = SIGNS[ascPos.signIndex].regente;
    for (const dom of list) {
        for (const sub of list) {
            if (dom.nome === sub.nome) continue;
            const signDist = (dom.signIndex - sub.signIndex + 12) % 12;
            if (signDist !== 9) continue; // 10º signo a partir de sub (quadratura destra)
            if (["Vênus", "Júpiter"].includes(dom.nome) && ["Sol", "Lua", regAscNomeCond].includes(sub.nome)) {
                superacoesBen.push(`${dom.nome} (C.${dom.house}) supera ${sub.nome} (C.${sub.house})`);
            } else if (["Marte", "Saturno"].includes(dom.nome) && ["Sol", "Lua", regAscNomeCond].includes(sub.nome)) {
                const subInDom = SIGNS[sub.signIndex].regente === dom.nome;
                if (!subInDom) superacoesMal.push(`${dom.nome} (C.${dom.house}) supera ${sub.nome} (C.${sub.house})`);
            }
        }
    }
    if (superacoesBen.length) {
        fortunas.push({
            titulo: `Bonificação por Superação Destra: ${superacoesBen.join(" · ")}`,
            texto: "Na doutrina medieval, um benéfico em quadratura destra (10º signo a partir do astro) projeta suporte ativo e ajuda a elevar os resultados do planeta favorecido."
        });
    }
    if (superacoesMal.length) {
        cautelas.push({
            titulo: `Exigência por Superação Destra: ${superacoesMal.join(" · ")}`,
            texto: "Um maléfico em quadratura destra (10º signo a partir do astro) impõe testes de resistência e disciplina; pede ritmo calculado para evitar desgaste."
        });
    }

    const estacionarios = list.filter((p) => p.estacionario);
    if (estacionarios.length) {
        fortunas.push({
            titulo: `Planetas Estacionários no Nascimento: ${estacionarios.map((p) => `${p.nome} (${p.signo})`).join(", ")}`,
            texto: "Na tradição de Ptolomeu e Al-Bīrūnī, um planeta estacionário concentra foco incomum, tornando seus temas altamente marcantes e persistentes na biografia."
        });
    }

    const rejeicoesMutuas = [];
    for (let i = 0; i < list.length; i++) {
        for (let j = i + 1; j < list.length; j++) {
            const a = list[i], b = list[j];
            const aRejeitaB = isPlanetDebilitatedInSign(b.nome, a.signIndex).debilitated;
            const bRejeitaA = isPlanetDebilitatedInSign(a.nome, b.signIndex).debilitated;
            const aEmSignoDeB = SIGNS[a.signIndex].regente === b.nome;
            const bEmSignoDeA = SIGNS[b.signIndex].regente === a.nome;
            if (aRejeitaB && bRejeitaA && !aEmSignoDeB && !bEmSignoDeA) {
                rejeicoesMutuas.push({
                    par: `${a.nome} (${a.signo}) × ${b.nome} (${b.signo})`,
                    texto: `Rejeição mútua (al-Waḥsha): ${a.nome} ocupa o signo de debilidade de ${b.nome} e vice-versa. As duas esferas operam com interesses divergentes, pedindo mediação consciente para evitar autossabotagem.`
                });
            }
        }
    }

    return {
        fortunas,
        cautelas,
        rejeicoesMutuas
    };
}

function calcTemperament(raw, ascSignIndex) {
    const counts = { quente: 0, frio: 0, seco: 0, umido: 0 };
    const add = (pair) => { counts[pair[0]]++; counts[pair[1]]++; };

    const ascSign = SIGNS[ascSignIndex];
    const ascRuler = raw.planets[ascSign.regente];
    const moonSign = SIGNS[Math.floor(raw.planets.Lua.lon / 30)];

    add(ascSign.qualidades);
    add(PLANET_NATURE[ascSign.regente]);
    add(SIGNS[Math.floor(ascRuler.lon / 30)].qualidades);
    add(moonSign.qualidades);

    const elongation = norm360(raw.planets.Lua.lon - raw.planets.Sol.lon);
    if (elongation < 90) add(["quente", "umido"]);
    else if (elongation < 180) add(["quente", "seco"]);
    else if (elongation < 270) add(["frio", "seco"]);
    else add(["frio", "umido"]);

    const sunSign = Math.floor(raw.planets.Sol.lon / 30);
    const seasonIdx = Math.floor(sunSign / 3);
    const adjSeason = raw.latitude < 0 ? (seasonIdx + 2) % 4 : seasonIdx;
    const seasonQual = [["quente", "umido"], ["quente", "seco"], ["frio", "seco"], ["frio", "umido"]][adjSeason];
    add(seasonQual);

    const tempLabel =
        counts.quente >= counts.frio
            ? counts.umido >= counts.seco ? "Sanguíneo" : "Colérico"
            : counts.umido >= counts.seco ? "Fleumático" : "Melancólico";

    return { principal: tempLabel, contagem: counts };
}

function analyzeTraditionalChart(raw, options = {}) {
    const effectiveDiurnal =
        options.seitaModo === "diurna"
            ? true
            : options.seitaModo === "noturna"
                ? false
                : raw.isDiurnal;

    const ascPos = decomposeLon(raw.angles.asc);
    const alcabitiusCusps = calcAlcabitiusCusps(raw.angles.asc, raw.angles.mc, raw.latitude || 0);
    const evaluatedPlanets = {};

    for (const [nome, p] of Object.entries(raw.planets)) {
        evaluatedPlanets[nome] = evaluatePlanet(p, raw.planets.Sol.lon, ascPos.signIndex, effectiveDiurnal, alcabitiusCusps);
    }

    const partes = calcArabicParts(raw.angles.asc, raw.planets, effectiveDiurnal, {
        dsc: raw.angles.dsc,
        sexo: options.sexo,
        ascSignIndex: ascPos.signIndex,
        evaluatedPlanets
    });
    const almuten = calcAlmuten({ ...raw, isDiurnal: effectiveDiurnal }, partes[0].lon);
    const temperamento = calcTemperament(raw, ascPos.signIndex);
    const mansaoLunar = calcLunarMansion(raw.planets.Lua.lon);
    const condicoesFigura = calcChartConditions(raw, evaluatedPlanets, partes, ascPos, effectiveDiurnal);
    const cadeiaDispositores = calcDispositorTree(evaluatedPlanets);
    const doriforia = calcDoryphory(evaluatedPlanets, effectiveDiurnal);

    return {
        seita: effectiveDiurnal ? "Diurna" : "Noturna",
        seitaAutomatica: raw.isDiurnal ? "Diurna" : "Noturna",
        angulos: {
            asc: ascPos,
            mc: decomposeLon(raw.angles.mc),
            dsc: decomposeLon(raw.angles.dsc),
            ic: decomposeLon(raw.angles.ic),
            vertex: decomposeLon(raw.angles.vertex),
            antivertex: decomposeLon(norm360(raw.angles.vertex + 180)),
            nodoNorte: decomposeLon(raw.nodes.north),
            nodoSul: decomposeLon(raw.nodes.south)
        },
        cuspidesAlcabitius: Object.fromEntries(Object.entries(alcabitiusCusps).map(([k, v]) => [k, decomposeLon(v)])),
        sizigiaPrenatal: { ...raw.syzygy, ...decomposeLon(raw.syzygy.lon) },
        planetas: evaluatedPlanets,
        partes,
        mansaoLunar,
        almuten,
        temperamento,
        condicoesFigura,
        cadeiaDispositores,
        doriforia
    };
}

/* Mediedades clássicas (Metade do Jirm — Al-Bīrūnī, Kitāb al-Tafhīm §492) */
const PLANETARY_MOIETIES = {
    Sol: 7.5,
    Lua: 6.0,
    Saturno: 4.5,
    Júpiter: 4.5,
    Marte: 4.0,
    Vênus: 3.5,
    Mercúrio: 3.5
};

function validatePlanetToPointOrb(planetName, actualOrb, isTransit = false) {
    const maxAllowedOrb = isTransit
        ? (["Saturno", "Júpiter", "Marte"].includes(planetName) ? 3.0 : 2.0)
        : (PLANETARY_MOIETIES[planetName] || 3.0);
    return {
        isValid: actualOrb <= maxAllowedOrb,
        actualOrb: Number(actualOrb.toFixed(2)),
        maxAllowedOrb,
        isPartile: actualOrb <= 1.0
    };
}


function evaluateSolarCondition(planetName, distToSun, hasDomicileOrExaltation, houseNumber) {
    if (planetName === "Sol" || distToSun > 15) return null;
    const isFem = planetName === "Lua" || planetName === "Vênus";
    const sujeito = planetName === "Lua" ? "a Lua" : planetName;
    const sujeitoCap = sujeito.charAt(0).toUpperCase() + sujeito.slice(1);
    const protegido = isFem ? "protegida" : "protegido";
    const ofuscado = isFem ? "ofuscada" : "ofuscado";
    const reservado = isFem ? "reservada" : "reservado";
    if (distToSun <= 17 / 60) {
        return {
            status: "cazimi",
            isPositive: true,
            badge: "Cazimi (No Coração do Sol)",
            fichaTecnica: `Cazimi (no coração do Sol), condição de máxima honra e clareza extraordinária nos assuntos da Casa ${houseNumber}.`,
            condicaoFiguraTitulo: `✓ ${planetName}: Cazimi (No Coração do Sol)`,
            condicaoFiguraTexto: `${sujeitoCap} encontra-se no coração do Sol (≤ 0°17'), condição rara de exaltação acidental em que a luz solar fortalece a atuação do astro na Casa ${houseNumber}.`
        };
    }
    if (hasDomicileOrExaltation) {
        const tipo = distToSun <= 8.5 ? "Combusto (em sua carruagem)" : "Sob os raios (em sua carruagem)";
        return {
            status: "chariot",
            isPositive: true,
            badge: tipo,
            fichaTecnica: `${tipo}, ${protegido} por sua própria dignidade essencial: atua com discrição estratégica e respaldo seguro nos bastidores da Casa ${houseNumber}.`,
            condicaoFiguraTitulo: `✓ ${planetName}: ${tipo}`,
            condicaoFiguraTexto: `Por habitar sua própria dignidade maior (domicílio ou exaltação), ${sujeito} está "em sua carruagem" (in curru suo): o calor solar não destrói seus significados, convertendo a visibilidade reduzida em proteção e autonomia estratégica na Casa ${houseNumber}.`
        };
    }
    if (distToSun <= 8.5) {
        return {
            status: "combust",
            isPositive: false,
            badge: "Combusto",
            fichaTecnica: `Combusto, exigindo discrição, prudência diante de autoridades e atuação nos bastidores nos temas da Casa ${houseNumber}.`,
            condicaoFiguraTitulo: `▲ ${planetName}: Combusto`,
            condicaoFiguraTexto: `${sujeitoCap} atua ${ofuscado} pela proximidade estreita com o Sol (≤ 8°30'), pedindo cautela com exposição prematura, paciência e atuação mais ${reservado} nos temas da Casa ${houseNumber}.`
        };
    }
    return {
        status: "under_beams",
        isPositive: false,
        badge: "Sob os raios",
        fichaTecnica: `Sob os raios do Sol, pedindo preparo discreto e paciência antes de buscar visibilidade plena na Casa ${houseNumber}.`,
        condicaoFiguraTitulo: `▲ ${planetName}: Sob os Raios do Sol`,
        condicaoFiguraTexto: `${sujeitoCap} encontra-se sob os raios solares (entre 8°30' e 15°), o que reduz sua visibilidade imediata e favorece o amadurecimento gradual nos bastidores da Casa ${houseNumber}.`
    };
}

function buildAngleAspectText({ planetName, planetHouse, planetTheme, aspectName, angleName, angleTheme, actualOrb, maxAllowedOrb }) {
    const sujeito = planetName === "Sol" ? "o Sol" : planetName === "Lua" ? "a Lua" : planetName;
    const prepPlaneta = planetName === "Sol" ? "do Sol" : planetName === "Lua" ? "da Lua" : `de ${planetName}`;
    const isPartile = actualOrb <= 1.0;
    const seloOrbe = isPartile
        ? `Por ser um contato partil (${actualOrb.toFixed(2)}°), exerce influência direta e imediata.`
        : `Dentro da mediedade clássica ${prepPlaneta} (${maxAllowedOrb.toFixed(1)}°), este testemunho permanece ativo.`;
    const dinamicas = {
        Conjunção: `projeta diretamente sua natureza e agenda sobre ${angleTheme}, tornando os assuntos da Casa ${planetHouse} (${planetTheme}) centrais na sua expressão.`,
        Trígono: `envia suporte fluido e natural a ${angleTheme}, permitindo que os recursos da Casa ${planetHouse} (${planetTheme}) fortaleçam esse pilar sem atrito.`,
        Sextil: `abre uma via de cooperação prática com ${angleTheme}, favorecendo avanços quando você articula deliberadamente os temas da Casa ${planetHouse} (${planetTheme}).`,
        Quadratura: `impõe tensão produtiva e exigência de ajuste sobre ${angleTheme}, cobrando disciplina para alinhar as demandas da Casa ${planetHouse} (${planetTheme}) aos seus objetivos.`,
        Oposição: `cria um eixo de contrapeso e negociação direta com ${angleTheme}, pedindo equilíbrio entre as prioridades da Casa ${planetHouse} (${planetTheme}) e a projeção exterior.`
    };
    const corpo = dinamicas[aspectName] || `vincula os temas da Casa ${planetHouse} (${planetTheme}) a ${angleTheme}.`;
    return `Em ${aspectName}, ${sujeito} na Casa ${planetHouse} ${corpo} ${seloOrbe}`;
}

module.exports = {
    analyzeTraditionalChart,
    evaluateSolarCondition,
    buildAngleAspectText,
    PLANETARY_MOIETIES,
    validatePlanetToPointOrb,
    calcArabicParts,
    calcTwelfthPart,
    SIGNS,
    TRIPLICITY,
    EGYPTIAN_TERMS,
    CHALDEAN_FACES,
    ALMUTEN_HONOR_PROFILES,
    decomposeLon,
    getDignityRulersAt,
    isAboveHorizon,
    calcAlcabitiusCusps,
    getHouseAlcabitius,
    calcDispositorTree,
    calcDoryphory
};