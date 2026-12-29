function sanitizeTextSafe(text) {
    if (!text) return "";
    try {
        const { sanitizeAstroText } = require("./texts");
        return typeof sanitizeAstroText === "function" ? sanitizeAstroText(text) : String(text);
    } catch (_) {
        return String(text);
    }
}

const { getCompletedAge } = require("./time-lords");
const Astronomy = require("astronomy-engine");
const { norm360, getPlanetLon, calcAngles } = require("./ephemeris");
const { SIGNS, decomposeLon, isAboveHorizon } = require("./traditional");
const { angularDiff, fmtLocalDateBR, parseOffsetMin } = require("./today");
const {
    DOROTHEAN_TRIPLICITY,
    SIGN_ELEMENT,
    EGYPTIAN_TERMS,
    VALENS_SIGN_YEARS
} = require("./rectification/constants");
const {
    getEgyptianTermLord,
    calcSphericalCoords,
    findSolarReturnDate,
    getBaseBirthDate
} = require("./rectification/helpers");

const PLANET_MINOR_YEARS = {
    Lua: 25,
    Sol: 19,
    Mercúrio: 20,
    Vênus: 8,
    Marte: 15,
    Júpiter: 12,
    Saturno: 30
};

const PTOLEMAIC_ASPECTS = [
    { nome: "Conjunção", glyph: "☌", deg: 0 },
    { nome: "Sextil", glyph: "∗", deg: 60 },
    { nome: "Quadratura", glyph: "□", deg: 90 },
    { nome: "Trígono", glyph: "△", deg: 120 },
    { nome: "Oposição", glyph: "☍", deg: 180 }
];

function addDaysIso(baseMs, days) {
    return new Date(baseMs + days * 86400000).toISOString().slice(0, 10);
}

function fmtBR(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}/.test(iso)) return iso || "—";
    const [a, m, d] = iso.slice(0, 10).split("-");
    return `${d}/${m}/${a}`;
}

function getNatalPlanetsLon(birthDate) {
    const tm = Astronomy.MakeTime(birthDate);
    return {
        Sol: getPlanetLon("Sun", tm),
        Lua: getPlanetLon("Moon", tm),
        Mercúrio: getPlanetLon("Mercury", tm),
        Vênus: getPlanetLon("Venus", tm),
        Marte: getPlanetLon("Mars", tm),
        Júpiter: getPlanetLon("Jupiter", tm),
        Saturno: getPlanetLon("Saturn", tm)
    };
}

function calcClassicalLots(ascLon, planets, diurnal, sexo = "nao_informado") {
    const dscLon = norm360(ascLon + 180);
    const fortuna = diurnal
        ? norm360(ascLon + planets.Lua - planets.Sol)
        : norm360(ascLon + planets.Sol - planets.Lua);
    const espirito = diurnal
        ? norm360(ascLon + planets.Sol - planets.Lua)
        : norm360(ascLon + planets.Lua - planets.Sol);
    // Lote Hermético de Eros (Paulo de Alexandria)
    const eros = diurnal
        ? norm360(ascLon + planets.Vênus - espirito)
        : norm360(ascLon + espirito - planets.Vênus);
    // Lote do Casamento (Hermes / Abū Maʿshar 7.1 e 7.6 — sem inversão)
    const casamentoHermes = sexo === "feminino"
        ? norm360(ascLon + planets.Saturno - planets.Vênus)
        : norm360(ascLon + planets.Vênus - planets.Saturno);
    // Lote do Casamento Geral (Árabe: ASC + DSC - Vênus, sem inversão)
    const casamentoGeral = norm360(ascLon + dscLon - planets.Vênus);
    // Lote do Casamento Geral (Vettius Valens, Livro II: Vênus - Júpiter, inverte por seita)
    const casamentoValens = diurnal
        ? norm360(ascLon + planets.Vênus - planets.Júpiter)
        : norm360(ascLon + planets.Júpiter - planets.Vênus);

    return { fortuna, espirito, eros, casamentoHermes, casamentoGeral, casamentoValens };
}

/* ==========================================================================
   1. DISTRIBUIÇÕES POR TERMOS & TRIPLICIDADES (CIRCUNAMBULATIO · DOROTEU · MĀSHĀʾALLĀH · IBN EZRA)
   ========================================================================== */
