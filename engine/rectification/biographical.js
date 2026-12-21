const Astronomy = require("astronomy-engine");
const { norm360, getPlanetLon, calcAngles, calcMeanNodes } = require("../ephemeris");
const { SIGNS, decomposeLon, isAboveHorizon } = require("../traditional");
const { angularDiff } = require("../today");
const {
    CHALDEAN_SUB_ORDER,
    FIRDARIA_DIURNA,
    FIRDARIA_NOTURNA,
    VALENS_SIGN_YEARS,
    EVENT_CATEGORIES
} = require("./constants");
const { getEgyptianTermLord, calcSphericalCoords, findSolarReturnDate } = require("./helpers");

function precomputeEventsContext(eventos, mapa, baseDate) {
    const [, bMonth, bDay] = String(mapa.dataNascimento).split("-").map(Number);
    const baseSunLon = getPlanetLon("Sun", Astronomy.MakeTime(baseDate));

    return eventos.map((ev) => {
        const cat = EVENT_CATEGORIES[ev.categoria] || EVENT_CATEGORIES.carreira;
        const evDate = new Date(`${ev.data}T12:00:00Z`);
        const evTime = Astronomy.MakeTime(evDate);

        const exactAge = (evDate.getTime() - baseDate.getTime()) / (365.2422 * 86400000);
        const evY = evDate.getUTCFullYear();
        const evM = evDate.getUTCMonth() + 1;
        const evD = evDate.getUTCDate();
        let completedAge = evY - Number(String(mapa.dataNascimento).slice(0, 4));
        if (evM < bMonth || (evM === bMonth && evD < bDay)) completedAge -= 1;
        completedAge = Math.max(0, completedAge);

        let monthsSinceBday = (evM - bMonth + 12) % 12;
        if (evD < bDay) monthsSinceBday = (monthsSinceBday + 11) % 12;

        const transitos = {
            Saturno: getPlanetLon("Saturn", evTime),
            Júpiter: getPlanetLon("Jupiter", evTime),
            Marte: getPlanetLon("Mars", evTime)
        };

        const eclipses = [];
        const searchStart = new Date(evDate.getTime() - 45 * 86400000);
        for (const [phaseDeg, label] of [[0, "Eclipse Solar"], [180, "Eclipse Lunar"]]) {
            let cur = searchStart;
            for (let k = 0; k < 4; k++) {
                const hit = Astronomy.SearchMoonPhase(phaseDeg, Astronomy.MakeTime(cur), 40);
                if (!hit || hit.date.getTime() > evDate.getTime() + 45 * 86400000) break;
                const mLon = getPlanetLon("Moon", hit);
                const nodes = calcMeanNodes(hit.date);
                const distNode = Math.min(angularDiff(mLon, nodes.north), angularDiff(mLon, nodes.south));
                if ((phaseDeg === 0 && distNode <= 18.5) || (phaseDeg === 180 && distNode <= 12.5)) {
                    eclipses.push({ tipo: label, lon: mLon, data: hit.date.toISOString().slice(0, 10) });
                }
                cur = new Date(hit.date.getTime() + 20 * 86400000);
            }
        }

        const srYear = (evM < bMonth || (evM === bMonth && evD < bDay)) ? evY - 1 : evY;
        const srDate = findSolarReturnDate(baseSunLon, srYear, bMonth, bDay);
        const srAngles = calcAngles(Astronomy.MakeTime(srDate), mapa.latitude, mapa.longitude);
        const srAscSignIdx = Math.floor(srAngles.asc / 30);

        return {
            ...ev,
            cat,
            evDate,
            exactAge: Math.max(0, exactAge),
            completedAge,
            monthsSinceBday,
            transitos,
            eclipses,
            srYear,
            srAscSignIdx,
            srAscFormatado: decomposeLon(srAngles.asc).formatado
        };
    });
}

