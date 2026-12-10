const { calculateChartPositions } = require("../ephemeris");
const { analyzeTraditionalChart, SIGNS } = require("../traditional");
const { fmtLocalHHMM } = require("../today");
const { EVENT_CATEGORIES } = require("./constants");
const { getEventosRetificacao, saveEventosRetificacao } = require("./storage");
const {
    fmtLocalHHMMSS,
    getBaseBirthDate,
    getLocalDayBoundsUtc,
    buildDayPlanetInterpolator
} = require("./helpers");
const {
    calcAnimodarPtolomeu,
    calcTrutinaHermes,
    evalBonattiPlanetaryHour
} = require("./nimudharat");
const { calcJanusTrutinaSuite } = require("./trutina-janus");
const {
    precomputeEventsContext,
    evaluateCandidateBiographical
} = require("./biographical");

const DEFAULT_WEIGHTS = {
    direcoesPrimarias: 1.0,
    profeccoes: 1.0,
    revolucaoSolar: 1.0,
    firdaria: 1.0,
    liberacaoZodiacal: 1.0,
    transitosAngulos: 1.0,
    animodar: 1.0,
    trutina: 1.0,
    horaPlanetaria: 1.0
};

function normalizeWeights(raw = {}) {
    const out = { ...DEFAULT_WEIGHTS };
    for (const k of Object.keys(DEFAULT_WEIGHTS)) {
        if (raw[k] !== undefined && !Number.isNaN(Number(raw[k]))) {
            out[k] = Math.max(0, Math.min(3, Number(raw[k])));
        }
    }
    return out;
}