function calcDistributionsByTerms(startLon, birthDate, refDate, latDeg, arcKey = "ptolemy") {
    const arcPerYear = arcKey === "naibod" ? 0.985647 : 1.0;
    const birthMs = birthDate.getTime();
    const ageNow = Math.max(0, (refDate.getTime() - birthMs) / (365.2422 * 86400000));
    const startSph = calcSphericalCoords(startLon, latDeg);
    const baseOA = startSph.oa;

    const timeline = [];
    let curLon = norm360(startLon);
    let curAge = 0;

    for (let guard = 0; guard < 24 && curAge < 85; guard++) {
        const sIdx = Math.floor(curLon / 30);
        const degInSign = curLon % 30;
        const terms = EGYPTIAN_TERMS[sIdx];
        let termLord = terms[0][0];
        let nextBoundaryDeg = 30;
        for (const [lord, lim] of terms) {
            if (degInSign < lim) {
                termLord = lord;
                nextBoundaryDeg = lim;
                break;
            }
        }
        const nextLon = norm360(sIdx * 30 + nextBoundaryDeg + 0.0001);
        const nextSph = calcSphericalCoords(nextLon, latDeg);
        const arcTotal = norm360(nextSph.oa - baseOA);
        const endAge = Math.min(90, arcTotal / arcPerYear);

        if (endAge > curAge) {
            const ativo = ageNow >= curAge && ageNow < endAge;
            timeline.push({
                divisor: termLord,
                signo: SIGNS[sIdx].nome,
                regenteSigno: SIGNS[sIdx].regente,
                faixaGraus: `${degInSign.toFixed(1)}° – ${nextBoundaryDeg}°`,
                idadeInicio: Number(curAge.toFixed(1)),
                idadeFim: Number(endAge.toFixed(1)),
                inicio: fmtBR(addDaysIso(birthMs, curAge * 365.2422)),
                fim: fmtBR(addDaysIso(birthMs, endAge * 365.2422)),
                ativo
            });
            curAge = endAge;
        }
        curLon = nextLon;
    }

    const atual = timeline.find((t) => t.ativo) || timeline[0] || null;
    return { atual, timeline: timeline.slice(0, 14) };
}

function calcTriplicityLordsOfLife(diurnal, planets, ascLon) {
    const lumNome = diurnal ? "Sol" : "Lua";
    const lumLon = planets[lumNome];
    const elem = SIGN_ELEMENT[Math.floor(lumLon / 30)];
    const [dLord, nLord, pLord] = DOROTHEAN_TRIPLICITY[elem];
    const primeiro = diurnal ? dLord : nLord;
    const segundo = diurnal ? nLord : dLord;
    const terceiro = pLord;

    const ascSignIdx = Math.floor(ascLon / 30);
    const casaDe = (p) => ((Math.floor(planets[p] / 30) - ascSignIdx + 12) % 12) + 1;

    return {
        luminarSeita: lumNome,
        elemento: elem,
        periodos: [
            { fase: "1º Terço da Vida (Juventude)", regente: primeiro, casa: casaDe(primeiro), pos: decomposeLon(planets[primeiro]).formatado },
            { fase: "2º Terço da Vida (Maturidade)", regente: segundo, casa: casaDe(segundo), pos: decomposeLon(planets[segundo]).formatado },
            { fase: "3º Terço da Vida (Apoio / Velhice)", regente: terceiro, casa: casaDe(terceiro), pos: decomposeLon(planets[terceiro]).formatado }
        ]
    };
}

/* ==========================================================================
   2. LIBERAÇÃO ZODIACAL (APHESIS — VETTIUS VALENS)
   Picos (1º, 4º, 7º, 10º) sempre medidos a partir do Lote da Fortuna!
   ========================================================================== */
