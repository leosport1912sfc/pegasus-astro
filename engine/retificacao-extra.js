const Astronomy = require("astronomy-engine");
const { calculateChartPositions, norm360, getPlanetLon, toUtcDate } = require("./ephemeris");
const { analyzeTraditionalChart, SIGNS, getDignityRulersAt, decomposeLon } = require("./traditional");
const { angularDiff } = require("./today");

const OBLIQUITY_DEG = 23.4392911;
const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;
const NAIBOD_KEY = 0.98564733;
const PTOLEMY_KEY = 1.0;

function pad2(n) { return String(Math.floor(n)).padStart(2, "0"); }

function signedDiffDeg(a, b) {
    return ((a - b + 540) % 360) - 180;
}

function secToTimeStr(totalSec) {
    const s = ((Math.round(totalSec) % 86400) + 86400) % 86400;
    const hh = Math.floor(s / 3600);
    const mm = Math.floor((s % 3600) / 60);
    const ss = s % 60;
    return `${pad2(hh)}:${pad2(mm)}:${pad2(ss)}`;
}

function timeStrToSec(str = "12:00:00") {
    const [h = 12, m = 0, s = 0] = String(str).split(":").map(Number);
    return h * 3600 + m * 60 + s;
}

function degInSignDiff(d1, d2) {
    return Math.abs((norm360(d1) % 30) - (norm360(d2) % 30));
}

/* Trigonometria Esférica Clássica (Ascensão Reta, Oblíqua e Descensão Oblíqua — Alcabitius / Placidus) */
function eclipticToSpherical(lonDeg, latDeg = 0) {
    const lam = norm360(lonDeg) * DEG2RAD;
    const eps = OBLIQUITY_DEG * DEG2RAD;
    const phi = Math.max(-62, Math.min(62, Number(latDeg) || 0)) * DEG2RAD;

    const ra = norm360(Math.atan2(Math.sin(lam) * Math.cos(eps), Math.cos(lam)) * RAD2DEG);
    const dec = Math.asin(Math.max(-1, Math.min(1, Math.sin(lam) * Math.sin(eps)))) * RAD2DEG;
    const ad = Math.asin(Math.max(-0.98, Math.min(0.98, Math.tan(phi) * Math.tan(dec * DEG2RAD)))) * RAD2DEG;
    const oa = norm360(ra - ad);
    const od = norm360(ra + ad);
    return { ra, dec, ad, oa, od };
}

function invertRightAscensionToLon(targetRA) {
    const raRad = norm360(targetRA) * DEG2RAD;
    const eps = OBLIQUITY_DEG * DEG2RAD;
    return norm360(Math.atan2(Math.sin(raRad), Math.cos(raRad) * Math.cos(eps)) * RAD2DEG);
}

function invertObliqueCoordToLon(targetCoord, latDeg = 0, useDescension = false) {
    const target = norm360(targetCoord);
    let lon = target;
    for (let i = 0; i < 16; i++) {
        const sph = eclipticToSpherical(lon, latDeg);
        const cur = useDescension ? sph.od : sph.oa;
        const err = signedDiffDeg(target, cur);
        if (Math.abs(err) < 0.0002) break;
        lon = norm360(lon + err * 0.7);
    }
    return lon;
}

/* 1. Sub-métodos Clássicos de Animodar: Ptolomeu, Al-Bīrūnī e Bonatti (Conjunção/Oposição Marte–Saturno pré-natal) */
function findPreNatalMarsSaturnDegree(birthUtc) {
    let bestDiff = 999;
    let bestLon = null;
    for (let d = 1; d <= 730; d += 3) {
        const tm = Astronomy.MakeTime(new Date(birthUtc.getTime() - d * 86400000));
        const mLon = getPlanetLon("Mars", tm);
        const sLon = getPlanetLon("Saturn", tm);
        const diff = angularDiff(mLon, sLon);
        const err = Math.min(diff, Math.abs(diff - 180));
        if (err < bestDiff) {
            bestDiff = err;
            bestLon = sLon;
            if (err <= 1.2) break;
        }
    }
    return bestLon;
}

