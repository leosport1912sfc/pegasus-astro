const Astronomy = require("astronomy-engine");
const {
    norm360,
    getPlanetLon,
    calcAngles,
    isDiurnalChart,
    findExactAngleCrossing
} = require("../ephemeris");
const { SIGNS, decomposeLon, isAboveHorizon } = require("../traditional");
const {
    calcPlanetaryHours,
    parseOffsetMin,
    fmtLocalHHMM,
    fmtLocalDateBR
} = require("../today");
const { DOROTHEAN_TRIPLICITY, SIGN_ELEMENT, PLANET_NATURE } = require("./constants");
const { fmtLocalHHMMSS, getLocalDayBoundsUtc, getDegreeAlmuten } = require("./helpers");

function findPrenatalSyzygy(birthDate) {
    const startMs = birthDate.getTime() - 32 * 86400000;
    let latest = null;

    for (const [phaseDeg, tipo] of [[0, "Lua Nova"], [180, "Lua Cheia"]]) {
        let cursor = new Date(startMs);
        for (let guard = 0; guard < 3; guard++) {
            const hit = Astronomy.SearchMoonPhase(phaseDeg, Astronomy.MakeTime(cursor), 35);
            if (!hit || hit.date.getTime() >= birthDate.getTime()) break;
            if (!latest || hit.date.getTime() > latest.date.getTime()) {
                latest = { tipo, phaseDeg, date: hit.date };
            }
            cursor = new Date(hit.date.getTime() + 10 * 86400000);
        }
    }
    return latest;
}

function findAngleMatchingDegInSign(targetDegInSign, windowStartMs, windowEndMs, lat, lon, angleKey) {
    const matches = [];
    const stepMs = 4 * 60000;
    const degAt = (ms) => {
        const ang = calcAngles(Astronomy.MakeTime(new Date(ms)), lat, lon);
        return (angleKey === "mc" ? ang.mc : ang.asc) % 30;
    };

    let prevMs = windowStartMs;
    let prevVal = degAt(prevMs);

    for (let curMs = windowStartMs + stepMs; curMs <= windowEndMs; curMs += stepMs) {
        const curVal = degAt(curMs);
        if (curVal >= prevVal && prevVal <= targetDegInSign && curVal >= targetDegInSign) {
            let lo = prevMs, hi = curMs;
            for (let i = 0; i < 12; i++) {
                const mid = (lo + hi) / 2;
                if (degAt(mid) < targetDegInSign) lo = mid;
                else hi = mid;
            }
            matches.push(new Date((lo + hi) / 2));
        }
        prevMs = curMs;
        prevVal = curVal;
    }
    return matches;
}