function calcZodiacalReleasingFull(lotLon, fortuneSignIdx, ascSignIdx, birthDate, refDate) {
    const lotSignIdx = Math.floor(norm360(lotLon) / 30);
    const birthMs = birthDate.getTime();
    const targetDays = Math.max(0, (refDate.getTime() - birthMs) / 86400000);

    const nivel1 = [];
    let accL1 = 0;
    let s1 = lotSignIdx;
    let ativoL1 = null;
    let nivel2DoAtivo = [];

    for (let i = 0; i < 16 && accL1 < 95 * 365.2422; i++) {
        const durL1 = VALENS_SIGN_YEARS[s1] * 360;
        const startD = accL1;
        const endD = accL1 + durL1;
        const ativo = targetDays >= startD && targetDays < endD;
        const fromFortune = ((s1 - fortuneSignIdx + 12) % 12) + 1;
        const casaNatal = ((s1 - ascSignIdx + 12) % 12) + 1;

        const itemL1 = {
            signo: SIGNS[s1].nome,
            regente: SIGNS[s1].regente,
            anos: VALENS_SIGN_YEARS[s1],
            casaNatal,
            casaFortuna: fromFortune,
            pico: [1, 4, 7, 10].includes(fromFortune),
            inicio: fmtBR(addDaysIso(birthMs, startD)),
            fim: fmtBR(addDaysIso(birthMs, endD)),
            ativo
        };
        nivel1.push(itemL1);

        if (ativo) {
            ativoL1 = itemL1;
            let accL2 = 0;
            let s2 = s1;
            let loosing = false;
            for (let j = 0; j < 28 && accL2 < durL1; j++) {
                const durL2 = VALENS_SIGN_YEARS[s2] * 30;
                const st2 = startD + accL2;
                const en2 = Math.min(endD, st2 + durL2);
                const ativo2 = targetDays >= st2 && targetDays < en2;
                const fromFortune2 = ((s2 - fortuneSignIdx + 12) % 12) + 1;
                const casa2 = ((s2 - ascSignIdx + 12) % 12) + 1;

                nivel2DoAtivo.push({
                    signo: SIGNS[s2].nome,
                    regente: SIGNS[s2].regente,
                    meses: VALENS_SIGN_YEARS[s2],
                    casaNatal: casa2,
                    casaFortuna: fromFortune2,
                    pico: [1, 4, 7, 10].includes(fromFortune2),
                    afrouxamento: loosing,
                    inicio: fmtBR(addDaysIso(birthMs, st2)),
                    fim: fmtBR(addDaysIso(birthMs, en2)),
                    ativo: ativo2
                });

                accL2 += durL2;
                s2 = (s2 + 1) % 12;
                if (s2 === s1 && !loosing) {
                    s2 = (s1 + 6) % 12;
                    loosing = true;
                }
            }
        }
        accL1 = endD;
        s1 = (s1 + 1) % 12;
    }

    return {
        lotePos: decomposeLon(lotLon).formatado,
        signoInicial: SIGNS[lotSignIdx].nome,
        ativoL1,
        ativoL2: nivel2DoAtivo.find((x) => x.ativo) || null,
        nivel1: nivel1.slice(0, 10),
        nivel2: nivel2DoAtivo
    };
}

/* ==========================================================================
   3. DECÊNIOS (DECENNIALS — VETTIUS VALENS & FIRMICUS MATERNUS · 129 MESES)
   ========================================================================== */
function calcDecennials(planets, diurnal, birthDate, refDate) {
    const birthMs = birthDate.getTime();
    const daysPerMonth = 365.2422 / 12;
    const totalCycleDays = 129 * daysPerMonth;
    const targetDays = Math.max(0, (refDate.getTime() - birthMs) / 86400000);

    const startPlanet = diurnal ? "Sol" : "Lua";
    const startLon = planets[startPlanet];
    const order = Object.entries(planets)
        .map(([nome, lon]) => ({ nome, dist: norm360(lon - startLon) }))
        .sort((a, b) => a.dist - b.dist)
        .map((x) => x.nome);

    const periodos = [];
    let accDays = 0;

    for (let i = 0; i < 8; i++) {
        const major = order[i % order.length];
        const stM = accDays;
        const enM = accDays + totalCycleDays;
        const ativoM = targetDays >= stM && targetDays < enM;

        const subs = [];
        let accSub = 0;
        const mIdx = order.indexOf(major);
        for (let j = 0; j < order.length; j++) {
            const subP = order[(mIdx + j) % order.length];
            const meses = PLANET_MINOR_YEARS[subP];
            const durSub = meses * daysPerMonth;
            const stS = stM + accSub;
            const enS = stS + durSub;
            subs.push({
                major,
                sub: subP,
                meses,
                inicio: fmtBR(addDaysIso(birthMs, stS)),
                fim: fmtBR(addDaysIso(birthMs, enS)),
                ativo: targetDays >= stS && targetDays < enS
            });
            accSub += durSub;
        }

        periodos.push({
            planeta: major,
            inicio: fmtBR(addDaysIso(birthMs, stM)),
            fim: fmtBR(addDaysIso(birthMs, enM)),
            ativo: ativoM,
            subperiodos: subs
        });
        accDays = enM;
    }

    const ativo = periodos.find((p) => p.ativo) || periodos[0];
    const subAtivo = ativo?.subperiodos?.find((s) => s.ativo) || ativo?.subperiodos?.[0] || null;

    return { ordemZodiacal: order, ativo, subAtivo, periodos };
}

/* ==========================================================================
   4. DISTRIBUIÇÃO DA REVOLUÇÃO SOLAR & LOTES ANUAIS (ABŪ MAʿSHAR)
   ========================================================================== */
