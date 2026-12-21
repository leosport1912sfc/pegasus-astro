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

/* TÉCNICA 1: ANIMODAR CLÁSSICO (ALMUTEN DA SIZÍGIA + REGENTE DOMICILIAR) */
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
    let luminarUsado = "o grau conjunto do Sol e da Lua na Lua Nova";
    if (syz.tipo === "Lua Cheia") {
        const sunAbove = isAboveHorizon(syzSunLon, syzAngles.asc);
        activeLon = sunAbove ? syzSunLon : syzMoonLon;
        luminarUsado = sunAbove
            ? "o Sol, por estar acima do horizonte no instante da Lua Cheia"
            : "a Lua, por estar acima do horizonte no instante da Lua Cheia";
    }

    const bodyMap = { Sol: "Sun", Lua: "Moon", Mercúrio: "Mercury", Vênus: "Venus", Marte: "Mars", Júpiter: "Jupiter", Saturno: "Saturn" };
    const almutenSyz = getDegreeAlmuten(activeLon, syzDiurnal);
    const domSyzSignIdx = Math.floor(norm360(activeLon) / 30);
    const domRegenteNome = SIGNS[domSyzSignIdx].regente;

    const natalLordLon = getPlanetLon(bodyMap[almutenSyz.vencedor], Astronomy.MakeTime(baseDate));
    const natalLordPos = decomposeLon(natalLordLon);
    const targetDeg = natalLordPos.degInSign;

    const baseAng = calcAngles(Astronomy.MakeTime(baseDate), mapa.latitude, mapa.longitude);
    const diffAscBase = Math.abs((baseAng.asc % 30) - targetDeg);
    const diffMcBase = Math.abs((baseAng.mc % 30) - targetDeg);
    const anguloMaisProximo = diffMcBase < diffAscBase ? "MC" : "ASC";

    const formatHit = (dt, tipo, metodoLabel, planetaRef) => {
        const ang = calcAngles(Astronomy.MakeTime(dt), mapa.latitude, mapa.longitude);
        const diffMin = Math.round((dt.getTime() - baseDate.getTime()) / 60000);
        return {
            tipo,
            ponto: tipo === "MC" ? "Meio do Céu" : "Ascendente",
            metodo: metodoLabel,
            almuten: planetaRef,
            horario: fmtLocalHHMMSS(dt, offsetMin),
            horarioCurto: fmtLocalHHMM(dt, offsetMin),
            dataIso: dt.toISOString(),
            diffMinutos: diffMin,
            asc: decomposeLon(ang.asc).formatado,
            mc: decomposeLon(ang.mc).formatado
        };
    };

    const ascHits = findAngleMatchingDegInSign(targetDeg, windowStartMs, windowEndMs, mapa.latitude, mapa.longitude, "asc");
    const mcHits = findAngleMatchingDegInSign(targetDeg, windowStartMs, windowEndMs, mapa.latitude, mapa.longitude, "mc");

    const candidatosAsc = ascHits
        .map((d) => formatHit(d, "ASC", "Almuten da Sizígia", almutenSyz.vencedor))
        .sort((a, b) => Math.abs(a.diffMinutos) - Math.abs(b.diffMinutos));
    const candidatosMc = mcHits
        .map((d) => formatHit(d, "MC", "Almuten da Sizígia", almutenSyz.vencedor))
        .sort((a, b) => Math.abs(a.diffMinutos) - Math.abs(b.diffMinutos));

    const principal = anguloMaisProximo === "MC"
        ? (candidatosMc[0] || candidatosAsc[0])
        : (candidatosAsc[0] || candidatosMc[0]);

    // Variante complementar pelo Regente Domiciliar da Sizígia (quando difere do Almuten)
    let candidatosDomiciliar = [];
    let domLordPos = natalLordPos;
    if (domRegenteNome !== almutenSyz.vencedor) {
        const domLon = getPlanetLon(bodyMap[domRegenteNome], Astronomy.MakeTime(baseDate));
        domLordPos = decomposeLon(domLon);
        const domAscHits = findAngleMatchingDegInSign(domLordPos.degInSign, windowStartMs, windowEndMs, mapa.latitude, mapa.longitude, "asc");
        const domMcHits = findAngleMatchingDegInSign(domLordPos.degInSign, windowStartMs, windowEndMs, mapa.latitude, mapa.longitude, "mc");
        candidatosDomiciliar = [
            ...domAscHits.map((d) => formatHit(d, "ASC", "Regente Domiciliar", domRegenteNome)),
            ...domMcHits.map((d) => formatHit(d, "MC", "Regente Domiciliar", domRegenteNome))
        ].sort((a, b) => Math.abs(a.diffMinutos) - Math.abs(b.diffMinutos)).slice(0, 2);
    }

    // Lista unificada e ordenada por proximidade do horário base
    const candidatos = [...candidatosAsc.slice(0, 2), ...candidatosMc.slice(0, 2), ...candidatosDomiciliar]
        .sort((a, b) => Math.abs(a.diffMinutos) - Math.abs(b.diffMinutos));

    const syzFmt = decomposeLon(activeLon).formatado;
    const explicacao = `A lunação que precedeu o nascimento foi uma ${syz.tipo} ocorrida em ${fmtLocalDateBR(syz.date, offsetMin)} às ${fmtLocalHHMM(syz.date, offsetMin)}, tomando como referência ${luminarUsado}, situado em ${syzFmt}. O planeta com maior soma de dignidades essenciais sobre esse grau é ${almutenSyz.vencedor}, que soma ${almutenSyz.pontos} pontos e encontra-se na carta natal em ${natalLordPos.formatado}. Pela regra clássica do Animodar, o grau ocupado por esse regente tende a coincidir com o grau do ângulo mais próximo, neste caso o ${anguloMaisProximo === "MC" ? "Meio do Céu" : "Ascendente"}.${principal ? ` Dentro da janela analisada, esse alinhamento exato ocorre às ${principal.horario}, com Ascendente em ${principal.asc} e Meio do Céu em ${principal.mc}.` : " Dentro da janela escolhida não houve alinhamento exato; convém ampliar a margem de busca para observar a passagem desse grau."}${domRegenteNome !== almutenSyz.vencedor ? ` Como verificação complementar, o regente domiciliar da sizígia é ${domRegenteNome}, situado em ${domLordPos.formatado}.` : ""}`;

    return {
        tecnica: "Animodar pela Sizígia Pré-Natal",
        sizigia: {
            tipo: syz.tipo,
            data: `${fmtLocalDateBR(syz.date, offsetMin)} às ${fmtLocalHHMM(syz.date, offsetMin)}`,
            luminarUsado,
            grauSizigia: syzFmt,
            formatado: syzFmt,
            seitaSizigia: syzDiurnal ? "Diurna" : "Noturna"
        },
        almutenSizigia: {
            planeta: almutenSyz.vencedor,
            pontos: almutenSyz.pontos,
            detalhes: almutenSyz.ranking[0].detalhes,
            posicaoNatal: natalLordPos.formatado,
            formatado: natalLordPos.formatado,
            grauAlvo: Number(targetDeg.toFixed(2))
        },
        regenteDomiciliarSizigia: {
            planeta: domRegenteNome,
            posicaoNatal: domLordPos.formatado
        },
        anguloPreferencial: anguloMaisProximo,
        principal: principal || null,
        candidatosAsc: candidatosAsc.slice(0, 3),
        candidatosMc: candidatosMc.slice(0, 3),
        candidatosDomiciliar,
        candidatos,
        explicacao
    };
}