function evalAnimodarSubmethods(calculo, birthUtc) {
    const isDiurnal = calculo.seita === "Diurna";
    const ascLon = calculo.angulos.asc.lon;
    const mcLon = calculo.angulos.mc.lon;
    const sanLon = calculo.sizigiaPrenatal?.lon ?? calculo.planetas.Lua.lon;
    const luaLon = calculo.planetas.Lua.lon;
    const fortLon = calculo.partes?.[0]?.lon ?? ascLon;

    // Ptolomeu: Almutem (Exaltação ou Domicílio) da Sizígia Pré-Natal
    const rSan = getDignityRulersAt(sanLon, isDiurnal);
    const regPtol = rSan.exaltacao || rSan.domicilio;
    const degPtol = calculo.planetas[regPtol].lon;
    const orbPtol = Math.min(degInSignDiff(ascLon, degPtol), degInSignDiff(mcLon, degPtol));
    const scorePtol = Number(Math.max(0, 100 - orbPtol * 25).toFixed(1));

    // Al-Bīrūnī: grau da Lua natal ou Fortuna espelhado no ASC/MC
    const orbBirLua = Math.min(degInSignDiff(ascLon, luaLon), degInSignDiff(mcLon, luaLon));
    const orbBirFort = Math.min(degInSignDiff(ascLon, fortLon), degInSignDiff(mcLon, fortLon));
    const orbBir = Math.min(orbBirLua, orbBirFort);
    const scoreBir = Number(Math.max(0, 100 - orbBir * 25).toFixed(1));

    // Bonatti: Almutem da última Conjunção/Oposição Marte–Saturno
    const msLon = findPreNatalMarsSaturnDegree(birthUtc);
    let scoreBon = 0, orbBon = 15, regBon = "Saturno";
    if (msLon !== null) {
        const rMs = getDignityRulersAt(msLon, isDiurnal);
        regBon = rMs.exaltacao || rMs.domicilio;
        const degBon = calculo.planetas[regBon].lon;
        orbBon = Math.min(degInSignDiff(ascLon, degBon), degInSignDiff(mcLon, degBon));
        scoreBon = Number(Math.max(0, 100 - orbBon * 25).toFixed(1));
    }

    return {
        ptolomeu: { regente: regPtol, orb: Number(orbPtol.toFixed(2)), score: scorePtol },
        alBiruni: { ponto: orbBirLua <= orbBirFort ? "Lua Natal" : "Lote da Fortuna", orb: Number(orbBir.toFixed(2)), score: scoreBir },
        bonatti: { regente: regBon, orb: Number(orbBon.toFixed(2)), score: scoreBon },
        combinado: Number(((scorePtol * 0.5) + (scoreBir * 0.35) + (scoreBon * 0.15)).toFixed(1))
    };
}

/* 2. Estrelas Fixas Partis nos Ângulos (<= 1.0°) */
function checkStarsAtAngles(calculo, catalogoEstrelas = [], orbeMax = 1.0) {
    const angs = [
        { nome: "Ascendente (C.1)", lon: calculo.angulos.asc.lon },
        { nome: "Descendente (C.7)", lon: calculo.angulos.dsc.lon },
        { nome: "Meio do Céu (C.10)", lon: calculo.angulos.mc.lon },
        { nome: "Fundo do Céu (C.4)", lon: calculo.angulos.ic.lon }
    ];
    const hits = [];
    for (const a of angs) {
        for (const st of catalogoEstrelas) {
            if (st.lon === undefined) continue;
            const d = angularDiff(a.lon, st.lon);
            if (d <= orbeMax) {
                hits.push({
                    angulo: a.nome,
                    estrela: st.estrela,
                    orb: Number(d.toFixed(2)),
                    natureza: st.natureza || ""
                });
            }
        }
    }
    return hits.sort((a, b) => a.orb - b.orb);
}