function calcSolarReturnDistribution(mapa, birthDate, refDate, natalPlanets, natalAscLon, natalLots, diurnalNatal) {
    const offsetMin = parseOffsetMin(mapa.fusoHorario || "-03:00");
    const [, bMonth, bDay] = String(mapa.dataNascimento).split("-").map(Number);
    const refY = refDate.getUTCFullYear();
    const refM = refDate.getUTCMonth() + 1;
    const refD = refDate.getUTCDate();
    const srYear = (refM < bMonth || (refM === bMonth && refD < bDay)) ? refY - 1 : refY;

    const srDate = findSolarReturnDate(natalPlanets.Sol, srYear, bMonth, bDay);
    const srTm = Astronomy.MakeTime(srDate);
    const srAng = calcAngles(srTm, mapa.latitude, mapa.longitude);
    const srPlanets = getNatalPlanetsLon(srDate);
    const srDiurnal = isAboveHorizon(srPlanets.Sol, srAng.asc);
    const srAscSignIdx = Math.floor(srAng.asc / 30);
    const natalAscSignIdx = Math.floor(natalAscLon / 30);

    const srLots = calcClassicalLots(srAng.asc, srPlanets, srDiurnal, mapa.sexo);
    const checarLote = (nome, srLon, natLon) => {
        const casaSR = ((Math.floor(srLon / 30) - srAscSignIdx + 12) % 12) + 1;
        const casaNat = ((Math.floor(srLon / 30) - natalAscSignIdx + 12) % 12) + 1;
        const angularSR = [1, 4, 7, 10].includes(casaSR);
        const orbNatal = angularDiff(srLon, natLon);
        const regSR = SIGNS[Math.floor(srLon / 30)].regente;
        const casaRegSR = ((Math.floor(srPlanets[regSR] / 30) - srAscSignIdx + 12) % 12) + 1;
        return {
            nome,
            posSR: decomposeLon(srLon).formatado,
            casaSR,
            casaNatal: casaNat,
            angularSR,
            regenteSR: regSR,
            regenteAngularSR: [1, 4, 7, 10].includes(casaRegSR),
            orbNatal: Number(orbNatal.toFixed(2)),
            retornoExato: orbNatal <= 3.0
        };
    };

    const lotesAnuais = [
        checarLote("Lote da Fortuna", srLots.fortuna, natalLots.fortuna),
        checarLote("Lote do Espírito", srLots.espirito, natalLots.espirito),
        checarLote("Lote do Casamento (Hermes/Abū Maʿshar)", srLots.casamentoHermes, natalLots.casamentoHermes),
        checarLote("Lote de Eros", srLots.eros, natalLots.eros)
    ];

    const srMs = srDate.getTime();
    const refMs = refDate.getTime();
    const monthsDist = [];
    for (let m = 0; m < 12; m++) {
        const stMs = srMs + m * (365.2422 / 12) * 86400000;
        const enMs = srMs + (m + 1) * (365.2422 / 12) * 86400000;
        const degAvancado = norm360(srAng.asc + m * 2.5);
        const termoLord = getEgyptianTermLord(degAvancado);
        const profSignIdx = (srAscSignIdx + m) % 12;
        const casaNat = ((profSignIdx - natalAscSignIdx + 12) % 12) + 1;
        monthsDist.push({
            mes: m + 1,
            inicio: fmtLocalDateBR(new Date(stMs), offsetMin),
            fim: fmtLocalDateBR(new Date(enMs), offsetMin),
            signoMes: SIGNS[profSignIdx].nome,
            regenteMes: SIGNS[profSignIdx].regente,
            divisorTermo: termoLord,
            casaNatal: casaNat,
            ativo: refMs >= stMs && refMs < enMs
        });
    }

    return {
        ano: srYear,
        dataSR: fmtLocalDateBR(srDate, offsetMin),
        ascSR: decomposeLon(srAng.asc).formatado,
        casaNatalNoAscSR: ((srAscSignIdx - natalAscSignIdx + 12) % 12) + 1,
        seitaSR: srDiurnal ? "Diurna" : "Noturna",
        lotesAnuais,
        distribuicaoMensal: monthsDist
    };
}

/* ==========================================================================
   5. PROFECÇÕES MULTI-PONTO (ASC, LUMINAR, VÊNUS, REGENTE 7 & LOTES ÁRABES)
   ========================================================================== */