/* TÉCNICA 2: TRUTINA DE HERMES SIMPLIFICADA (COMPATIBILIDADE) */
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
        { nome: "Clássico com Ascendente igual à Lua na Concepção", tipo: "ASC", dias: moonAbove ? (baseDays - ajusteDias) : (baseDays + ajusteDias) },
        { nome: "Alternativo com Descendente igual à Lua na Concepção", tipo: "DSC", dias: moonAbove ? (baseDays + ajusteDias) : (baseDays - ajusteDias) }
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
        tecnica: "Trutina de Hermes",
        gestacaoModo,
        luaNatalAcimaHorizonte: moonAbove,
        luaNatalPos: decomposeLon(natalMoonLon).formatado,
        principal: cenarios[0] || null,
        variantes: cenarios
    };
}

/* TÉCNICA 3: CONCORDÂNCIA DA HORA PLANETÁRIA */
function evalBonattiPlanetaryHour(dateObj, ascSignIdx, mapa) {
    const ph = calcPlanetaryHours(dateObj, mapa.latitude, mapa.longitude, mapa.fusoHorario || "-03:00");
    const horaReg = ph.currentHour.planeta;
    const ascReg = SIGNS[ascSignIdx].regente;
    const elemAsc = SIGN_ELEMENT[ascSignIdx];
    const tripAsc = DOROTHEAN_TRIPLICITY[elemAsc];

    let score = 0;
    let relacao = `Sem vínculo direto entre ${horaReg}, regente da hora, e ${ascReg}, regente do Ascendente`;
    if (horaReg === ascReg) {
        score = 4;
        relacao = `Concordância exata: tanto a hora planetária quanto o signo ascendente são governados por ${horaReg}`;
    } else if (tripAsc.includes(horaReg)) {
        score = 2.5;
        relacao = `Concordância por triplicidade: ${horaReg} participa do elemento ${elemAsc} do signo ascendente`;
    } else if (PLANET_NATURE[horaReg]?.seita === PLANET_NATURE[ascReg]?.seita) {
        score = 1.0;
        relacao = `Afinidade de seita entre ${horaReg}, senhor da hora, e ${ascReg}, regente do Ascendente`;
    }
    return { score, horaReg, ascReg, relacao };
}

/* Helper objetivo de Animodar (Ptolomeu / Abū Maʿshar): diferença em graus e minutos estimados (~4 min/°) */
function calculateAnimodar({ syzygyAlmutenPlanet, syzygyAlmutenLon, currentAscLon, currentMcLon }) {
    const almDeg = norm360(syzygyAlmutenLon) % 30;
    const diffAsc = Math.abs(almDeg - (norm360(currentAscLon) % 30));
    const diffMc = Math.abs(almDeg - (norm360(currentMcLon) % 30));
    const closerAngle = diffAsc <= diffMc ? "Ascendente" : "Meio do Céu";
    const minDiff = Math.min(diffAsc, diffMc);
    const estimatedMinutesShift = Math.round(minDiff * 4);

    return {
        syzygyAlmutenPlanet,
        almutenDegInSign: Number(almDeg.toFixed(2)),
        closerAngle,
        degreeDifference: Number(minDiff.toFixed(2)),
        estimatedMinutesShift,
        summary: `Pelo Animodar da Sizígia Pré-Natal, o Almuten (${syzygyAlmutenPlanet} a ${almDeg.toFixed(2)}°) aproxima-se mais do ${closerAngle} (diferença de ${minDiff.toFixed(2)}°, equivalente a ~${estimatedMinutesShift} min de ajuste fino).`
    };
}

module.exports = {
    calcAnimodarPtolomeu,
    calculateAnimodar,
    calcTrutinaHermes,
    evalBonattiPlanetaryHour
};