/* 3. Engenharia Reversa de Evento Biográfico (Direção Primária Esférica Inversa: OA/OD/RA) */
function reverseEngineerEvent(mapa, calculo, { dataEvento, categoria, chave = "Naibod" }) {
    const dtNasc = new Date(`${mapa.dataNascimento}T12:00:00Z`);
    const dtEv = new Date(`${dataEvento}T12:00:00Z`);
    if (Number.isNaN(dtEv.getTime())) throw new Error("Data do evento inválida.");

    const idadeExata = (dtEv.getTime() - dtNasc.getTime()) / (365.2425 * 86400000);
    const arcoEsperado = idadeExata * (chave === "Ptolomeu" ? PTOLEMY_KEY : NAIBOD_KEY);
    const lat = Number(mapa.latitude) || 0;

    const mapaCat = {
        carreira: { angulo: "MC", sigs: ["Sol", "Júpiter", "Mercúrio", "Saturno", "Vênus"] },
        casamento: { angulo: "DSC", sigs: ["Vênus", "Lua", "Júpiter", "Sol"] },
        mudanca: { angulo: "ASC", sigs: ["Lua", "Marte", "Sol", "Saturno"] },
        estudos: { angulo: "MC", sigs: ["Mercúrio", "Júpiter", "Sol"] },
        saude: { angulo: "ASC", sigs: ["Marte", "Saturno"] },
        luto: { angulo: "IC", sigs: ["Saturno", "Marte", "Sol"] }
    };

    const cfg = mapaCat[categoria] || mapaCat.carreira;
    const atualLon = cfg.angulo === "MC" ? calculo.angulos.mc.lon
        : cfg.angulo === "DSC" ? calculo.angulos.dsc.lon
            : cfg.angulo === "IC" ? calculo.angulos.ic.lon
                : calculo.angulos.asc.lon;

    const atualSph = eclipticToSpherical(atualLon, lat);
    const atualCoord = (cfg.angulo === "MC" || cfg.angulo === "IC")
        ? atualSph.ra
        : cfg.angulo === "DSC" ? atualSph.od : atualSph.oa;

    const aspectos = [[0, "Conjunção"], [60, "Sextil"], [90, "Quadratura"], [120, "Trígono"], [180, "Oposição"]];
    const baseSec = timeStrToSec(mapa.horaNascimento || "12:00:00");
    const sugestoes = [];

    for (const pl of cfg.sigs) {
        const pObj = calculo.planetas[pl];
        if (!pObj) continue;
        for (const [degAsp, nomeAsp] of aspectos) {
            const offsets = degAsp === 0 || degAsp === 180 ? [degAsp] : [degAsp, 360 - degAsp];
            for (const off of offsets) {
                const alvo = norm360(pObj.lon + off);
                const alvoSph = eclipticToSpherical(alvo, lat);

                let targetCoord, grauNatalIdeal;
                if (cfg.angulo === "MC" || cfg.angulo === "IC") {
                    targetCoord = norm360(alvoSph.ra - arcoEsperado);
                    grauNatalIdeal = invertRightAscensionToLon(targetCoord);
                } else if (cfg.angulo === "DSC") {
                    targetCoord = norm360(alvoSph.od - arcoEsperado);
                    grauNatalIdeal = invertObliqueCoordToLon(targetCoord, lat, true);
                } else {
                    targetCoord = norm360(alvoSph.oa - arcoEsperado);
                    grauNatalIdeal = invertObliqueCoordToLon(targetCoord, lat, false);
                }

                // 1° de rotação equatorial (RA/OA/OD) = 239.345s de tempo civil
                const diffCoord = signedDiffDeg(targetCoord, atualCoord);
                if (Math.abs(diffCoord) <= 15) {
                    const deltaSec = Math.round(diffCoord * 239.345);
                    const horaSugerida = secToTimeStr(baseSec + deltaSec);
                    const posIdeal = decomposeLon(grauNatalIdeal);
                    sugestoes.push({
                        angulo: cfg.angulo,
                        grauNatalIdeal: posIdeal.formatado,
                        deltaMinutos: Number((deltaSec / 60).toFixed(2)),
                        horaSugerida,
                        aspectoExato: `${cfg.angulo} dirigido ${nomeAsp} ${pl} aos ${idadeExata.toFixed(2)} anos`
                    });
                }
            }
        }
    }

    return {
        idadeExata: Number(idadeExata.toFixed(2)),
        arcoEsperado: Number(arcoEsperado.toFixed(2)),
        categoria,
        sugestoes: sugestoes.sort((a, b) => Math.abs(a.deltaMinutos) - Math.abs(b.deltaMinutos)).slice(0, 8)
    };
}