function calcMultiPointProfections(natalAscLon, natalPlanets, natalLots, diurnal, birthDate, refDate) {
    const [, bMonth, bDay] = [
        birthDate.getUTCFullYear(),
        birthDate.getUTCMonth() + 1,
        birthDate.getUTCDate()
    ];
    const age = getCompletedAge(birthDate, refDate);
    let mesOffset = (refDate.getUTCMonth() + 1 - bMonth + 12) % 12;
    if (refDate.getUTCDate() < bDay) mesOffset = (mesOffset + 11) % 12;

    const ascSignIdx = Math.floor(natalAscLon / 30);
    const r7Nome = SIGNS[(ascSignIdx + 6) % 12].regente;
    const lumNome = diurnal ? "Sol" : "Lua";

    const pontos = [
        { nome: "Ascendente", lon: natalAscLon, papel: "Vida geral, corpo e rumo do ano" },
        { nome: `${lumNome} (Luminar da Seita)`, lon: natalPlanets[lumNome], papel: "Vitalidade, propósito e visibilidade" },
        { nome: "Vênus", lon: natalPlanets.Vênus, papel: "Afeto, namoros, prazer e parcerias" },
        { nome: `Regente da Casa 7 (${r7Nome})`, lon: natalPlanets[r7Nome], papel: "Casamento, cônjuge e alianças formais" },
        { nome: "Lote da Fortuna", lon: natalLots.fortuna, papel: "Recursos materiais, saúde e circunstâncias" },
        { nome: "Lote do Espírito", lon: natalLots.espirito, papel: "Carreira, escolhas e realizações" },
        { nome: "Lote do Casamento", lon: natalLots.casamentoHermes, papel: "Gatilho específico de união/matrimônio" },
        { nome: "Lote de Eros", lon: natalLots.eros, papel: "Paixões, encontros e vida romântica" }
    ];

    const profectados = pontos.map((pt) => {
        const origSignIdx = Math.floor(pt.lon / 30);
        const anualSignIdx = (origSignIdx + age) % 12;
        const mensalSignIdx = (anualSignIdx + mesOffset) % 12;
        const casaAnual = ((anualSignIdx - ascSignIdx + 12) % 12) + 1;
        const casaMensal = ((mensalSignIdx - ascSignIdx + 12) % 12) + 1;

        const contatos = [];
        if (casaAnual === 1) contatos.push("Atinge o Ascendente");
        if (casaAnual === 7) contatos.push("Atinge a Casa 7 (Parcerias)");
        if (casaAnual === 5) contatos.push("Atinge a Casa 5 (Romance)");
        if (casaAnual === 10) contatos.push("Atinge a Casa 10 (Carreira)");
        if (anualSignIdx === Math.floor(natalPlanets.Vênus / 30)) contatos.push("Signo de Vênus natal");
        if (anualSignIdx === Math.floor(natalPlanets[r7Nome] / 30)) contatos.push(`Signo de ${r7Nome} (Reg. 7)`);

        return {
            ponto: pt.nome,
            papel: pt.papel,
            posNatal: decomposeLon(pt.lon).formatado,
            signoAnual: SIGNS[anualSignIdx].nome,
            senhorAnual: SIGNS[anualSignIdx].regente,
            casaAnual,
            signoMensal: SIGNS[mensalSignIdx].nome,
            casaMensal,
            contatos
        };
    });

    return { idade: age, mesDoAnoSolar: mesOffset + 1, pontos: profectados };
}

/* ==========================================================================
   6. DIREÇÕES PRIMÁRIAS EXPANDIDAS (OA para ASC · OD para DSC · RA para MC/Planetas)
   ========================================================================== */
