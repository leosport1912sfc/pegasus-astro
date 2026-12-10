const Astronomy = require("astronomy-engine");
const { norm360, getPlanetLon, calcAngles } = require("../ephemeris");
const { decomposeLon, isAboveHorizon } = require("../traditional");
const { fmtLocalHHMMSS, getBaseBirthDate } = require("./helpers");
const { parseOffsetMin, fmtLocalDateBR } = require("../today");

const LUNAR_MONTH_DAYS = 27.321582;

function signedDiffDeg(a, b) {
    return ((a - b + 540) % 360) - 180;
}

/* Encontra o instante exato próximo a approxMs onde a Lua cruza targetLon */
function solveMoonLongitude(approxMs, targetLon) {
    const stepMs = 6 * 3600000;
    let bestT = approxMs;
    let bestAbs = 999;

    for (let dt = -15 * 86400000; dt <= 15 * 86400000; dt += stepMs) {
        const t = approxMs + dt;
        const lon = getPlanetLon("Moon", Astronomy.MakeTime(new Date(t)));
        const err = Math.abs(signedDiffDeg(lon, targetLon));
        if (err < bestAbs) {
            bestAbs = err;
            bestT = t;
        }
    }

    let t = bestT;
    for (let i = 0; i < 8; i++) {
        const lon = getPlanetLon("Moon", Astronomy.MakeTime(new Date(t)));
        const err = signedDiffDeg(lon, targetLon);
        if (Math.abs(err) < 0.0002) break;
        const lon2 = getPlanetLon("Moon", Astronomy.MakeTime(new Date(t + 600000)));
        const velPerMs = signedDiffDeg(lon2, lon) / 600000;
        if (Math.abs(velPerMs) < 1e-12) break;
        t -= err / velPerMs;
    }
    return t;
}

/* Encontra o instante em ±12h de centerMs onde o Ascendente (na lat/lng dada) cruza targetAscLon */
function solveAscendantTime(centerMs, targetAscLon, lat, lng) {
    const stepMs = 10 * 60000;
    let bestT = centerMs;
    let bestAbs = 999;

    for (let dt = -12 * 3600000; dt <= 12 * 3600000; dt += stepMs) {
        const t = centerMs + dt;
        const asc = calcAngles(Astronomy.MakeTime(new Date(t)), lat, lng).asc;
        const err = Math.abs(signedDiffDeg(asc, targetAscLon));
        if (err < bestAbs) {
            bestAbs = err;
            bestT = t;
        }
    }

    let t = bestT;
    for (let i = 0; i < 10; i++) {
        const asc = calcAngles(Astronomy.MakeTime(new Date(t)), lat, lng).asc;
        const err = signedDiffDeg(asc, targetAscLon);
        if (Math.abs(err) < 0.0003) break;
        const asc2 = calcAngles(Astronomy.MakeTime(new Date(t + 60000)), lat, lng).asc;
        const velPerMs = signedDiffDeg(asc2, asc) / 60000;
        if (Math.abs(velPerMs) < 1e-12) break;
        t -= err / velPerMs;
    }
    return t;
}

const CHART_TYPES = [
    {
        code: "A",
        titulo: "Tipo A — Lua(C) ☌ ASC(N) · ASC(C) ☌ Lua(N) → ASC(Ret) ☌ Lua(C)",
        moonTarget: "asc",
        ascTarget: "moon",
        rectTarget: "conj"
    },
    {
        code: "B",
        titulo: "Tipo B — Lua(C) ☌ ASC(N) · ASC(C) ☍ Lua(N) → ASC(Ret) ☌ Lua(C)",
        moonTarget: "asc",
        ascTarget: "oppMoon",
        rectTarget: "conj"
    },
    {
        code: "C",
        titulo: "Tipo C — Lua(C) ☌ DSC(N) · ASC(C) ☌ Lua(N) → ASC(Ret) ☍ Lua(C)",
        moonTarget: "dsc",
        ascTarget: "moon",
        rectTarget: "opp"
    },
    {
        code: "D",
        titulo: "Tipo D — Lua(C) ☌ DSC(N) · ASC(C) ☍ Lua(N) → ASC(Ret) ☍ Lua(C)",
        moonTarget: "dsc",
        ascTarget: "oppMoon",
        rectTarget: "opp"
    }
];