function getActiveFirdariaAtAge(ageYears, isDiurnal) {
    const seq = isDiurnal ? FIRDARIA_DIURNA : FIRDARIA_NOTURNA;
    const modAge = ((ageYears % 75) + 75) % 75;
    let acc = 0;
    for (const [planeta, dur] of seq) {
        if (modAge < acc + dur) {
            if (planeta.startsWith("Nodo")) return { major: planeta, sub: planeta };
            const frac = (modAge - acc) / dur;
            const subIdx = Math.min(6, Math.floor(frac * 7));
            const startIdx = CHALDEAN_SUB_ORDER.indexOf(planeta);
            const sub = CHALDEAN_SUB_ORDER[(startIdx + subIdx) % 7];
            return { major: planeta, sub };
        }
        acc += dur;
    }
    return { major: seq[0][0], sub: seq[0][0] };
}

function getActiveZodiacalReleasing(lotSignIdx, exactAgeYears) {
    const targetDays = exactAgeYears * 365.2422;
    let accL1 = 0;
    let s1 = lotSignIdx;

    for (let i = 0; i < 36; i++) {
        const durL1 = VALENS_SIGN_YEARS[s1] * 360;
        if (targetDays < accL1 + durL1) {
            const remDays = targetDays - accL1;
            let accL2 = 0;
            let s2 = s1;
            let loosing = false;
            for (let j = 0; j < 40; j++) {
                const durL2 = VALENS_SIGN_YEARS[s2] * 30;
                if (remDays < accL2 + durL2) return { l1SignIdx: s1, l2SignIdx: s2, loosing };
                accL2 += durL2;
                s2 = (s2 + 1) % 12;
                if (s2 === s1 && !loosing) {
                    s2 = (s1 + 6) % 12;
                    loosing = true;
                }
            }
            return { l1SignIdx: s1, l2SignIdx: s2, loosing };
        }
        accL1 += durL1;
        s1 = (s1 + 1) % 12;
    }
    return { l1SignIdx: lotSignIdx, l2SignIdx: lotSignIdx, loosing: false };
}