function calcExpandedPrimaryDirections(natalAscLon, natalMcLon, natalPlanets, natalLots, mapa, birthDate, refDate, arcKey = "ptolemy") {
    const arcPerYear = arcKey === "naibod" ? 0.985647 : 1.0;
    const birthMs = birthDate.getTime();
    const ageNow = Math.max(0, (refDate.getTime() - birthMs) / (365.2422 * 86400000));
    const ascSignIdx = Math.floor(natalAscLon / 30);
    const r7Nome = SIGNS[(ascSignIdx + 6) % 12].regente;

    const getCoord = (lon, mode) => {
        const sph = calcSphericalCoords(lon, mapa.latitude);
        if (mode === "oa") return sph.oa;
        if (mode === "od") return norm360(2 * sph.ra - sph.oa); // OD = RA + AD = 2*RA - OA
        return sph.ra;
    };

    const significators = [
        { nome: "ASC", lon: natalAscLon, mode: "oa" },
        { nome: "MC", lon: natalMcLon, mode: "ra" },
        { nome: "DSC (Casa 7)", lon: norm360(natalAscLon + 180), mode: "od" },
        { nome: "Vênus", lon: natalPlanets.Vênus, mode: "ra" },
        { nome: `Regente 7 (${r7Nome})`, lon: natalPlanets[r7Nome], mode: "ra" },
        { nome: "Sol", lon: natalPlanets.Sol, mode: "ra" },
        { nome: "Lua", lon: natalPlanets.Lua, mode: "ra" },
        { nome: "Lote do Casamento", lon: natalLots.casamentoHermes, mode: "oa" }
    ];

    const contatos = [];
    for (const sig of significators) {
        const sCoord = getCoord(sig.lon, sig.mode);

        for (const [promNome, promLon] of Object.entries(natalPlanets)) {
            if (sig.nome === promNome) continue;

            for (const asp of PTOLEMAIC_ASPECTS) {
                const offsets = asp.deg === 0 || asp.deg === 180 ? [asp.deg] : [asp.deg, 360 - asp.deg];
                for (const off of offsets) {
                    const targetLon = norm360(promLon + off);
                    const pCoord = getCoord(targetLon, sig.mode);

                    // Movimento Direto
                    const arcDir = norm360(pCoord - sCoord);
                    const ageDir = arcDir / arcPerYear;
                    if (ageDir >= Math.max(0, ageNow - 3) && ageDir <= ageNow + 5) {
                        contatos.push({
                            movimento: "Direto",
                            significador: sig.nome,
                            aspecto: `${asp.glyph} ${asp.nome}`,
                            promissor: promNome,
                            idade: Number(ageDir.toFixed(2)),
                            dataAprox: fmtBR(addDaysIso(birthMs, ageDir * 365.2422)),
                            ativo: Math.abs(ageDir - ageNow) <= 0.75
                        });
                    }

                    // Movimento Converso
                    const arcConv = norm360(sCoord - pCoord);
                    const ageConv = arcConv / arcPerYear;
                    if (ageConv >= Math.max(0, ageNow - 2.5) && ageConv <= ageNow + 4 && [0, 60, 120, 180].includes(asp.deg)) {
                        contatos.push({
                            movimento: "Converso",
                            significador: sig.nome,
                            aspecto: `${asp.glyph} ${asp.nome}`,
                            promissor: promNome,
                            idade: Number(ageConv.toFixed(2)),
                            dataAprox: fmtBR(addDaysIso(birthMs, ageConv * 365.2422)),
                            ativo: Math.abs(ageConv - ageNow) <= 0.75
                        });
                    }
                }
            }
        }
    }

    contatos.sort((a, b) => a.idade - b.idade);
    return {
        chave: arcKey === "naibod" ? "Naibod (0°59'08\"/ano)" : "Ptolomeu (1°/ano)",
        idadeReferencia: Number(ageNow.toFixed(2)),
        contatos: contatos.slice(0, 36)
    };
}

/* ==========================================================================
   7. FUNIL PREDITIVO DE RELACIONAMENTOS & TRÂNSITOS/LUAÇÕES NOS LOTES
   ========================================================================== */