function runRectification(mapa, options = {}) {
    const modo = options.modo || "fino";
    const margemMin = Math.max(15, Math.min(240, Number(options.margemMinutos) || 60));
    const gestationMonths = Math.max(7, Math.min(11, Number(options.gestationMonths) || 10));
    const primaryKey = options.primaryKey === "naibod" ? "naibod" : "ptolemy";
    const turnoInicio = Number(options.turnoInicioHora ?? 6);
    const turnoFim = Number(options.turnoFimHora ?? 12);
    const weights = normalizeWeights(options.weights);

    const { dayStartMs, dayEndMs, offsetMin } = getLocalDayBoundsUtc(mapa);
    const baseDate = getBaseBirthDate(mapa, "12:00:00");

    let windowStartMs = dayStartMs;
    let windowEndMs = dayEndMs;
    let stepMin = 10;

    if (modo === "fino") {
        windowStartMs = Math.max(dayStartMs, baseDate.getTime() - margemMin * 60000);
        windowEndMs = Math.min(dayEndMs, baseDate.getTime() + margemMin * 60000);
        stepMin = margemMin <= 45 ? 1 : 2;
    } else if (modo === "turno") {
        windowStartMs = dayStartMs + Math.max(0, Math.min(23, turnoInicio)) * 3600000;
        windowEndMs = dayStartMs + Math.max(turnoInicio + 1, Math.min(24, turnoFim)) * 3600000 - 60000;
        stepMin = 5;
    }

    const animodar = calcAnimodarPtolomeu(mapa, baseDate, windowStartMs, windowEndMs);
    const trutina = calcJanusTrutinaSuite(mapa, {
        gestationMonths,
        conceptionLat: options.conceptionLat,
        conceptionLng: options.conceptionLng
    });

    const eventos = Array.isArray(options.eventos)
        ? options.eventos
        : getEventosRetificacao(mapa.id);
    const eventsCtx = precomputeEventsContext(eventos, mapa, baseDate);
    const planetsAt = buildDayPlanetInterpolator(dayStartMs);

    const curva = [];
    const avaliados = new Map();

    // Coleta todos os horários retificados da Trutina (3 meses lunares × Tipos A-D)
    const trutinaCandidatesMs = [];
    for (const mes of (trutina.porMesLunar || [])) {
        for (const v of (mes.variantes || [])) {
            const tMs = new Date(v.retificada.dataIso).getTime();
            if (!Number.isNaN(tMs)) {
                trutinaCandidatesMs.push({ ms: tMs, classico: v.classico });
            }
        }
    }

    const evalAndStore = (ms) => {
        const key = Math.round(ms / 60000);
        if (avaliados.has(key)) return avaliados.get(key);
        const res = evaluateCandidateBiographical(ms, planetsAt, mapa, eventsCtx, primaryKey);

        const wDP = Number((res.scoresByTech.direcoesPrimarias * weights.direcoesPrimarias).toFixed(2));
        const wProf = Number((res.scoresByTech.profeccoes * weights.profeccoes).toFixed(2));
        const wRS = Number((res.scoresByTech.revolucaoSolar * weights.revolucaoSolar).toFixed(2));
        const wFird = Number((res.scoresByTech.firdaria * weights.firdaria).toFixed(2));
        const wZR = Number((res.scoresByTech.liberacaoZodiacal * weights.liberacaoZodiacal).toFixed(2));
        const wTr = Number((res.scoresByTech.transitosAngulos * weights.transitosAngulos).toFixed(2));

        let rawAnimodar = 0;
        if (animodar?.principal) {
            const diffA = Math.abs((ms - new Date(animodar.principal.dataIso).getTime()) / 60000);
            if (diffA <= 4) rawAnimodar = (5 - diffA) * 1.4;
        }

        let rawTrutina = 0;
        for (const tc of trutinaCandidatesMs) {
            const diffT = Math.abs((ms - tc.ms) / 60000);
            if (diffT <= 5) {
                const pts = (6 - diffT) * (tc.classico ? 1.25 : 0.9);
                if (pts > rawTrutina) rawTrutina = pts;
            }
        }

        const bonusBonatti = evalBonattiPlanetaryHour(new Date(ms), res.ascSignIdx, mapa);
        const wAnim = Number((rawAnimodar * weights.animodar).toFixed(2));
        const wTrut = Number((rawTrutina * weights.trutina).toFixed(2));
        const wHora = Number((bonusBonatti.score * weights.horaPlanetaria).toFixed(2));

        const scoreTotal = wDP + wProf + wRS + wFird + wZR + wTr + wAnim + wTrut + wHora;

        const full = {
            ...res,
            weightedScores: {
                direcoesPrimarias: wDP,
                profeccoes: wProf,
                revolucaoSolar: wRS,
                firdaria: wFird,
                liberacaoZodiacal: wZR,
                transitosAngulos: wTr,
                animodar: wAnim,
                trutina: wTrut,
                horaPlanetaria: wHora
            },
            bonatti: bonusBonatti,
            scoreTotal: Number(scoreTotal.toFixed(2))
        };
        avaliados.set(key, full);
        return full;
    };

    for (let ms = windowStartMs; ms <= windowEndMs; ms += stepMin * 60000) {
        const item = evalAndStore(ms);
        curva.push({
            horario: fmtLocalHHMM(new Date(ms), offsetMin),
            signoAsc: SIGNS[item.ascSignIdx].nome,
            score: item.scoreTotal
        });
    }

    if (stepMin > 1) {
        const coarseSorted = [...avaliados.values()].sort((a, b) => b.scoreTotal - a.scoreTotal);
        const peaks = [];
        for (const c of coarseSorted) {
            if (!peaks.some((p) => Math.abs(p.ms - c.ms) < 25 * 60000)) {
                peaks.push(c);
                if (peaks.length >= 4) break;
            }
        }
        for (const pk of peaks) {
            for (let dMin = -stepMin; dMin <= stepMin; dMin++) {
                const m = pk.ms + dMin * 60000;
                if (m >= windowStartMs && m <= windowEndMs) evalAndStore(m);
            }
        }
    }

    if (animodar?.principal) evalAndStore(new Date(animodar.principal.dataIso).getTime());
    if (trutina?.principal) evalAndStore(new Date(trutina.principal.dataIso).getTime());
    evalAndStore(baseDate.getTime());

    const allSorted = [...avaliados.values()].sort((a, b) => b.scoreTotal - a.scoreTotal);
    const maxScore = Math.max(1, allSorted[0]?.scoreTotal || 1);
    const topCandidatos = [];

    for (const cand of allSorted) {
        if (topCandidatos.some((t) => Math.abs(t.ms - cand.ms) < 6 * 60000)) continue;
        const dt = new Date(cand.ms);
        const horaStr = fmtLocalHHMMSS(dt, offsetMin);
        const exactChart = analyzeTraditionalChart(
            calculateChartPositions({ ...mapa, horaNascimento: horaStr }),
            { seitaModo: mapa.seitaModo }
        );

        topCandidatos.push({
            horario: horaStr,
            horarioCurto: fmtLocalHHMM(dt, offsetMin),
            dataIso: dt.toISOString(),
            diffMinutosBase: Math.round((cand.ms - baseDate.getTime()) / 60000),
            confiancaPct: Math.min(99, Math.max(10, Math.round((cand.scoreTotal / maxScore) * 100))),
            scoreTotal: cand.scoreTotal,
            seita: exactChart.seita,
            asc: exactChart.angulos.asc.formatado,
            mc: exactChart.angulos.mc.formatado,
            almuten: exactChart.almuten.vencedor,
            fortuna: exactChart.partes[0]?.formatado || "—",
            bonatti: cand.bonatti,
            scoresPorTecnica: cand.weightedScores,
            detalhesEventos: cand.detalhesEventos
        });

        if (topCandidatos.length >= 8) break;
    }

    const porSignoMap = new Map();
    for (const cand of allSorted) {
        const sNome = SIGNS[cand.ascSignIdx].nome;
        const prev = porSignoMap.get(sNome);
        if (!prev || cand.scoreTotal > prev.melhorScore) {
            porSignoMap.set(sNome, {
                signo: sNome,
                regente: SIGNS[cand.ascSignIdx].regente,
                melhorHorario: fmtLocalHHMM(new Date(cand.ms), offsetMin),
                melhorScore: cand.scoreTotal
            });
        }
    }
    const rankingSignos = [...porSignoMap.values()].sort((a, b) => b.melhorScore - a.melhorScore);

    return {
        mapa: {
            id: mapa.id,
            nome: mapa.nome,
            dataNascimento: mapa.dataNascimento,
            horaBase: mapa.horaNascimento || "12:00:00",
            cidade: mapa.cidade
        },
        parametros: {
            modo,
            margemMinutos: margemMin,
            gestationMonths,
            primaryKey,
            weights,
            totalEventos: eventos.length,
            janelaInicio: fmtLocalHHMM(new Date(windowStartMs), offsetMin),
            janelaFim: fmtLocalHHMM(new Date(windowEndMs), offsetMin)
        },
        nimudharat: { animodar, trutina },
        rankingSignos,
        topCandidatos,
        curva
    };
}