/* 4. Zoom de Precisão em Segundos (±2 minutos, passo de 5 segundos · Direção Primária Esférica) */
function runPrecisionZoomSeconds(mapa, horaCentro, eventosAtivos = [], subMetodo = "combinado", catalogoEstrelas = []) {
    const centerSec = timeStrToSec(horaCentro || mapa.horaNascimento || "12:00:00");
    const birthUtc = toUtcDate(mapa.dataNascimento, horaCentro || mapa.horaNascimento || "12:00:00", mapa.fusoHorario);
    const dtNasc = new Date(`${mapa.dataNascimento}T12:00:00Z`);
    const lat = Number(mapa.latitude) || 0;
    const candidatos = [];

    for (let offset = -120; offset <= 120; offset += 5) {
        const horaStr = secToTimeStr(centerSec + offset);
        const tmpMapa = { ...mapa, horaNascimento: horaStr };
        const raw = calculateChartPositions(tmpMapa);
        const calc = analyzeTraditionalChart(raw, { seitaModo: mapa.seitaModo, sexo: mapa.sexo });

        const anim = evalAnimodarSubmethods(calc, birthUtc);
        const animScore = subMetodo === "ptolomeu" ? anim.ptolomeu.score
            : subMetodo === "alBiruni" ? anim.alBiruni.score
                : subMetodo === "bonatti" ? anim.bonatti.score
                    : anim.combinado;

        const estrelasAng = checkStarsAtAngles(calc, catalogoEstrelas, 1.0);
        const bonusEstrelas = Math.min(20, estrelasAng.length * 10);

        const ascSph = eclipticToSpherical(calc.angulos.asc.lon, lat);
        const mcSph = eclipticToSpherical(calc.angulos.mc.lon, lat);

        // Avalia precisão de Direção Primária por Ascensão Oblíqua (ASC) e Ascensão Reta (MC)
        let evScoreSum = 0;
        const evAudit = [];
        for (const ev of eventosAtivos) {
            if (ev.ativo === false || !ev.data) continue;
            const dtEv = new Date(`${ev.data}T12:00:00Z`);
            const idade = (dtEv.getTime() - dtNasc.getTime()) / (365.2425 * 86400000);
            const arco = idade * NAIBOD_KEY;
            const ascDir = invertObliqueCoordToLon(norm360(ascSph.oa + arco), lat, false);
            const mcDir = invertRightAscensionToLon(norm360(mcSph.ra + arco));
            let minErr = 99;
            for (const p of Object.values(calc.planetas)) {
                for (const ang of [0, 60, 90, 120, 180]) {
                    const e1 = Math.abs(angularDiff(ascDir, p.lon) - ang);
                    const e2 = Math.abs(angularDiff(mcDir, p.lon) - ang);
                    minErr = Math.min(minErr, e1, e2);
                }
            }
            const sc = Math.max(0, 100 - minErr * 60);
            evScoreSum += sc;
            evAudit.push({ descricao: ev.descricao || ev.data, score: Number(sc.toFixed(1)) });
        }

        const mediaEv = evAudit.length ? evScoreSum / evAudit.length : 50;
        const scoreTotal = Number((animScore * 0.45 + mediaEv * 0.45 + bonusEstrelas * 0.5).toFixed(1));

        candidatos.push({
            hora: horaStr,
            offsetSegundos: offset,
            scoreTotal,
            animodarScore: animScore,
            eventosScore: Number(mediaEv.toFixed(1)),
            asc: calc.angulos.asc.formatado,
            mc: calc.angulos.mc.formatado,
            termoAsc: getDignityRulersAt(calc.angulos.asc.lon, calc.seita === "Diurna").termo,
            almuten: calc.almuten.vencedor,
            estrelasAngulos: estrelasAng.map((e) => `${e.estrela} (${e.angulo} · ${e.orb}°)`),
            evAudit
        });
    }

    candidatos.sort((a, b) => b.scoreTotal - a.scoreTotal);
    const melhor = candidatos[0];

    const confirmados = (melhor?.evAudit || []).filter((e) => e.score >= 60);
    const divergentes = (melhor?.evAudit || []).filter((e) => e.score < 60).map((e) => ({
        evento: e.descricao,
        score: e.score,
        sugestao: "Verifique se a data é aproximada ou teste desativar este evento na caixa de seleção."
    }));

    return {
        horaCentro,
        subMetodo,
        top5: candidatos.slice(0, 5),
        auditoriaEventos: {
            total: melhor?.evAudit?.length || 0,
            confirmados: confirmados.map((c) => c.descricao),
            divergentes,
            taxaConsistencia: melhor?.evAudit?.length ? Number(((confirmados.length / melhor.evAudit.length) * 100).toFixed(1)) : 100
        }
    };
}