function buildLoveFunnel(mapa, natalAscLon, natalPlanets, natalLots, diurnal, refDate, zrEros, profMulti, srDist, pdExp) {
    const ascSignIdx = Math.floor(natalAscLon / 30);
    const r7Nome = SIGNS[(ascSignIdx + 6) % 12].regente;
    const sexo = mapa.sexo || "nao_informado";

    const sigGenero = sexo === "feminino"
        ? (diurnal ? "Sol (mulher · carta diurna)" : "Marte (mulher · carta noturna)")
        : (diurnal ? "Vênus (homem · carta diurna)" : "Lua (homem · carta noturna)");

    const curPlanets = getNatalPlanetsLon(refDate);
    const ativacoesLotes = [];
    for (const [lNome, lLon] of [
        ["Lote do Casamento", natalLots.casamentoHermes],
        ["Lote de Eros", natalLots.eros]
    ]) {
        for (const pNome of ["Vênus", "Júpiter", "Marte", "Sol", "Lua", r7Nome]) {
            const orb = angularDiff(curPlanets[pNome], lLon);
            if (orb <= 2.5) {
                ativacoesLotes.push(`${pNome} em conjunção ao ${lNome} natal (orbe ${orb.toFixed(1)}°)`);
            }
        }
    }

    const luacoesNosLotes = [];
    const lotSignCas = Math.floor(natalLots.casamentoHermes / 30);
    const lotSignEros = Math.floor(natalLots.eros / 30);
    for (const [deg, tipo] of [[0, "Lua Nova"], [180, "Lua Cheia"]]) {
        const hit = Astronomy.SearchMoonPhase(deg, Astronomy.MakeTime(new Date(refDate.getTime() - 15 * 86400000)), 32);
        if (hit) {
            const mLon = getPlanetLon("Moon", hit);
            const mSign = Math.floor(mLon / 30);
            if (mSign === lotSignCas || mSign === lotSignEros) {
                luacoesNosLotes.push(`${tipo} em ${SIGNS[mSign].nome} (${hit.date.toISOString().slice(0, 10)}) ativa ${mSign === lotSignCas ? "Lote do Casamento" : "Lote de Eros"}`);
            }
        }
    }

    const confirmacoes = [];
    const pdAmor = (pdExp.contatos || []).filter((c) =>
        c.ativo && (c.significador.includes("DSC") || c.significador.includes("Vênus") || c.significador.includes("Regente 7") || c.significador.includes("Casamento"))
    );
    if (pdAmor.length) confirmacoes.push(`Direções Primárias ativas (${pdAmor.length}): ${pdAmor[0].significador} ${pdAmor[0].aspecto} ${pdAmor[0].promissor}`);

    if (zrEros.ativoL2?.pico || [5, 7].includes(zrEros.ativoL2?.casaNatal)) {
        confirmacoes.push(`Liberação Zodiacal (Eros): L2 em ${zrEros.ativoL2.signo} (Casa ${zrEros.ativoL2.casaNatal}ª${zrEros.ativoL2.pico ? " · Período de Pico" : ""})`);
    }

    const profAmor = profMulti.pontos.filter((p) => [5, 7].includes(p.casaAnual));
    if (profAmor.length) {
        confirmacoes.push(`Profecção Anual ativa Casas 5/7 via: ${profAmor.map((p) => `${p.ponto} (C.${p.casaAnual}ª)`).join(", ")}`);
    }

    const srCas = srDist.lotesAnuais.find((l) => l.nome.includes("Casamento"));
    if (srCas?.angularSR || srCas?.retornoExato) {
        confirmacoes.push(`Revolução Solar ${srDist.ano}: Lote do Casamento anual na Casa ${srCas.casaSR}ª (${srCas.angularSR ? "Angular" : ""}${srCas.retornoExato ? " · Retorno sobre o natal" : ""})`);
    }

    return {
        significadoresNatais: {
            regente7: `${r7Nome} (${decomposeLon(natalPlanets[r7Nome]).formatado})`,
            venus: decomposeLon(natalPlanets.Vênus).formatado,
            porGeneroSeita: sigGenero,
            loteCasamentoHermes: decomposeLon(natalLots.casamentoHermes).formatado,
            loteCasamentoGeral: decomposeLon(natalLots.casamentoGeral).formatado,
            loteCasamentoValens: decomposeLon(natalLots.casamentoValens).formatado,
            loteEros: decomposeLon(natalLots.eros).formatado
        },
        confirmacoes,
        ativacoesLotes: [...new Set(ativacoesLotes)],
        luacoesNosLotes
    };
}

/* ==========================================================================
   ORQUESTRADOR PRINCIPAL
   ========================================================================== */
function computeAdvancedPredictions(mapa, refDateInput, arcKey = "ptolemy") {
    const birthDate = getBaseBirthDate(mapa, "12:00:00");
    const refDate = refDateInput ? new Date(`${String(refDateInput).slice(0, 10)}T12:00:00Z`) : new Date();
    const safeRef = Number.isNaN(refDate.getTime()) ? new Date() : refDate;
    const key = arcKey === "naibod" ? "naibod" : "ptolemy";

    const natalAngles = calcAngles(Astronomy.MakeTime(birthDate), mapa.latitude, mapa.longitude);
    const natalPlanets = getNatalPlanetsLon(birthDate);
    const diurnal = mapa.seitaModo === "diurna"
        ? true
        : mapa.seitaModo === "noturna"
            ? false
            : isAboveHorizon(natalPlanets.Sol, natalAngles.asc);

    const ascSignIdx = Math.floor(natalAngles.asc / 30);
    const natalLots = calcClassicalLots(natalAngles.asc, natalPlanets, diurnal, mapa.sexo);
    const fortuneSignIdx = Math.floor(natalLots.fortuna / 30);

    const distAsc = calcDistributionsByTerms(natalAngles.asc, birthDate, safeRef, mapa.latitude, key);
    const distFortuna = calcDistributionsByTerms(natalLots.fortuna, birthDate, safeRef, mapa.latitude, key);
    const triplicidadesVida = calcTriplicityLordsOfLife(diurnal, natalPlanets, natalAngles.asc);

    const zrFortuna = calcZodiacalReleasingFull(natalLots.fortuna, fortuneSignIdx, ascSignIdx, birthDate, safeRef);
    const zrEspirito = calcZodiacalReleasingFull(natalLots.espirito, fortuneSignIdx, ascSignIdx, birthDate, safeRef);
    const zrEros = calcZodiacalReleasingFull(natalLots.eros, fortuneSignIdx, ascSignIdx, birthDate, safeRef);

    const decenios = calcDecennials(natalPlanets, diurnal, birthDate, safeRef);
    const srDist = calcSolarReturnDistribution(mapa, birthDate, safeRef, natalPlanets, natalAngles.asc, natalLots, diurnal);
    const profMulti = calcMultiPointProfections(natalAngles.asc, natalPlanets, natalLots, diurnal, birthDate, safeRef);
    const pdExp = calcExpandedPrimaryDirections(natalAngles.asc, natalAngles.mc, natalPlanets, natalLots, mapa, birthDate, safeRef, key);
    const funilAmor = buildLoveFunnel(mapa, natalAngles.asc, natalPlanets, natalLots, diurnal, safeRef, zrEros, profMulti, srDist, pdExp);

    return {
        dataReferencia: safeRef.toISOString().slice(0, 10),
        seita: diurnal ? "Diurna" : "Noturna",
        chaveArco: key,
        distribuicoes: {
            ascendente: distAsc,
            fortuna: distFortuna,
            triplicidadesVida
        },
        liberacaoZodiacal: {
            fortuna: zrFortuna,
            espirito: zrEspirito,
            eros: zrEros
        },
        decenios,
        revolucaoSolarDistribuicao: srDist,
        profeccoesMultiPonto: profMulti,
        direcoesPrimariasExpandidas: pdExp,
        funilRelacionamentos: funilAmor
    };
}