function compareCandidateTimes(mapa, horarios = [], options = {}) {
    const { dayStartMs, offsetMin } = getLocalDayBoundsUtc(mapa);
    const baseDate = getBaseBirthDate(mapa, "12:00:00");
    const primaryKey = options.primaryKey === "naibod" ? "naibod" : "ptolemy";
    const weights = normalizeWeights(options.weights);
    const eventos = Array.isArray(options.eventos) ? options.eventos : getEventosRetificacao(mapa.id);
    const eventsCtx = precomputeEventsContext(eventos, mapa, baseDate);
    const planetsAt = buildDayPlanetInterpolator(dayStartMs);

    const fuso = mapa.fusoHorario || "-03:00";
    const listaLimpa = [...new Set(horarios.filter(Boolean).map((h) => String(h).trim()))].slice(0, 6);

    return listaLimpa.map((horaRaw) => {
        const hora = horaRaw.length === 5 ? `${horaRaw}:00` : horaRaw;
        const dt = new Date(`${mapa.dataNascimento}T${hora}${fuso}`);
        if (Number.isNaN(dt.getTime())) return null;

        const bio = evaluateCandidateBiographical(dt.getTime(), planetsAt, mapa, eventsCtx, primaryKey);
        const bonatti = evalBonattiPlanetaryHour(dt, bio.ascSignIdx, mapa);
        const exactChart = analyzeTraditionalChart(
            calculateChartPositions({ ...mapa, horaNascimento: hora }),
            { seitaModo: mapa.seitaModo }
        );

        const wDP = Number((bio.scoresByTech.direcoesPrimarias * weights.direcoesPrimarias).toFixed(2));
        const wProf = Number((bio.scoresByTech.profeccoes * weights.profeccoes).toFixed(2));
        const wRS = Number((bio.scoresByTech.revolucaoSolar * weights.revolucaoSolar).toFixed(2));
        const wFird = Number((bio.scoresByTech.firdaria * weights.firdaria).toFixed(2));
        const wZR = Number((bio.scoresByTech.liberacaoZodiacal * weights.liberacaoZodiacal).toFixed(2));
        const wTr = Number((bio.scoresByTech.transitosAngulos * weights.transitosAngulos).toFixed(2));
        const wHora = Number((bonatti.score * weights.horaPlanetaria).toFixed(2));

        return {
            horario: fmtLocalHHMMSS(dt, offsetMin),
            seita: exactChart.seita,
            asc: exactChart.angulos.asc.formatado,
            mc: exactChart.angulos.mc.formatado,
            almuten: exactChart.almuten.vencedor,
            fortuna: exactChart.partes[0]?.formatado || "—",
            espirito: exactChart.partes[1]?.formatado || "—",
            bonatti,
            scoreTotal: Number((wDP + wProf + wRS + wFird + wZR + wTr + wHora).toFixed(2)),
            scoresPorTecnica: {
                direcoesPrimarias: wDP,
                profeccoes: wProf,
                revolucaoSolar: wRS,
                firdaria: wFird,
                liberacaoZodiacal: wZR,
                transitosAngulos: wTr,
                horaPlanetaria: wHora
            },
            detalhesEventos: bio.detalhesEventos
        };
    }).filter(Boolean);
}

module.exports = {
    EVENT_CATEGORIES,
    DEFAULT_WEIGHTS,
    getEventosRetificacao,
    saveEventosRetificacao,
    calcAnimodarPtolomeu,
    calcTrutinaHermes,
    calcJanusTrutinaSuite,
    runRectification,
    compareCandidateTimes
};