/* TÉCNICA 1: ANIMODAR DE PTOLOMEU (TETRABIBLOS III.2 · IBN EZRA · BONATTI) */
function calcAnimodarPtolomeu(mapa, baseDate, windowStartMs, windowEndMs) {
    const offsetMin = parseOffsetMin(mapa.fusoHorario || "-03:00");
    const syz = findPrenatalSyzygy(baseDate);
    if (!syz) return null;

    const syzTime = Astronomy.MakeTime(syz.date);
    const syzAngles = calcAngles(syzTime, mapa.latitude, mapa.longitude);
    const syzDiurnal = isDiurnalChart(syzTime, mapa.latitude, mapa.longitude);
    const syzSunLon = getPlanetLon("Sun", syzTime);
    const syzMoonLon = getPlanetLon("Moon", syzTime);

    let activeLon = syzSunLon;
    let luminarUsado = "Sol/Lua (Lua Nova)";
    if (syz.tipo === "Lua Cheia") {
        const sunAbove = isAboveHorizon(syzSunLon, syzAngles.asc);
        activeLon = sunAbove ? syzSunLon : syzMoonLon;
        luminarUsado = sunAbove ? "Sol (acima do horizonte na Lua Cheia)" : "Lua (acima do horizonte na Lua Cheia)";
    }

    const almutenSyz = getDegreeAlmuten(activeLon, syzDiurnal);
    const bodyMap = { Sol: "Sun", Lua: "Moon", Mercúrio: "Mercury", Vênus: "Venus", Marte: "Mars", Júpiter: "Jupiter", Saturno: "Saturn" };
    const natalLordLon = getPlanetLon(bodyMap[almutenSyz.vencedor], Astronomy.MakeTime(baseDate));
    const natalLordPos = decomposeLon(natalLordLon);
    const targetDeg = natalLordPos.degInSign;

    const baseAng = calcAngles(Astronomy.MakeTime(baseDate), mapa.latitude, mapa.longitude);
    const diffAscBase = Math.abs((baseAng.asc % 30) - targetDeg);
    const diffMcBase = Math.abs((baseAng.mc % 30) - targetDeg);
    const anguloMaisProximo = diffMcBase < diffAscBase ? "MC" : "ASC";

    const ascHits = findAngleMatchingDegInSign(targetDeg, windowStartMs, windowEndMs, mapa.latitude, mapa.longitude, "asc");
    const mcHits = findAngleMatchingDegInSign(targetDeg, windowStartMs, windowEndMs, mapa.latitude, mapa.longitude, "mc");

    const formatHit = (dt, tipo) => {
        const ang = calcAngles(Astronomy.MakeTime(dt), mapa.latitude, mapa.longitude);
        const diffMin = Math.round((dt.getTime() - baseDate.getTime()) / 60000);
        return {
            tipo,
            horario: fmtLocalHHMMSS(dt, offsetMin),
            horarioCurto: fmtLocalHHMM(dt, offsetMin),
            dataIso: dt.toISOString(),
            diffMinutos: diffMin,
            asc: decomposeLon(ang.asc).formatado,
            mc: decomposeLon(ang.mc).formatado
        };
    };

    const candidatosAsc = ascHits.map((d) => formatHit(d, "ASC")).sort((a, b) => Math.abs(a.diffMinutos) - Math.abs(b.diffMinutos));
    const candidatosMc = mcHits.map((d) => formatHit(d, "MC")).sort((a, b) => Math.abs(a.diffMinutos) - Math.abs(b.diffMinutos));
    const principal = anguloMaisProximo === "MC" ? (candidatosMc[0] || candidatosAsc[0]) : (candidatosAsc[0] || candidatosMc[0]);

    return {
        tecnica: "Animodar de Ptolomeu",
        sizigia: {
            tipo: syz.tipo,
            data: `${fmtLocalDateBR(syz.date, offsetMin)} às ${fmtLocalHHMM(syz.date, offsetMin)}`,
            luminarUsado,
            grauSizigia: decomposeLon(activeLon).formatado,
            seitaSizigia: syzDiurnal ? "Diurna" : "Noturna"
        },
        almutenSizigia: {
            planeta: almutenSyz.vencedor,
            pontos: almutenSyz.pontos,
            detalhes: almutenSyz.ranking[0].detalhes,
            posicaoNatal: natalLordPos.formatado,
            grauAlvo: Number(targetDeg.toFixed(2))
        },
        anguloPreferencial: anguloMaisProximo,
        principal: principal || null,
        candidatosAsc: candidatosAsc.slice(0, 3),
        candidatosMc: candidatosMc.slice(0, 3)
    };
}