/* ==========================================================================
   8. SÍNTESE DOS 4 RELÓGIOS MEDIEVAIS (ABŪ MAʿSHAR — REGRA DA REPETIÇÃO)
   Cruza Firdaria, Direções Primárias + Divisor, Profecção Anual e Revolução Solar.
   ========================================================================== */
function synthesizeFourClocksForecast({
    age,
    yearLabel,
    firdaria,
    primaryDirection,
    profection,
    solarReturn
}) {
    const convergences = [];
    const activePlanets = [
        firdaria?.major,
        firdaria?.sub,
        primaryDirection?.termLord,
        profection?.lordOfYear
    ].filter(Boolean);

    const counts = {};
    for (const p of activePlanets) {
        counts[p] = (counts[p] || 0) + 1;
    }

    for (const [planet, count] of Object.entries(counts)) {
        if (count >= 2) {
            convergences.push(
                `Convergência Cronocratora (${planet}): ativo em ${count} relógios simultâneos, tornando seus temas natais e casas regidas o eixo dominante de ${yearLabel}.`
            );
        }
    }

    const srHouse = solarReturn?.lordOfYearSrHouse;
    const srSupport = [1, 10, 11, 5, 7, 9].includes(srHouse)
        ? `bem posicionado na Casa ${srHouse} da Revolução Solar (${solarReturn.lordOfYearSrDignity || "condição estável"}), garantindo capacidade de realização ao longo do ano`
        : `posicionado na Casa ${srHouse || "—"} da Revolução Solar, pedindo prudência, planejamento de bastidores e gestão cuidadosa de ritmo`;

    return {
        titulo: `Síntese Preditiva (${age} anos · ${yearLabel})`,
        relatorio4Relogios: [
            `• 1. Firdaria (Ciclo Maior): Período de ${firdaria?.major || "—"} com subperíodo de ${firdaria?.sub || "—"}.`,
            `• 2. Direções Primárias (Tasyīr): Ascendente dirigido em ${primaryDirection?.sign || "—"} sob o Divisor ${primaryDirection?.termLord || "—"}${primaryDirection?.activeContacts?.length ? ` (${primaryDirection.activeContacts.join(", ")})` : ""}.`,
            `• 3. Profecção Anual: Casa ${profection?.annualHouse || "—"} (${profection?.annualSign || "—"}), tendo ${profection?.lordOfYear || "—"} como Senhor do Ano (natal na Casa ${profection?.lordNatalHouse || "—"})${profection?.activatedLots?.length ? ` — ativa ${profection.activatedLots.join(", ")}` : ""}.`,
            `• 4. Revolução Solar: Ascendente anual em ${solarReturn?.srAscSign || "—"} (trazendo à tona a Casa ${solarReturn?.srAscNatalHouse || "—"} natal), com o Senhor do Ano (${profection?.lordOfYear || "—"}) ${srSupport}.`
        ].join("\n"),
        convergences
    };
}

module.exports = { computeAdvancedPredictions, synthesizeFourClocksForecast };