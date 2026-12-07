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

function isAboveHorizon(planetLon, ascLon) {
    const diff = norm360(ascLon - planetLon);
    return diff >= 0 && diff < 180;
}

function decomposeLon(lon) {
    const n = norm360(lon);
    const signIndex = Math.floor(n / 30);
    const degInSign = n % 30;
    const deg = Math.floor(degInSign);
    const min = Math.floor((degInSign - deg) * 60);
    return {
        lon: n,
        signIndex,
        signo: SIGNS[signIndex].nome,
        arabe: SIGNS[signIndex].arabe,
        degInSign,
        ordinalDeg: deg + 1,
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

function evaluatePlanet(planet, sunLon, ascSignIndex, isDiurnal) {
    const pos = decomposeLon(planet.lon);
    const rulers = getDignityRulersAt(planet.lon, isDiurnal);
    const house = ((pos.signIndex - ascSignIndex + 12) % 12) + 1;

    const dignidades = [];
    let essentialScore = 0;

    if (rulers.domicilio === planet.nome) { dignidades.push("Domicílio (+5)"); essentialScore += 5; }
    if (rulers.exaltacao === planet.nome) { dignidades.push("Exaltação (+4)"); essentialScore += 4; }
    if (rulers.triplicidade === planet.nome) { dignidades.push("Triplicidade (+3)"); essentialScore += 3; }
    else if (rulers.triplicidadeParticipante === planet.nome) { dignidades.push("Triplicidade Part. (+2)"); essentialScore += 2; }
    if (rulers.termo === planet.nome) { dignidades.push("Termo (+2)"); essentialScore += 2; }
    if (rulers.face === planet.nome) { dignidades.push("Face (+1)"); essentialScore += 1; }

    const oppSign = (pos.signIndex + 6) % 12;
    if (SIGNS[oppSign].regente === planet.nome) { dignidades.push("Exílio (-5)"); essentialScore -= 5; }
    if (EXALTATION[planet.nome] && (EXALTATION[planet.nome].sign + 6) % 12 === pos.signIndex) {
        dignidades.push("Queda (-4)");
        essentialScore -= 4;
    }
    if (dignidades.length === 0) dignidades.push("Peregrino");

    let houseScore = [1, 10].includes(house) ? 8 : [4, 7].includes(house) ? 6 : [2, 5, 8, 11].includes(house) ? 3 : -5;
    const inJoy = PLANETARY_JOYS[planet.nome] === house;
    if (inJoy) {
        if (houseScore < 0) houseScore = 0;
        houseScore += 2;
    }

    let solarCondition = "Livre";
    if (planet.nome !== "Sol") {
        let dist = Math.abs(planet.lon - sunLon);
        if (dist > 180) dist = 360 - dist;
        const combustLimit = planet.nome === "Lua" ? 8.5 : ["Mercúrio", "Vênus"].includes(planet.nome) ? 11 : planet.nome === "Marte" ? 11.5 : 12;
        const inChariot = rulers.domicilio === planet.nome || rulers.exaltacao === planet.nome;

        if (dist <= 17 / 60) solarCondition = "Cazimi";
        else if (dist <= combustLimit) solarCondition = inChariot ? "Combusto (em sua carruagem)" : "Combusto";
        else if (dist <= 17) solarCondition = inChariot ? "Sob os raios (em sua carruagem)" : "Sob os raios";
    }

    const pitted = PITTED_DEGREES[pos.signIndex].includes(pos.ordinalDeg);

    return {
        ...planet,
        ...pos,
        house,
        inJoy,
        dignidades,
        essentialScore,
        totalScore: essentialScore + houseScore,
        solarCondition,
        pitted,
        duodecima: calcTwelfthPart(planet.lon)
    };
}

function calcTwelfthPart(lon) {
    const pos = decomposeLon(lon);
    const projected = norm360(pos.signIndex * 30 + pos.degInSign * 12);
    const res = decomposeLon(projected);
    return { signo: res.signo, regente: SIGNS[res.signIndex].regente, formatado: res.formatado };
}

function calcArabicParts(asc, planets, isDiurnal) {
    const part = (dayB, dayC) => {
        const b = isDiurnal ? dayB : dayC;
        const c = isDiurnal ? dayC : dayB;
        return decomposeLon(asc + b - c);
    };

    const fortuna = part(planets.Lua.lon, planets.Sol.lon);
    const espirito = part(planets.Sol.lon, planets.Lua.lon);

    return [
        { nome: "Fortuna", arabe: "Sahm al-Saʿāda", ...fortuna },
        { nome: "Espírito", arabe: "Sahm al-Ghayb", ...espirito },
        { nome: "Piedade", arabe: "Sahm al-Dīn", ...part(planets.Mercúrio.lon, planets.Lua.lon) },
        { nome: "Eros", arabe: "Sahm al-ʿIshq", ...part(planets.Vênus.lon, espirito.lon) },
        { nome: "Vitória", arabe: "Sahm al-Ghalaba", ...part(planets.Júpiter.lon, espirito.lon) },
        { nome: "Necessidade", arabe: "Sahm al-Ḍarūra", ...part(fortuna.lon, planets.Mercúrio.lon) },
        { nome: "Casamento", arabe: "Sahm al-Tazwīj", ...part(planets.Vênus.lon, planets.Saturno.lon) },
        { nome: "Nêmesis", arabe: "Sahm al-Qiṣāṣ", ...part(fortuna.lon, planets.Saturno.lon) },
        { nome: "Coragem", arabe: "Sahm al-Shajāʿa", ...part(fortuna.lon, planets.Marte.lon) },
        { nome: "Filhos", arabe: "Sahm al-Awlād", ...part(planets.Saturno.lon, planets.Júpiter.lon) }
    ];
}

function calcLunarMansion(moonLon) {
    const idx = Math.floor(norm360(moonLon) / (360 / 28));
    const [nome, natureza] = LUNAR_MANSIONS[idx];
    return { numero: idx + 1, nome, natureza };
}

function calcAlmuten(raw, fortuneLon) {
    const scores = { Sol: 0, Lua: 0, Mercúrio: 0, Vênus: 0, Marte: 0, Júpiter: 0, Saturno: 0 };
    const places = raw.hasTime
        ? [raw.angles.asc, raw.planets.Sol.lon, raw.planets.Lua.lon, fortuneLon, raw.syzygy.lon]
        : [raw.planets.Sol.lon, raw.planets.Lua.lon, raw.syzygy.lon];

    for (const lon of places) {
        const r = getDignityRulersAt(lon, raw.isDiurnal);
        scores[r.domicilio] += 5;
        if (r.exaltacao) scores[r.exaltacao] += 4;
        scores[r.triplicidade] += 3;
        scores[r.termo] += 2;
        scores[r.face] += 1;
    }

    const ranking = Object.entries(scores)
        .map(([planeta, pontos]) => ({ planeta, pontos }))
        .sort((a, b) => b.pontos - a.pontos);

    return {
        vencedor: ranking[0].planeta,
        pontos: ranking[0].pontos,
        provisorio: !raw.hasTime,
        ranking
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
    const evaluatedPlanets = {};

    for (const [nome, p] of Object.entries(raw.planets)) {
        evaluatedPlanets[nome] = evaluatePlanet(p, raw.planets.Sol.lon, ascPos.signIndex, effectiveDiurnal);
    }

    const partes = calcArabicParts(raw.angles.asc, raw.planets, effectiveDiurnal);
    const almuten = calcAlmuten({ ...raw, isDiurnal: effectiveDiurnal }, partes[0].lon);
    const temperamento = calcTemperament(raw, ascPos.signIndex);
    const mansaoLunar = calcLunarMansion(raw.planets.Lua.lon);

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
        sizigiaPrenatal: { ...raw.syzygy, ...decomposeLon(raw.syzygy.lon) },
        planetas: evaluatedPlanets,
        partes,
        mansaoLunar,
        almuten,
        temperamento
    };
}

module.exports = {
    analyzeTraditionalChart,
    SIGNS,
    TRIPLICITY,
    EGYPTIAN_TERMS,
    CHALDEAN_FACES,
    decomposeLon,
    getDignityRulersAt,
    isAboveHorizon
};