/* TÉCNICA 2: TRUTINA DE HERMES (MOʾZNEI ḤANOK · VALENS · IBN EZRA · BONATTI) */
function calcTrutinaHermes(mapa, baseDate, gestacaoModo = "normal") {
    const { dayStartMs, offsetMin } = getLocalDayBoundsUtc(mapa);
    const baseTime = Astronomy.MakeTime(baseDate);
    const baseAngles = calcAngles(baseTime, mapa.latitude, mapa.longitude);
    const natalMoonLon = getPlanetLon("Moon", baseTime);
    const moonAbove = isAboveHorizon(natalMoonLon, baseAngles.asc);
    const baseAsc = baseAngles.asc;
    const baseDsc = norm360(baseAsc + 180);

    const baseCycles = gestacaoModo === "prematuro" ? 9.5 : gestacaoModo === "postermo" ? 10.5 : 10.0;
    const baseDays = baseCycles * 27.321661;
    const meanLunarDailyMotion = 13.176358;

    const distHorizonte = moonAbove
        ? norm360(baseDsc - natalMoonLon)
        : norm360(natalMoonLon - baseAsc);
    const ajusteDias = distHorizonte / meanLunarDailyMotion;

    const cenarios = [];
    const modosTrutina = [
        { nome: "Clássico (ASC Natal = Lua Concepção)", tipo: "ASC", dias: moonAbove ? (baseDays - ajusteDias) : (baseDays + ajusteDias) },
        { nome: "Alternativo (DSC Natal = Lua Concepção)", tipo: "DSC", dias: moonAbove ? (baseDays + ajusteDias) : (baseDays - ajusteDias) }
    ];

    for (const mod of modosTrutina) {
        const approxConceptMs = baseDate.getTime() - mod.dias * 86400000;
        const conceptDayStart = approxConceptMs - 12 * 3600000;

        const conceptAngleTarget = mod.tipo === "ASC" ? natalMoonLon : norm360(natalMoonLon + 180);
        const conceptDt = findExactAngleCrossing(conceptAngleTarget, conceptDayStart, mapa.latitude, mapa.longitude, "asc");
        if (!conceptDt) continue;

        const conceptMoonLon = getPlanetLon("Moon", Astronomy.MakeTime(conceptDt));
        const targetBirthAscLon = mod.tipo === "ASC" ? conceptMoonLon : norm360(conceptMoonLon + 180);

        let rectDt = findExactAngleCrossing(targetBirthAscLon, dayStartMs, mapa.latitude, mapa.longitude, "asc");
        if (!rectDt) continue;

        const refinedNatalMoon = getPlanetLon("Moon", Astronomy.MakeTime(rectDt));
        const refinedConceptTarget = mod.tipo === "ASC" ? refinedNatalMoon : norm360(refinedNatalMoon + 180);
        const conceptDt2 = findExactAngleCrossing(refinedConceptTarget, conceptDayStart, mapa.latitude, mapa.longitude, "asc") || conceptDt;
        const conceptMoonLon2 = getPlanetLon("Moon", Astronomy.MakeTime(conceptDt2));
        const finalTargetAsc = mod.tipo === "ASC" ? conceptMoonLon2 : norm360(conceptMoonLon2 + 180);
        rectDt = findExactAngleCrossing(finalTargetAsc, dayStartMs, mapa.latitude, mapa.longitude, "asc") || rectDt;

        const finalAng = calcAngles(Astronomy.MakeTime(rectDt), mapa.latitude, mapa.longitude);
        const diffMin = Math.round((rectDt.getTime() - baseDate.getTime()) / 60000);
        const gestacaoReal = Number(((rectDt.getTime() - conceptDt2.getTime()) / 86400000).toFixed(2));

        cenarios.push({
            variante: mod.nome,
            tipo: mod.tipo,
            horario: fmtLocalHHMMSS(rectDt, offsetMin),
            horarioCurto: fmtLocalHHMM(rectDt, offsetMin),
            dataIso: rectDt.toISOString(),
            diffMinutos: diffMin,
            asc: decomposeLon(finalAng.asc).formatado,
            mc: decomposeLon(finalAng.mc).formatado,
            concepcaoData: `${fmtLocalDateBR(conceptDt2, offsetMin)} às ${fmtLocalHHMM(conceptDt2, offsetMin)}`,
            luaConcepcao: decomposeLon(conceptMoonLon2).formatado,
            gestacaoDias: gestacaoReal
        });
    }

    cenarios.sort((a, b) => Math.abs(a.diffMinutos) - Math.abs(b.diffMinutos));
    return {
        tecnica: "Trutina de Hermes (Moʾznei Ḥanok)",
        gestacaoModo,
        luaNatalAcimaHorizonte: moonAbove,
        luaNatalPos: decomposeLon(natalMoonLon).formatado,
        principal: cenarios[0] || null,
        variantes: cenarios
    };
}

/* TÉCNICA 3: CONCORDÂNCIA DA HORA PLANETÁRIA (GUIDO BONATTI) */
function evalBonattiPlanetaryHour(dateObj, ascSignIdx, mapa) {
    const ph = calcPlanetaryHours(dateObj, mapa.latitude, mapa.longitude, mapa.fusoHorario || "-03:00");
    const horaReg = ph.currentHour.planeta;
    const ascReg = SIGNS[ascSignIdx].regente;
    const elemAsc = SIGN_ELEMENT[ascSignIdx];
    const tripAsc = DOROTHEAN_TRIPLICITY[elemAsc];

    let score = 0;
    let relacao = "Sem vínculo direto";
    if (horaReg === ascReg) {
        score = 4;
        relacao = `Concordância exata: Hora e Ascendente regidos por ${horaReg}`;
    } else if (tripAsc.includes(horaReg)) {
        score = 2.5;
        relacao = `Concordância por triplicidade: ${horaReg} participa do elemento ${elemAsc} do ASC`;
    } else if (PLANET_NATURE[horaReg]?.seita === PLANET_NATURE[ascReg]?.seita) {
        score = 1.0;
        relacao = `Afinidade de seita entre ${horaReg} (hora) e ${ascReg} (regente do ASC)`;
    }
    return { score, horaReg, ascReg, relacao };
}

module.exports = {
    calcAnimodarPtolomeu,
    calcTrutinaHermes,
    evalBonattiPlanetaryHour
};