function evaluateCandidateBiographical(candMs, planetsAt, mapa, eventsCtx, primaryKey = "ptolemy") {
    const dt = new Date(candMs);
    const tm = Astronomy.MakeTime(dt);
    const ang = calcAngles(tm, mapa.latitude, mapa.longitude);
    const planets = planetsAt(candMs);
    const diurnal = isAboveHorizon(planets.Sol, ang.asc);

    const ascLon = ang.asc;
    const mcLon = ang.mc;
    const dscLon = norm360(ascLon + 180);
    const icLon = norm360(mcLon + 180);
    const ascSignIdx = Math.floor(ascLon / 30);

    const fortunaLon = diurnal
        ? norm360(ascLon + planets.Lua - planets.Sol)
        : norm360(ascLon + planets.Sol - planets.Lua);
    const espiritoLon = diurnal
        ? norm360(ascLon + planets.Sol - planets.Lua)
        : norm360(ascLon + planets.Lua - planets.Sol);
    const fortunaSignIdx = Math.floor(fortunaLon / 30);
    const espiritoSignIdx = Math.floor(espiritoLon / 30);

    const houseRulers = {};
    const planetHouse = {};
    for (let h = 1; h <= 12; h++) {
        houseRulers[h] = SIGNS[(ascSignIdx + h - 1) % 12].regente;
    }
    for (const [pNome, pLon] of Object.entries(planets)) {
        planetHouse[pNome] = ((Math.floor(pLon / 30) - ascSignIdx + 12) % 12) + 1;
    }

    const ascSph = calcSphericalCoords(ascLon, mapa.latitude);
    const mcSph = calcSphericalCoords(mcLon, mapa.latitude);
    const planetSph = {};
    for (const [pNome, pLon] of Object.entries(planets)) {
        planetSph[pNome] = calcSphericalCoords(pLon, mapa.latitude);
    }

    const arcPerYear = primaryKey === "naibod" ? 0.985647 : 1.0;

    const scoresByTech = {
        direcoesPrimarias: 0,
        profeccoes: 0,
        revolucaoSolar: 0,
        firdaria: 0,
        liberacaoZodiacal: 0,
        transitosAngulos: 0
    };
    const detalhesEventos = [];

    for (const ev of eventsCtx) {
        const w = (ev.peso || 2) * 0.5 * (ev.cat.peso || 1);
        const housesEv = ev.cat.casas;
        const rulersEv = new Set(housesEv.map((h) => houseRulers[h]));
        const sigsEv = new Set([...ev.cat.significadores, ...rulersEv]);
        const hits = [];

        /* A. DIREÇÕES PRIMÁRIAS (Tasyīr) */
        const targetArc = ev.exactAge * arcPerYear;
        let dpEventPts = 0;

        for (const [pNome, pSph] of Object.entries(planetSph)) {
            const relevante = sigsEv.has(pNome);
            const multRel = relevante ? 1.0 : 0.45;

            const arcMc = norm360(pSph.ra - mcSph.ra);
            for (const [aspDeg, aspNome] of [[0, "☌"], [90, "□"], [180, "☍"], [120, "△"], [60, "∗"]]) {
                const effArc = norm360(arcMc - aspDeg);
                const err = Math.abs(effArc - targetArc);
                if (err <= 1.25 && (aspDeg === 0 || aspDeg === 90 || aspDeg === 180 || relevante)) {
                    dpEventPts += (1.35 - err) * (aspDeg === 0 ? 5.2 : [90, 180].includes(aspDeg) ? 3.4 : 2.2) * multRel * w;
                    hits.push(`Direção Primária: MC ${aspNome} ${pNome} (orbe ${err.toFixed(2)}°)`);
                }
            }

            const arcAsc = norm360(pSph.oa - ascSph.oa);
            for (const [aspDeg, aspNome] of [[0, "☌"], [90, "□"], [180, "☍"], [120, "△"], [60, "∗"]]) {
                const effArc = norm360(arcAsc - aspDeg);
                const err = Math.abs(effArc - targetArc);
                if (err <= 1.25 && (aspDeg === 0 || aspDeg === 90 || aspDeg === 180 || relevante)) {
                    dpEventPts += (1.35 - err) * (aspDeg === 0 ? 5.5 : [90, 180].includes(aspDeg) ? 3.5 : 2.2) * multRel * w;
                    hits.push(`Direção Primária: ASC ${aspNome} ${pNome} (orbe ${err.toFixed(2)}°)`);
                }
            }
        }

        const dirAscApproxLon = norm360(ascLon + targetArc);
        const divBefore = getEgyptianTermLord(dirAscApproxLon - 0.8);
        const divNow = getEgyptianTermLord(dirAscApproxLon);
        if (divNow !== divBefore && sigsEv.has(divNow)) {
            dpEventPts += 2.6 * w;
            hits.push(`Divisor (al-Qāsim): ASC dirigido ingressa no Termo de ${divNow}`);
        }
        scoresByTech.direcoesPrimarias += dpEventPts;

        /* B. PROFECÇÕES ANUAIS & MENSAIS (al-Intihāʾ) */
        const profHouse = (ev.completedAge % 12) + 1;
        const profSignIdx = (ascSignIdx + profHouse - 1) % 12;
        const lordOfYear = SIGNS[profSignIdx].regente;
        const lordOfYearHouse = planetHouse[lordOfYear];
        const monthHouse = ((profHouse - 1 + ev.monthsSinceBday) % 12) + 1;

        let profPts = 0;
        if (housesEv.includes(profHouse)) {
            profPts += 4.5 * w;
            hits.push(`Profecção Anual na Casa ${profHouse}ª (Senhor do Ano: ${lordOfYear})`);
        } else if (housesEv.includes(lordOfYearHouse) || sigsEv.has(lordOfYear)) {
            profPts += 2.8 * w;
            hits.push(`Senhor do Ano (${lordOfYear}) vinculado ao tema (Casa ${lordOfYearHouse}ª)`);
        }
        if (housesEv.includes(monthHouse)) {
            profPts += 1.6 * w;
            hits.push(`Profecção Mensal na Casa ${monthHouse}ª`);
        }
        scoresByTech.profeccoes += profPts;

        /* C. REVOLUÇÃO SOLAR (Taḥwīl al-Sana) */
        const srHouseInNatal = ((ev.srAscSignIdx - ascSignIdx + 12) % 12) + 1;
        let srPts = 0;
        if (housesEv.includes(srHouseInNatal)) {
            srPts += 3.8 * w;
            hits.push(`Revolução Solar ${ev.srYear}: ASC da RS traz a Casa ${srHouseInNatal}ª natal ao foco`);
        } else if (srHouseInNatal === profHouse) {
            srPts += 2.0 * w;
            hits.push(`Revolução Solar ${ev.srYear}: ASC da RS confirma a Casa ${profHouse}ª profectada`);
        }
        scoresByTech.revolucaoSolar += srPts;

        /* D. FIRDARIA (Fardārāt) */
        const fird = getActiveFirdariaAtAge(ev.exactAge, diurnal);
        let firdPts = 0;
        if (sigsEv.has(fird.major) || housesEv.includes(planetHouse[fird.major])) {
            firdPts += 2.2 * w;
            hits.push(`Firdaria Maior (${diurnal ? "Diurna" : "Noturna"}): ${fird.major}`);
        }
        if (sigsEv.has(fird.sub) || housesEv.includes(planetHouse[fird.sub])) {
            firdPts += 2.4 * w;
            hits.push(`Subfirdaria ativa: ${fird.major}/${fird.sub}`);
        }
        scoresByTech.firdaria += firdPts;

        /* E. LIBERAÇÃO ZODIACAL (Aphesis — Vettius Valens) */
        const lotIdx = ev.cat.loteZR === "espirito" ? espiritoSignIdx : fortunaSignIdx;
        const zr = getActiveZodiacalReleasing(lotIdx, ev.exactAge);
        const l1House = ((zr.l1SignIdx - ascSignIdx + 12) % 12) + 1;
        const l2House = ((zr.l2SignIdx - ascSignIdx + 12) % 12) + 1;
        const l2FromLot = ((zr.l2SignIdx - lotIdx + 12) % 12) + 1;
        const isPeakL2 = [1, 4, 7, 10].includes(l2FromLot);

        let zrPts = 0;
        if (isPeakL2) {
            zrPts += 2.6 * w;
            hits.push(`Liberação Zodiacal (${ev.cat.loteZR === "espirito" ? "Espírito" : "Fortuna"}): Pico L2 em ${SIGNS[zr.l2SignIdx].nome} (C.${l2House}ª)${zr.loosing ? " · Afrouxamento do Vínculo" : ""}`);
        }
        if (housesEv.includes(l1House) || housesEv.includes(l2House)) {
            zrPts += 2.0 * w;
            hits.push(`Liberação Zodiacal ativa Casa ${housesEv.includes(l2House) ? l2House : l1House}ª (${SIGNS[zr.l1SignIdx].nome}/${SIGNS[zr.l2SignIdx].nome})`);
        }
        scoresByTech.liberacaoZodiacal += zrPts;

        /* F. TRÂNSITOS LENTOS & ECLIPSES SOBRE ÂNGULOS E PARTE DA FORTUNA */
        let trPts = 0;
        const pontosSensiveis = [
            ["ASC", ascLon], ["MC", mcLon], ["DSC", dscLon], ["IC", icLon], ["Fortuna", fortunaLon]
        ];
        for (const [pNome, tLon] of Object.entries(ev.transitos)) {
            for (const [ptNome, ptLon] of pontosSensiveis) {
                const diff = angularDiff(tLon, ptLon);
                const orbConj = diff;
                const orbQuad = Math.abs(diff - 90);
                const orbOpos = Math.abs(diff - 180);
                if (orbConj <= 2.2) {
                    trPts += (2.4 - orbConj) * 2.2 * w;
                    hits.push(`Trânsito: ${pNome} ☌ ${ptNome} (${orbConj.toFixed(1)}°)`);
                } else if (orbOpos <= 1.8 && (ptNome === "ASC" || ptNome === "MC")) {
                    trPts += (2.0 - orbOpos) * 1.4 * w;
                    hits.push(`Trânsito: ${pNome} ☍ ${ptNome} (${orbOpos.toFixed(1)}°)`);
                } else if (orbQuad <= 1.5 && (ptNome === "ASC" || ptNome === "MC")) {
                    trPts += (1.7 - orbQuad) * 1.1 * w;
                    hits.push(`Trânsito: ${pNome} □ ${ptNome} (${orbQuad.toFixed(1)}°)`);
                }
            }
        }
        for (const ec of ev.eclipses) {
            for (const [ptNome, ptLon] of [["ASC", ascLon], ["MC", mcLon], ["Fortuna", fortunaLon]]) {
                const orb = angularDiff(ec.lon, ptLon);
                if (orb <= 3.0) {
                    trPts += (3.2 - orb) * 1.8 * w;
                    hits.push(`${ec.tipo} (${ec.data}) sobre ${ptNome} (${orb.toFixed(1)}°)`);
                }
            }
        }
        scoresByTech.transitosAngulos += trPts;

        detalhesEventos.push({
            id: ev.id,
            data: ev.data,
            titulo: ev.titulo,
            categoria: ev.cat.label,
            hits: hits.slice(0, 8)
        });
    }

    const totalBiografico = Object.values(scoresByTech).reduce((a, b) => a + b, 0);
    return {
        ms: candMs,
        ascLon,
        mcLon,
        ascSignIdx,
        fortunaLon,
        diurnal,
        scoresByTech,
        totalBiografico,
        detalhesEventos
    };
}