function calcJanusTrutinaSuite(mapa, options = {}) {
    const birthDate = getBaseBirthDate(mapa, "12:00:00");
    const birthMs = birthDate.getTime();
    const offsetMin = parseOffsetMin(mapa.fusoHorario || "-03:00");
    const gestMonths = Math.max(7, Math.min(11, Number(options.gestationMonths) || 10));

    const concLat = options.conceptionLat !== undefined ? Number(options.conceptionLat) : Number(mapa.latitude);
    const concLng = options.conceptionLng !== undefined ? Number(options.conceptionLng) : Number(mapa.longitude);

    const tmBirth = Astronomy.MakeTime(birthDate);
    const natalAngles = calcAngles(tmBirth, mapa.latitude, mapa.longitude);
    const natalAsc = natalAngles.asc;
    const natalDsc = norm360(natalAsc + 180);
    const natalMoon = getPlanetLon("Moon", tmBirth);
    const natalSun = getPlanetLon("Sun", tmBirth);
    const luaAcima = isAboveHorizon(natalMoon, natalAsc);
    const luaCrescente = norm360(natalMoon - natalSun) < 180;

    const tipoClassicoSugerido = luaAcima
        ? (luaCrescente ? "C" : "A")
        : (luaCrescente ? "A" : "C");

    const monthsList = [gestMonths - 1, gestMonths, gestMonths + 1];
    const porMesLunar = [];

    for (const m of monthsList) {
        const approxConcMs = birthMs - m * LUNAR_MONTH_DAYS * 86400000;
        const variantes = CHART_TYPES.map((ct) => {
            const mTargetLon = ct.moonTarget === "asc" ? natalAsc : natalDsc;
            const aTargetLon = ct.ascTarget === "moon" ? natalMoon : norm360(natalMoon + 180);

            // 1. Carta de Concepção (Conception Chart)
            const tMoon = solveMoonLongitude(approxConcMs, mTargetLon);
            const tConc = solveAscendantTime(tMoon, aTargetLon, concLat, concLng);
            const dtConc = new Date(tConc);
            const tmConc = Astronomy.MakeTime(dtConc);
            const concMoonLon = getPlanetLon("Moon", tmConc);
            const concAngles = calcAngles(tmConc, concLat, concLng);

            // 2. Carta Natal Retificada (Rectified Natal Chart)
            const natalRectAscTarget = ct.rectTarget === "conj" ? concMoonLon : norm360(concMoonLon + 180);
            const tRect = solveAscendantTime(birthMs, natalRectAscTarget, mapa.latitude, mapa.longitude);
            const dtRect = new Date(tRect);
            const rectAngles = calcAngles(Astronomy.MakeTime(dtRect), mapa.latitude, mapa.longitude);
            const diffMin = Number(((tRect - birthMs) / 60000).toFixed(2));
            const gestacaoDias = Number(((tRect - tConc) / 86400000).toFixed(2));

            return {
                tipo: ct.code,
                titulo: ct.titulo,
                classico: ct.code === tipoClassicoSugerido && m === gestMonths,
                concepcao: {
                    data: fmtLocalDateBR(dtConc, offsetMin),
                    hora: fmtLocalHHMMSS(dtConc, offsetMin),
                    dataIso: dtConc.toISOString(),
                    lua: decomposeLon(concMoonLon).formatado,
                    asc: decomposeLon(concAngles.asc).formatado,
                    mc: decomposeLon(concAngles.mc).formatado
                },
                retificada: {
                    data: fmtLocalDateBR(dtRect, offsetMin),
                    horario: fmtLocalHHMMSS(dtRect, offsetMin),
                    dataIso: dtRect.toISOString(),
                    diffMinutos: diffMin,
                    asc: decomposeLon(rectAngles.asc).formatado,
                    mc: decomposeLon(rectAngles.mc).formatado,
                    gestacaoDias
                }
            };
        });

        porMesLunar.push({
            mesesLunares: m,
            diasNominal: Number((m * LUNAR_MONTH_DAYS).toFixed(2)),
            semanasAprox: Math.round((m * LUNAR_MONTH_DAYS) / 7),
            variantes
        });
    }

    // 3. Bailey Quickening Chart (5 meses lunares = 136,60791 dias antes do nascimento)
    const approxQuickMs = birthMs - 5 * LUNAR_MONTH_DAYS * 86400000;
    const tQuick = solveAscendantTime(approxQuickMs, natalAsc, concLat, concLng);
    const dtQuick = new Date(tQuick);
    const tmQuick = Astronomy.MakeTime(dtQuick);
    const quickAngles = calcAngles(tmQuick, concLat, concLng);
    const quickMoon = getPlanetLon("Moon", tmQuick);

    const nominal = porMesLunar.find((x) => x.mesesLunares === gestMonths) || porMesLunar[1];
    const melhor = [...nominal.variantes].sort(
        (a, b) => Math.abs(a.retificada.diffMinutos) - Math.abs(b.retificada.diffMinutos)
    )[0];

    return {
        parametros: {
            mesesLunaresSelecionados: gestMonths,
            diasPorMesLunar: LUNAR_MONTH_DAYS,
            luaNatal: decomposeLon(natalMoon).formatado,
            ascNatal: decomposeLon(natalAsc).formatado,
            luaAcimaHorizonte: luaAcima,
            luaCrescente,
            tipoClassicoSugerido
        },
        principal: melhor ? {
            tipo: melhor.tipo,
            horario: melhor.retificada.horario,
            dataIso: melhor.retificada.dataIso,
            diffMinutos: melhor.retificada.diffMinutos,
            asc: melhor.retificada.asc,
            mc: melhor.retificada.mc
        } : null,
        porMesLunar,
        baileyQuickening: {
            data: fmtLocalDateBR(dtQuick, offsetMin),
            hora: fmtLocalHHMMSS(dtQuick, offsetMin),
            dataIso: dtQuick.toISOString(),
            diasAntesNascimento: Number((5 * LUNAR_MONTH_DAYS).toFixed(2)),
            asc: decomposeLon(quickAngles.asc).formatado,
            mc: decomposeLon(quickAngles.mc).formatado,
            lua: decomposeLon(quickMoon).formatado
        }
    };
}

module.exports = { calcJanusTrutinaSuite, LUNAR_MONTH_DAYS };