/* 5. Tabela Comparativa Antes vs. Depois */
function buildBeforeAfterComparison(mapa, horaRetificada, catalogoEstrelas = []) {
    const buildSnap = (hora) => {
        const tmp = { ...mapa, horaNascimento: hora };
        const raw = calculateChartPositions(tmp);
        const calc = analyzeTraditionalChart(raw, { seitaModo: mapa.seitaModo, sexo: mapa.sexo });
        const rAsc = getDignityRulersAt(calc.angulos.asc.lon, calc.seita === "Diurna");
        const casHerm = (calc.partes || []).find((p) => String(p.nome || "").includes("Hermes"))
            || (calc.partes || []).find((p) => String(p.nome || "").toLowerCase().includes("casamento"));
        const stars = checkStarsAtAngles(calc, catalogoEstrelas, 1.0).map((s) => `${s.estrela} (${s.angulo})`);
        return {
            hora: hora || "—",
            asc: calc.angulos.asc.formatado,
            termoAsc: rAsc.termo,
            faceAsc: rAsc.face,
            mc: calc.angulos.mc.formatado,
            fortuna: calc.partes?.[0]?.formatado || "—",
            casamento: casHerm?.formatado || "—",
            almuten: `${calc.almuten.vencedor} (${calc.almuten.pontos} pts)`,
            estrelas: stars.length ? stars.join(", ") : "Nenhuma"
        };
    };

    const orig = buildSnap(mapa.horaNascimento || "12:00:00");
    const ret = buildSnap(horaRetificada);

    const rows = [
        ["Horário de Nascimento", orig.hora, ret.hora],
        ["Ascendente (Grau e Signo)", orig.asc, ret.asc],
        ["Termo Egípcio do Ascendente", orig.termoAsc, ret.termoAsc],
        ["Face Caldeia do Ascendente", orig.faceAsc, ret.faceAsc],
        ["Meio do Céu (Grau e Signo)", orig.mc, ret.mc],
        ["Lote da Fortuna", orig.fortuna, ret.fortuna],
        ["Lote do Casamento", orig.casamento, ret.casamento],
        ["Almuten Figuris", orig.almuten, ret.almuten],
        ["Estrelas Fixas Partis nos Ângulos", orig.estrelas, ret.estrelas]
    ].map(([parametro, original, retificado]) => ({
        parametro, original, retificado, mudou: original !== retificado
    }));

    return { original: orig, retificado: ret, tabela: rows };
}

module.exports = {
    evalAnimodarSubmethods,
    checkStarsAtAngles,
    reverseEngineerEvent,
    runPrecisionZoomSeconds,
    buildBeforeAfterComparison
};