/* Calibração Biográfica Direta por Arco Equatorial (Chave de Naibod: 0°59'08"/ano) */
function calibrateBirthTimeByEvents(birthDate, events = [], computeDirectedArcsAtAge) {
    const NAIBOD_RATE = 0.98564733;
    const msPerTropicalYear = 365.24219 * 86400000;
    const birthMs = birthDate instanceof Date ? birthDate.getTime() : new Date(birthDate).getTime();

    return (events || []).map((ev) => {
        const evDate = ev.date instanceof Date ? ev.date : new Date(ev.date);
        const exactAge = (evDate.getTime() - birthMs) / msPerTropicalYear;
        const expectedArc = exactAge * NAIBOD_RATE;
        const contacts = typeof computeDirectedArcsAtAge === "function" ? (computeDirectedArcsAtAge(exactAge) || []) : [];
        const bestMatch = [...contacts].sort((a, b) => Math.abs(a.arcDiff) - Math.abs(b.arcDiff))[0];
        const timeCorrectionMinutes = bestMatch ? Number((bestMatch.arcDiff * 4).toFixed(1)) : 0;

        return {
            evento: ev.label || ev.titulo || "Evento",
            idadeExata: Number(exactAge.toFixed(2)),
            arcoNaibod: `${expectedArc.toFixed(2)}°`,
            contatoMaisProximo: bestMatch ? bestMatch.description : "Nenhum contato estreito encontrado",
            ajusteSugeridoMinutos: timeCorrectionMinutes
        };
    });
}

module.exports = {
    precomputeEventsContext,
    getActiveFirdariaAtAge,
    getActiveZodiacalReleasing,
    evaluateCandidateBiographical,
    calibrateBirthTimeByEvents
};