const { getFirdariaAtAge } = require("./time-lords");
const Astronomy = require("astronomy-engine");
const { norm360, getPlanetLon, calcAngles } = require("./ephemeris");
const { SIGNS, TRIPLICITY, decomposeLon, getDignityRulersAt, calcTwelfthPart } = require("./traditional");
const { angularDiff } = require("./today");
const { placidusArcs, NAIBOD_KEY } = require("./longevity");
const { DICIONARIOS_PEGASUS, getDictEntry } = require("./dicionarios-modulos");

const REL_DICT = DICIONARIOS_PEGASUS.aba_relacionamentos;

const OBLIQUITY_DEG = 23.4392911;
const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

const PLANET_MOIETY = { Sol: 7.5, Lua: 6.0, Saturno: 4.5, Júpiter: 4.5, Marte: 4.0, Vênus: 3.5, Mercúrio: 3.5 };
const PTOLEMAIC = [
    { nome: "Conjunção", glyph: "☌", deg: 0, tipo: "conj", signDist: 0 },
    { nome: "Sextil", glyph: "∗", deg: 60, tipo: "harm", signDist: 2 },
    { nome: "Quadratura", glyph: "□", deg: 90, tipo: "tens", signDist: 3 },
    { nome: "Trígono", glyph: "△", deg: 120, tipo: "harm", signDist: 4 },
    { nome: "Oposição", glyph: "☍", deg: 180, tipo: "tens", signDist: 6 }
];

const SIGN_CLASS = {
    Áries: { fert: "Moderado", mod: "Cardeal" },
    Touro: { fert: "Fértil", mod: "Fixo / Duradouro" },
    Gêmeos: { fert: "Estéril / Seletivo", mod: "Bicorpóreo (Múltiplo)" },
    Câncer: { fert: "Fértil (Água)", mod: "Cardeal" },
    Leão: { fert: "Estéril / Seletivo", mod: "Fixo / Duradouro" },
    Virgem: { fert: "Estéril / Seletivo", mod: "Mutável" },
    Libra: { fert: "Moderado", mod: "Cardeal" },
    Escorpião: { fert: "Fértil (Água)", mod: "Fixo / Duradouro" },
    Sagitário: { fert: "Moderado", mod: "Bicorpóreo (Múltiplo)" },
    Capricórnio: { fert: "Moderado", mod: "Cardeal" },
    Aquário: { fert: "Moderado", mod: "Fixo / Duradouro" },
    Peixes: { fert: "Fértil (Água)", mod: "Bicorpóreo (Múltiplo)" }
};

/* Anos planetários menores (Vettius Valens — Liberação Zodiacal) */
const ZR_SIGN_YEARS = [
    15, // Áries (Marte)
    8,  // Touro (Vênus)
    20, // Gêmeos (Mercúrio)
    25, // Câncer (Lua)
    19, // Leão (Sol)
    20, // Virgem (Mercúrio)
    8,  // Libra (Vênus)
    15, // Escorpião (Marte)
    12, // Sagitário (Júpiter)
    27, // Capricórnio (Saturno)
    30, // Aquário (Saturno)
    12  // Peixes (Júpiter)
];

/* Termos Egípcios Clássicos (Doroteu / Valens / Abū Maʿshar / Al-Bīrūnī) */
const EGYPTIAN_TERMS = [
    [["Júpiter", 6], ["Vênus", 12], ["Mercúrio", 20], ["Marte", 25], ["Saturno", 30]],   // Áries
    [["Vênus", 8], ["Mercúrio", 14], ["Júpiter", 22], ["Saturno", 27], ["Marte", 30]],   // Touro
    [["Mercúrio", 6], ["Júpiter", 12], ["Vênus", 17], ["Marte", 24], ["Saturno", 30]],   // Gêmeos
    [["Marte", 7], ["Vênus", 13], ["Mercúrio", 19], ["Júpiter", 26], ["Saturno", 30]],   // Câncer
    [["Júpiter", 6], ["Vênus", 11], ["Saturno", 18], ["Mercúrio", 24], ["Marte", 30]],   // Leão
    [["Mercúrio", 7], ["Vênus", 17], ["Júpiter", 21], ["Marte", 28], ["Saturno", 30]],   // Virgem
    [["Saturno", 6], ["Mercúrio", 14], ["Júpiter", 21], ["Vênus", 28], ["Marte", 30]],   // Libra
    [["Marte", 7], ["Vênus", 11], ["Mercúrio", 19], ["Júpiter", 24], ["Saturno", 30]],   // Escorpião
    [["Júpiter", 12], ["Vênus", 17], ["Mercúrio", 21], ["Saturno", 26], ["Marte", 30]],  // Sagitário
    [["Mercúrio", 7], ["Júpiter", 14], ["Vênus", 22], ["Saturno", 26], ["Marte", 30]],   // Capricórnio
    [["Mercúrio", 7], ["Vênus", 13], ["Júpiter", 20], ["Marte", 25], ["Saturno", 30]],   // Aquário
    [["Vênus", 12], ["Júpiter", 16], ["Mercúrio", 19], ["Marte", 28], ["Saturno", 30]]   // Peixes
];

const PLANET_LOVE_QUALITY = {
    Vênus: "favorece encanto, ternura, concórdia afetiva, atração espontânea e abertura para namoro ou reconciliação",
    Júpiter: "traz proteção, generosidade, boa fé, crescimento da relação, alianças respeitáveis e favorecimento a compromissos formais",
    Lua: "desperta proximidade cotidiana, busca por acolhimento, convivência doméstica e sensibilidade emocional",
    Sol: "traz clareza de intenções, visibilidade pública do vínculo, orgulho saudável e decisões assumidas à luz do dia",
    Mercúrio: "estimula diálogo, mensagens decisivas, afinidade intelectual, conversas esclarecedoras e negociações de acordos",
    Marte: "eleva a paixão, a iniciativa direta e o desejo físico, mas pede calma estratégica para evitar atritos ou precipitação",
    Saturno: "cobra seriedade, paciência, maturidade e filtro criterioso; pode atrasar contatos rasos, mas consolida compromissos duradouros"
};

const MESES_SHORT = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
const MESES_FULL = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

/* Trigonometria Esférica Clássica (Ascensão Reta e Ascensão Oblíqua — Alcabitius / Placidus) */
function signedDiffDeg(a, b) {
    return ((a - b + 540) % 360) - 180;
}

function eclipticToSpherical(lonDeg, latDeg = 0) {
    const lam = norm360(lonDeg) * DEG2RAD;
    const eps = OBLIQUITY_DEG * DEG2RAD;
    const phi = Math.max(-62, Math.min(62, Number(latDeg) || 0)) * DEG2RAD;
    const ra = norm360(Math.atan2(Math.sin(lam) * Math.cos(eps), Math.cos(lam)) * RAD2DEG);
    const dec = Math.asin(Math.max(-1, Math.min(1, Math.sin(lam) * Math.sin(eps)))) * RAD2DEG;
    const ad = Math.asin(Math.max(-0.98, Math.min(0.98, Math.tan(phi) * Math.tan(dec * DEG2RAD)))) * RAD2DEG;
    const oa = norm360(ra - ad);
    return { ra, dec, ad, oa };
}

function invertObliqueAscensionToLon(targetOA, latDeg = 0) {
    const target = norm360(targetOA);
    let lon = target;
    for (let i = 0; i < 16; i++) {
        const curOA = eclipticToSpherical(lon, latDeg).oa;
        const err = signedDiffDeg(target, curOA);
        if (Math.abs(err) < 0.0002) break;
        lon = norm360(lon + err * 0.7);
    }
    return lon;
}

function directByOA(startLon, arcDeg, latDeg = 0) {
    const baseOA = eclipticToSpherical(startLon, latDeg).oa;
    return invertObliqueAscensionToLon(norm360(baseOA + arcDeg), latDeg);
}

function safeCalcAngles(dateObj, lat, lng) {
    if (typeof calcAngles !== "function") return null;
    try {
        const res = calcAngles(Astronomy.MakeTime(dateObj), Number(lat) || 0, Number(lng) || 0);
        if (res && res.asc !== undefined) {
            return {
                asc: typeof res.asc === "object" ? norm360(res.asc.lon) : norm360(res.asc),
                mc: typeof res.mc === "object" ? norm360(res.mc.lon) : norm360(res.mc ?? 0)
            };
        }
    } catch (_) {
        try {
            const res2 = calcAngles(dateObj, Number(lat) || 0, Number(lng) || 0);
            if (res2 && res2.asc !== undefined) {
                return {
                    asc: typeof res2.asc === "object" ? norm360(res2.asc.lon) : norm360(res2.asc),
                    mc: typeof res2.mc === "object" ? norm360(res2.mc.lon) : norm360(res2.mc ?? 0)
                };
            }
        } catch (__) {
            return null;
        }
    }
    return null;
}

function parseTzHours(v) {
    if (typeof v === "number" && Number.isFinite(v)) return v;
    const mTz = String(v || "-03:00").trim().match(/^([+-]?)(\d{1,2})(?::(\d{2}))?$/);
    if (!mTz) return -3;
    const sign = mTz[1] === "-" ? -1 : 1;
    return sign * (Number(mTz[2]) + (Number(mTz[3] || 0) / 60));
}

function parseFormattedLon(str) {
    if (!str) return null;
    const m = String(str).match(/([A-Za-zÀ-ÿ]+)\s+(\d{1,2})°(\d{2})'/);
    if (!m) return null;
    const idx = SIGNS.findIndex((s) => s.nome.toLowerCase() === m[1].toLowerCase());
    if (idx === -1) return null;
    return norm360(idx * 30 + Number(m[2]) + Number(m[3]) / 60);
}

function fmtDateBR(msOrDate) {
    const dt = msOrDate instanceof Date ? msOrDate : new Date(msOrDate);
    if (Number.isNaN(dt.getTime())) return "—";
    return `${String(dt.getUTCDate()).padStart(2, "0")}/${String(dt.getUTCMonth() + 1).padStart(2, "0")}/${dt.getUTCFullYear()}`;
}

function fmtDDMM(ms) {
    const dt = new Date(ms);
    if (Number.isNaN(dt.getTime())) return "—";
    return `${String(dt.getUTCDate()).padStart(2, "0")}/${String(dt.getUTCMonth() + 1).padStart(2, "0")}`;
}

function checkAspectSimple(deg1, deg2, orbeMax = 2.0) {
    const diff = angularDiff(deg1, deg2);
    for (const asp of PTOLEMAIC) {
        const orb = Math.abs(diff - asp.deg);
        if (orb <= orbeMax) {
            return { tipo: asp.nome, glyph: asp.glyph, angulo: asp.deg, tipoQualidade: asp.tipo, orb: Number(orb.toFixed(2)) };
        }
    }
    return null;
}

function getSignAspect(idx1, idx2) {
    const dist = Math.min((idx1 - idx2 + 12) % 12, (idx2 - idx1 + 12) % 12);
    const found = PTOLEMAIC.find((a) => a.signDist === dist);
    return found ? { nome: found.nome, glyph: found.glyph, tipo: found.tipo } : null;
}

function getEgyptianTermDetails(lon) {
    const n = norm360(lon);
    const signIndex = Math.floor(n / 30);
    const degInSign = n % 30;
    const bounds = EGYPTIAN_TERMS[signIndex] || EGYPTIAN_TERMS[0];
    let prevEnd = 0;
    for (let i = 0; i < bounds.length; i++) {
        const [regente, endDeg] = bounds[i];
        if (degInSign < endDeg || i === bounds.length - 1) {
            const nextSignIdx = i === bounds.length - 1 ? (signIndex + 1) % 12 : signIndex;
            const nextTerm = i === bounds.length - 1 ? EGYPTIAN_TERMS[nextSignIdx][0] : bounds[i + 1];
            const distToNext = Math.max(0.05, endDeg - degInSign);
            const nextBoundaryLon = norm360(signIndex * 30 + endDeg);
            return {
                signIndex,
                signo: SIGNS[signIndex].nome,
                regente,
                inicioGrau: prevEnd,
                fimGrau: endDeg,
                nextBoundaryLon,
                faixa: `${prevEnd}°–${endDeg}° de ${SIGNS[signIndex].nome}`,
                grausRestantes: Number(distToNext.toFixed(2)),
                proximoRegente: nextTerm[0],
                proximoSigno: SIGNS[nextSignIdx].nome
            };
        }
        prevEnd = endDeg;
    }
    return { signIndex, signo: SIGNS[signIndex].nome, regente: SIGNS[signIndex].regente, inicioGrau: 0, fimGrau: 30, nextBoundaryLon: norm360((signIndex + 1) * 30), faixa: "", grausRestantes: 1, proximoRegente: "", proximoSigno: "" };
}

function calcAlmutemOfPoint(lon, isDiurnal) {
    const r = getDignityRulersAt(lon, isDiurnal);
    const sc = {};
    const add = (p, v) => { if (p) sc[p] = (sc[p] || 0) + v; };
    add(r.domicilio, 5);
    add(r.exaltacao, 4);
    add(r.triplicidade, 3);
    add(r.termo, 2);
    add(r.face, 1);
    const sorted = Object.entries(sc).sort((a, b) => b[1] - a[1]);
    return { vencedor: sorted[0]?.[0] || r.domicilio, pontos: sorted[0]?.[1] || 5, detalhes: r };
}

function getFortunaLon(calculo) {
    const fort = (calculo.partes || []).find((p) => String(p.nome || "").toLowerCase().includes("fortuna"));
    if (fort && fort.lon !== undefined) return norm360(fort.lon);
    const ascLon = norm360(calculo.angulos.asc.lon);
    const solLon = calculo.planetas.Sol.lon;
    const luaLon = calculo.planetas.Lua.lon;
    const isDiurnal = (calculo.seita || "Diurna") === "Diurna";
    return isDiurnal ? norm360(ascLon + luaLon - solLon) : norm360(ascLon + solLon - luaLon);
}

function getEspiritLon(calculo) {
    const esp = (calculo.partes || []).find((p) => String(p.nome || "").toLowerCase().includes("espírito") || String(p.nome || "").toLowerCase().includes("espirito"));
    if (esp && esp.lon !== undefined) return norm360(esp.lon);
    const ascLon = norm360(calculo.angulos.asc.lon);
    const solLon = calculo.planetas.Sol.lon;
    const luaLon = calculo.planetas.Lua.lon;
    const isDiurnal = (calculo.seita || "Diurna") === "Diurna";
    return isDiurnal ? norm360(ascLon + solLon - luaLon) : norm360(ascLon + luaLon - solLon);
}

/* ==========================================================================
   SIZÍGIA PRÉ-NATAL (SAN — CONJUNÇÃO OU OPOSIÇÃO SOL-LUA ANTERIOR AO NASCIMENTO)
   ========================================================================== */
function calcPrenatalSyzygy(mapa) {
    try {
        const [y = 1995, m = 1, d = 1] = String(mapa?.dataNascimento || "1995-01-01").split("-").map(Number);
        const [hh = 12, mm = 0] = String(mapa?.horaNascimento || "12:00").split(":").map(Number);
        const tz = parseTzHours(mapa?.fusoHorario);
        const birthMs = Date.UTC(y, m - 1, d, hh, mm, 0) - tz * 3600000;

        const getPhase = (ms) => {
            const tm = Astronomy.MakeTime(new Date(ms));
            return norm360(getPlanetLon("Moon", tm) - getPlanetLon("Sun", tm));
        };

        const stepMs = 6 * 3600000;
        let curMs = birthMs;
        let curPhase = getPhase(curMs);

        for (let i = 0; i < 64; i++) {
            const prevMs = curMs - stepMs;
            const prevPhase = getPhase(prevMs);

            const crossedNew = prevPhase > 300 && curPhase < 60;
            const crossedFull = prevPhase < 180 && curPhase >= 180;

            if (crossedNew || crossedFull) {
                let lo = prevMs, hi = curMs;
                for (let b = 0; b < 12; b++) {
                    const mid = (lo + hi) / 2;
                    const pMid = getPhase(mid);
                    if (crossedNew) {
                        if (pMid > 180) lo = mid;
                        else hi = mid;
                    } else {
                        if (pMid < 180) lo = mid;
                        else hi = mid;
                    }
                }
                const exactMs = (lo + hi) / 2;
                const exactTm = Astronomy.MakeTime(new Date(exactMs));
                const lon = norm360(getPlanetLon("Moon", exactTm));
                const pos = decomposeLon(lon);
                const dt = new Date(exactMs + tz * 3600000);
                const dataBR = `${String(dt.getUTCDate()).padStart(2, "0")}/${String(dt.getUTCMonth() + 1).padStart(2, "0")}/${dt.getUTCFullYear()}`;
                return {
                    tipo: crossedNew ? "Lua Nova Pré-Natal" : "Lua Cheia Pré-Natal",
                    lon,
                    signIndex: pos.signIndex,
                    signo: pos.signo,
                    formatado: pos.formatado,
                    dataBR
                };
            }
            curMs = prevMs;
            curPhase = prevPhase;
        }

        const fallbackLon = norm360(getPlanetLon("Moon", Astronomy.MakeTime(new Date(birthMs))));
        const pos = decomposeLon(fallbackLon);
        return { tipo: "Sizígia Pré-Natal", lon: fallbackLon, signIndex: pos.signIndex, signo: pos.signo, formatado: pos.formatado, dataBR: "" };
    } catch (err) {
        console.error("[calcPrenatalSyzygy]", err.message);
        return { tipo: "Sizígia Pré-Natal", lon: 0, signIndex: 0, signo: "Áries", formatado: "Áries 00°00'", dataBR: "" };
    }
}

/* Os 6 Lotes Árabes Relacionais — Unificados com traditional.js e natal-prose.js */
function get6RelationalLots(calculo, mapa) {
    const ascLon = norm360(calculo.angulos.asc.lon);
    const dscLon = norm360(calculo.angulos.dsc?.lon ?? (ascLon + 180));
    const ascSignIdx = calculo.angulos.asc.signIndex;
    const isDiurnal = (calculo.seita || "Diurna") === "Diurna";
    const sexo = String(mapa?.sexo || "nao_informado").toLowerCase();

    const solLon = calculo.planetas.Sol.lon;
    const luaLon = calculo.planetas.Lua.lon;
    const venLon = calculo.planetas.Vênus.lon;
    const satLon = calculo.planetas.Saturno.lon;
    const fortLon = getFortunaLon(calculo);
    const espLon = getEspiritLon(calculo);

    const build = (key, nome, categoria, lon, formula, dictKey) => {
        const pos = decomposeLon(lon);
        const house = ((pos.signIndex - ascSignIdx + 12) % 12) + 1;
        const disp = SIGNS[pos.signIndex].regente;
        const dispP = calculo.planetas[disp];
        return {
            key,
            nome,
            categoria,
            lon: pos.lon,
            signIndex: pos.signIndex,
            signo: pos.signo,
            grauNoSigno: Number((pos.lon % 30).toFixed(2)),
            formatado: pos.formatado,
            house,
            dispositor: disp,
            dispositorCasa: dispP?.house || 1,
            dispositorDignidade: (dispP?.dignidades || []).join(", "),
            formula,
            foco: REL_DICT.lotes_relacionamento[dictKey] || ""
        };
    };

    const hermLon = sexo === "feminino"
        ? norm360(ascLon + satLon - venLon)
        : norm360(ascLon + venLon - satLon);
    const hermFormula = sexo === "feminino"
        ? "ASC + Saturno − Vênus (Mulher · Dia e Noite)"
        : "ASC + Vênus − Saturno (Homem · Dia e Noite)";

    return [
        build("Casamento_Arabe", "Lote do Casamento (Árabe)", "casamento", ascLon + dscLon - venLon, "ASC + DSC − Vênus (Dia e Noite · sem inversão)", "casamento_arabe"),
        build("Casamento_Hermetico", "Lote do Casamento (Hermético)", "casamento", hermLon, hermFormula, "casamento_hermetico"),
        build("Eros", "Lote de Eros (Sahm al-ʿIshq)", "eros", isDiurnal ? (ascLon + venLon - espLon) : (ascLon + espLon - venLon), isDiurnal ? "ASC + Vênus − Espírito (Diurno)" : "ASC + Espírito − Vênus (Noturno)", "eros"),
        build("Uniao_Encontro", "Lote da União/Encontro (Abū Maʿshar)", "encontro", isDiurnal ? (ascLon + venLon - solLon) : (ascLon + solLon - venLon), isDiurnal ? "ASC + Vênus − Sol (Diurno)" : "ASC + Sol − Vênus (Noturno)", "uniao_encontro"),
        build("Amor_Prazer", "Lote do Amor e Prazer (Abū Maʿshar)", "eros", isDiurnal ? (ascLon + espLon - fortLon) : (ascLon + fortLon - espLon), isDiurnal ? "ASC + Espírito − Fortuna (Diurno)" : "ASC + Fortuna − Espírito (Noturno)", "amor_prazer"),
        build("Facilidade_Casamento", "Lote da Facilidade no Casamento (Abū Maʿshar)", "encontro", ascLon + luaLon - venLon, "ASC + Lua − Vênus (Dia e Noite · sem inversão)", "facilidade_casamento")
    ];
}

function buildSensitivePointsMap(calculo, lots, reg7Nome, sanObj = null) {
    const asc = norm360(calculo.angulos.asc.lon);
    const dsc = norm360(calculo.angulos.dsc?.lon ?? (asc + 180));
    const venLon = calculo.planetas.Vênus.lon;
    const nnLon = norm360(calculo.angulos.nodoNorte?.lon ?? 0);
    const nsLon = norm360(calculo.angulos.nodoSul?.lon ?? (nnLon + 180));
    const pts = {
        ASC: asc,
        DSC: dsc,
        Vênus: venLon,
        Lua: calculo.planetas.Lua.lon,
        Sol: calculo.planetas.Sol.lon,
        [`Regente C7 (${reg7Nome})`]: calculo.planetas[reg7Nome].lon,
        "Lote da Fortuna": getFortunaLon(calculo),
        "Nodo Norte": nnLon,
        "Nodo Sul": nsLon,
        "Dod. DSC": calcTwelfthPart(dsc).lon,
        "Dod. Vênus": calcTwelfthPart(venLon).lon,
        "Antiscion Vênus": norm360(180 - venLon)
    };
    if (sanObj && sanObj.lon !== undefined) {
        pts["SAN (Sizígia)"] = norm360(sanObj.lon);
    }
    if (calculo.angulos.vertex?.lon !== undefined) {
        pts["Vértex"] = norm360(calculo.angulos.vertex.lon);
    }
    for (const l of lots) {
        pts[l.nome] = l.lon;
    }
    return pts;
}

/* Profecções Anuais e Mensais (contagem clássica de 30 dias exatos a partir do aniversário) */
function getProfectionInfo(mapa, calculo, refDate) {
    const DAY_MS = 86400000;
    const [bYear, bMonth, bDay] = String(mapa.dataNascimento).split("-").map(Number);
    const y = refDate.getUTCFullYear();
    const m = refDate.getUTCMonth() + 1;
    const d = refDate.getUTCDate();

    let age = y - bYear;
    if (m < bMonth || (m === bMonth && d < bDay)) age -= 1;
    age = Math.max(0, age);

    const lastBdayYear = bYear + age;
    const lastBdayMs = Date.UTC(lastBdayYear, bMonth - 1, bDay, 12, 0, 0);
    const nextBdayMs = Date.UTC(lastBdayYear + 1, bMonth - 1, bDay, 12, 0, 0);
    const refMs = Date.UTC(y, m - 1, d, 12, 0, 0);
    const daysSinceBday = Math.max(0, Math.floor((refMs - lastBdayMs) / DAY_MS));

    const monthStep = Math.min(11, Math.floor(daysSinceBday / 30));
    const iniMs = lastBdayMs + monthStep * 30 * DAY_MS;
    const fimMs = monthStep === 11 ? (nextBdayMs - DAY_MS) : (iniMs + 29 * DAY_MS);

    const ascSignIdx = calculo.angulos.asc.signIndex;
    const profAnualCasa = (age % 12) + 1;
    const profAnualSignIdx = (ascSignIdx + profAnualCasa - 1) % 12;
    const profMensalCasa = ((profAnualCasa - 1 + monthStep) % 12) + 1;
    const profMensalSignIdx = (ascSignIdx + profMensalCasa - 1) % 12;

    return {
        age,
        lastBdayMs,
        monthStep,
        profAnualCasa,
        profAnualSignIdx,
        profAnualSigno: SIGNS[profAnualSignIdx].nome,
        senhorAno: SIGNS[profAnualSignIdx].regente,
        profMensalCasa,
        profMensalSignIdx,
        profMensalSigno: SIGNS[profMensalSignIdx].nome,
        regMensal: SIGNS[profMensalSignIdx].regente,
        periodoMensalBR: `${fmtDDMM(iniMs)} a ${fmtDDMM(fimMs)}`
    };
}

function findNextApplicativeAspect(planetP, calculo) {
    const speedOrder = { Lua: 1, Mercúrio: 2, Vênus: 3, Sol: 4, Marte: 5, Júpiter: 6, Saturno: 7 };
    const found = [];
    for (const other of Object.values(calculo.planetas)) {
        if (other.nome === planetP.nome) continue;
        if (speedOrder[planetP.nome] >= speedOrder[other.nome]) continue;
        const diff = angularDiff(planetP.lon, other.lon);
        const moiety = (PLANET_MOIETY[planetP.nome] || 4) + (PLANET_MOIETY[other.nome] || 4);
        for (const asp of PTOLEMAIC) {
            const orb = Math.abs(diff - asp.deg);
            if (orb <= moiety) {
                const dtDay = 0.05;
                const v1 = Number.isFinite(planetP.speed) ? planetP.speed * dtDay : (planetP.retrograde ? -0.15 : 0.15);
                const v2 = Number.isFinite(other.speed) ? other.speed * dtDay : (other.retrograde ? -0.05 : 0.05);
                const nextLon1 = norm360(planetP.lon + v1);
                const nextLon2 = norm360(other.lon + v2);
                const nextOrb = Math.abs(angularDiff(nextLon1, nextLon2) - asp.deg);
                if (nextOrb < orb) {
                    found.push({ planeta: other.nome, aspecto: asp.nome, glyph: asp.glyph, orb: Number(orb.toFixed(2)), casa: other.house, signo: other.signo });
                }
            }
        }
    }
    found.sort((a, b) => a.orb - b.orb);
    return found[0] || null;
}

/* ==========================================================================
   DIREÇÕES NO TEMPO PARA ROMANCE (AS 5 TÉCNICAS CLÁSSICAS COMPLETAS)
   ========================================================================== */
function calculateRomanceTimeDirections(calculo, mapa, refDate = new Date()) {
    const DAY_MS = 86400000;
    const SOLAR_YEAR_MS = 365.2422 * DAY_MS;

    const [bYear = 1995, bMonth = 1, bDay = 1] = String(mapa.dataNascimento || "1995-01-01").split("-").map(Number);
    const birthMs = Date.UTC(bYear, bMonth - 1, bDay, 12, 0, 0);
    const refMs = refDate.getTime();
    const lat = Number(mapa.latitude) || 0;

    const ascLon = norm360(calculo.angulos.asc.lon);
    const dscLon = norm360(calculo.angulos.dsc?.lon ?? (ascLon + 180));
    const ascSignIdx = calculo.angulos.asc.signIndex;
    const dscSignIdx = (ascSignIdx + 6) % 12;
    const reg7Nome = SIGNS[dscSignIdx].regente;
    const reg7P = calculo.planetas[reg7Nome];
    const venP = calculo.planetas.Vênus;
    const luaP = calculo.planetas.Lua;
    const solP = calculo.planetas.Sol;
    const fortLon = getFortunaLon(calculo);
    const fortPos = decomposeLon(fortLon);
    const fortSignIdx = fortPos.signIndex;
    const fortCasa = ((fortSignIdx - ascSignIdx + 12) % 12) + 1;
    const fortDisp = SIGNS[fortSignIdx].regente;

    const lots = get6RelationalLots(calculo, mapa);
    const lotCasArabe = lots[0];
    const lotCasHerm = lots[1];
    const lotEros = lots[2];

    const profBase = getProfectionInfo(mapa, calculo, refDate);
    const idadeAtual = profBase.age;
    const exactAgeYears = Math.max(0, (refMs - birthMs) / SOLAR_YEAR_MS);

    const tresLotes = [
        {
            chave: "eros",
            nome: "Lote de Eros (Sahm al-ʿIshq)",
            papel: "Paixão, Atração & Início de Namoro",
            lon: lotEros.lon,
            signIndex: lotEros.signIndex,
            signo: lotEros.signo,
            formatado: lotEros.formatado,
            casa: lotEros.house,
            dispositor: lotEros.dispositor,
            dispositorCasa: lotEros.dispositorCasa,
            formula: lotEros.formula,
            descricao: "Indica atração magnética, encantamento, paixão e a faísca que abre um novo envolvimento afetivo."
        },
        {
            chave: "casamento",
            nome: "Lote do Casamento (Hermético)",
            papel: "Compromisso Formal & Aliança Duradoura",
            lon: lotCasHerm.lon,
            signIndex: lotCasHerm.signIndex,
            signo: lotCasHerm.signo,
            formatado: lotCasHerm.formatado,
            casa: lotCasHerm.house,
            dispositor: lotCasHerm.dispositor,
            dispositorCasa: lotCasHerm.dispositorCasa,
            formula: lotCasHerm.formula,
            descricao: `Indica vínculo sério, convivência e casamento estável (complementado pelo Lote Árabe em ${lotCasArabe.formatado}, Casa ${lotCasArabe.house}).`
        },
        {
            chave: "fortuna",
            nome: "Lote da Fortuna (Sahm al-Saʿāda)",
            papel: "Abertura Circunstancial & Base Material",
            lon: fortLon,
            signIndex: fortSignIdx,
            signo: fortPos.signo,
            formatado: fortPos.formatado,
            casa: fortCasa,
            dispositor: fortDisp,
            dispositorCasa: calculo.planetas[fortDisp]?.house || 1,
            formula: (calculo.seita || "Diurna") === "Diurna" ? "ASC + Lua − Sol (Diurno)" : "ASC + Sol − Lua (Noturno)",
            descricao: "Quando profectado até a Casa 7 ou Vênus, mostra fases em que a vida material e a rotina favorecem concretamente a chegada de um parceiro."
        }
    ];

    /* TÉCNICA 1: PROFECÇÃO ANUAL E MENSAL DOS 3 LOTES (ABŪ MAʿSHAR) */
    const evaluateLotProfection = (lotObj, age) => {
        const signIdx = (lotObj.signIndex + age) % 12;
        const signo = SIGNS[signIdx].nome;
        const senhor = SIGNS[signIdx].regente;
        const casaNatal = ((signIdx - ascSignIdx + 12) % 12) + 1;
        const senhorP = calculo.planetas[senhor];

        const encontros = [];
        if (signIdx === lotObj.signIndex && age > 0 && age % 12 === 0) encontros.push(`Retorno exato ao signo natal do próprio lote (ciclo de ${age} anos)`);
        if (signIdx === venP.signIndex) encontros.push(`Alcança o signo de Vênus natal (${venP.signo}, Casa ${venP.house})`);
        if (signIdx === reg7P.signIndex) encontros.push(`Alcança o signo do Regente da Casa 7 (${reg7Nome} em ${reg7P.signo})`);
        if (signIdx === dscSignIdx) encontros.push("Alcança a Casa 7 natal (Descendente — eixo de parceria)");
        if (signIdx === ascSignIdx) encontros.push("Alcança o Ascendente natal (Casa 1 — visibilidade pessoal)");
        if (signIdx === luaP.signIndex) encontros.push(`Alcança o signo da Lua natal (${luaP.signo})`);
        if (signIdx === solP.signIndex) encontros.push(`Alcança o signo do Sol natal (${solP.signo})`);

        const aspSenhor = [];
        if (senhorP) {
            if (senhor === "Vênus") aspSenhor.push("O próprio significador natural do amor (Vênus) governa este lote no ano");
            if (senhor === reg7Nome) aspSenhor.push(`O regente da Casa 7 natal (${reg7Nome}) assume o comando anual do lote`);
            const aVen = getSignAspect(senhorP.signIndex, venP.signIndex);
            if (aVen && senhor !== "Vênus") aspSenhor.push(`${senhor} natal forma ${aVen.nome} com Vênus natal`);
            const aR7 = getSignAspect(senhorP.signIndex, reg7P.signIndex);
            if (aR7 && senhor !== reg7Nome) aspSenhor.push(`${senhor} natal forma ${aR7.nome} com ${reg7Nome} (Reg. C7)`);
            const aLot = getSignAspect(senhorP.signIndex, lotObj.signIndex);
            if (aLot) aspSenhor.push(`${senhor} olha por ${aLot.nome} para o signo natal do lote`);
        }

        const forca = (encontros.length * 25) + (aspSenhor.length * 15) + (["Vênus", "Júpiter", reg7Nome].includes(senhor) ? 15 : 0);
        const nivel = forca >= 55 ? "Alta Ativação" : forca >= 30 ? "Ativação Favorável" : "Ritmo Moderado";

        const interpretacao = `${lotObj.nome} caminha para ${signo} (Casa ${casaNatal} natal), colocando ${senhor} (Casa ${senhorP?.house || "—"} natal, ${(senhorP?.dignidades || []).join(", ") || "Peregrino"}) como ativador do ano — ${PLANET_LOVE_QUALITY[senhor] || "movimentando o setor"}. ${encontros.length ? `Encontros diretos: ${encontros.join("; ")}.` : "Sem sobreposição direta a luminares ou Vênus neste signo; o desfecho depende da força do Senhor do Ano e dos meses de pico."}`;

        return {
            chave: lotObj.chave,
            lote: lotObj.nome,
            papel: lotObj.papel,
            idade: age,
            signIndex: signIdx,
            signo,
            casaNatal,
            senhor,
            senhorCasaNatal: senhorP?.house || 1,
            senhorDignidade: (senhorP?.dignidades || []).join(", "),
            encontros,
            aspSenhor,
            score: Math.min(100, forca),
            nivel,
            interpretacao
        };
    };

    const anoAtualLotes = tresLotes.map((l) => evaluateLotProfection(l, idadeAtual));

    const nextBdayMsAtual = Date.UTC(bYear + idadeAtual + 1, bMonth - 1, bDay, 12, 0, 0);
    const mensaisAnoAtual = [];
    for (let mStep = 0; mStep < 12; mStep++) {
        const iniMs = profBase.lastBdayMs + mStep * 30 * DAY_MS;
        const fimMs = mStep === 11 ? (nextBdayMsAtual - DAY_MS) : (iniMs + 29 * DAY_MS);
        const ativo = mStep === profBase.monthStep;

        const erosIdx = (anoAtualLotes[0].signIndex + mStep) % 12;
        const casIdx = (anoAtualLotes[1].signIndex + mStep) % 12;
        const fortIdx = (anoAtualLotes[2].signIndex + mStep) % 12;

        const gatilhosMes = [];
        if (erosIdx === venP.signIndex || erosIdx === dscSignIdx) gatilhosMes.push(`Eros ativa ${erosIdx === dscSignIdx ? "Casa 7" : "Vênus natal"}`);
        if (casIdx === venP.signIndex || casIdx === dscSignIdx || casIdx === ascSignIdx) {
            gatilhosMes.push(`Casamento ativa ${casIdx === dscSignIdx ? "Casa 7" : casIdx === ascSignIdx ? "Ascendente" : "Vênus natal"}`);
        }
        if (fortIdx === dscSignIdx || fortIdx === venP.signIndex) gatilhosMes.push("Fortuna abre caminho na Casa 7/Vênus");
        if (SIGNS[erosIdx].regente === SIGNS[casIdx].regente) gatilhosMes.push(`Mesmo regente mensal (${SIGNS[erosIdx].regente}) para Eros e Casamento`);

        mensaisAnoAtual.push({
            mesNum: mStep + 1,
            periodo: `${fmtDDMM(iniMs)} a ${fmtDDMM(fimMs)}`,
            ativo,
            eros: `${SIGNS[erosIdx].nome} (${SIGNS[erosIdx].regente})`,
            erosSignIdx: erosIdx,
            casamento: `${SIGNS[casIdx].nome} (${SIGNS[casIdx].regente})`,
            casamentoSignIdx: casIdx,
            fortuna: `${SIGNS[fortIdx].nome} (${SIGNS[fortIdx].regente})`,
            destaque: gatilhosMes.length > 0,
            nota: gatilhosMes.length ? gatilhosMes.join(" · ") : "Fluxo mensal regular"
        });
    }

    const panorama6Anos = [];
    for (let off = -1; off <= 4; off++) {
        const ag = Math.max(0, idadeAtual + off);
        const er = evaluateLotProfection(tresLotes[0], ag);
        const ca = evaluateLotProfection(tresLotes[1], ag);
        const fo = evaluateLotProfection(tresLotes[2], ag);
        panorama6Anos.push({
            idade: ag,
            periodo: `${bYear + ag}–${bYear + ag + 1}`,
            atual: ag === idadeAtual,
            eros: { signo: er.signo, senhor: er.senhor, casaNatal: er.casaNatal, score: er.score, encontros: er.encontros },
            casamento: { signo: ca.signo, senhor: ca.senhor, casaNatal: ca.casaNatal, score: ca.score, encontros: ca.encontros },
            fortuna: { signo: fo.signo, senhor: fo.senhor, casaNatal: fo.casaNatal, score: fo.score, encontros: fo.encontros }
        });
    }

    /* TÉCNICA 2: PROFECÇÃO DA CASA 7 & MÉTODO DE TRANSFERÊNCIA (VETTIUS VALENS) */
    const evalValensYear = (ag) => {
        const pAsc = (ascSignIdx + ag) % 12;
        const pC7 = (dscSignIdx + ag) % 12;
        const pVen = (venP.signIndex + ag) % 12;
        const pCas = (lotCasHerm.signIndex + ag) % 12;
        const pCasA = (lotCasArabe.signIndex + ag) % 12;
        const pEros = (lotEros.signIndex + ag) % 12;

        const encontrosSignificadores = [];
        if (pC7 === lotCasHerm.signIndex) encontrosSignificadores.push("Profecção da Casa 7 encontra o Lote do Casamento (Hermético) natal");
        if (pC7 === lotCasArabe.signIndex) encontrosSignificadores.push("Profecção da Casa 7 encontra o Lote do Casamento (Árabe) natal");
        if (pC7 === lotEros.signIndex) encontrosSignificadores.push("Profecção da Casa 7 encontra o Lote de Eros natal");
        if (pCas === dscSignIdx || pCas === ascSignIdx) encontrosSignificadores.push(`Lote do Casamento profectado encontra a ${pCas === dscSignIdx ? "Casa 7 (Descendente)" : "Casa 1 (Ascendente)"} natal`);
        if (pEros === dscSignIdx || pEros === ascSignIdx) encontrosSignificadores.push(`Lote de Eros profectado encontra a ${pEros === dscSignIdx ? "Casa 7 (Descendente)" : "Casa 1 (Ascendente)"} natal`);
        if (pAsc === dscSignIdx) encontrosSignificadores.push("Profecção do Ascendente cai diretamente na Casa 7 natal");

        const transferencias = [];
        const aspVenC7 = getSignAspect(pVen, pC7);
        const aspVenCas = getSignAspect(pVen, pCas);
        const aspC7Cas = getSignAspect(pC7, pCas);

        if (pVen === pC7 && pC7 === pCas) {
            transferencias.push(`Convergência tripla rara: Vênus, Casa 7 e Casamento profectados reúnem-se em ${SIGNS[pC7].nome}`);
        } else {
            if (pVen === pCas) transferencias.push(`Vênus e Casamento profectados encontram-se juntos em ${SIGNS[pVen].nome}`);
            if (pC7 === pCas) transferencias.push(`Casa 7 e Casamento profectados coincidem em ${SIGNS[pC7].nome}`);
            if (pC7 === pEros) transferencias.push(`Casa 7 e Eros profectados coincidem em ${SIGNS[pC7].nome}`);
            if (aspVenC7 && aspVenCas && aspC7Cas) {
                transferencias.push(`Tríade em diálogo ptolemaico: Vênus (${SIGNS[pVen].nome}), Casa 7 (${SIGNS[pC7].nome}) e Casamento (${SIGNS[pCas].nome}) olham-se mutuamente (${aspVenC7.nome}/${aspVenCas.nome})`);
            }
        }
        if (pCas === venP.signIndex) transferencias.push("Lote do Casamento profectado visita Vênus natal");
        if (pVen === lotCasHerm.signIndex || pVen === dscSignIdx) transferencias.push(`Vênus profectada ativa ${pVen === dscSignIdx ? "a Casa 7 natal" : "o Lote do Casamento natal"}`);
        if (pCasA === dscSignIdx || pCasA === venP.signIndex) transferencias.push(`Casamento (Árabe) profectado atinge ${pCasA === dscSignIdx ? "Casa 7" : "Vênus"} natal`);

        const score = Math.min(100, encontrosSignificadores.length * 32 + transferencias.length * 22);
        const classe = score >= 60 ? "Ano Crítico de União" : score >= 30 ? "Janela Ativa de Valens" : "Trânsito de Preparação";

        return {
            idade: ag,
            periodo: `${bYear + ag}–${bYear + ag + 1}`,
            atual: ag === idadeAtual,
            profCasa7: `${SIGNS[pC7].nome} (${SIGNS[pC7].regente})`,
            profCasa7Idx: pC7,
            profVenus: `${SIGNS[pVen].nome} (${SIGNS[pVen].regente})`,
            profCasamento: `${SIGNS[pCas].nome} (${SIGNS[pCas].regente})`,
            profEros: `${SIGNS[pEros].nome} (${SIGNS[pEros].regente})`,
            encontrosSignificadores,
            transferencias,
            score,
            classe
        };
    };

    const valensCiclo12Anos = [];
    for (let off = -2; off <= 9; off++) {
        valensCiclo12Anos.push(evalValensYear(Math.max(0, idadeAtual + off)));
    }
    const valensAtual = valensCiclo12Anos.find((x) => x.atual) || evalValensYear(idadeAtual);

    /* TÉCNICA 3: DISTRIBUIÇÃO (TASYĪR POR ASCENSÃO OBLÍQUA & TERMOS EGÍPCIOS) */
    const arcNow = exactAgeYears * NAIBOD_KEY;
    const dirCasAtualLon = directByOA(lotCasHerm.lon, arcNow, lat);
    const dirErosAtualLon = directByOA(lotEros.lon, arcNow, lat);
    const dirVenAtualLon = directByOA(venP.lon, arcNow, lat);

    const buildTermoEstado = (nomeLote, lonDir) => {
        const pos = decomposeLon(lonDir);
        const term = getEgyptianTermDetails(lonDir);
        const curOA = eclipticToSpherical(lonDir, lat).oa;
        const nextOA = eclipticToSpherical(term.nextBoundaryLon, lat).oa;
        const oaRestante = Math.max(0.05, norm360(nextOA - curOA));
        const anosAteTroca = Number((oaRestante / NAIBOD_KEY).toFixed(1));
        const anoTroca = Math.round(bYear + exactAgeYears + anosAteTroca);
        return {
            lote: nomeLote,
            posicaoDirigida: pos.formatado,
            regenteTermo: term.regente,
            faixaTermo: term.faixa,
            proximoRegente: term.proximoRegente,
            proximoSigno: term.proximoSigno,
            anosAteTroca,
            anoAproxTroca: anoTroca,
            qualidade: PLANET_LOVE_QUALITY[term.regente] || ""
        };
    };

    const termosAtuais = [
        buildTermoEstado("Lote do Casamento (Hermético)", dirCasAtualLon),
        buildTermoEstado("Lote de Eros (Amor)", dirErosAtualLon),
        buildTermoEstado("Vênus Dirigida", dirVenAtualLon)
    ];

    const ramcNorm = eclipticToSpherical(calculo.angulos.mc.lon, lat).ra;

    const tasyirContatos = [];
    const seenTas = new Set();
    const scanTasyirPairs = [
        {
            src: "Lote do Casamento (Herm.)", srcLon: lotCasHerm.lon, dstList: [
                { nome: "Vênus natal", lon: venP.lon },
                { nome: "Lua natal", lon: luaP.lon },
                { nome: "Sol natal", lon: solP.lon },
                { nome: `Regente C7 (${reg7Nome})`, lon: reg7P.lon },
                { nome: "Descendente (C.7)", lon: dscLon },
                { nome: "Ascendente (C.1)", lon: ascLon }
            ]
        },
        {
            src: "Lote de Eros", srcLon: lotEros.lon, dstList: [
                { nome: "Vênus natal", lon: venP.lon },
                { nome: "Lua natal", lon: luaP.lon },
                { nome: "Sol natal", lon: solP.lon },
                { nome: `Regente C7 (${reg7Nome})`, lon: reg7P.lon },
                { nome: "Descendente (C.7)", lon: dscLon }
            ]
        },
        {
            src: "Vênus dirigida", srcLon: venP.lon, dstList: [
                { nome: "Lote do Casamento (Herm.)", lon: lotCasHerm.lon },
                { nome: "Lote do Casamento (Árabe)", lon: lotCasArabe.lon },
                { nome: "Lote de Eros natal", lon: lotEros.lon }
            ]
        },
        {
            src: "Descendente (C.7) dirigido", srcLon: dscLon, dstList: [
                { nome: "Lote do Casamento (Herm.)", lon: lotCasHerm.lon },
                { nome: "Lote do Casamento (Árabe)", lon: lotCasArabe.lon },
                { nome: "Lote de Eros natal", lon: lotEros.lon }
            ]
        }
    ];

    const aspectsTasyir = [
        { nome: "Conjunção (Corpo)", glyph: "☌", offset: 0 },
        { nome: "Sextil (Raio)", glyph: "∗", offset: 60 },
        { nome: "Trígono (Raio)", glyph: "△", offset: 120 },
        { nome: "Oposição (Raio)", glyph: "☍", offset: 180 }
    ];

    for (const grp of scanTasyirPairs) {
        const srcOA = eclipticToSpherical(grp.srcLon, lat).oa;
        for (const dst of grp.dstList) {
            for (const asp of aspectsTasyir) {
                const targetLon = norm360(dst.lon + asp.offset);
                const tgtOA = eclipticToSpherical(targetLon, lat).oa;
                let arcDirect = norm360(tgtOA - srcOA);
                let arcConverse = norm360(srcOA - tgtOA);

                if (asp.offset === 0) {
                    try {
                        const pl = placidusArcs(grp.srcLon, targetLon, ramcNorm, lat);
                        if (Number.isFinite(pl.arcDirect)) arcDirect = norm360(pl.arcDirect);
                        if (Number.isFinite(pl.arcConverse)) arcConverse = norm360(pl.arcConverse);
                    } catch (_) { }
                }

                for (const [sentido, arc] of [["Direta", arcDirect], ["Conversa", arcConverse]]) {
                    const idade = Number((arc / NAIBOD_KEY).toFixed(1));
                    if (idade < Math.max(14, idadeAtual - 3) || idade > idadeAtual + 14) continue;
                    const key = `${grp.src}_${dst.nome}_${asp.nome}_${sentido}`;
                    if (seenTas.has(key)) continue;
                    seenTas.add(key);

                    const anoAprox = Math.round(bYear + idade);
                    const picoMs = birthMs + idade * SOLAR_YEAR_MS;
                    const dtPico = new Date(picoMs);
                    const mesAno = `${MESES_SHORT[dtPico.getUTCMonth()]}/${dtPico.getUTCFullYear()}`;
                    const ativoAgora = Math.abs(idade - exactAgeYears) <= 1.0;

                    tasyirContatos.push({
                        origem: grp.src,
                        destino: dst.nome,
                        aspecto: asp.nome,
                        glyph: asp.glyph,
                        sentido,
                        idade,
                        anoAprox,
                        mesAno,
                        ativoAgora,
                        nota: `${grp.src} encontra ${dst.nome} por ${asp.nome.toLowerCase()} (${sentido.toLowerCase()}), marcando virada concreta de relacionamento.`
                    });
                }
            }
        }
    }
    tasyirContatos.sort((a, b) => a.idade - b.idade);

    /* TÉCNICA 4: LIBERAÇÃO ZODIACAL (ZODIACAL RELEASING) A PARTIR DO LOTE DE EROS */
    const angularFromFortune = new Set([
        fortSignIdx,
        (fortSignIdx + 3) % 12,
        (fortSignIdx + 6) % 12,
        (fortSignIdx + 9) % 12
    ]);

    const annotateZrSign = (sIdx, isLB = false) => {
        const reg = SIGNS[sIdx].regente;
        const isPico = angularFromFortune.has(sIdx);
        const casaFortuna = ((sIdx - fortSignIdx + 12) % 12) + 1;
        const casaNatal = ((sIdx - ascSignIdx + 12) % 12) + 1;
        const marcos = [];
        if (isLB) marcos.push("⚡ Afrouxamento do Vínculo (LB)");
        if (isPico) marcos.push(casaFortuna === 10 ? "★ Pico Máximo / Culminação (Casa 10 da Fortuna)" : `★ Pico (Casa ${casaFortuna} da Fortuna)`);
        if (sIdx === dscSignIdx) marcos.push("Casa 7 natal");
        if (sIdx === venP.signIndex) marcos.push("Signo de Vênus");
        if (sIdx === lotCasHerm.signIndex) marcos.push("Signo Lote Casamento");
        return {
            signIndex: sIdx,
            signo: SIGNS[sIdx].nome,
            regente: reg,
            casaNatal,
            casaFortuna,
            isPico,
            isLB,
            marcos,
            qualidade: PLANET_LOVE_QUALITY[reg] || ""
        };
    };

    const buildSubLevel = (parentSignIdx, startMs, endMs, unitDays) => {
        const list = [];
        let curMs = startMs;
        let curSign = parentSignIdx;
        let stepCount = 0;

        while (curMs < endMs - 60000 && stepCount < 36) {
            let isLB = false;
            if (stepCount === 12) {
                curSign = (parentSignIdx + 6) % 12;
                isLB = true;
            }
            const durDays = ZR_SIGN_YEARS[curSign] * unitDays;
            const nextMs = Math.min(endMs, curMs + durDays * DAY_MS);
            const meta = annotateZrSign(curSign, isLB);

            list.push({
                ...meta,
                inicioMs: curMs,
                fimMs: nextMs,
                inicioBR: fmtDateBR(curMs),
                fimBR: fmtDateBR(nextMs),
                ativo: refMs >= curMs && refMs < nextMs
            });

            curMs = nextMs;
            curSign = (curSign + 1) % 12;
            stepCount += 1;
        }
        return list;
    };

    const zrL1 = [];
    let l1CursorMs = birthMs;
    let l1Sign = lotEros.signIndex;
    const maxLifeMs = birthMs + 95 * 360 * DAY_MS;
    while (l1CursorMs < maxLifeMs && zrL1.length < 14) {
        const anos = ZR_SIGN_YEARS[l1Sign];
        const nextMs = l1CursorMs + anos * 360 * DAY_MS;
        const meta = annotateZrSign(l1Sign, false);
        zrL1.push({
            ...meta,
            anos,
            inicioMs: l1CursorMs,
            fimMs: nextMs,
            inicioBR: fmtDateBR(l1CursorMs),
            fimBR: fmtDateBR(nextMs),
            idadeInicio: Number(((l1CursorMs - birthMs) / SOLAR_YEAR_MS).toFixed(1)),
            idadeFim: Number(((nextMs - birthMs) / SOLAR_YEAR_MS).toFixed(1)),
            ativo: refMs >= l1CursorMs && refMs < nextMs
        });
        l1CursorMs = nextMs;
        l1Sign = (l1Sign + 1) % 12;
    }

    const l1Ativo = zrL1.find((x) => x.ativo) || zrL1[0];
    const zrL2 = l1Ativo ? buildSubLevel(l1Ativo.signIndex, l1Ativo.inicioMs, l1Ativo.fimMs, 30) : [];
    const l2Ativo = zrL2.find((x) => x.ativo) || zrL2[0];
    const zrL3 = l2Ativo ? buildSubLevel(l2Ativo.signIndex, l2Ativo.inicioMs, l2Ativo.fimMs, 2.5) : [];
    const l3Ativo = zrL3.find((x) => x.ativo) || zrL3[0];

    const zrProximosPicos = zrL2.filter((x) => (x.isPico || x.isLB) && x.fimMs >= refMs).slice(0, 5);

    /* TÉCNICA 5: TRÂNSITOS E REVOLUÇÃO SOLAR SOBRE OS LOTES PROFECTADOS (ABŪ MAʿSHAR) */
    const rs = calculo.revolucaoSolar || null;
    const profCasAtual = anoAtualLotes[1];
    const profErosAtual = anoAtualLotes[0];

    const avaliacaoRS = {
        disponivel: Boolean(rs),
        anoRS: rs?.ano || refDate.getUTCFullYear(),
        dataRS: rs?.dataFormatada || "",
        signoProfectadoCasamento: profCasAtual.signo,
        regenteProfectadoCasamento: profCasAtual.senhor,
        signoProfectadoEros: profErosAtual.signo,
        regenteProfectadoEros: profErosAtual.senhor,
        check1PlanetasNoSigno: [],
        check2RegenteNaRS: "",
        check3LotesDaRS: [],
        confirmacaoForte: false,
        veredito: ""
    };

    if (rs) {
        const listaRS = Array.isArray(rs.planetasSR) ? rs.planetasSR : Array.isArray(rs.planetas) ? rs.planetas : [];
        const getPlanetRS = (nome) => {
            const found = listaRS.find((p) => p.nome === nome || p.planeta === nome);
            if (!found) return null;
            const lon = found.lon !== undefined ? norm360(found.lon) : parseFormattedLon(found.formatado);
            if (lon === null) return null;
            return {
                nome,
                lon,
                signIndex: Math.floor(lon / 30),
                signo: SIGNS[Math.floor(lon / 30)].nome,
                formatado: found.formatado || decomposeLon(lon).formatado,
                casaSR: found.casaSR || found.house || "—",
                casaNoNatal: found.casaNoNatal || ((Math.floor(lon / 30) - ascSignIdx + 12) % 12) + 1
            };
        };

        const planetasRSNorm = ["Sol", "Lua", "Mercúrio", "Vênus", "Marte", "Júpiter", "Saturno"].map(getPlanetRS).filter(Boolean);

        for (const pr of planetasRSNorm) {
            if (pr.signIndex === profCasAtual.signIndex) {
                avaliacaoRS.check1PlanetasNoSigno.push(`${pr.nome} da RS (${pr.formatado}, Casa ${pr.casaSR} RS) ocupa o signo profectado do Lote do Casamento (${profCasAtual.signo})`);
            }
            if (pr.signIndex === profErosAtual.signIndex && profErosAtual.signIndex !== profCasAtual.signIndex) {
                avaliacaoRS.check1PlanetasNoSigno.push(`${pr.nome} da RS (${pr.formatado}, Casa ${pr.casaSR} RS) ocupa o signo profectado do Lote de Eros (${profErosAtual.signo})`);
            }
        }

        const regRS = planetasRSNorm.find((p) => p.nome === profCasAtual.senhor);
        const venRS = planetasRSNorm.find((p) => p.nome === "Vênus");
        if (regRS) {
            const aspVenRS = venRS && regRS.nome !== "Vênus" ? checkAspectSimple(regRS.lon, venRS.lon, 5.0) : null;
            const aspLotNat = checkAspectSimple(regRS.lon, lotCasHerm.lon, 4.0);
            const angularSR = [1, 4, 7, 10].includes(Number(regRS.casaSR));
            avaliacaoRS.check2RegenteNaRS = `${regRS.nome} (regente de ${profCasAtual.signo}) posiciona-se em ${regRS.formatado} na Casa ${regRS.casaSR} da Revolução Solar${angularSR ? " (posição angular de alta força!)" : ""}${aspVenRS ? `, formando ${aspVenRS.tipo} com Vênus da RS (${aspVenRS.orb}°)` : ""}${aspLotNat ? `, e formando ${aspLotNat.tipo} com o Lote do Casamento natal (${aspLotNat.orb}°)` : ""}.`;
        }

        const ascSRLon = rs.ascLon ?? rs.ascendenteLon ?? parseFormattedLon(rs.ascendenteSR || rs.ascFormatado || rs.asc);
        const solRS = planetasRSNorm.find((p) => p.nome === "Sol");
        const luaRS = planetasRSNorm.find((p) => p.nome === "Lua");
        const satRS = planetasRSNorm.find((p) => p.nome === "Saturno");
        const isDiurnaRS = String(rs.seitaSR || rs.seita || "Diurna").toLowerCase().includes("diurn");

        if (ascSRLon !== null && venRS) {
            const dscSRLon = norm360(ascSRLon + 180);
            const espSRLon = solRS && luaRS ? (isDiurnaRS ? norm360(ascSRLon + solRS.lon - luaRS.lon) : norm360(ascSRLon + luaRS.lon - solRS.lon)) : null;
            const sexo = String(mapa?.sexo || "nao_informado").toLowerCase();

            const srLotsCheck = [
                { nome: "Lote do Casamento (Árabe) na RS", lon: norm360(ascSRLon + dscSRLon - venRS.lon), refSign: profCasAtual.signIndex, refNome: profCasAtual.signo }
            ];
            if (satRS) {
                srLotsCheck.push({
                    nome: "Lote do Casamento (Hermético) na RS",
                    lon: sexo === "feminino" ? norm360(ascSRLon + satRS.lon - venRS.lon) : norm360(ascSRLon + venRS.lon - satRS.lon),
                    refSign: profCasAtual.signIndex,
                    refNome: profCasAtual.signo
                });
            }
            if (espSRLon !== null) {
                srLotsCheck.push({
                    nome: "Lote de Eros na RS",
                    lon: isDiurnaRS ? norm360(ascSRLon + venRS.lon - espSRLon) : norm360(ascSRLon + espSRLon - venRS.lon),
                    refSign: profErosAtual.signIndex,
                    refNome: profErosAtual.signo
                });
            }

            for (const sl of srLotsCheck) {
                const pos = decomposeLon(sl.lon);
                const asp = getSignAspect(pos.signIndex, sl.refSign);
                const sobreposto = pos.signIndex === sl.refSign;
                const nota = sobreposto
                    ? `★ SOBREPOSIÇÃO EXATA no mesmo signo (${sl.refNome}) do Lote profectado do ano!`
                    : asp
                        ? `Forma ${asp.nome} por signo com o Lote profectado (${sl.refNome}).`
                        : `Cai em ${pos.signo} (sem aspecto direto ao signo profectado ${sl.refNome}).`;
                if (sobreposto) avaliacaoRS.confirmacaoForte = true;
                avaliacaoRS.check3LotesDaRS.push({ nome: sl.nome, posicao: pos.formatado, signo: pos.signo, sobreposto, aspecto: asp?.nome || "Aversão", nota });
            }
        }

        if (avaliacaoRS.confirmacaoForte || avaliacaoRS.check1PlanetasNoSigno.length >= 1) {
            avaliacaoRS.confirmacaoForte = true;
            avaliacaoRS.veredito = `A Revolução Solar de ${avaliacaoRS.anoRS} confirma fortemente a profecção dos lotes afetivos: há ativação direta por ocupação planetária ou sobreposição do Lote da RS sobre o signo profectado (${profCasAtual.signo} / ${profErosAtual.signo}), elevando de forma concreta a chance de evento amoroso neste ano solar.`;
        } else {
            avaliacaoRS.veredito = `Na Revolução Solar de ${avaliacaoRS.anoRS}, o signo profectado do Lote do Casamento (${profCasAtual.signo}) atua de modo mais discreto; as oportunidades afetivas dependem sobretudo da atuação de ${profCasAtual.senhor} e dos meses de destaque da Profecção Mensal e da Liberação Zodiacal.`;
        }
    }

    const mesesDestaque = mensaisAnoAtual.filter((m) => m.destaque).slice(0, 3).map((m) => `${m.periodo} (${m.nota})`);
    const proxTasyir = tasyirContatos.filter((t) => t.idade >= exactAgeYears - 0.5).slice(0, 2);

    const sinteseNarrativa = [
        `Aos ${idadeAtual} anos, a vida afetiva de ${mapa.nome} é conduzida no plano longo pela Liberação Zodiacal de Eros em ${l1Ativo?.signo} (Nível 1, regido por ${l1Ativo?.regente}) e pelo subcapítulo ${l2Ativo?.signo} (Nível 2, ${l2Ativo?.inicioBR} a ${l2Ativo?.fimBR}${l2Ativo?.isLB ? " — em fase de Afrouxamento do Vínculo, sinal de virada marcante" : l2Ativo?.isPico ? " — em Período de Pico angular à Fortuna" : ""}).`,
        `No relógio anual de Abū Maʿshar, o Lote do Casamento profectado ativa ${profCasAtual.signo} (Casa ${profCasAtual.casaNatal} natal, sob ${profCasAtual.senhor}) enquanto Eros profectado ativa ${profErosAtual.signo} (Casa ${profErosAtual.casaNatal} natal, sob ${profErosAtual.senhor}). Pelo Método de Transferência de Valens, o ano atual classifica-se como "${valensAtual.classe}" (Casa 7 profectada em ${valensAtual.profCasa7}).`,
        `Nas direções por Ascensão Oblíqua (Tasyīr), o Lote do Casamento percorre atualmente os Termos Egípcios de ${termosAtuais[0].regenteTermo} (${termosAtuais[0].faixaTermo}), o que ${termosAtuais[0].qualidade}.${proxTasyir.length ? ` No horizonte próximo, destaca-se ${proxTasyir[0].origem} em ${proxTasyir[0].aspecto} com ${proxTasyir[0].destino} (~${proxTasyir[0].mesAno}).` : ""}`,
        `${avaliacaoRS.veredito}${mesesDestaque.length ? ` Os meses mais favoráveis do ano solar atual para movimento afetivo são: ${mesesDestaque.join("; ")}.` : ""}`
    ];

    return {
        mapa: { id: mapa.id, nome: mapa.nome, idadeAtual, seita: calculo.seita },
        introducaoGeral: "Na tradição astrológica helenística, árabe e medieval (Vettius Valens, Abū Maʿshar, Al-Bīrūnī, ʿUmar al-Ṭabarī e Ibn Ezra), as profecções e direções de lotes permitem que pontos estáticos do mapa natal caminhem pelo zodíaco ano a ano, mês a mês e por ascensão oblíqua, revelando com precisão quando a promessa afetiva se materializa em encontros, namoros, paixões ou casamento.",
        resumoComparativoTecnicas: [
            { tecnica: "1. Profecção do Lote (Abū Maʿshar)", escala: "1 signo/ano (e 1/mês)", uso: "Identificar o ano e o mês exatos de ativação de encontros, namoros e viradas afetivas." },
            { tecnica: "2. Profecção Cruzada (Casa 7 + Lote · Valens)", escala: "1 signo/ano", uso: "Confirmar compromissos sérios e casamento quando Casa 7, Vênus e Lotes se encontram ou dialogam." },
            { tecnica: "3. Tasyīr / Direção do Lote (Al-Bīrūnī)", escala: "Ascensão Oblíqua (Naibod)", uso: "Marcar mudanças de fase ao trocar de Termo Egípcio e contatos exatos por arco esférico." },
            { tecnica: "4. Liberação Zodiacal (Eros · Valens)", escala: "Variável (anos planetários)", uso: "Mapear capítulos longos da vida amorosa, Períodos de Pico (Fortuna) e viradas (Afrouxamento do Vínculo)." },
            { tecnica: "5. Revolução Solar sobre Lotes (Abū Maʿshar)", escala: "Anual (aniversário a aniversário)", uso: "Confirmar se o ano solar tem suporte concreto para realizar a promessa do Lote profectado." }
        ],
        tresLotes,
        sinteseNarrativa,
        tecnica1_profeccaoLotes: {
            introducao: "Sistema clássico de Abū Maʿshar: avança-se o signo natal de cada lote afetivo 1 signo por ano de vida (ordem direta) e 1 signo a cada 30 dias nos sub-períodos mensais. O regente do signo alcançado torna-se o Senhor do Ano do Lote — ativando a vida amorosa sempre que o lote visita Vênus, o Regente da Casa 7, os luminares ou retorna ao próprio signo natal (12, 24, 36 anos).",
            anoAtualLotes,
            mensaisAnoAtual,
            panorama6Anos
        },
        tecnica2_valensCasa7: {
            introducao: "Vettius Valens ensinava a não ler o lote isolado, mas cruzar a profecção da Casa 7 (1 signo/ano) com a profecção de Vênus, do Lote do Casamento e do Lote de Eros. Quando a Casa 7 profectada alcança o Lote do Casamento natal (ou vice-versa), ou quando Vênus, Casa 7 e Casamento profectados se encontram ou se olham por aspecto ptolemaico (Método de Transferência), abrem-se anos críticos para uniões sérias.",
            atual: valensAtual,
            ciclo12Anos: valensCiclo12Anos
        },
        tecnica3_tasyirLotes: {
            introducao: "Na tradição árabe de Al-Bīrūnī e ʿUmar al-Ṭabarī, o Tasyīr dirige o Lote do Casamento e o Lote de Eros por Ascensão Oblíqua (Chave de Naibod) até o corpo ou os raios de Vênus, Lua, Sol e Regente da Casa 7 (e também dirige Vênus e o Descendente até os Lotes). Cada mudança de Termo Egípcio inaugura uma nova fase qualitativa na vida afetiva.",
            termosAtuais,
            contatos: tasyirContatos.slice(0, 18)
        },
        tecnica4_liberacaoEros: {
            introducao: "Técnica de Vettius Valens estruturalmente irmã das Firdāriyāt: inicia-se no signo do Lote de Eros avançando segundo os anos menores de cada planeta (Nível 1: capítulos de anos; Nível 2: meses; Nível 3: dias/semanas). Os signos angulares ao Lote da Fortuna (1º, 4º, 7º e 10º) marcam Períodos de Pico afetivo, e o Afrouxamento do Vínculo (Loosing of the Bond) assinala grandes viradas de destino.",
            loteErosPos: `${lotEros.formatado} (Casa ${lotEros.house})`,
            loteFortunaPos: `${fortPos.formatado} (Casa ${fortCasa})`,
            l1Ativo,
            l2Ativo,
            l3Ativo,
            capitulosL1: zrL1,
            subperiodosL2: zrL2,
            subperiodosL3: zrL3,
            proximosPicos: zrProximosPicos
        },
        tecnica5_revolucaoSolarLotes: {
            introducao: "No Kitāb Taḥāwīl Sinī al-Mawālīd, Abū Maʿshar valida a profecção do lote olhando para o signo profectado dentro da Revolução Solar daquele ano: (1) se há planetas da RS nesse signo, (2) a força e os aspectos do regente do signo na RS, e (3) se o Lote do Casamento/Eros da própria RS cai no mesmo signo do lote profectado — sobreposição que torna o evento afetivo altamente provável.",
            ...avaliacaoRS
        }
    };
}

/* Comparação Bilateral das Direções no Tempo para Romance (Mapa A × Mapa B) */
function compareRomanceTimeDirections(dirA, dirB, calcA, mapaA, calcB, mapaB, refDate = new Date()) {
    if (!dirA || !dirB) return null;

    const ascA = calcA.angulos.asc.signIndex, dscA = (ascA + 6) % 12;
    const ascB = calcB.angulos.asc.signIndex, dscB = (ascB + 6) % 12;
    const venA = calcA.planetas.Vênus.signIndex, venB = calcB.planetas.Vênus.signIndex;

    const erosA = dirA.tecnica1_profeccaoLotes.anoAtualLotes[0];
    const casA = dirA.tecnica1_profeccaoLotes.anoAtualLotes[1];
    const erosB = dirB.tecnica1_profeccaoLotes.anoAtualLotes[0];
    const casB = dirB.tecnica1_profeccaoLotes.anoAtualLotes[1];

    const alinhamentosProf = [];
    if (casA.signIndex === casB.signIndex) alinhamentosProf.push(`Mesmo signo profectado do Lote do Casamento: ambos em ${casA.signo} (Senhor ${casA.senhor})!`);
    else if (casA.senhor === casB.senhor) alinhamentosProf.push(`Mesmo Senhor do Ano do Lote do Casamento: ambos governados por ${casA.senhor}.`);
    if (erosA.signIndex === erosB.signIndex) alinhamentosProf.push(`Mesmo signo profectado de Eros: ambos em ${erosA.signo} (Senhor ${erosA.senhor})!`);
    else if (erosA.senhor === erosB.senhor) alinhamentosProf.push(`Mesmo ativador anual de Eros: ambos sob ${erosA.senhor}.`);

    if (casA.signIndex === dscB || casA.signIndex === venB || casA.signIndex === ascB) {
        alinhamentosProf.push(`Lote do Casamento profectado de ${mapaA.nome} (${casA.signo}) ativa ${casA.signIndex === dscB ? "a Casa 7" : casA.signIndex === venB ? "Vênus" : "o ASC"} de ${mapaB.nome}.`);
    }
    if (casB.signIndex === dscA || casB.signIndex === venA || casB.signIndex === ascA) {
        alinhamentosProf.push(`Lote do Casamento profectado de ${mapaB.nome} (${casB.signo}) ativa ${casB.signIndex === dscA ? "a Casa 7" : casB.signIndex === venA ? "Vênus" : "o ASC"} de ${mapaA.nome}.`);
    }

    const tCasA = dirA.tecnica3_tasyirLotes.termosAtuais[0];
    const tCasB = dirB.tecnica3_tasyirLotes.termosAtuais[0];
    const tErosA = dirA.tecnica3_tasyirLotes.termosAtuais[1];
    const tErosB = dirB.tecnica3_tasyirLotes.termosAtuais[1];
    const alinhamentosTasyir = [];
    if (tCasA.regenteTermo === tCasB.regenteTermo) alinhamentosTasyir.push(`Ambos os Lotes do Casamento dirigidos estão sob o Termo Egípcio de ${tCasA.regenteTermo}!`);
    else if (["Vênus", "Júpiter"].includes(tCasA.regenteTermo) && ["Vênus", "Júpiter"].includes(tCasB.regenteTermo)) {
        alinhamentosTasyir.push(`Ambos atravessam termos benéficos no Tasyīr do Casamento (${tCasA.regenteTermo} e ${tCasB.regenteTermo}).`);
    }
    if (tErosA.regenteTermo === tErosB.regenteTermo) alinhamentosTasyir.push(`Ambos os Lotes de Eros dirigidos estão sob o Termo Egípcio de ${tErosA.regenteTermo}!`);

    const refMs = refDate.getTime();
    const horizonMs = refMs + 4 * 365 * 86400000;
    const janelasZREros = [];
    const l2ListA = (dirA.tecnica4_liberacaoEros.subperiodosL2 || []).filter((x) => x.fimMs >= refMs && x.inicioMs <= horizonMs);
    const l2ListB = (dirB.tecnica4_liberacaoEros.subperiodosL2 || []).filter((x) => x.fimMs >= refMs && x.inicioMs <= horizonMs);

    for (const a of l2ListA) {
        for (const b of l2ListB) {
            const ovIni = Math.max(a.inicioMs, b.inicioMs);
            const ovFim = Math.min(a.fimMs, b.fimMs);
            if (ovFim - ovIni < 15 * 86400000) continue;

            const motivos = [];
            if (a.isLB || b.isLB) motivos.push("⚡ Afrouxamento do Vínculo (virada decisiva)");
            if (a.isPico && b.isPico) motivos.push("★ Duplo Período de Pico (ambos angulares à Fortuna!)");
            else if (a.isPico || b.isPico) motivos.push(`Pico de ${a.isPico ? mapaA.nome : mapaB.nome}`);
            if (a.signIndex === b.signIndex) motivos.push(`Mesmo signo de Nível 2 (${a.signo})`);
            else if (a.regente === b.regente) motivos.push(`Mesmo regente de Nível 2 (${a.regente})`);
            if (["Vênus", "Júpiter"].includes(a.regente) && ["Vênus", "Júpiter"].includes(b.regente)) motivos.push("Dupla regência benéfica (Vênus/Júpiter)");

            if (motivos.length) {
                janelasZREros.push({
                    periodo: `${fmtDateBR(ovIni)} a ${fmtDateBR(ovFim)}`,
                    ativoAgora: refMs >= ovIni && refMs < ovFim,
                    a: `${a.signo} (${a.regente})${a.isPico ? " ★" : ""}${a.isLB ? " ⚡" : ""}`,
                    b: `${b.signo} (${b.regente})${b.isPico ? " ★" : ""}${b.isLB ? " ⚡" : ""}`,
                    destaqueForte: (a.isPico && b.isPico) || a.isLB || b.isLB || a.signIndex === b.signIndex,
                    sinergia: motivos.join(" · ")
                });
            }
        }
    }

    const anosSincronizados = [];
    const baseYear = refDate.getUTCFullYear();
    const bYA = Number(String(mapaA.dataNascimento).slice(0, 4)) || 1995;
    const bYB = Number(String(mapaB.dataNascimento).slice(0, 4)) || 1995;
    for (let y = baseYear; y <= baseYear + 5; y++) {
        const pA = dirA.tecnica1_profeccaoLotes.panorama6Anos.find((x) => x.idade === y - bYA);
        const pB = dirB.tecnica1_profeccaoLotes.panorama6Anos.find((x) => x.idade === y - bYB);
        const vA = dirA.tecnica2_valensCasa7.ciclo12Anos.find((x) => x.idade === y - bYA);
        const vB = dirB.tecnica2_valensCasa7.ciclo12Anos.find((x) => x.idade === y - bYB);
        if (!pA || !pB) continue;

        const notas = [];
        if (pA.casamento.signo === pB.casamento.signo) notas.push(`Casamento profectado coincidente em ${pA.casamento.signo}`);
        if (pA.eros.signo === pB.eros.signo) notas.push(`Eros profectado coincidente em ${pA.eros.signo}`);
        if (vA?.score >= 45 && vB?.score >= 45) notas.push("Ambos em janela forte de Valens (Casa 7 + Lotes)");
        else if (vA?.score >= 45 || vB?.score >= 45) notas.push(`Janela forte de Valens para ${vA?.score >= 45 ? mapaA.nome : mapaB.nome}`);

        anosSincronizados.push({
            ano: y,
            idades: `${mapaA.nome}: ${y - bYA}a · ${mapaB.nome}: ${y - bYB}a`,
            lotesA: `Eros ${pA.eros.signo} / Casam. ${pA.casamento.signo}`,
            lotesB: `Eros ${pB.eros.signo} / Casam. ${pB.casamento.signo}`,
            valensA: vA?.classe || "—",
            valensB: vB?.classe || "—",
            destaque: notas.length > 0,
            sinergia: notas.length ? notas.join(" · ") : "Fluxo paralelo sem sobreposição exata"
        });
    }

    const rsA = dirA.tecnica5_revolucaoSolarLotes;
    const rsB = dirB.tecnica5_revolucaoSolarLotes;
    const sinteseComparativa = `No cruzamento dos relógios afetivos de ${mapaA.nome} e ${mapaB.nome}: na Liberação Zodiacal de Eros, ${mapaA.nome} vive o capítulo ${dirA.tecnica4_liberacaoEros.l1Ativo?.signo}/${dirA.tecnica4_liberacaoEros.l2Ativo?.signo} e ${mapaB.nome} vive ${dirB.tecnica4_liberacaoEros.l1Ativo?.signo}/${dirB.tecnica4_liberacaoEros.l2Ativo?.signo}. ${alinhamentosProf.length ? `Nas Profecções dos Lotes deste ano: ${alinhamentosProf.join(" ")}` : "Nas Profecções dos Lotes deste ano, cada mapa percorre um signo distinto, pedindo atenção às janelas mensais e aos trânsitos compartilhados."} ${rsA.confirmacaoForte && rsB.confirmacaoForte ? "Ambas as Revoluções Solares confirmam fortemente a ativação dos lotes afetivos no ano vigente!" : (rsA.confirmacaoForte || rsB.confirmacaoForte) ? `A Revolução Solar de ${rsA.confirmacaoForte ? mapaA.nome : mapaB.nome} traz confirmação forte dos lotes afetivos neste ano.` : "As Revoluções Solares atuam de modo mais gradual neste ano, favorecendo construções pacientes."}`;

    return {
        alinhamentosProf,
        alinhamentosTasyir,
        janelasZREros: janelasZREros.slice(0, 14),
        anosSincronizados,
        rsComparativo: {
            a: { nome: mapaA.nome, confirmacaoForte: rsA.confirmacaoForte, veredito: rsA.veredito },
            b: { nome: mapaB.nome, confirmacaoForte: rsB.confirmacaoForte, veredito: rsB.veredito }
        },
        sinteseComparativa
    };
}

/* ==========================================================================
   PARTE 1: MÓDULO INDIVIDUAL (PROMESSA + DIREÇÕES ROMANCE + RADAR 12 MESES)
   ========================================================================== */
function calculateIndividualRelationships(calculo, mapa, refDate = new Date()) {
    const isDiurnal = (calculo.seita || "Diurna") === "Diurna";
    const sexo = String(mapa?.sexo || "nao_informado").toLowerCase();
    const ascSignIdx = calculo.angulos.asc.signIndex;
    const dscPos = calculo.angulos.dsc || decomposeLon(calculo.angulos.asc.lon + 180);
    const dscSign = SIGNS[dscPos.signIndex];
    const reg7Nome = dscSign.regente;
    const reg7 = calculo.planetas[reg7Nome];
    const reg5Nome = SIGNS[(ascSignIdx + 4) % 12].regente;
    const ocup7 = Object.values(calculo.planetas).filter((p) => p.house === 7);
    const almutemDsc = calcAlmutemOfPoint(dscPos.lon, isDiurnal);

    const venus = calculo.planetas.Vênus;
    const sunLon = calculo.planetas.Sol.lon;
    const venOriental = norm360(sunLon - venus.lon) > 0 && norm360(sunLon - venus.lon) < 180;
    const firstLuaApp = findNextApplicativeAspect(calculo.planetas.Lua, calculo);

    let sigGeneroTxt = "";
    if (sexo === "masculino") {
        sigGeneroTxt = `Em mapas masculinos, Vênus (${venus.formatado}, Casa ${venus.house}) e a Lua (${calculo.planetas.Lua.formatado}, Casa ${calculo.planetas.Lua.house}) descrevem o vínculo afetivo. ${firstLuaApp ? `O primeiro aspecto aplicativo da Lua é ${firstLuaApp.aspecto.toLowerCase()} com ${firstLuaApp.planeta} (orbe ${firstLuaApp.orb}°, Casa ${firstLuaApp.casa}), indicando o perfil da primeira união séria.` : "A Lua não forma aspecto aplicativo estreito imediato, indicando escolhas construídas com autonomia e tempo."}`;
    } else if (sexo === "feminino") {
        const sigF = isDiurnal ? calculo.planetas.Sol : calculo.planetas.Marte;
        const appF = findNextApplicativeAspect(sigF, calculo);
        sigGeneroTxt = `Em mapas femininos de seita ${isDiurnal ? "diurna" : "noturna"}, ${sigF.nome} (${sigF.formatado}, Casa ${sigF.house}) atua como significador primário do par, complementado por Vênus (${venus.formatado}). ${appF ? `A aplicação direta de ${sigF.nome} a ${appF.planeta} (${appF.aspecto}, ${appF.orb}°) colore a dinâmica das uniões marcantes.` : `A condição de ${sigF.nome} na Casa ${sigF.house} define diretamente o caráter do parceiro.`}`;
    } else {
        sigGeneroTxt = `Vênus (${venus.formatado}, Casa ${venus.house}) governa o amor e os acordos afetivos, apoiada por ${reg7Nome} como regente da Casa 7.`;
    }

    const trip = TRIPLICITY[dscSign.elemento];
    const t1Nome = isDiurnal ? trip.day : trip.night;
    const t2Nome = isDiurnal ? trip.night : trip.day;
    const t1P = calculo.planetas[t1Nome];
    const t2P = calculo.planetas[t2Nome];
    const diffTrip = (t2P?.totalScore || 0) - (t1P?.totalScore || 0);
    const tripKey = diffTrip >= 3 ? "inicio_dificil_maturidade_boa" : diffTrip <= -3 ? "inicio_fluido_manutencao" : "consistencia_continua";

    const triplicidadeCasa7 = {
        elemento: dscSign.elemento,
        primeiroRegente: { planeta: t1Nome, casa: t1P.house, signo: t1P.signo, score: t1P.totalScore },
        segundoRegente: { planeta: t2Nome, casa: t2P.house, signo: t2P.signo, score: t2P.totalScore },
        participante: trip.part,
        diagnostico: REL_DICT.triplicidades_casa_7_doroteu[tripKey]
    };

    const lotes = get6RelationalLots(calculo, mapa);
    const dispLotesSet = new Set(lotes.map((l) => l.dispositor));
    const dodecDsc = calcTwelfthPart(dscPos.lon);
    const dodecVen = calcTwelfthPart(venus.lon);

    const antisciaContatos = [];
    for (const pt of [
        { nome: "Descendente", lon: dscPos.lon },
        { nome: "Vênus", lon: venus.lon },
        { nome: "Casamento (Árabe)", lon: lotes[0].lon },
        { nome: "Casamento (Hermético)", lon: lotes[1].lon }
    ]) {
        const antLon = norm360(180 - pt.lon);
        const cantLon = norm360(360 - pt.lon);
        for (const p of Object.values(calculo.planetas)) {
            if (p.nome === pt.nome) continue;
            const dAnt = angularDiff(antLon, p.lon);
            if (dAnt <= 1.5) antisciaContatos.push({ tipo: "Antiscia", de: pt.nome, para: p.nome, orb: Number(dAnt.toFixed(2)), texto: `${pt.nome} conecta-se discretamente por Antiscia a ${p.nome} (Casa ${p.house}, orbe ${dAnt.toFixed(2)}°).` });
            const dCant = angularDiff(cantLon, p.lon);
            if (dCant <= 1.5) antisciaContatos.push({ tipo: "Contra-Antiscia", de: pt.nome, para: p.nome, orb: Number(dCant.toFixed(2)), texto: `${pt.nome} forma eixo oculto por Contra-Antiscia com ${p.nome} (Casa ${p.house}, orbe ${dCant.toFixed(2)}°).` });
        }
    }

    const estrelasAfetivas = [];
    for (const st of (calculo.todasEstrelasCatalogo || calculo.estrelasConjuncoes || [])) {
        if (st.lon === undefined) continue;
        for (const pt of [{ nome: "Descendente", lon: dscPos.lon }, { nome: "Vênus", lon: venus.lon }, { nome: `${reg7Nome} (Reg. C7)`, lon: reg7.lon }]) {
            const d = angularDiff(st.lon, pt.lon);
            if (d <= 1.5) estrelasAfetivas.push({ estrela: st.estrela, ponto: pt.nome, orb: Number(d.toFixed(2)), natureza: st.natureza, texto: st.texto });
        }
    }

    const fAtivo = calculo.firdaria?.ativo?.planeta || "";
    const fSub = calculo.firdaria?.subAtivo?.subRegente || "";
    const sigsRel = new Set(["Vênus", reg7Nome, reg5Nome, ...dispLotesSet]);
    const firdariaAtiva = sigsRel.has(fAtivo) || sigsRel.has(fSub);

    const profAtual = getProfectionInfo(mapa, calculo, refDate);
    const ramcNorm = eclipticToSpherical(calculo.angulos.mc.lon, Number(mapa.latitude) || 0).ra;
    const birthYear = Number(String(mapa.dataNascimento).slice(0, 4)) || 2000;

    const direcoesAfetivas = [];
    for (const ds of [{ nome: "Descendente", lon: dscPos.lon }, { nome: "Vênus", lon: venus.lon }, { nome: "Casamento (Árabe)", lon: lotes[0].lon }, { nome: "Casamento (Hermético)", lon: lotes[1].lon }]) {
        for (const dpNome of [...new Set(["Vênus", "Júpiter", "Lua", "Sol", reg7Nome])]) {
            if (ds.nome === dpNome) continue;
            const dp = calculo.planetas[dpNome];
            if (!dp) continue;
            const { arcDirect, arcConverse } = placidusArcs(ds.lon, dp.lon, ramcNorm, mapa.latitude);
            for (const [sentido, rawArc] of [["Direta", arcDirect], ["Conversa", arcConverse]]) {
                const arc = norm360(rawArc);
                const idade = Number((arc / NAIBOD_KEY).toFixed(1));
                if (idade >= Math.max(14, profAtual.age - 1.0) && idade <= profAtual.age + 8) {
                    direcoesAfetivas.push({ significador: ds.nome, promissor: dpNome, sentido, idade, anoAprox: Math.round(birthYear + idade), atual: Math.abs(idade - profAtual.age) <= 1.0 });
                }
            }
        }
    }
    direcoesAfetivas.sort((a, b) => a.idade - b.idade);
    const temDirecaoAtual = direcoesAfetivas.some((d) => d.atual);

    let direcoesRomance = null;
    try {
        direcoesRomance = calculateRomanceTimeDirections(calculo, mapa, refDate);
    } catch (err) {
        console.error("[direcoesRomance]", err.message);
    }

    const radar12Meses = [];
    const baseY = refDate.getUTCFullYear();
    const baseM = refDate.getUTCMonth();

    const pontosGatilho = [
        { nome: "Descendente", lon: dscPos.lon, cat: "casamento", onlyConj: false },
        { nome: "Vênus natal", lon: venus.lon, cat: "eros", onlyConj: false },
        { nome: `${reg7Nome} (Reg. 7)`, lon: reg7.lon, cat: "casamento", onlyConj: false },
        ...lotes.map((l) => ({ nome: l.nome, lon: l.lon, cat: l.categoria === "casamento" ? "casamento" : "eros", onlyConj: true }))
    ];

    for (let mOff = 0; mOff < 12; mOff++) {
        const dtFirst = new Date(Date.UTC(baseY, baseM + mOff, 1, 12, 0, 0));
        const y = dtFirst.getUTCFullYear(), m = dtFirst.getUTCMonth();
        const daysInMonth = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
        const profMes = getProfectionInfo(mapa, calculo, new Date(Date.UTC(y, m, 15, 12, 0, 0)));

        let scoreEros = 0, scoreCasamento = 0;
        const motivosProf = [];

        if (firdariaAtiva) { scoreCasamento += 8; scoreEros += 8; }
        if (temDirecaoAtual) scoreCasamento += 10;
        if ([5, 11].includes(profMes.profAnualCasa)) scoreEros += 10;
        if (profMes.profAnualCasa === 7) scoreCasamento += 14;
        if (profMes.senhorAno === reg7Nome) scoreCasamento += 10;
        if (profMes.senhorAno === "Vênus") scoreEros += 10;

        if ([5, 11].includes(profMes.profMensalCasa)) { scoreEros += 16; motivosProf.push(`Profecção Mensal na Casa ${profMes.profMensalCasa}`); }
        if (profMes.profMensalCasa === 7) { scoreCasamento += 22; motivosProf.push("Profecção Mensal na Casa 7"); }
        if (profMes.regMensal === reg7Nome) { scoreCasamento += 14; motivosProf.push(`Regente da 7 (${reg7Nome}) rege o mês`); }
        if (profMes.regMensal === "Vênus") { scoreEros += 14; motivosProf.push("Vênus rege o mês"); }

        const profLotCasIdx = (lotes[1].signIndex + profMes.age) % 12;
        if (profLotCasIdx === ascSignIdx || profLotCasIdx === dscPos.signIndex || profLotCasIdx === venus.signIndex || profLotCasIdx === reg7.signIndex) {
            scoreCasamento += 10;
            motivosProf.push("Profecção do Lote do Casamento ativa no ano");
        }

        const transitNames = [...new Set(["Vênus", "Sol", "Marte", "Júpiter", profMes.senhorAno])];
        const bodyMap = { Sol: "Sun", Mercúrio: "Mercury", Vênus: "Venus", Marte: "Mars", Júpiter: "Jupiter", Saturno: "Saturn" };
        const dayHitsMap = new Map();

        for (let day = 1; day <= daysInMonth; day++) {
            const tm = Astronomy.MakeTime(new Date(Date.UTC(y, m, day, 12, 0, 0)));
            for (const tNome of transitNames) {
                const body = bodyMap[tNome];
                if (!body) continue;
                const tLon = getPlanetLon(body, tm);
                for (const pt of pontosGatilho) {
                    const diff = angularDiff(tLon, pt.lon);
                    const allowedDegs = pt.onlyConj ? [0] : [0, 60, 120];
                    for (const deg of allowedDegs) {
                        const err = Math.abs(diff - deg);
                        if (err <= 1.0) {
                            const aspNome = deg === 0 ? "Conjunção" : deg === 60 ? "Sextil" : "Trígono";
                            const key = `${tNome}_${aspNome}_${pt.nome}`;
                            const prev = dayHitsMap.get(key);
                            if (!prev || err < prev.orb) {
                                const acaoTr = tNome === "Vênus"
                                    ? "favorece encanto, encontros agradáveis e aproximação espontânea"
                                    : tNome === "Júpiter"
                                        ? "amplia oportunidades, traz proteção e favorece definições sérias"
                                        : tNome === "Marte"
                                            ? "eleva a atração, a iniciativa direta e o desejo, pedindo calma contra pressa"
                                            : tNome === "Saturno"
                                                ? "cobra maturidade, seriedade e passos concretos de longo prazo"
                                                : "traz clareza de intenções e destaque prático ao tema afetivo";
                                const focoAlvo = pt.cat === "casamento"
                                    ? "compromisso formal, estabilidade e acordos de parceria"
                                    : "paixão, química, reaproximação ou início de namoro";
                                dayHitsMap.set(key, {
                                    dia: day,
                                    dataBR: `${String(day).padStart(2, "0")}/${String(m + 1).padStart(2, "0")}/${y}`,
                                    transito: tNome,
                                    aspecto: aspNome,
                                    alvo: pt.nome,
                                    cat: pt.cat,
                                    orb: Number(err.toFixed(2)),
                                    isSenhorAno: tNome === profMes.senhorAno,
                                    interpretacao: `${tNome} em ${aspNome.toLowerCase()} ao ${pt.nome}: ${acaoTr}, ativando ${focoAlvo}.`
                                });
                            }
                        }
                    }
                }
            }
        }

        const gatilhos = [...dayHitsMap.values()].sort((a, b) => a.dia - b.dia);
        let trEros = 0, trCas = 0;
        for (const g of gatilhos) {
            const pts = g.aspecto === "Conjunção" ? 14 : 7;
            if (g.cat === "casamento") trCas += pts;
            else trEros += pts;
        }

        scoreEros = Math.min(100, scoreEros + Math.min(40, trEros));
        scoreCasamento = Math.min(100, scoreCasamento + Math.min(40, trCas));
        const indiceGeral = Math.min(100, Math.round(Math.max(scoreEros, scoreCasamento) * 0.7 + Math.min(scoreEros, scoreCasamento) * 0.3));

        const tagJanela = scoreCasamento >= scoreEros && scoreCasamento >= 45
            ? REL_DICT.gatilhos_preditivos_individuais.window_casamento
            : scoreEros >= 45
                ? REL_DICT.gatilhos_preditivos_individuais.window_paixao_namoro
                : gatilhos.some((g) => g.alvo.includes("União"))
                    ? REL_DICT.gatilhos_preditivos_individuais.window_encontro_destino
                    : REL_DICT.gatilhos_preditivos_individuais.window_revisao_afetiva;

        radar12Meses.push({
            chave: `${y}-${String(m + 1).padStart(2, "0")}`,
            rotuloCurto: `${MESES_SHORT[m]}/${String(y).slice(2)}`,
            rotuloCompleto: `${MESES_FULL[m]} de ${y}`,
            profMensalCasa: profMes.profMensalCasa,
            senhorAno: profMes.senhorAno,
            regMensal: profMes.regMensal,
            periodoMensalBR: profMes.periodoMensalBR,
            scoreEros,
            scoreCasamento,
            indiceGeral,
            motivosProf: [...new Set(motivosProf)],
            tagJanela,
            gatilhos
        });
    }

    const melhoresMeses = [...radar12Meses].sort((a, b) => b.indiceGeral - a.indiceGeral).slice(0, 3);
    const sintesePromessaRadar = `A arquitetura afetiva de ${mapa.nome} apoia-se na Casa 7 em ${dscSign.nome} (regida por ${reg7Nome} na Casa ${reg7.house}, com Almutem do Descendente em ${almutemDsc.vencedor}) e em Vênus em ${venus.formatado} na Casa ${venus.house}. Nos próximos 12 meses, os picos de maior abertura para encontros e definições concentram-se em ${melhoresMeses.map((m) => `${m.rotuloCompleto} (${m.indiceGeral}%)`).join(", ")}.`;

    return {
        mapa: { id: mapa.id, nome: mapa.nome, sexo: mapa.sexo, seita: calculo.seita, idadeAtual: profAtual.age },
        introducao: REL_DICT.introducao_aba,
        sintesePromessaRadar,
        promessaNatal: {
            casa7: {
                signo: dscSign.nome,
                posicao: dscPos.formatado,
                classificacao: { ...SIGN_CLASS[dscSign.nome], nota: getDictEntry(REL_DICT.casa_7_perfil_parceiro, dscSign.nome, "") },
                ocupantes: ocup7.map((p) => `${p.nome} (${p.formatado})`),
                regente: reg7Nome,
                regentePosicao: `${reg7.formatado} · Casa ${reg7.house}`,
                ondeSurgePar: getDictEntry(REL_DICT.onde_parceiro_surge_regente_c7, String(reg7.house), ""),
                almutemDescendente: almutemDsc
            },
            venus: {
                posicao: venus.formatado,
                casa: venus.house,
                faseSolar: venOriental ? "Oriental ao Sol (estrela da manhã — iniciativa afetiva)" : "Ocidental ao Sol (estrela da tarde — receptividade e encanto)",
                condicaoSolar: venus.solarCondition,
                dignidades: venus.dignidades
            },
            significadoresGenero: sigGeneroTxt,
            triplicidadeCasa7,
            lotes,
            tecnicasOcultas: {
                dodecatemoriaCasa7: dodecDsc,
                dodecatemoriaVenus: dodecVen,
                antiscia: antisciaContatos,
                estrelasFixas: estrelasAfetivas.slice(0, 8)
            }
        },
        camadasTempo: {
            firdaria: {
                maior: fAtivo,
                sub: fSub,
                ativa: firdariaAtiva,
                nota: firdariaAtiva
                    ? `Ciclo de Firdaria favorável: ${fAtivo}/${fSub} ativa diretamente os significadores afetivos.`
                    : `Firdaria atual (${fAtivo}/${fSub}) foca em outros setores; eventos afetivos dependem de profecções e trânsitos.`
            },
            profeccaoAtual: profAtual,
            direcoesAfetivas: direcoesAfetivas.slice(0, 8),
            revolucaoSolarNota: calculo.ativacaoRelacionamentos?.ativacoesRevolucaoSolar || []
        },
        direcoesRomance,
        radar12Meses
    };
}

/* ==========================================================================
   RESSONÂNCIA ESTRUTURAL: MESMOS PONTOS, GRAUS, ASPECTOS E LOTES ENTRE A E B
   ========================================================================== */
function detectSharedResonance(calcA, mapaA, lotsA, reg7A, sanA, calcB, mapaB, lotsB, reg7B, sanB) {
    const ptsA = buildSensitivePointsMap(calcA, lotsA, reg7A, sanA);
    const ptsB = buildSensitivePointsMap(calcB, lotsB, reg7B, sanB);
    const conexoes = [];
    const seen = new Set();
    const conjPairs = new Set();

    const isAntiscion = (nome) => String(nome || "").toLowerCase().includes("antiscion");
    const isOnlyConjPoint = (nome) => /lote|nodo|dod|vértex|vertex|san|sizígia/i.test(String(nome || ""));

    for (const [nomeA, degA] of Object.entries(ptsA)) {
        if (isAntiscion(nomeA)) continue;

        for (const [nomeB, degB] of Object.entries(ptsB)) {
            if (isAntiscion(nomeB)) continue;

            const asp = checkAspectSimple(degA, degB, 2.0);
            if (!asp) continue;

            const somenteConjuncao = isOnlyConjPoint(nomeA) || isOnlyConjPoint(nomeB);
            if (somenteConjuncao && asp.tipo !== "Conjunção") continue;

            const k = `${nomeA}__${nomeB}__${asp.tipo}`;
            if (seen.has(k)) continue;
            seen.add(k);

            const mesmoGrau = asp.tipo === "Conjunção";
            if (mesmoGrau) conjPairs.add(`${nomeA}__${nomeB}`);

            const posA = decomposeLon(degA).formatado;
            const posB = decomposeLon(degB).formatado;
            const parTxt = `${nomeA} ${nomeB}`.toLowerCase();
            const envolveAnguloOuVertex = /asc|dsc|vértex|vertex/.test(parTxt);
            const envolveLoteOuSan = /lote|casamento|união|eros|san|sizígia/.test(parTxt);
            const envolveDodec = /dod\./.test(parTxt);
            const isRaro = (mesmoGrau && asp.orb <= 0.6) || (mesmoGrau && envolveAnguloOuVertex && asp.orb <= 1.2) || (mesmoGrau && envolveLoteOuSan && asp.orb <= 1.0);

            let sigEspecifico = "";
            if (mesmoGrau && /vértex|vertex/.test(parTxt) && /asc|dsc/.test(parTxt)) {
                sigEspecifico = "★ Alinhamento raro de destino e encontro presencial: trânsitos ou lunações neste grau costumam disparar encontros marcantes, reaproximações inesperadas ou viradas decisivas entre os dois.";
            } else if (mesmoGrau && envolveLoteOuSan) {
                sigEspecifico = "★ Sincronia rara de compromisso e encontro: quando trânsitos, eclipses ou profecções tocam este grau exato, ativam simultaneamente a promessa afetiva e o gatilho de união de ambos os mapas.";
            } else if (mesmoGrau && envolveAnguloOuVertex) {
                sigEspecifico = "★ Contato direto de horizonte (ASC/DSC): ativações neste grau geram forte impacto presencial, reconhecimento imediato e oportunidades concretas de contato.";
            } else if (mesmoGrau && envolveDodec) {
                sigEspecifico = "Sintonia sutil de bastidores (Dodecatemória): trânsitos neste grau favorecem coincidências de ritmo, mensagens e aproximações discretas.";
            } else if (mesmoGrau) {
                sigEspecifico = "Conjunção exata de mesmo grau: qualquer trânsito, lunação ou Revolução Lunar sobre este grau dispara simultaneamente o ponto afetivo de ambos.";
            } else {
                sigEspecifico = `Eixo sincronizado por ${asp.tipo.toLowerCase()}: trânsitos que passam por este ponto ativam os dois mapas ao mesmo tempo, criando sintonia prática ou ajuste dinâmico.`;
            }

            conexoes.push({
                categoriaRessonancia: mesmoGrau ? "conjuncao_exata" : "aspecto_exato",
                tipoConexao: mesmoGrau ? "Mesmo Grau / Conjunção Exata" : `Aspecto Exato (${asp.tipo})`,
                prioridade: isRaro ? 0 : (mesmoGrau ? 1 : 2),
                isRaro,
                seloDestaque: isRaro ? "★ Ressonância Rara / Específica" : (mesmoGrau ? "Mesmo Grau" : asp.tipo),
                pontoA: `${nomeA} (${posA})`,
                pontoB: `${nomeB} (${posB})`,
                orb: asp.orb,
                significado: sigEspecifico
            });
        }
    }

    for (const lA of lotsA) {
        for (const lB of lotsB) {
            if (lA.signo === lB.signo) {
                if (conjPairs.has(`${lA.nome}__${lB.nome}`)) continue;
                conexoes.push({
                    categoriaRessonancia: "lotes_mesmo_signo",
                    tipoConexao: "Lotes no Mesmo Signo (Mesmo Dispositor)",
                    prioridade: 1,
                    pontoA: `${lA.nome} (${lA.formatado})`,
                    pontoB: `${lB.nome} (${lB.formatado})`,
                    orb: Number(Math.abs(lA.grauNoSigno - lB.grauNoSigno).toFixed(2)),
                    significado: `Quando trânsitos ou profecções passam por ${lA.signo} (dispositor ${lA.dispositor}), os lotes afetivos dos dois despertam juntos.`
                });
            }
        }
    }

    conexoes.sort((a, b) => a.prioridade - b.prioridade || a.orb - b.orb);
    return {
        totalRessonancias: conexoes.length,
        conexoesSimultaneas: conexoes.slice(0, 28)
    };
}

/* ==========================================================================
   ENCONTROS NA HISTÓRIA: QUANDO PONTOS DE A E B SE TOCAM NO TEMPO
   ========================================================================== */
function calcHistoricalInterChartContacts(calcA, mapaA, calcB, mapaB, lotsA, lotsB, reg7A, reg7B, sanA, sanB, ressonanciaEstrutural = null) {
    const DAY_MS = 86400000;
    const SOLAR_YEAR_MS = 365.2422 * DAY_MS;

    const parseBirthUtc = (str) => {
        const [y = 1995, m = 1, d = 1] = String(str || "1995-01-01").split("-").map(Number);
        return { y, m, d, ms: Date.UTC(y, m - 1, d, 12, 0, 0) };
    };

    const bA = parseBirthUtc(mapaA.dataNascimento);
    const bB = parseBirthUtc(mapaB.dataNascimento);
    const anoMin = Math.max(bA.y, bB.y) + 15;
    const anoMax = Math.min(bA.y, bB.y) + 75;

    const fmtMesAno = (dt) => `${MESES_FULL[dt.getUTCMonth()]} de ${dt.getUTCFullYear()}`;

    const describeMeaning = (nome1, nome2, tipo) => {
        const n1 = String(nome1 || "").toLowerCase();
        const n2 = String(nome2 || "").toLowerCase();
        const s = `${n1} ${n2}`;

        const ctxSuffix = (t) => {
            if (t === "revolucao_lunar") {
                return " No ciclo da Revolução Lunar (al-Taḥwīl al-Shahrī), esse contato atua de forma imediata e prática ao longo das quatro semanas seguintes.";
            }
            if (t === "senhor_do_ano") {
                return " Por envolver o Senhor do Ano (Ṣāḥib al-Sana), o tema anual de um nativo encontra expressão concreta e visível na vida do outro.";
            }
            if (t === "direcao_primaria") {
                return " Nas Direções Primárias (Tasyīr), trata-se de um marco estrutural de longo alcance que amadurece decisões e viradas biográficas.";
            }
            if (t === "lote_simultaneo") {
                return " A ativação simultânea pelos regentes anuais de ambos reforça a sincronia do momento e amplia a receptividade mútua.";
            }
            return "";
        };

        const extra = ctxSuffix(tipo);

        if (tipo === "encontro_identico") {
            return `Convergência rara de sincronia mútua: o mesmo ponto (${nome1}) de ambos os mapas encontra-se no mesmo grau do zodíaco, criando um marco biográfico de forte espelhamento, reconhecimento imediato e alinhamento de destino.`;
        }
        if (s.includes("san") || s.includes("sizígia")) {
            return `Ativação pela Sizígia Pré-Natal (SAN): toca o grau da lunação anterior ao nascimento (Māshāʾallāh / Ibn Ezra), despertando reconhecimento imediato, afinidade profunda e vínculos de forte marca vital.${extra}`;
        }
        if (s.includes("vértex") || s.includes("vertex")) {
            return `Ativação do eixo do Vértex (Ponto do Destino): assinala encontros imprevistos, viradas súbitas de trajetória e sincronicidades marcantes que aproximam os dois caminhos.${extra}`;
        }
        if ((s.includes("casamento") && !s.includes("facilidade")) || s.includes("núpcias") || s.includes("celebração")) {
            return `Ativação direta de compromisso e formalização: janela clássica de noivado, casamento, vida em comum ou decisões maduras que consolidam o futuro do casal.${extra}`;
        }
        if (s.includes("filhos") || s.includes("awlād")) {
            return `Ativação do Lote dos Filhos (Sahm al-Awlād): desperta temas de fecundidade, projetos criativos conjuntos, construção familiar e continuidade afetiva.${extra}`;
        }
        if (s.includes("união") || s.includes("facilidade")) {
            return `Abertura de caminhos para encontro e aproximação: favorece cruzar caminhos, reencontros espontâneos e fluidez prática para iniciar ou retomar o vínculo sem entraves.${extra}`;
        }
        if (s.includes("eros") || s.includes("amor e prazer")) {
            return `Despertar de química, magnetismo e romance: período altamente favorável à paixão, à reaproximação afetiva, ao início de namoro ou à renovação do desejo e do contentamento mútuo.${extra}`;
        }
        if (s.includes("fortuna")) {
            return `Sincronia pelo Lote da Fortuna (Sahm al-Saʿāda): alinha o cotidiano, o bem-estar físico e as condições materiais de ambos, favorecendo convivência próspera e apoio mútuo concreto.${extra}`;
        }
        if (s.includes("nodo norte")) {
            return `Ativação pelo Nodo Norte (Raʾs al-Tinnīn — Cabeça do Dragão): amplifica oportunidades de união, acelera aproximações marcantes e expande o horizonte compartilhado pelo par.${extra}`;
        }
        if (s.includes("nodo sul")) {
            return `Ativação pelo Nodo Sul (Dhanab al-Tinnīn — Cauda do Dragão): convida à depuração de padrões antigos, à clareza de limites e ao resgate maduro de vínculos com história em comum.${extra}`;
        }
        if (s.includes("dod.")) {
            return `Ativação pela Dodecatemória (12ª Parte): traz à tona afinidades sutis e traços discretos do par que normalmente permanecem nos bastidores, gerando revelações afetivas importantes.${extra}`;
        }
        if (s.includes("dsc") || s.includes("descendente") || s.includes("reg. c7") || s.includes("regente c7")) {
            return `Ativação direta do eixo de parceria (Casa 7): momento propício para encontro decisivo, reencontro marcante, conversa definidora ou transição de proximidade para relacionamento assumido.${extra}`;
        }
        if (s.includes("mc") || s.includes("meio do céu")) {
            return `Ativação do Meio do Céu (MC — Casa 10): confere visibilidade pública, reconhecimento social e peso concreto ao vínculo, favorecendo decisões assumidas abertamente ou metas compartilhadas.${extra}`;
        }
        if (s.includes("ic") || s.includes("fundo do céu")) {
            return `Ativação do Fundo do Céu (IC — Casa 4): toca as raízes emocionais, a intimidade do lar e o senso de pertencimento, favorecendo acolhimento profundo, confiança privada e construção de base familiar.${extra}`;
        }
        if (s.includes("vênus")) {
            return `Toque direto de Vênus (significador natural do amor): favorece concórdia, encanto mútuo, declarações de afeto, cura de distâncias e abertura emocional genuína.${extra}`;
        }
        if (s.includes("sol") && s.includes("lua")) {
            return `Alinhamento clássico dos luminares (Sol e Lua): harmoniza propósito de vida e sensibilidade cotidiana, gerando clareza de intenções, acolhimento recíproco e forte sintonia prática.${extra}`;
        }
        if (s.includes("sol")) {
            return `Ativação solar direta: ilumina o vínculo com clareza de propósito, vitalidade e franqueza, retirando dúvidas e trazendo maior presença consciente entre ambos.${extra}`;
        }
        if (s.includes("lua")) {
            return `Ativação lunar direta: aprofunda a sintonia emocional, a empatia e o ritmo cotidiano do par, favorecendo gestos de cuidado, proximidade afetiva e acolhimento espontâneo.${extra}`;
        }
        if (s.includes("júpiter")) {
            return `Contato benéfico de Júpiter (o Grande Benéfico): amplia a boa vontade, a generosidade e a confiança mútua, abrindo portas para crescimento conjunto, otimismo e proteção ao vínculo.${extra}`;
        }
        if (s.includes("saturno")) {
            return `Contato estrutural de Saturno: traz seriedade, senso de responsabilidade e busca por solidez duradoura; pede paciência, maturidade e clareza de compromissos para consolidar a relação em bases firmes.${extra}`;
        }
        if (s.includes("marte")) {
            return `Ativação intensa de Marte: eleva o magnetismo, a coragem e a iniciativa direta para agir ou buscar contato; convém dosar o ritmo com calma para evitar precipitação ou atritos desnecessários.${extra}`;
        }
        if (s.includes("mercúrio")) {
            return `Contato direto de Mercúrio: estimula mensagens, conversas esclarecedoras, afinidade intelectual e acordos práticos, facilitando reaproximações por meio do diálogo objetivo.${extra}`;
        }
        if (s.includes("asc") || s.includes("ascendente")) {
            return `Ativação direta do Ascendente (Casa 1): impacta a presença pessoal, a identidade e a iniciativa de um nativo diante do outro, gerando reconhecimento imediato e forte foco presencial.${extra}`;
        }
        return `Contato estrutural de alta relevância: coloca os dois nativos na mesma sintonia temporal, favorecendo iniciativas concretas, alinhamento de prioridades e aproximação consistente.${extra}`;
    };

    const getCorePoints = (calc, lots, reg7, sanObj) => {
        const ascLon = norm360(calc.angulos.asc.lon);
        const dscLon = norm360(calc.angulos.dsc?.lon ?? (ascLon + 180));
        const venLon = calc.planetas.Vênus.lon;
        const nnLon = norm360(calc.angulos.nodoNorte?.lon ?? 0);
        const nsLon = norm360(calc.angulos.nodoSul?.lon ?? (nnLon + 180));

        const list = [
            { nome: "ASC", lon: ascLon },
            { nome: "DSC", lon: dscLon },
            { nome: "Sol", lon: calc.planetas.Sol.lon },
            { nome: "Lua", lon: calc.planetas.Lua.lon },
            { nome: "Vênus", lon: venLon },
            { nome: `Reg. C7 (${reg7})`, lon: calc.planetas[reg7].lon },
            { nome: "Lote da Fortuna", lon: getFortunaLon(calc) },
            { nome: "Lote Casamento (Árabe)", lon: lots[0].lon },
            { nome: "Lote Casamento (Herm.)", lon: lots[1].lon },
            { nome: "Lote de Eros", lon: lots[2].lon },
            { nome: "Lote União / Encontro", lon: lots[3].lon },
            { nome: "Lote Amor e Prazer", lon: lots[4].lon },
            { nome: "Lote Facilidade Casam.", lon: lots[5].lon },
            { nome: "Dod. DSC", lon: calcTwelfthPart(dscLon).lon },
            { nome: "Dod. Vênus", lon: calcTwelfthPart(venLon).lon },
            { nome: "Nodo Norte", lon: nnLon },
            { nome: "Nodo Sul", lon: nsLon }
        ];

        if (sanObj && sanObj.lon !== undefined) list.push({ nome: "SAN (Sizígia)", lon: norm360(sanObj.lon) });
        if (calc.angulos.vertex?.lon !== undefined) list.push({ nome: "Vértex", lon: norm360(calc.angulos.vertex.lon) });
        return list;
    };

    const coreA = getCorePoints(calcA, lotsA, reg7A, sanA);
    const coreB = getCorePoints(calcB, lotsB, reg7B, sanB);
    const encontros = [];
    const seen = new Set();

    const getSphCoord = (ptNome, lon, latDeg) => {
        const sph = eclipticToSpherical(lon, latDeg);
        if (ptNome === "DSC") return norm360(2 * sph.ra - sph.oa); // Descensão Oblíqua (OD)
        if (/^(ASC|Lote|Dod\.|Vértex|SAN)/i.test(ptNome)) return sph.oa; // Ascensão Oblíqua (OA)
        return sph.ra; // Ascensão Reta (RA) para planetas e nodos
    };

    const latA = Number(mapaA.latitude) || 0;
    const latB = Number(mapaB.latitude) || 0;

    const scanDirectedToNatal = (srcList, srcBirth, srcNome, srcLat, dstList, dstNome) => {
        for (const pSrc of srcList) {
            const cSrc = getSphCoord(pSrc.nome, pSrc.lon, srcLat);
            for (const pDst of dstList) {
                const cDst = getSphCoord(pSrc.nome, pDst.lon, srcLat);
                for (const [sentido, arco] of [["Direta", norm360(cDst - cSrc)], ["Conversa", norm360(cSrc - cDst)]]) {
                    if (arco < 14 || arco > 76) continue;
                    const idadeSrc = arco / NAIBOD_KEY;
                    const picoMs = srcBirth.ms + idadeSrc * SOLAR_YEAR_MS;
                    const dtPico = new Date(picoMs);
                    const anoCivil = dtPico.getUTCFullYear();
                    if (anoCivil < anoMin || anoCivil > anoMax) continue;

                    const key = `dp_${anoCivil}_${srcNome}_${pSrc.nome}_${dstNome}_${pDst.nome}`;
                    if (seen.has(key)) continue;
                    seen.add(key);

                    const dtIni = new Date(picoMs - 30 * DAY_MS);
                    const dtFim = new Date(picoMs + 30 * DAY_MS);
                    const ageA = Math.floor((picoMs - bA.ms) / SOLAR_YEAR_MS);
                    const ageB = Math.floor((picoMs - bB.ms) / SOLAR_YEAR_MS);

                    encontros.push({
                        ano: anoCivil,
                        mesOrdenacao: dtPico.getUTCMonth() + 1,
                        mesAno: fmtMesAno(dtPico),
                        periodoDias: `${fmtDateBR(dtIni)} a ${fmtDateBR(dtFim)} (pico em ${fmtDateBR(dtPico)} · 60 dias)`,
                        tipo: "direcao_cruzada",
                        badge: `Direção ${sentido} (OA/RA)`,
                        idades: `${mapaA.nome}: ${ageA}a · ${mapaB.nome}: ${ageB}a`,
                        titulo: `${pSrc.nome} (${srcNome}) dirigido alcança ${pDst.nome} natal (${dstNome})`,
                        detalhe: `Arco equatorial primário (OA/RA) de ${arco.toFixed(1)}° levando ${pSrc.nome} de ${srcNome} à conjunção com ${pDst.nome} natal de ${dstNome} (${decomposeLon(pDst.lon).formatado}).`,
                        significado: describeMeaning(pSrc.nome, pDst.nome, "direcao_primaria")
                    });
                }
            }
        }
    };

    scanDirectedToNatal(coreA, bA, mapaA.nome, latA, coreB, mapaB.nome);
    scanDirectedToNatal(coreB, bB, mapaB.nome, latB, coreA, mapaA.nome);

    // Ativações Históricas — Ressonância Direta & Rev. Lunares:
    // - Senhor do Ano Cruzado (≤ 2°): Nodos Lunares, Ângulos (ASC/DSC), Lote da Fortuna e Lotes Relacionais
    // - ★ Lotes Relacionais · ★ Lotes Relacionais (≤ 2°): Casamento, Eros, União de A ☌ Casamento, Eros, União de B
    // - ★ Ressonância Exata · ★ Ressonância Exata (≤ 2°): Graus, Signos, Planetas, Ângulos de A ☌ Graus, Signos, Planetas, Ângulos de B
    const resTargets = [];
    const seenTargetKeys = new Set();

    const addResTarget = (key, lon, pontoA, pontoB, isRaro, badgePrefix, tituloPrefix, significado, onlyNativePointLon = null) => {
        if (seenTargetKeys.has(key)) return;
        seenTargetKeys.add(key);
        resTargets.push({
            lon: norm360(lon),
            nativeLon: onlyNativePointLon !== null ? norm360(onlyNativePointLon) : null,
            posFmt: decomposeLon(lon).formatado,
            pontoA,
            pontoB,
            isRaro: Boolean(isRaro),
            badgePrefix,
            tituloPrefix,
            significado
        });
    };

    // Lista completa de planetas e ângulos natais (usada para verificar ativações em pontos do mapa natal dos nativos)
    const buildPlanetAngleList = (calc, dono) => {
        const ascLon = norm360(calc.angulos.asc.lon);
        const dscLon = norm360(calc.angulos.dsc?.lon ?? (ascLon + 180));
        const mcLon = norm360(calc.angulos.mc.lon);
        const icLon = norm360(calc.angulos.ic?.lon ?? (mcLon + 180));
        const list = [
            { nome: "ASC", lon: ascLon, dono },
            { nome: "DSC", lon: dscLon, dono },
            { nome: "MC", lon: mcLon, dono },
            { nome: "IC", lon: icLon, dono },
            { nome: "Sol", lon: calc.planetas.Sol.lon, dono },
            { nome: "Lua", lon: calc.planetas.Lua.lon, dono },
            { nome: "Mercúrio", lon: calc.planetas.Mercúrio.lon, dono },
            { nome: "Vênus", lon: calc.planetas.Vênus.lon, dono },
            { nome: "Marte", lon: calc.planetas.Marte.lon, dono },
            { nome: "Júpiter", lon: calc.planetas.Júpiter.lon, dono },
            { nome: "Saturno", lon: calc.planetas.Saturno.lon, dono }
        ];
        if (calc.angulos.vertex?.lon !== undefined) {
            list.push({ nome: "Vértex", lon: norm360(calc.angulos.vertex.lon), dono });
        }
        return list;
    };
    const paListA = buildPlanetAngleList(calcA, mapaA.nome);
    const paListB = buildPlanetAngleList(calcB, mapaB.nome);



    // (C) ★ Dod. DSC · ★ Dod. DSC (≤ 2°): Dod. DSC de um nativo em conjunção (≤ 2°) com ponto natal do outro (sem ativação por trânsitos no grau compartilhado A ☌ B)
    const dscLonA = norm360(calcA.angulos.dsc?.lon ?? (calcA.angulos.asc.lon + 180));
    const dscLonB = norm360(calcB.angulos.dsc?.lon ?? (calcB.angulos.asc.lon + 180));
    const dodDscA = calcTwelfthPart(dscLonA);
    const dodDscB = calcTwelfthPart(dscLonB);
    for (const ptB of paListB) {
        if (angularDiff(dodDscA.lon, ptB.lon) <= 2.0) {
            addResTarget(
                `dod_dsc_A_${ptB.nome}`,
                ptB.lon,
                `Dod. DSC de ${mapaA.nome} (${dodDscA.formatado})`,
                `${ptB.nome} de ${mapaB.nome} (${decomposeLon(ptB.lon).formatado})`,
                angularDiff(dodDscA.lon, ptB.lon) <= 1.0,
                "★ Dod. DSC · ★ Dod. DSC",
                "★ Dod. DSC · ★ Dod. DSC (≤ 2°)",
                `Dodecatemória do Descendente de ${mapaA.nome} em conjunção exata (≤ 2°) com ${ptB.nome} natal de ${mapaB.nome}, ativando a afinidade sutil da Casa 7.`,
                ptB.lon
            );
        }
    }
    for (const ptA of paListA) {
        if (angularDiff(dodDscB.lon, ptA.lon) <= 2.0) {
            addResTarget(
                `dod_dsc_B_${ptA.nome}`,
                ptA.lon,
                `Dod. DSC de ${mapaB.nome} (${dodDscB.formatado})`,
                `${ptA.nome} de ${mapaA.nome} (${decomposeLon(ptA.lon).formatado})`,
                angularDiff(dodDscB.lon, ptA.lon) <= 1.0,
                "★ Dod. DSC · ★ Dod. DSC",
                "★ Dod. DSC · ★ Dod. DSC (≤ 2°)",
                `Dodecatemória do Descendente de ${mapaB.nome} em conjunção exata (≤ 2°) com ${ptA.nome} natal de ${mapaA.nome}, ativando a afinidade sutil da Casa 7.`,
                ptA.lon
            );
        }
    }





    {
        const curYearNow = new Date().getUTCFullYear();

        const lordBodyCfg = {
            Sol: { body: "Sun", orbMax: 1.4, stepDays: 3, janelaDias: 8, acao: "clareza, visibilidade e foco consciente sobre o vínculo" },
            Mercúrio: { body: "Mercury", orbMax: 1.6, stepDays: 3, janelaDias: 6, acao: "mensagens, diálogos esclarecedores, reaproximação e acordos rápidos" },
            Vênus: { body: "Venus", orbMax: 1.5, stepDays: 3, janelaDias: 8, acao: "encanto, aproximação afetiva, conversas harmoniosas e encontros" },
            Marte: { body: "Mars", orbMax: 1.4, stepDays: 5, janelaDias: 10, acao: "iniciativa direta, atração intensa e movimento concreto" },
            Júpiter: { body: "Jupiter", orbMax: 1.5, stepDays: 12, janelaDias: 28, acao: "expansão, abertura de portas e encontros marcantes" },
            Saturno: { body: "Saturn", orbMax: 1.4, stepDays: 18, janelaDias: 40, acao: "definição séria, consolidação e compromissos duradouros" }
        };

        // 1A) SENHOR DO ANO CRUZADO & DISPOSITORES:
        // - Ângulos (ASC/DSC), Ângulos (MC/IC), Lote da Fortuna, Lote da Facilidade no Casamento, Lua, Mercúrio, Vênus, Marte, Júpiter e Saturno (≤ 2°)
        // - Dispositor de A/B · Lote da Vitória de A/B e Senhor do Ano de A/B · Lote da Vitória de A/B (≤ 2°)
        // - Lote das Núpcias e Celebração (Al-Bīrūnī), Lote do Casamento (Vettius Valens, Livro II), Amor e Prazer (Abū Maʿshar),
        //   Lote da Piedade e Religião (Sahm al-Dīn) e Lote do Espírito (Sahm al-Ghayb) (≤ 3°):
        //   ativos APENAS nos períodos em que o dispositor de A toca o lote de A e o de B toca o de B, OU o Senhor do Ano de A toca o lote de A e o de B toca o de B
        const ascIdxA = calcA.angulos.asc.signIndex;
        const ascIdxB = calcB.angulos.asc.signIndex;

        // Lote das Núpcias e Celebração (Al-Bīrūnī, Tafhīm §476): ASC + Júpiter − Vênus (Dia e Noite)
        const getNupciasBiruniLon = (calc) => {
            const found = (calc.partes || []).find((p) => /n[uú]pcias|celebra[çc][aã]o/i.test(String(p.nome || "")));
            if (found && found.lon !== undefined) return norm360(found.lon);
            const ascLon = norm360(calc.angulos.asc.lon);
            return norm360(ascLon + calc.planetas.Júpiter.lon - calc.planetas.Vênus.lon);
        };

        // Lote do Casamento (Vettius Valens, Livro II): Homens = ASC + Vênus − Sol; Mulheres = ASC + Marte − Lua
        const getCasamentoValensLon = (calc, mapa) => {
            const found = (calc.partes || []).find((p) => /casamento.*valens|valens.*casamento/i.test(String(p.nome || "")));
            if (found && found.lon !== undefined) return norm360(found.lon);
            const ascLon = norm360(calc.angulos.asc.lon);
            const isFem = String(mapa?.sexo || "nao_informado").toLowerCase() === "feminino";
            return isFem
                ? norm360(ascLon + calc.planetas.Marte.lon - calc.planetas.Lua.lon)
                : norm360(ascLon + calc.planetas.Vênus.lon - calc.planetas.Sol.lon);
        };

        // Lote do Casamento (Valens — fórmula geral): Diurno = ASC + Vênus − Júpiter; Noturno = ASC + Júpiter − Vênus
        const getCasamentoValensGeralLon = (calc) => {
            const ascLon = norm360(calc.angulos.asc.lon);
            const isDiurnal = (calc.seita || "Diurna") === "Diurna";
            return isDiurnal
                ? norm360(ascLon + calc.planetas.Vênus.lon - calc.planetas.Júpiter.lon)
                : norm360(ascLon + calc.planetas.Júpiter.lon - calc.planetas.Vênus.lon);
        };

        // Lote dos Filhos (Sahm al-Awlad): Diurno = ASC + Júpiter − Saturno; Noturno = ASC + Saturno − Júpiter
        const getFilhosLon = (calc) => {
            const found = (calc.partes || []).find((p) => /filhos|awl[aā]d/i.test(String(p.nome || "")));
            if (found && found.lon !== undefined) return norm360(found.lon);
            const ascLon = norm360(calc.angulos.asc.lon);
            const isDiurnal = (calc.seita || "Diurna") === "Diurna";
            return isDiurnal
                ? norm360(ascLon + calc.planetas.Júpiter.lon - calc.planetas.Saturno.lon)
                : norm360(ascLon + calc.planetas.Saturno.lon - calc.planetas.Júpiter.lon);
        };

        // Parte do Casamento do Homem e da Mulher (Hermes): ASC + Cúspide da 7ª − Vênus (não se inverte)
        const getCasamentoHermesLon = (calc) => {
            const ascLon = norm360(calc.angulos.asc.lon);
            const dscLon = norm360(calc.angulos.dsc?.lon ?? (ascLon + 180));
            return norm360(ascLon + dscLon - calc.planetas.Vênus.lon);
        };

        // Lote da Época do Casamento (Hermes): ASC + Lua − Sol (não se inverte)
        const getEpocaCasamentoHermesLon = (calc) => {
            const ascLon = norm360(calc.angulos.asc.lon);
            return norm360(ascLon + calc.planetas.Lua.lon - calc.planetas.Sol.lon);
        };

        // Lote do Casamento dos Homens (Hermes): ASC + Vênus − Saturno (não se inverte)
        const getCasamentoHomensHermesLon = (calc) => {
            const ascLon = norm360(calc.angulos.asc.lon);
            return norm360(ascLon + calc.planetas.Vênus.lon - calc.planetas.Saturno.lon);
        };

        // Lote do Casamento das Mulheres (Hermes): ASC + Saturno − Vênus (não se inverte)
        const getCasamentoMulheresHermesLon = (calc) => {
            const ascLon = norm360(calc.angulos.asc.lon);
            return norm360(ascLon + calc.planetas.Saturno.lon - calc.planetas.Vênus.lon);
        };

        // Lote do Casamento dos Homens (Valens): ASC + Vênus − Sol (não se inverte)
        const getCasamentoHomensValensLon = (calc) => {
            const ascLon = norm360(calc.angulos.asc.lon);
            return norm360(ascLon + calc.planetas.Vênus.lon - calc.planetas.Sol.lon);
        };

        // Lote do Casamento das Mulheres (Valens): ASC + Marte − Lua (não se inverte)
        const getCasamentoMulheresValensLon = (calc) => {
            const ascLon = norm360(calc.angulos.asc.lon);
            return norm360(ascLon + calc.planetas.Marte.lon - calc.planetas.Lua.lon);
        };

        // Lote da Época e Quantidade de Filhos: ASC + Júpiter − Marte (não se inverte)
        const getEpocaQtdFilhosLon = (calc) => {
            const ascLon = norm360(calc.angulos.asc.lon);
            return norm360(ascLon + calc.planetas.Júpiter.lon - calc.planetas.Marte.lon);
        };

        const buildDualLotEntry = (key, label, lonA, lonB) => {
            const nA = norm360(lonA);
            const nB = norm360(lonB);
            return {
                key,
                label,
                lotA: { lon: nA, dispositor: SIGNS[Math.floor(nA / 30)].regente, posFmt: decomposeLon(nA).formatado },
                lotB: { lon: nB, dispositor: SIGNS[Math.floor(nB / 30)].regente, posFmt: decomposeLon(nB).formatado }
            };
        };

        const sexoA = String(mapaA?.sexo || "nao_informado").toLowerCase();
        const sexoB = String(mapaB?.sexo || "nao_informado").toLowerCase();
        const isOppositeSex = (sexoA === "masculino" && sexoB === "feminino") || (sexoA === "feminino" && sexoB === "masculino");

        const dualLotPairs = [
            buildDualLotEntry("nupcias_biruni", "Lote das Núpcias e Celebração (Al-Bīrūnī)", getNupciasBiruniLon(calcA), getNupciasBiruniLon(calcB)),
            buildDualLotEntry("casamento_valens", "Lote do Casamento (Vettius Valens, Livro II)", getCasamentoValensLon(calcA, mapaA), getCasamentoValensLon(calcB, mapaB)),
            buildDualLotEntry("amor_prazer", "Amor e Prazer (Abū Maʿshar)", lotsA[4].lon, lotsB[4].lon),
            buildDualLotEntry("eros_hermetico", "Lote Hermético de Eros", lotsA[2].lon, lotsB[2].lon),
            buildDualLotEntry("uniao_encontro", "Lote da União/Encontro (Abū Maʿshar)", lotsA[3].lon, lotsB[3].lon),
            buildDualLotEntry("casamento_valens_geral", "Lote do Casamento (Valens)", getCasamentoValensGeralLon(calcA), getCasamentoValensGeralLon(calcB)),
            buildDualLotEntry("filhos_awl", "Lote dos Filhos (Sahm al-Awlād)", getFilhosLon(calcA), getFilhosLon(calcB)),
            buildDualLotEntry("casamento_hermes", "Parte do Casamento do Homem e da Mulher (Hermes)", getCasamentoHermesLon(calcA), getCasamentoHermesLon(calcB)),
            buildDualLotEntry("epoca_casamento_hermes", "Lote da Época do Casamento (Hermes)", getEpocaCasamentoHermesLon(calcA), getEpocaCasamentoHermesLon(calcB)),
            buildDualLotEntry("epoca_qtd_filhos", "Lote da Época e Quantidade de Filhos", getEpocaQtdFilhosLon(calcA), getEpocaQtdFilhosLon(calcB)),
            ...(isOppositeSex ? [
                buildDualLotEntry(
                    "casamento_genero_hermes",
                    "Lote do Casamento por Gênero (Hermes)",
                    sexoA === "masculino" ? getCasamentoHomensHermesLon(calcA) : getCasamentoMulheresHermesLon(calcA),
                    sexoB === "masculino" ? getCasamentoHomensHermesLon(calcB) : getCasamentoMulheresHermesLon(calcB)
                ),
                buildDualLotEntry(
                    "casamento_genero_valens",
                    "Lote do Casamento por Gênero (Valens)",
                    sexoA === "masculino" ? getCasamentoHomensValensLon(calcA) : getCasamentoMulheresValensLon(calcA),
                    sexoB === "masculino" ? getCasamentoHomensValensLon(calcB) : getCasamentoMulheresValensLon(calcB)
                )
            ] : [])
        ];

        const buildLordCrossTargets = (calc, lots, reg7Nome) => {
            const ascLon = norm360(calc.angulos.asc.lon);
            const dscLon = norm360(calc.angulos.dsc?.lon ?? (ascLon + 180));
            const mcLon = norm360(calc.angulos.mc.lon);
            const icLon = norm360(calc.angulos.ic?.lon ?? (mcLon + 180));
            const fortLon = getFortunaLon(calc);
            const facLot = lots[5]; // Lote da Facilidade no Casamento (Abū Maʿshar)
            const reg7Obj = reg7Nome ? calc.planetas[reg7Nome] : null;
            const list = [
                { nome: "ASC", lon: ascLon, badge: "Senhor do Ano Cruzado · Ângulos (ASC/DSC)" },
                { nome: "DSC", lon: dscLon, badge: "Senhor do Ano Cruzado · Ângulos (ASC/DSC)" },
                { nome: "MC", lon: mcLon, badge: "Senhor do Ano Cruzado · Ângulos (MC/IC)" },
                { nome: "IC", lon: icLon, badge: "Senhor do Ano Cruzado · Ângulos (MC/IC)" },
                { nome: "Lote da Fortuna", lon: fortLon, badge: "Senhor do Ano Cruzado · Lote da Fortuna" },
                ...(facLot ? [{ nome: facLot.nome, lon: norm360(facLot.lon), badge: "Senhor do Ano Cruzado" }] : []),
                ...(reg7Obj ? [{ nome: `Regente C7 (${reg7Nome})`, lon: reg7Obj.lon, badge: "Senhor do Ano Cruzado · Regente C7" }] : []),
                { nome: "Lua", lon: calc.planetas.Lua.lon, badge: "Senhor do Ano Cruzado" },
                { nome: "Júpiter", lon: calc.planetas.Júpiter.lon, badge: "Senhor do Ano Cruzado" },
                { nome: "Saturno", lon: calc.planetas.Saturno.lon, badge: "Senhor do Ano Cruzado" }
            ];
            return list.map((n) => ({ ...n, posFmt: decomposeLon(n.lon).formatado }));
        };
        const nodosPtsA = buildLordCrossTargets(calcA, lotsA, reg7A);
        const nodosPtsB = buildLordCrossTargets(calcB, lotsB, reg7B);

        const findTransitHitsInRange = (planeta, targetLon, segIni, segFim, maxOrb = 2.0) => {
            const cfg = lordBodyCfg[planeta];
            if (!cfg) return [];
            const hits = [];
            let inHit = false;
            let best = null;
            for (let ms = segIni; ms <= segFim; ms += cfg.stepDays * DAY_MS) {
                const dt = new Date(ms);
                const tLon = getPlanetLon(cfg.body, Astronomy.MakeTime(dt));
                const orb = angularDiff(tLon, targetLon);
                if (orb <= maxOrb) {
                    if (!inHit || orb < best.orb) {
                        best = { ms, orb, planeta, cfg };
                    }
                    inHit = true;
                } else if (inHit) {
                    hits.push(best);
                    inHit = false;
                    best = null;
                }
            }
            if (inHit && best) hits.push(best);
            return hits;
        };

        const windowsMatch = (h1, h2) => {
            const r1 = Math.max(15, Math.round(h1.cfg.janelaDias / 2)) * DAY_MS;
            const r2 = Math.max(15, Math.round(h2.cfg.janelaDias / 2)) * DAY_MS;
            return Math.abs(h1.ms - h2.ms) <= Math.max(r1 + r2, 30 * DAY_MS);
        };

        for (let ano = anoMin; ano <= anoMax; ano++) {
            const yIniMs = Date.UTC(ano, 0, 1, 12, 0, 0);
            const yFimMs = Date.UTC(ano, 11, 31, 12, 0, 0);

            const bdayAMs = Date.UTC(ano, bA.m - 1, bA.d, 12, 0, 0);
            const bdayBMs = Date.UTC(ano, bB.m - 1, bB.d, 12, 0, 0);

            const lordSegments = [];
            const lordSegsA = [];
            const lordSegsB = [];
            const addSegments = (dono, outroDono, bObj, ascIdx, bdayMs, alvos, outArr) => {
                const ageBefore = ano - bObj.y - 1;
                const ageAfter = ano - bObj.y;
                if (ageBefore >= 14 && bdayMs > yIniMs) {
                    const lord = SIGNS[(ascIdx + (ageBefore % 12)) % 12].regente;
                    const seg = { dono, outroDono, planeta: lord, alvos, segIni: yIniMs, segFim: bdayMs - DAY_MS };
                    lordSegments.push(seg);
                    outArr.push(seg);
                }
                if (ageAfter >= 14 && bdayMs <= yFimMs) {
                    const lord = SIGNS[(ascIdx + (ageAfter % 12)) % 12].regente;
                    const seg = { dono, outroDono, planeta: lord, alvos, segIni: Math.max(yIniMs, bdayMs), segFim: yFimMs };
                    lordSegments.push(seg);
                    outArr.push(seg);
                }
            };

            addSegments(mapaA.nome, mapaB.nome, bA, ascIdxA, bdayAMs, nodosPtsB, lordSegsA);
            addSegments(mapaB.nome, mapaA.nome, bB, ascIdxB, bdayBMs, nodosPtsA, lordSegsB);

            for (const ld of lordSegments) {
                const cfg = lordBodyCfg[ld.planeta];
                if (!cfg) continue;

                for (const pt of ld.alvos) {
                    for (let ms = ld.segIni; ms <= ld.segFim; ms += cfg.stepDays * DAY_MS) {
                        const dt = new Date(ms);
                        const tLon = getPlanetLon(cfg.body, Astronomy.MakeTime(dt));
                        const orb = angularDiff(tLon, pt.lon);
                        if (orb <= 2.0) {
                            const key = `lord_pt_${ano}_${ld.dono}_${ld.planeta}_${ld.outroDono}_${pt.nome}`;
                            if (seen.has(key)) break;
                            seen.add(key);

                            const halfWin = Math.round(cfg.janelaDias / 2);
                            const dtIni = new Date(ms - halfWin * DAY_MS);
                            const dtFim = new Date(ms + halfWin * DAY_MS);
                            const ageA = Math.floor((ms - bA.ms) / SOLAR_YEAR_MS);
                            const ageB = Math.floor((ms - bB.ms) / SOLAR_YEAR_MS);

                            encontros.push({
                                ano,
                                mesOrdenacao: dt.getUTCMonth() + 1,
                                mesAno: fmtMesAno(dt),
                                periodoDias: `${fmtDateBR(dtIni)} a ${fmtDateBR(dtFim)} (pico ~${fmtDateBR(dt)})`,
                                tipo: "ressonancia_direta",
                                badge: pt.badge,
                                idades: `${mapaA.nome}: ${ageA}a · ${mapaB.nome}: ${ageB}a`,
                                titulo: `Senhor do Ano de ${ld.dono} (${ld.planeta}) em conjunção exata a ${pt.nome} de ${ld.outroDono}`,
                                detalhe: `Ativa diretamente o regente anual de ${ld.dono} sobre ${pt.nome} de ${ld.outroDono} (${pt.posFmt}, orbe ${orb.toFixed(1)}°), abrindo oportunidade concreta de contato ou definição — trazendo ${cfg.acao}.`,
                                significado: describeMeaning(ld.planeta, pt.nome, "senhor_do_ano")
                            });
                            break;
                        }
                    }
                }
            }

            // Lotes simultâneos (4 combinações: DispA+DispB, LordA+LordB, LordA+DispB, DispA+LordB)
            for (const pair of dualLotPairs) {
                const { key: pKey, label: pLabel, lotA, lotB } = pair;
                const lotOrbMax = ["filhos_awl", "casamento_hermes", "epoca_casamento_hermes", "epoca_qtd_filhos", "casamento_genero_hermes", "casamento_genero_valens"].includes(pKey) ? 2.0 : 3.0;

                const dispHitsOnA = findTransitHitsInRange(lotA.dispositor, lotA.lon, yIniMs, yFimMs, lotOrbMax);
                const dispHitsOnB = findTransitHitsInRange(lotB.dispositor, lotB.lon, yIniMs, yFimMs, lotOrbMax);

                const lordHitsOnA = [];
                const lordHitsOnB = [];
                for (const sA of lordSegsA) {
                    for (const h of findTransitHitsInRange(sA.planeta, lotA.lon, sA.segIni, sA.segFim, lotOrbMax)) {
                        lordHitsOnA.push(h);
                    }
                }
                for (const sB of lordSegsB) {
                    for (const h of findTransitHitsInRange(sB.planeta, lotB.lon, sB.segIni, sB.segFim, lotOrbMax)) {
                        lordHitsOnB.push(h);
                    }
                }

                const combos = [
                    { tag: "disp_dual", hitsA: dispHitsOnA, hitsB: dispHitsOnB, roleA: "dispositor", roleB: "dispositor", badge: `Dispositor · ${pLabel}`, tituloPrefix: "Dispositores ativam simultaneamente" },
                    { tag: "lord_dual", hitsA: lordHitsOnA, hitsB: lordHitsOnB, roleA: "Senhor do Ano", roleB: "Senhor do Ano", badge: `Senhor do Ano Cruzado · ${pLabel}`, tituloPrefix: "Senhores do Ano ativam simultaneamente" },
                    { tag: "lordA_dispB", hitsA: lordHitsOnA, hitsB: dispHitsOnB, roleA: "Senhor do Ano", roleB: "dispositor", badge: `Senhor do Ano / Dispositor · ${pLabel}`, tituloPrefix: `Senhor do Ano (${mapaA.nome}) e Dispositor (${mapaB.nome}) ativam` },
                    { tag: "dispA_lordB", hitsA: dispHitsOnA, hitsB: lordHitsOnB, roleA: "dispositor", roleB: "Senhor do Ano", badge: `Dispositor / Senhor do Ano · ${pLabel}`, tituloPrefix: `Dispositor (${mapaA.nome}) e Senhor do Ano (${mapaB.nome}) ativam` }
                ];

                for (const cb of combos) {
                    for (const hA of cb.hitsA) {
                        for (const hB of cb.hitsB) {
                            if (!windowsMatch(hA, hB)) continue;
                            const midMs = Math.round((hA.ms + hB.ms) / 2);
                            const dtMid = new Date(midMs);
                            const key = `${pKey}_${cb.tag}_${ano}_${dtMid.getUTCMonth()}_${hA.planeta}_${hB.planeta}`;
                            if (seen.has(key)) continue;
                            seen.add(key);

                            const iniMs = Math.min(hA.ms - Math.round(hA.cfg.janelaDias / 2) * DAY_MS, hB.ms - Math.round(hB.cfg.janelaDias / 2) * DAY_MS);
                            const fimMs = Math.max(hA.ms + Math.round(hA.cfg.janelaDias / 2) * DAY_MS, hB.ms + Math.round(hB.cfg.janelaDias / 2) * DAY_MS);
                            const ageA = Math.floor((midMs - bA.ms) / SOLAR_YEAR_MS);
                            const ageB = Math.floor((midMs - bB.ms) / SOLAR_YEAR_MS);

                            encontros.push({
                                ano,
                                mesOrdenacao: dtMid.getUTCMonth() + 1,
                                mesAno: fmtMesAno(dtMid),
                                periodoDias: `${fmtDateBR(new Date(iniMs))} a ${fmtDateBR(new Date(fimMs))} (picos ~${fmtDateBR(new Date(hA.ms))} e ~${fmtDateBR(new Date(hB.ms))})`,
                                tipo: "ressonancia_direta",
                                badge: cb.badge,
                                idades: `${mapaA.nome}: ${ageA}a · ${mapaB.nome}: ${ageB}a`,
                                titulo: `${cb.tituloPrefix} ${pLabel} de ${mapaA.nome} e ${mapaB.nome}`,
                                detalhe: `${hA.planeta} (${cb.roleA} de ${mapaA.nome}) toca ${pLabel} de ${mapaA.nome} (${lotA.posFmt}, orbe ${hA.orb.toFixed(1)}°) e ${hB.planeta} (${cb.roleB} de ${mapaB.nome}) toca ${pLabel} de ${mapaB.nome} (${lotB.posFmt}, orbe ${hB.orb.toFixed(1)}°) no mesmo período.`,
                                significado: describeMeaning(hA.planeta, pLabel, "lote_simultaneo")
                            });
                        }
                    }
                }
            }

        }

        // 1B) ATIVAÇÕES DIRETAS DE RESSONÂNCIA (★ Ângulo-Planeta, ★ Lotes Relacionais, ★ Mesmo Grau / Conjunção Exata, ★ Ressonância Exata)
        const transitosAtivadores = [
            ["Vênus", lordBodyCfg.Vênus],
            ["Marte", lordBodyCfg.Marte],
            ["Júpiter", lordBodyCfg.Júpiter],
            ["Saturno", lordBodyCfg.Saturno]
        ];

        for (let ano = anoMin; ano <= anoMax; ano++) {
            const yIniMs = Date.UTC(ano, 0, 1, 12, 0, 0);
            const yFimMs = Date.UTC(ano, 11, 31, 12, 0, 0);

            for (const rt of resTargets) {
                for (const [trNome, cfg] of transitosAtivadores) {
                    for (let ms = yIniMs; ms <= yFimMs; ms += cfg.stepDays * DAY_MS) {
                        const dt = new Date(ms);
                        const tLon = getPlanetLon(cfg.body, Astronomy.MakeTime(dt));
                        const targetLonCheck = rt.nativeLon !== null ? rt.nativeLon : rt.lon;
                        const orb = angularDiff(tLon, targetLonCheck);
                        if (orb <= cfg.orbMax) {
                            const key = `res_hit_${ano}_${trNome}_${rt.pontoA}_${rt.pontoB}`;
                            if (seen.has(key)) break;
                            seen.add(key);

                            const halfWin = Math.round(cfg.janelaDias / 2);
                            const dtIni = new Date(ms - halfWin * DAY_MS);
                            const dtFim = new Date(ms + halfWin * DAY_MS);
                            const ageA = Math.floor((ms - bA.ms) / SOLAR_YEAR_MS);
                            const ageB = Math.floor((ms - bB.ms) / SOLAR_YEAR_MS);

                            encontros.push({
                                ano,
                                mesOrdenacao: dt.getUTCMonth() + 1,
                                mesAno: fmtMesAno(dt),
                                periodoDias: `${fmtDateBR(dtIni)} a ${fmtDateBR(dtFim)} (pico ~${fmtDateBR(dt)})`,
                                tipo: "ressonancia_direta",
                                badge: rt.badgePrefix,
                                idades: `${mapaA.nome}: ${ageA}a · ${mapaB.nome}: ${ageB}a`,
                                titulo: `${rt.pontoA} ☌ ${rt.pontoB} — ativado por ${trNome} em trânsito`,
                                detalhe: `${trNome} em trânsito passa sobre o grau compartilhado (${rt.posFmt}, orbe ${orb.toFixed(1)}°), disparando simultaneamente ${rt.pontoA} e ${rt.pontoB} — trazendo ${cfg.acao}.`,
                                significado: rt.significado
                            });
                            break;
                        }
                    }
                }
            }
        }

        // 1C) ECLIPSE SOLAR COMPARTILHADO (excluídos Eclipse Lunar Compartilhado, Lua Nova Compartilhado e Lua Cheia Compartilhado)
        const lunPtsA = [
            ...paListA,
            { nome: "Lote da Fortuna", lon: getFortunaLon(calcA), dono: mapaA.nome },
            ...lotsA.slice(0, 4).map((l) => ({ nome: l.nome, lon: norm360(l.lon), dono: mapaA.nome }))
        ];
        const lunPtsB = [
            ...paListB,
            { nome: "Lote da Fortuna", lon: getFortunaLon(calcB), dono: mapaB.nome },
            ...lotsB.slice(0, 4).map((l) => ({ nome: l.nome, lon: norm360(l.lon), dono: mapaB.nome }))
        ];

        const SYNODIC_MS = 29.5305888 * DAY_MS;
        const REF_NEW_MOON_MS = Date.UTC(2000, 0, 6, 18, 14, 0);
        const startHistMs = Date.UTC(anoMin, 0, 1, 0, 0, 0);
        const endHistMs = Date.UTC(anoMax, 11, 31, 23, 59, 0);
        let kNew = Math.floor((startHistMs - REF_NEW_MOON_MS) / SYNODIC_MS);

        while (true) {
            const approxMs = REF_NEW_MOON_MS + kNew * SYNODIC_MS;
            kNew += 1;
            if (approxMs < startHistMs - DAY_MS) continue;
            if (approxMs > endHistMs + DAY_MS) break;

            // Refina instante exato da Lua Nova (±24h)
            let bestMs = approxMs;
            let bestErr = 999;
            for (let offH = -24; offH <= 24; offH += 6) {
                const testMs = approxMs + offH * 3600000;
                const tmT = Astronomy.MakeTime(new Date(testMs));
                const elong = angularDiff(getPlanetLon("Sun", tmT), getPlanetLon("Moon", tmT));
                if (elong < bestErr) {
                    bestErr = elong;
                    bestMs = testMs;
                }
            }

            const dtSyz = new Date(bestMs);
            const anoSyz = dtSyz.getUTCFullYear();
            if (anoSyz < anoMin || anoSyz > anoMax) continue;

            const tmSyz = Astronomy.MakeTime(dtSyz);
            const mLon = getPlanetLon("Moon", tmSyz);
            const nnDay = getMeanNorthNodeLonUtc(dtSyz);
            const distNode = Math.min(angularDiff(mLon, nnDay), angularDiff(mLon, norm360(nnDay + 180)));
            if (distNode > 16.5) continue; // Apenas Eclipse Solar

            const lunNome = "Eclipse Solar";
            const badgeLun = "Eclipse Solar Compartilhado";

            const matchLunHist = (pt) => {
                const diff = angularDiff(mLon, pt.lon);
                for (const [deg, nomeAsp] of [[0, "Conjunção"], [60, "Sextil"], [120, "Trígono"], [180, "Oposição"]]) {
                    const orb = Math.abs(diff - deg);
                    if (orb <= 2.5) return { tipo: nomeAsp, orb };
                }
                return null;
            };

            const hitObjA = lunPtsA.map((pt) => ({ pt, asp: matchLunHist(pt) })).filter((x) => x.asp).sort((a, b) => a.asp.orb - b.asp.orb)[0];
            if (!hitObjA) continue;
            const hitObjB = lunPtsB.map((pt) => ({ pt, asp: matchLunHist(pt) })).filter((x) => x.asp).sort((a, b) => a.asp.orb - b.asp.orb)[0];
            if (!hitObjB) continue;

            const key = `hist_lun_${anoSyz}_${dtSyz.getUTCMonth()}_${lunNome}_${hitObjA.pt.nome}_${hitObjB.pt.nome}`;
            if (seen.has(key)) continue;
            seen.add(key);

            const dtIni = new Date(bestMs - 15 * DAY_MS);
            const dtFim = new Date(bestMs + 15 * DAY_MS);
            const ageA = Math.floor((bestMs - bA.ms) / SOLAR_YEAR_MS);
            const ageB = Math.floor((bestMs - bB.ms) / SOLAR_YEAR_MS);

            encontros.push({
                ano: anoSyz,
                mesOrdenacao: dtSyz.getUTCMonth() + 1,
                mesAno: fmtMesAno(dtSyz),
                periodoDias: `${fmtDateBR(dtIni)} a ${fmtDateBR(dtFim)} (pico em ${fmtDateBR(dtSyz)})`,
                tipo: "ressonancia_direta",
                badge: badgeLun,
                idades: `${mapaA.nome}: ${ageA}a · ${mapaB.nome}: ${ageB}a`,
                titulo: `${badgeLun} (${decomposeLon(mLon).formatado}) ativa ${hitObjA.pt.nome} de ${mapaA.nome} e ${hitObjB.pt.nome} de ${mapaB.nome}`,
                detalhe: `${lunNome} em ${fmtDateBR(dtSyz)} forma ${hitObjA.asp.tipo} com ${hitObjA.pt.nome} (${mapaA.nome}, orbe ${hitObjA.asp.orb.toFixed(1)}°) e ${hitObjB.asp.tipo} com ${hitObjB.pt.nome} (${mapaB.nome}, orbe ${hitObjB.asp.orb.toFixed(1)}°), sincronizando ambos os mapas na mesma lunação.`,
                significado: "Eclipse solar compartilhado sobre pontos sensíveis dos dois mapas: marco de virada duradoura (meses de desdobramento), precipitando encontros decisivos, redefinições ou fechamentos de ciclo."
            });
        }

        // 2) CONJUNÇÕES EM REVOLUÇÕES LUNARES: ASC da Revolução Lunar (de A ou B) em conjunção exata com ângulo ou planeta natal (de A ou B) — todo o passado (anoMin) até +4 anos
        const lrAnoIni = anoMin;
        const lrAnoFim = Math.min(anoMax, curYearNow + 4);

        const buildAnglePlanetTargets = (calc, dono) => {
            const ascLon = norm360(calc.angulos.asc.lon);
            const dscLon = norm360(calc.angulos.dsc?.lon ?? (ascLon + 180));
            const mcLon = norm360(calc.angulos.mc.lon);
            return [
                { nome: "Ascendente Natal", lon: ascLon, dono },
                { nome: "Descendente Natal", lon: dscLon, dono },
                { nome: "Meio do Céu Natal", lon: mcLon, dono },
                { nome: "Sol Natal", lon: calc.planetas.Sol.lon, dono },
                { nome: "Lua Natal", lon: calc.planetas.Lua.lon, dono },
                { nome: "Vênus Natal", lon: calc.planetas.Vênus.lon, dono },
                { nome: "Marte Natal", lon: calc.planetas.Marte.lon, dono },
                { nome: "Júpiter Natal", lon: calc.planetas.Júpiter.lon, dono },
                { nome: "Saturno Natal", lon: calc.planetas.Saturno.lon, dono },
                { nome: "Mercúrio Natal", lon: calc.planetas.Mercúrio.lon, dono }
            ];
        };

        const lrTargetsA = buildAnglePlanetTargets(calcA, mapaA.nome);
        const lrTargetsB = buildAnglePlanetTargets(calcB, mapaB.nome);

        const chartsLR = [
            { dono: mapaA.nome, luaLon: calcA.planetas.Lua.lon, lat: mapaA.latitude, lng: mapaA.longitude, fuso: mapaA.fusoHorario, targets: lrTargetsB },
            { dono: mapaB.nome, luaLon: calcB.planetas.Lua.lon, lat: mapaB.latitude, lng: mapaB.longitude, fuso: mapaB.fusoHorario, targets: lrTargetsA }
        ];

        for (let ano = lrAnoIni; ano <= lrAnoFim; ano++) {
            for (let m = 0; m < 12; m++) {
                const daysM = new Date(Date.UTC(ano, m + 1, 0)).getUTCDate();
                for (const ch of chartsLR) {
                    const lr = findLunarReturnInMonth(ch.luaLon, ano, m, daysM, ch.lat, ch.lng, ch.fuso);
                    if (!lr || lr.ascLon === undefined) continue;
                    for (const pt of ch.targets) {
                        const orb = angularDiff(lr.ascLon, pt.lon);
                        if (orb <= 2.0) {
                            const key = `lr_angpl_${ano}_${m}_${ch.dono}_${pt.dono}_${pt.nome}`;
                            if (seen.has(key)) continue;
                            seen.add(key);

                            const lrMs = lr.date.getTime();
                            const dtFimLR = new Date(lrMs + 27 * DAY_MS);
                            const ageA = Math.floor((lrMs - bA.ms) / SOLAR_YEAR_MS);
                            const ageB = Math.floor((lrMs - bB.ms) / SOLAR_YEAR_MS);
                            const alvoLabel = pt.dono === ch.dono ? pt.nome : `${pt.nome} de ${pt.dono}`;

                            encontros.push({
                                ano,
                                mesOrdenacao: m + 1,
                                mesAno: `${MESES_FULL[m]} de ${ano}`,
                                periodoDias: `${lr.dataBR} às ${lr.horaBR} até ${fmtDateBR(dtFimLR)} (ciclo lunar de 27 dias)`,
                                tipo: "ressonancia_direta",
                                badge: `★ Revolução Lunar (${ch.dono})`,
                                idades: `${mapaA.nome}: ${ageA}a · ${mapaB.nome}: ${ageB}a`,
                                titulo: `★ ASC da Revolução Lunar de ${ch.dono} (${lr.ascFormatado}) ☌ ${alvoLabel} (${orb.toFixed(1)}°) — ativação direta neste ciclo lunar.`,
                                detalhe: `Revolução Lunar em ${lr.dataBR} às ${lr.horaBR}: o Ascendente lunar ativa diretamente ${alvoLabel} (${decomposeLon(pt.lon).formatado}), trazendo foco prático e abertura para encontros ou definições nas 4 semanas seguintes.`,
                                significado: describeMeaning("ASC", pt.nome, "revolucao_lunar")
                            });
                        }
                    }
                }
            }
        }
    }

    const ascA = calcA.angulos.asc.signIndex, dscA = (ascA + 6) % 12;
    const ascB = calcB.angulos.asc.signIndex, dscB = (ascB + 6) % 12;
    const venA = calcA.planetas.Vênus.signIndex, venB = calcB.planetas.Vênus.signIndex;
    const lotCasA = lotsA[1].signIndex, lotCasB = lotsB[1].signIndex;
    const fortIdxA = Math.floor(getFortunaLon(calcA) / 30);
    const fortIdxB = Math.floor(getFortunaLon(calcB) / 30);

    // Profecções Coincidentes (testa ambas as metades do ano civil entre os aniversários)
    const seenProfPairs = new Set();
    for (let ano = anoMin; ano <= anoMax; ano++) {
        const agePairs = [
            [ano - bA.y, ano - bB.y],
            [ano - bA.y, ano - bB.y - 1],
            [ano - bA.y - 1, ano - bB.y]
        ];
        for (const [ageA, ageB] of agePairs) {
            if (ageA < 14 || ageB < 14) continue;
            const pairKey = `prof_${ageA}_${ageB}`;
            if (seenProfPairs.has(pairKey)) continue;

            const iniA = Date.UTC(bA.y + ageA, bA.m - 1, bA.d, 12, 0, 0);
            const fimA = Date.UTC(bA.y + ageA + 1, bA.m - 1, bA.d, 12, 0, 0);
            const iniB = Date.UTC(bB.y + ageB, bB.m - 1, bB.d, 12, 0, 0);
            const fimB = Date.UTC(bB.y + ageB + 1, bB.m - 1, bB.d, 12, 0, 0);
            const overlapIniMs = Math.max(iniA, iniB);
            const overlapFimMs = Math.min(fimA, fimB);
            const diasSobreposicao = Math.round((overlapFimMs - overlapIniMs) / DAY_MS);
            if (diasSobreposicao < 15) continue;

            seenProfPairs.add(pairKey);

            const profAscA = (ascA + ageA) % 12;
            const profAscB = (ascB + ageB) % 12;
            const profLotA = (lotCasA + ageA) % 12;
            const profLotB = (lotCasB + ageB) % 12;
            const profFortA = (fortIdxA + ageA) % 12;
            const profFortB = (fortIdxB + ageB) % 12;

            const hits = [];
            if (profAscA === profAscB) hits.push(`Ambos em Profecção Anual de ${SIGNS[profAscA].nome} (mesmo Senhor do Ano: ${SIGNS[profAscA].regente})`);
            if (profAscA === dscB && profAscB === dscA) hits.push("Espelhamento total: Profecção de A cai na Casa 7 de B e vice-versa");
            else if (profAscA === dscB) hits.push(`Profecção de ${mapaA.nome} (${SIGNS[profAscA].nome}) ativa a Casa 7 de ${mapaB.nome}`);
            else if (profAscB === dscA) hits.push(`Profecção de ${mapaB.nome} (${SIGNS[profAscB].nome}) ativa a Casa 7 de ${mapaA.nome}`);

            if (profLotA === ascB || profLotA === dscB || profLotA === venB) hits.push(`Lote do Casamento profectado de ${mapaA.nome} (${SIGNS[profLotA].nome}) toca ângulo/Vênus de ${mapaB.nome}`);
            if (profLotB === ascA || profLotB === dscA || profLotB === venA) hits.push(`Lote do Casamento profectado de ${mapaB.nome} (${SIGNS[profLotB].nome}) toca ângulo/Vênus de ${mapaA.nome}`);
            if (profFortA === ascB || profFortA === dscB || profFortB === ascA || profFortB === dscA) {
                hits.push("Profecção do Lote da Fortuna ativa o eixo 1–7 do outro mapa");
            }

            if (hits.length >= 2 || (hits.length === 1 && profAscA === profAscB)) {
                const dtIni = new Date(overlapIniMs);
                const dtFim = new Date(overlapFimMs);
                const anoOverlap = dtIni.getUTCFullYear();
                if (anoOverlap < anoMin || anoOverlap > anoMax) continue;

                encontros.push({
                    ano: anoOverlap,
                    mesOrdenacao: dtIni.getUTCMonth() + 1,
                    mesAno: `${MESES_SHORT[dtIni.getUTCMonth()]}/${dtIni.getUTCFullYear()} a ${MESES_SHORT[dtFim.getUTCMonth()]}/${dtFim.getUTCFullYear()}`,
                    periodoDias: `${fmtDateBR(dtIni)} a ${fmtDateBR(dtFim)} (${diasSobreposicao} dias em comum)`,
                    tipo: "profeccao_coincidente",
                    badge: "Profecção Coincidente",
                    idades: `${mapaA.nome}: ${ageA}a · ${mapaB.nome}: ${ageB}a`,
                    titulo: `Sincronia Anual de Profecções (${dtIni.getUTCFullYear()})`,
                    detalhe: hits.join(" · "),
                    significado: "Durante este intervalo de sobreposição entre os aniversários, os dois mapas operam sob o mesmo regente anual ou ativam simultaneamente a Casa 7, a Fortuna e os Lotes de Casamento um do outro — janela clássica de alta receptividade mútua."
                });
            }
        }
    }

    // Firdaria Coincidente (módulo compartilhado engine/time-lords.js · Abū Maʿshar)
    const firdByAge = (ageY, seita) => getFirdariaAtAge(ageY, seita || "Diurna", "abumashar");

    const sigsFirdA = new Set(["Vênus", "Júpiter", reg7A]);
    const sigsFirdB = new Set(["Vênus", "Júpiter", reg7B]);
    for (let ano = anoMin; ano <= anoMax; ano++) {
        const midMs = Date.UTC(ano, 6, 1, 12, 0, 0);
        const ageAExact = (midMs - bA.ms) / SOLAR_YEAR_MS;
        const ageBExact = (midMs - bB.ms) / SOLAR_YEAR_MS;
        if (ageAExact < 15 || ageBExact < 15) continue;

        const fA = firdByAge(ageAExact, calcA.seita || "Diurna");
        const fB = firdByAge(ageBExact, calcB.seita || "Diurna");

        const motivosFird = [];
        if (fA.maior === fB.maior && ["Vênus", "Júpiter", "Lua", "Sol", reg7A, reg7B].includes(fA.maior)) {
            motivosFird.push(`Ambos sob a mesma Firdaria Maior de ${fA.maior}`);
        } else if (sigsFirdA.has(fA.maior) && sigsFirdB.has(fB.maior)) {
            motivosFird.push(`Firdaria Maior afetiva/benéfica simultânea (${mapaA.nome}: ${fA.maior} · ${mapaB.nome}: ${fB.maior})`);
        } else if (
            (sigsFirdA.has(fA.maior) && sigsFirdB.has(fB.sub)) ||
            (sigsFirdB.has(fB.maior) && sigsFirdA.has(fA.sub))
        ) {
            if (fA.sub === "Vênus" || fB.sub === "Vênus" || fA.sub === reg7A || fB.sub === reg7B) {
                motivosFird.push(`Convergência Firdaria/Subfirdaria (${mapaA.nome}: ${fA.maior}/${fA.sub} · ${mapaB.nome}: ${fB.maior}/${fB.sub})`);
            }
        }

        if (motivosFird.length) {
            encontros.push({
                ano,
                mesOrdenacao: 1,
                mesAno: `Ano de ${ano}`,
                periodoDias: `01/01/${ano} a 31/12/${ano} (ciclo de Firdaria)`,
                tipo: "firdaria_coincidente",
                badge: "Firdaria Coincidente",
                idades: `${mapaA.nome}: ${Math.floor(ageAExact)}a · ${mapaB.nome}: ${Math.floor(ageBExact)}a`,
                titulo: `Sincronia de Firdaria (${fA.maior}/${fA.sub} × ${fB.maior}/${fB.sub})`,
                detalhe: motivosFird.join(" · "),
                significado: "Na astrologia árabe clássica (Abū Maʿshar / Al-Bīrūnī), quando os grandes capítulos planetários (Firdāriyāt) de ambos ativam simultaneamente Vênus, Júpiter ou os Regentes da Casa 7, cria-se um terreno fértil de longo prazo para aproximação e consolidação de vínculo."
            });
        }
    }

    encontros.sort((a, b) => a.ano - b.ano || a.mesOrdenacao - b.mesOrdenacao);
    return encontros;
}

/* ==========================================================================
   MÓDULOS CLÁSSICOS EXTRAS DO TESTE DE VÍNCULO
   ========================================================================== */
function getMeanNorthNodeLonUtc(dateUtc) {
    const jd = dateUtc.getTime() / 86400000 + 2440587.5;
    const T = (jd - 2451545.0) / 36525.0;
    return norm360(125.04452 - 1934.136261 * T + 0.0020708 * T * T + (T * T * T) / 450000);
}

function findSharedFixedStars(calcA, mapaA, calcB, mapaB) {
    const starsA = calcA.todasEstrelasCatalogo || calcA.estrelasConjuncoes || [];
    const starsB = calcB.todasEstrelasCatalogo || calcB.estrelasConjuncoes || [];
    if (!starsA.length || !starsB.length) return [];

    const getTargets = (calc) => [
        { nome: "ASC", lon: calc.angulos.asc.lon },
        { nome: "DSC", lon: calc.angulos.dsc?.lon ?? norm360(calc.angulos.asc.lon + 180) },
        { nome: "MC", lon: calc.angulos.mc.lon },
        { nome: "IC", lon: calc.angulos.ic?.lon ?? norm360(calc.angulos.mc.lon + 180) },
        { nome: "Sol", lon: calc.planetas.Sol.lon },
        { nome: "Lua", lon: calc.planetas.Lua.lon },
        { nome: "Mercúrio", lon: calc.planetas.Mercúrio.lon },
        { nome: "Vênus", lon: calc.planetas.Vênus.lon },
        { nome: "Marte", lon: calc.planetas.Marte.lon },
        { nome: "Júpiter", lon: calc.planetas.Júpiter.lon },
        { nome: "Saturno", lon: calc.planetas.Saturno.lon },
        { nome: "Lote da Fortuna", lon: getFortunaLon(calc) },
        { nome: "Lote do Espírito", lon: getEspiritLon(calc) }
    ];

    const tA = getTargets(calcA);
    const tB = getTargets(calcB);
    const hitsA = new Map();
    const hitsB = new Map();

    for (const st of starsA) {
        if (st.lon === undefined) continue;
        for (const pt of tA) {
            const d = angularDiff(st.lon, pt.lon);
            if (d <= 1.0) {
                if (!hitsA.has(st.estrela)) hitsA.set(st.estrela, []);
                hitsA.get(st.estrela).push({ ponto: pt.nome, orb: Number(d.toFixed(2)), natureza: st.natureza || "" });
            }
        }
    }

    for (const st of starsB) {
        if (st.lon === undefined) continue;
        for (const pt of tB) {
            const d = angularDiff(st.lon, pt.lon);
            if (d <= 1.0) {
                if (!hitsB.has(st.estrela)) hitsB.set(st.estrela, []);
                hitsB.get(st.estrela).push({ ponto: pt.nome, orb: Number(d.toFixed(2)), natureza: st.natureza || "" });
            }
        }
    }

    const shared = [];
    for (const [estrela, listA] of hitsA.entries()) {
        if (!hitsB.has(estrela)) continue;
        const listB = hitsB.get(estrela);
        shared.push({
            estrela,
            natureza: listA[0].natureza || listB[0].natureza || "Estrela Fixa",
            emA: listA.map((x) => `${x.ponto} (${x.orb}°)`).join(", "),
            emB: listB.map((x) => `${x.ponto} (${x.orb}°)`).join(", "),
            texto: `Ambos possuem pontos pessoais conjuntos (≤ 1°) a ${estrela}: ${mapaA.nome} via ${listA[0].ponto} e ${mapaB.nome} via ${listB[0].ponto}.`
        });
    }
    return shared;
}

/* Distribuições sincronizadas por Ascensão Oblíqua real (Alcabitius / Placidus) */
function calcDistributionSync(calcA, mapaA, calcB, mapaB, refDate) {
    const getDiv = (calc, mapa) => {
        const [bY, bM, bD] = String(mapa.dataNascimento).split("-").map(Number);
        const ageYears = Math.max(0, (refDate.getTime() - Date.UTC(bY, bM - 1, bD, 12, 0, 0)) / (365.2422 * 86400000));
        const ascDir = directByOA(calc.angulos.asc.lon, ageYears * NAIBOD_KEY, Number(mapa.latitude) || 0);
        const r = getDignityRulersAt(ascDir, calc.seita === "Diurna");
        return {
            ascDirFormatado: decomposeLon(ascDir).formatado,
            divisor: r.termo,
            benefico: ["Vênus", "Júpiter"].includes(r.termo)
        };
    };

    const divA = getDiv(calcA, mapaA);
    const divB = getDiv(calcB, mapaB);
    const mesmoDivisor = divA.divisor === divB.divisor;
    const ambosBeneficos = divA.benefico && divB.benefico;

    let nota = `${mapaA.nome} está sob o Divisor (Termo Egípcio) de ${divA.divisor} (${divA.ascDirFormatado}) e ${mapaB.nome} sob o Divisor de ${divB.divisor} (${divB.ascDirFormatado}).`;
    if (mesmoDivisor) {
        nota += ` Sincronia rara: ambos atravessam simultaneamente termos regidos por ${divA.divisor}!`;
    } else if (ambosBeneficos) {
        nota += " Janela de fluidez: ambos estão sob Divisores benéficos (Vênus/Júpiter) ao mesmo tempo.";
    }

    return { divA, divB, mesmoDivisor, ambosBeneficos, nota };
}

/* Decênios sincronizados a partir do Luminar da Seita (alinhado a predictive-advanced.js) */
function calcDecennialsSync(calcA, mapaA, reg7A, calcB, mapaB, reg7B, refDate) {
    const MINOR_MONTHS = { Saturno: 30, Júpiter: 12, Marte: 15, Sol: 19, Vênus: 8, Mercúrio: 20, Lua: 25 };
    const DAY_MS = 86400000;
    const DAYS_PER_MONTH = 365.2422 / 12;
    const PERIOD_DAYS = 129 * DAYS_PER_MONTH;

    const getDec = (calc, mapa) => {
        const [bY, bM, bD] = String(mapa.dataNascimento).split("-").map(Number);
        const birthMs = Date.UTC(bY, bM - 1, bD, 12, 0, 0);
        const elapsedDays = Math.max(0, (refDate.getTime() - birthMs) / DAY_MS);

        const lumNome = (calc.seita || "Diurna") === "Diurna" ? "Sol" : "Lua";
        const startLon = calc.planetas[lumNome].lon;
        const planets = ["Sol", "Lua", "Mercúrio", "Vênus", "Marte", "Júpiter", "Saturno"]
            .map((nome) => ({ nome, dist: norm360(calc.planetas[nome].lon - startLon) }))
            .sort((a, b) => a.dist - b.dist)
            .map((x) => x.nome);

        const majorIdx = Math.floor(elapsedDays / PERIOD_DAYS) % 7;
        const maior = planets[majorIdx];
        const inMajorMonths = (elapsedDays % PERIOD_DAYS) / DAYS_PER_MONTH;

        let acum = 0;
        let sub = maior;
        for (let i = 0; i < 7; i++) {
            const p = planets[(majorIdx + i) % 7];
            const dur = MINOR_MONTHS[p] || 15;
            if (inMajorMonths >= acum && inMajorMonths < acum + dur) {
                sub = p;
                break;
            }
            acum += dur;
        }
        return { maior, sub, benefico: ["Vênus", "Júpiter"].includes(maior) || ["Vênus", "Júpiter"].includes(sub) };
    };

    const decA = getDec(calcA, mapaA);
    const decB = getDec(calcB, mapaB);
    const mesmoMaior = decA.maior === decB.maior;
    const mesmoSub = decA.sub === decB.sub;
    const ativaReg7 = [decA.maior, decA.sub].includes(reg7A) && [decB.maior, decB.sub].includes(reg7B);

    let nota = `${mapaA.nome} está em Decênio ${decA.maior} / ${decA.sub} e ${mapaB.nome} em ${decB.maior} / ${decB.sub}.`;
    if (mesmoMaior) nota += ` Sincronia de Ciclo Maior: ambos estão sob o Decênio de ${decA.maior}!`;
    else if (mesmoSub) nota += ` Convergência de Subperíodo: ambos ativam ${decA.sub} simultaneamente.`;
    else if (ativaReg7) nota += ` Ativação Mútua de Casa 7: ambos ativam os regentes da própria Casa 7 (${reg7A} e ${reg7B}) ao mesmo tempo.`;
    else if (decA.benefico && decB.benefico) nota += " Janela de facilidade: ambos ativam benéficos (Vênus/Júpiter) nos Decênios.";

    return { decA, decB, destaque: mesmoMaior || mesmoSub || ativaReg7 || (decA.benefico && decB.benefico), nota };
}

function calcAriesIngressSync(calcA, mapaA, calcB, mapaB, lotsA, lotsB, sanA, sanB, refDate) {
    const ano = refDate.getUTCFullYear();
    let lo = Date.UTC(ano, 2, 19, 0, 0, 0);
    let hi = Date.UTC(ano, 2, 22, 23, 59, 0);

    for (let i = 0; i < 16; i++) {
        const mid = (lo + hi) / 2;
        const sunLon = getPlanetLon("Sun", Astronomy.MakeTime(new Date(mid)));
        if (sunLon > 180) lo = mid;
        else hi = mid;
    }

    const exactMs = (lo + hi) / 2;
    const exactDate = new Date(exactMs);
    const angles = safeCalcAngles(exactDate, Number(mapaA?.latitude) || 0, Number(mapaA?.longitude) || 0);
    if (!angles) return null;
    const ascLon = norm360(angles.asc);
    const dscLon = norm360(ascLon + 180);
    const mcLon = norm360(angles.mc);

    const tz = parseTzHours(mapaA?.fusoHorario);
    const localDt = new Date(exactMs + tz * 3600000);
    const dataBR = `${String(localDt.getUTCDate()).padStart(2, "0")}/${String(localDt.getUTCMonth() + 1).padStart(2, "0")}/${localDt.getUTCFullYear()}`;
    const horaBR = `${String(localDt.getUTCHours()).padStart(2, "0")}:${String(localDt.getUTCMinutes()).padStart(2, "0")}`;

    const ingressAngles = [
        { nome: "ASC do Ingresso", lon: ascLon },
        { nome: "DSC do Ingresso", lon: dscLon },
        { nome: "MC do Ingresso", lon: mcLon }
    ];

    const getTargets = (calc, lots, sanObj) => [
        { nome: "ASC", lon: calc.angulos.asc.lon },
        { nome: "DSC", lon: calc.angulos.dsc?.lon ?? norm360(calc.angulos.asc.lon + 180) },
        { nome: "Vênus", lon: calc.planetas.Vênus.lon },
        { nome: "Sol", lon: calc.planetas.Sol.lon },
        { nome: "Lua", lon: calc.planetas.Lua.lon },
        { nome: "Lote Casamento (Árabe)", lon: lots[0].lon },
        { nome: "Lote Casamento (Herm.)", lon: lots[1].lon },
        { nome: "Lote de Eros", lon: lots[2].lon },
        ...(sanObj ? [{ nome: "SAN (Sizígia)", lon: sanObj.lon }] : [])
    ];

    const ativacoes = [];
    const scanIngress = (targets, dono) => {
        for (const ang of ingressAngles) {
            for (const t of targets) {
                const orb = angularDiff(ang.lon, t.lon);
                if (orb <= 3.0) {
                    ativacoes.push(`${ang.nome} (${decomposeLon(ang.lon).formatado}) ☌ ${t.nome} de ${dono} (${orb.toFixed(1)}°)`);
                }
            }
        }
    };

    scanIngress(getTargets(calcA, lotsA, sanA), mapaA.nome);
    scanIngress(getTargets(calcB, lotsB, sanB), mapaB.nome);

    return {
        ano,
        dataBR,
        horaBR,
        ascFormatado: decomposeLon(ascLon).formatado,
        dscFormatado: decomposeLon(dscLon).formatado,
        mcFormatado: decomposeLon(mcLon).formatado,
        ativacoes
    };
}

/* Revolução Lunar usando o fuso horário real do mapa */
function findLunarReturnInMonth(luaNatalLon, y, m, daysInMonth, lat, lng, fusoHorario = "-03:00") {
    try {
        const startMs = Date.UTC(y, m, 1, 0, 0, 0);
        const endMs = Date.UTC(y, m, daysInMonth, 23, 59, 0);
        let prevMs = startMs;
        let prevDiff = ((getPlanetLon("Moon", Astronomy.MakeTime(new Date(prevMs))) - luaNatalLon + 540) % 360) - 180;

        for (let ms = startMs + 24 * 3600000; ms <= endMs; ms += 24 * 3600000) {
            const curDiff = ((getPlanetLon("Moon", Astronomy.MakeTime(new Date(ms))) - luaNatalLon + 540) % 360) - 180;
            if (prevDiff <= 0 && curDiff >= 0 && Math.abs(curDiff - prevDiff) < 90) {
                let lo = prevMs, hi = ms;
                for (let i = 0; i < 12; i++) {
                    const mid = (lo + hi) / 2;
                    const dMid = ((getPlanetLon("Moon", Astronomy.MakeTime(new Date(mid))) - luaNatalLon + 540) % 360) - 180;
                    if (dMid < 0) lo = mid;
                    else hi = mid;
                }
                const exactDate = new Date((lo + hi) / 2);
                const angles = safeCalcAngles(exactDate, Number(lat) || 0, Number(lng) || 0);
                if (!angles) return null;
                const tzHours = parseTzHours(fusoHorario);
                const localDt = new Date(exactDate.getTime() + tzHours * 3600000);
                const hh = String(localDt.getUTCHours()).padStart(2, "0");
                const mm = String(localDt.getUTCMinutes()).padStart(2, "0");
                return {
                    date: exactDate,
                    dia: localDt.getUTCDate(),
                    dataBR: `${String(localDt.getUTCDate()).padStart(2, "0")}/${String(localDt.getUTCMonth() + 1).padStart(2, "0")}/${localDt.getUTCFullYear()}`,
                    horaBR: `${hh}:${mm}`,
                    ascLon: norm360(angles.asc),
                    ascFormatado: decomposeLon(angles.asc).formatado
                };
            }
            prevMs = ms;
            prevDiff = curDiff;
        }
    } catch (err) {
        console.error("[findLunarReturnInMonth]", err.message);
    }
    return null;
}

function calcValens13thPart(lon) {
    const signIdx = Math.floor(norm360(lon) / 30);
    const degInSign = norm360(lon) % 30;
    const targetLon = norm360(signIdx * 30 + degInSign * 13);
    const pos = decomposeLon(targetLon);
    return { ...pos, regente: SIGNS[pos.signIndex].regente };
}

function detectHiddenOverlaps(calcA, mapaA, lotsA, calcB, mapaB, lotsB) {
    const buildAllPoints = (calc, lots) => {
        const asc = norm360(calc.angulos.asc.lon);
        const dsc = norm360(calc.angulos.dsc?.lon ?? (asc + 180));
        return [
            { nome: "ASC", lon: asc },
            { nome: "DSC", lon: dsc },
            { nome: "Sol", lon: calc.planetas.Sol.lon },
            { nome: "Lua", lon: calc.planetas.Lua.lon },
            { nome: "Mercúrio", lon: calc.planetas.Mercúrio.lon },
            { nome: "Vênus", lon: calc.planetas.Vênus.lon },
            { nome: "Marte", lon: calc.planetas.Marte.lon },
            { nome: "Júpiter", lon: calc.planetas.Júpiter.lon },
            { nome: "Saturno", lon: calc.planetas.Saturno.lon },
            { nome: "Lote Casamento (Árabe)", lon: lots[0].lon },
            { nome: "Lote Casamento (Herm.)", lon: lots[1].lon },
            { nome: "Lote de Eros", lon: lots[2].lon },
            { nome: "Lote União / Encontro", lon: lots[3].lon },
            { nome: "Lote Amor e Prazer", lon: lots[4].lon },
            { nome: "Lote da Fortuna", lon: getFortunaLon(calc) }
        ];
    };

    const ptsA = buildAllPoints(calcA, lotsA);
    const ptsB = buildAllPoints(calcB, lotsB);
    const overlaps = [];
    const seen = new Set();

    const scan = (srcPts, srcNome, dstPts, dstNome) => {
        for (const s of srcPts) {
            const derived = [
                { metodo: "Dodecatemória (12x)", lon: calcTwelfthPart(s.lon).lon },
                { metodo: "Valens (13x)", lon: calcValens13thPart(s.lon).lon },
                { metodo: "Antiscia", lon: norm360(180 - s.lon) },
                { metodo: "Contra-Antiscia", lon: norm360(360 - s.lon) }
            ];
            for (const d of derived) {
                for (const t of dstPts) {
                    const orb = angularDiff(d.lon, t.lon);
                    if (orb < 1.0) {
                        const key = `${srcNome}_${d.metodo}_${s.nome}_${dstNome}_${t.nome}`;
                        if (seen.has(key)) continue;
                        seen.add(key);
                        overlaps.push({
                            metodo: d.metodo,
                            origem: `${s.nome} (${srcNome}) → ${decomposeLon(d.lon).formatado}`,
                            alvo: `${t.nome} (${dstNome}) · ${decomposeLon(t.lon).formatado}`,
                            orb: Number(orb.toFixed(2))
                        });
                    }
                }
            }
        }
    };

    scan(ptsA, mapaA.nome, ptsB, mapaB.nome);
    scan(ptsB, mapaB.nome, ptsA, mapaA.nome);

    overlaps.sort((a, b) => a.orb - b.orb);
    return overlaps.slice(0, 35);
}

function calcDailyProfectionsInMonth(mapaA, calcA, mapaB, calcB, y, m, daysInMonth, lotsA, lotsB) {
    const HOUR_MS = 3600000;
    const DAY_MS = 86400000;
    const BLOCK_MS = 60 * HOUR_MS;

    const parseBirthParts = (mapa) => {
        const [by = 1995, bm = 1, bd = 1] = String(mapa.dataNascimento || "1995-01-01").split("-").map(Number);
        const [bh = 12, bmin = 0] = String(mapa.horaNascimento || "12:00").split(":").map(Number);
        return { by, bm, bd, bh, bmin };
    };

    const getStateAt = (bParts, ascSignIdx, ms) => {
        const dt = new Date(ms);
        const curY = dt.getUTCFullYear();
        let bdayMs = Date.UTC(curY, bParts.bm - 1, bParts.bd, bParts.bh, bParts.bmin, 0);
        let age = curY - bParts.by;
        if (ms < bdayMs) {
            age -= 1;
            bdayMs = Date.UTC(curY - 1, bParts.bm - 1, bParts.bd, bParts.bh, bParts.bmin, 0);
        }
        age = Math.max(0, age);

        const elapsedMs = Math.max(0, ms - bdayMs);
        const monthStep = Math.floor(elapsedMs / (30 * DAY_MS));
        const inMonthMs = elapsedMs - monthStep * 30 * DAY_MS;
        const dayStep = Math.floor(inMonthMs / BLOCK_MS);

        const profAnualCasa = (age % 12) + 1;
        const profMensalCasa = ((profAnualCasa - 1 + monthStep) % 12) + 1;
        const profDiariaCasa = ((profMensalCasa - 1 + dayStep) % 12) + 1;
        const signIdx = (ascSignIdx + profDiariaCasa - 1) % 12;

        return {
            casa: profDiariaCasa,
            signIdx,
            signo: SIGNS[signIdx].nome,
            regente: SIGNS[signIdx].regente
        };
    };

    const collectBoundaries = (bParts, startMs, endMs) => {
        const bounds = new Set([startMs, endMs]);
        const startDt = new Date(startMs);
        let bdayMs = Date.UTC(startDt.getUTCFullYear(), bParts.bm - 1, bParts.bd, bParts.bh, bParts.bmin, 0);
        if (startMs < bdayMs) {
            bdayMs = Date.UTC(startDt.getUTCFullYear() - 1, bParts.bm - 1, bParts.bd, bParts.bh, bParts.bmin, 0);
        }
        let stepIdx = Math.floor((startMs - bdayMs) / BLOCK_MS);
        while (true) {
            const t = bdayMs + stepIdx * BLOCK_MS;
            if (t > endMs) break;
            if (t > startMs && t < endMs) bounds.add(t);
            stepIdx += 1;
        }
        return [...bounds];
    };

    const fmtDH = (ms) => {
        const dt = new Date(ms);
        const dd = String(dt.getUTCDate()).padStart(2, "0");
        const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
        const hh = String(dt.getUTCHours()).padStart(2, "0");
        const mi = String(dt.getUTCMinutes()).padStart(2, "0");
        return `${dd}/${mm} ${hh}:${mi}`;
    };

    const bA = parseBirthParts(mapaA);
    const bB = parseBirthParts(mapaB);
    const startMs = Date.UTC(y, m, 1, 0, 0, 0);
    const endMs = Date.UTC(y, m, daysInMonth, 23, 59, 0);

    const ascA = calcA.angulos.asc.signIndex, dscA = (ascA + 6) % 12;
    const ascB = calcB.angulos.asc.signIndex, dscB = (ascB + 6) % 12;
    const lotCasA = lotsA[1].signIndex, lotCasB = lotsB[1].signIndex;
    const lotErosA = lotsA[2].signIndex, lotErosB = lotsB[2].signIndex;

    const allBounds = [...new Set([
        ...collectBoundaries(bA, startMs, endMs),
        ...collectBoundaries(bB, startMs, endMs)
    ])].sort((a, b) => a - b);

    const janelas = [];
    for (let i = 0; i < allBounds.length - 1; i++) {
        const t1 = allBounds[i];
        const t2 = allBounds[i + 1];
        if (t2 - t1 < 2 * HOUR_MS) continue;

        const mid = (t1 + t2) / 2;
        const stA = getStateAt(bA, ascA, mid);
        const stB = getStateAt(bB, ascB, mid);

        const notas = [];
        if (stA.regente === stB.regente) {
            notas.push(`Dupla regência de ${stA.regente}`);
        } else if (["Vênus", "Júpiter"].includes(stA.regente) && ["Vênus", "Júpiter"].includes(stB.regente)) {
            notas.push("Encontro dos Benéficos (Vênus + Júpiter)");
        }

        if (stA.signIdx === dscB) notas.push(`${mapaA.nome} ativa Casa 7 de ${mapaB.nome}`);
        else if (stA.signIdx === ascB) notas.push(`${mapaA.nome} ativa ASC de ${mapaB.nome}`);

        if (stB.signIdx === dscA) notas.push(`${mapaB.nome} ativa Casa 7 de ${mapaA.nome}`);
        else if (stB.signIdx === ascA) notas.push(`${mapaB.nome} ativa ASC de ${mapaA.nome}`);

        if (stA.signIdx === lotCasA || stA.signIdx === lotCasB) notas.push("Ativa Lote do Casamento");
        if (stB.signIdx === lotErosB || stA.signIdx === lotErosA) notas.push("Ativa Lote de Eros");

        janelas.push({
            intervalo: `${fmtDH(t1)} → ${fmtDH(t2)}`,
            a: `${stA.signo} (C.${stA.casa} · ${stA.regente})`,
            b: `${stB.signo} (C.${stB.casa} · ${stB.regente})`,
            destaque: notas.length > 0,
            sinergia: notas.length ? notas.join(" · ") : "Fluxo cotidiano"
        });
    }

    return janelas;
}

/* Helper de Recepção Mútua Inter-Mapas por Domicílio ou Exaltação */
function hasCrossMutualReception(pNameA, pLonA, isDiurnalA, pNameB, pLonB, isDiurnalB) {
    if (!pNameA || !pNameB || pNameA === pNameB) return false;
    const rA = getDignityRulersAt(pLonA, isDiurnalA);
    const rB = getDignityRulersAt(pLonB, isDiurnalB);
    const aInB = rA.domicilio === pNameB || rA.exaltacao === pNameB;
    const bInA = rB.domicilio === pNameA || rB.exaltacao === pNameA;
    return aInB && bInA;
}

/* ==========================================================================
   PARTE 2: MÓDULO COMPARATIVO (TESTE DE VÍNCULO + RESSONÂNCIA + SINCRONIA)
   Matriz Balanceada dos 5 Pilares Clássicos (Al-Muwāfaqa · 0 a 100%):
   1. Eixo Identidade–Parceria (1–7) & Luminares (Sol × Lua): até 25 pts
   2. Conjunções Exatas (Ângulos ASC/DSC × Planetas, Lotes & Dodecatemórias): até 30 pts
   3. Diálogo dos Significadores Afetivos (Vênus, Sol, Lua, Marte & Reg. C7): até 20 pts
   4. Recepção Mútua (al-Qabūl): até 15 pts
   5. Seita & Temperamento (al-Mizāj): até 10 pts
   + Ajuste Suave de Maléficos sem Recepção (até −4 pts; máx −2 pts se pilares >= 60)
   ========================================================================== */
function calculateSynastryAndSynchrony(calcA, mapaA, calcB, mapaB, refDate = new Date()) {
    const lotsA = get6RelationalLots(calcA, mapaA);
    const lotsB = get6RelationalLots(calcB, mapaB);
    const sanA = calcPrenatalSyzygy(mapaA);
    const sanB = calcPrenatalSyzygy(mapaB);

    const testemunhos = [];
    let ptsAxis = 0, ptsLotes = 0, ptsVenus = 0, ptsRec = 0, ptsTemp = 0;

    const ascA = calcA.angulos.asc.signIndex, dscA = (ascA + 6) % 12;
    const ascB = calcB.angulos.asc.signIndex, dscB = (ascB + 6) % 12;
    const regAscA = SIGNS[ascA].regente, regAscB = SIGNS[ascB].regente;
    const reg7A = SIGNS[dscA].regente, reg7B = SIGNS[dscB].regente;
    const isDiurnalA = calcA.seita === "Diurna", isDiurnalB = calcB.seita === "Diurna";

    const ressonanciaEstrutural = detectSharedResonance(calcA, mapaA, lotsA, reg7A, sanA, calcB, mapaB, lotsB, reg7B, sanB);

    /* --- PILAR 1: EIXO 1–7 & SINTONIA SOL × LUA (TETO: 24 PTS) --- */
    const checkAxis = (nomeSrc, pSrc, nomeDst, ascIdxDst, dscIdxDst) => {
        if (pSrc.signIndex === ascIdxDst) {
            ptsAxis = Math.min(24, ptsAxis + 10);
            testemunhos.push({ categoria: "Eixo 1–7", peso: "+10", titulo: `${nomeSrc} cai no Ascendente de ${nomeDst} (${SIGNS[ascIdxDst].nome})`, detalhe: REL_DICT.sinastria_classica.eixo_1_7 });
        } else if (pSrc.signIndex === dscIdxDst) {
            ptsAxis = Math.min(24, ptsAxis + 14);
            testemunhos.push({ categoria: "Eixo 1–7", peso: "+14", titulo: `${nomeSrc} cai na Casa 7 de ${nomeDst} (${SIGNS[dscIdxDst].nome})`, detalhe: REL_DICT.sinastria_classica.eixo_1_7 });
        }
    };
    checkAxis(`Ascendente de ${mapaA.nome}`, calcA.angulos.asc, mapaB.nome, ascB, dscB);
    checkAxis(`Sol de ${mapaA.nome}`, calcA.planetas.Sol, mapaB.nome, ascB, dscB);
    checkAxis(`Lua de ${mapaA.nome}`, calcA.planetas.Lua, mapaB.nome, ascB, dscB);
    checkAxis(`Sol de ${mapaB.nome}`, calcB.planetas.Sol, mapaA.nome, ascA, dscA);
    checkAxis(`Lua de ${mapaB.nome}`, calcB.planetas.Lua, mapaA.nome, ascA, dscA);

    // Sintonia Sol × Lua (Ptolomeu / Abū Maʿshar)
    const checkSolLua = (solNome, solLon, luaNome, luaLon) => {
        const diff = angularDiff(solLon, luaLon);
        for (const asp of PTOLEMAIC) {
            if (!["Conjunção", "Trígono", "Sextil"].includes(asp.nome)) continue;
            const orb = Math.abs(diff - asp.deg);
            if (orb <= 5.0) {
                const pts = orb <= 1.5 ? 12 : 9;
                ptsAxis = Math.min(24, ptsAxis + pts);
                testemunhos.push({
                    categoria: "Luminares (Sol × Lua)",
                    peso: `+${pts}`,
                    titulo: `Sol de ${solNome} ${asp.glyph} ${asp.nome} Lua de ${luaNome} (${orb.toFixed(1)}°${orb <= 1.5 ? " · Partil" : ""})`,
                    detalhe: REL_DICT.sinastria_classica.sol_lua
                });
                break;
            }
        }
    };
    checkSolLua(mapaA.nome, calcA.planetas.Sol.lon, mapaB.nome, calcB.planetas.Lua.lon);
    checkSolLua(mapaB.nome, calcB.planetas.Sol.lon, mapaA.nome, calcA.planetas.Lua.lon);

    /* --- PILAR 2: CONJUNÇÕES EXATAS (ÂNGULOS ASC/DSC × PLANETAS, LOTES & DODECATEMÓRIAS) (TETO: 34 PTS) --- */
    const seenPilar2 = new Set();

    // 2A. Conjunções exatas (≤ 3°) entre Ângulos (ASC/DSC) e Planetas pessoais / Regente C7
    const checkAnglePlanetConj = (angOwner, angCalc, plOwner, plCalc, plReg7) => {
        const anglesList = [
            { nome: "ASC", lon: norm360(angCalc.angulos.asc.lon) },
            { nome: "DSC", lon: norm360(angCalc.angulos.dsc?.lon ?? (angCalc.angulos.asc.lon + 180)) }
        ];
        const planetsToCheck = [...new Set(["Sol", "Lua", "Vênus", "Marte", "Júpiter", plReg7])];

        for (const ang of anglesList) {
            for (const pNome of planetsToCheck) {
                const pObj = plCalc.planetas[pNome];
                if (!pObj) continue;
                const orb = angularDiff(ang.lon, pObj.lon);
                if (orb <= 3.0) {
                    const key = `${angOwner}_${ang.nome}_${plOwner}_${pNome}`;
                    if (seenPilar2.has(key)) continue;
                    seenPilar2.add(key);
                    const pts = orb <= 1.0 ? 12 : 10;
                    ptsLotes = Math.min(34, ptsLotes + pts);
                    testemunhos.push({
                        categoria: "Ângulo × Planeta",
                        peso: `+${pts}`,
                        titulo: `${pNome} de ${plOwner} ☌ ${ang.nome} de ${angOwner} (${orb.toFixed(1)}°${orb <= 1.0 ? " · Partil" : ""})`,
                        detalhe: REL_DICT.sinastria_classica.conjuncao_angulo_planeta
                    });
                }
            }
        }
    };
    checkAnglePlanetConj(mapaA.nome, calcA, mapaB.nome, calcB, reg7B);
    checkAnglePlanetConj(mapaB.nome, calcB, mapaA.nome, calcA, reg7A);

    // 2B. Cruzamento de Lotes Relacionais (Casamento, Eros, União) com Planetas e Ângulos
    const checkLotCross = (srcNome, srcLots, dstNome, dstCalc) => {
        const targets = [
            { nome: "Vênus", lon: dstCalc.planetas.Vênus.lon },
            { nome: "Lua", lon: dstCalc.planetas.Lua.lon },
            { nome: "Sol", lon: dstCalc.planetas.Sol.lon },
            { nome: "Ascendente", lon: dstCalc.angulos.asc.lon },
            { nome: "Descendente", lon: dstCalc.angulos.dsc?.lon ?? norm360(dstCalc.angulos.asc.lon + 180) }
        ];
        for (const l of srcLots.slice(0, 4)) {
            for (const t of targets) {
                const orb = angularDiff(l.lon, t.lon);
                if (orb <= 3.0) {
                    ptsLotes = Math.min(34, ptsLotes + 10);
                    testemunhos.push({
                        categoria: "Cruzamento de Lotes",
                        peso: "+10",
                        titulo: `${l.nome} de ${srcNome} em Conjunção com ${t.nome} de ${dstNome} (${orb.toFixed(1)}°)`,
                        detalhe: REL_DICT.sinastria_classica.cruzamento_lotes
                    });
                }
            }
        }
    };
    checkLotCross(mapaA.nome, lotsA, mapaB.nome, calcB);
    checkLotCross(mapaB.nome, lotsB, mapaA.nome, calcA);

    // 2C. Ressonâncias exatas de mesmo grau (até 4 conjunções contabilizadas)
    const conjExatas = ressonanciaEstrutural.conexoesSimultaneas.filter((r) => r.categoriaRessonancia === "conjuncao_exata");
    for (const r of conjExatas.slice(0, 4)) {
        ptsLotes = Math.min(34, ptsLotes + 8);
        testemunhos.push({
            categoria: "Ressonância Exata",
            peso: "+8",
            titulo: `Mesmo Grau: ${r.pontoA} × ${r.pontoB} (${r.orb}°)`,
            detalhe: r.significado
        });
    }

    // 2D. Lotes Relacionais no mesmo signo (mesmo dispositor)
    const lotesMesmoSigno = ressonanciaEstrutural.conexoesSimultaneas.filter((r) => r.categoriaRessonancia === "lotes_mesmo_signo");
    if (lotesMesmoSigno.length) {
        const bonusMesmoSigno = Math.min(12, lotesMesmoSigno.length * 4);
        ptsLotes = Math.min(34, ptsLotes + bonusMesmoSigno);
        testemunhos.push({
            categoria: "Sincronia de Lotes",
            peso: `+${bonusMesmoSigno}`,
            titulo: `${lotesMesmoSigno.length} ${lotesMesmoSigno.length > 1 ? "pares de Lotes" : "par de Lotes"} no Mesmo Signo (Mesmo Dispositor)`,
            detalhe: "Os lotes afetivos de ambos compartilham o mesmo regente anual e despertam juntos quando trânsitos ou profecções ativam esses signos."
        });
    }

    /* --- PILAR 3: DIÁLOGO DOS SIGNIFICADORES AFETIVOS & REGENTES C7 (TETO: 23 PTS) --- */
    const seenPilar3 = new Set();
    const checkVenus = (srcNome, venObj, dstNome, dstCalc) => {
        for (const tNome of ["Marte", "Sol", "Lua", "Vênus"]) {
            const pB = dstCalc.planetas[tNome];
            const pairKey = [srcNome + "_Vênus", dstNome + "_" + tNome].sort().join("__");
            if (seenPilar3.has(pairKey)) continue;
            const diff = angularDiff(venObj.lon, pB.lon);
            for (const asp of PTOLEMAIC) {
                const orb = Math.abs(diff - asp.deg);
                if (orb <= 4.5) {
                    seenPilar3.add(pairKey);
                    const isTens = asp.tipo === "tens";
                    const basePts = isTens ? 5 : 9;
                    const partilBonus = orb <= 1.5 ? (isTens ? 1 : 2) : 0;
                    const pts = basePts + partilBonus;
                    ptsVenus = Math.min(23, ptsVenus + pts);
                    testemunhos.push({
                        categoria: "Significadores Afetivos",
                        peso: `+${pts}`,
                        titulo: `Vênus de ${srcNome} ${asp.glyph} ${asp.nome} ${tNome} de ${dstNome} (${orb.toFixed(1)}°${orb <= 1.5 ? " · Partil" : ""})`,
                        detalhe: isTens ? REL_DICT.sinastria_classica.tensao_dinamica : REL_DICT.sinastria_classica.harmonia_luminares_venus
                    });
                    break;
                }
            }
        }
    };
    checkVenus(mapaA.nome, calcA.planetas.Vênus, mapaB.nome, calcB);
    checkVenus(mapaB.nome, calcB.planetas.Vênus, mapaA.nome, calcA);

    // Diálogo direto entre os Regentes da Casa 7 (A × B)
    const pReg7A = calcA.planetas[reg7A];
    const pReg7B = calcB.planetas[reg7B];
    if (pReg7A && pReg7B) {
        const reg7PairKey = [mapaA.nome + "_" + reg7A, mapaB.nome + "_" + reg7B].sort().join("__");
        if (!seenPilar3.has(reg7PairKey)) {
            const diff7 = angularDiff(pReg7A.lon, pReg7B.lon);
            for (const asp of PTOLEMAIC) {
                const orb = Math.abs(diff7 - asp.deg);
                if (orb <= 4.5) {
                    seenPilar3.add(reg7PairKey);
                    const isTens = asp.tipo === "tens";
                    const pts = isTens ? 4 : 8;
                    ptsVenus = Math.min(23, ptsVenus + pts);
                    testemunhos.push({
                        categoria: "Regentes da Casa 7",
                        peso: `+${pts}`,
                        titulo: `Regente C7 de ${mapaA.nome} (${reg7A}) ${asp.glyph} ${asp.nome} Regente C7 de ${mapaB.nome} (${reg7B}) (${orb.toFixed(1)}°)`,
                        detalhe: isTens ? REL_DICT.sinastria_classica.tensao_dinamica : REL_DICT.sinastria_classica.harmonia_luminares_venus
                    });
                    break;
                }
            }
        }
    }

    /* --- PILAR 4: RECEPÇÃO INTER-MAPAS — MÚTUA & UNILATERAL (AL-QABŪL) (TETO: 15 PTS) --- */
    const seenRec = new Set();
    const checkRecPair = (catLabel, pNameA, pObjA, pNameB, pObjB, desc) => {
        if (!pObjA || !pObjB || pNameA === pNameB) return;
        const k = `${pNameA}_${pNameB}`;
        if (seenRec.has(k)) return;
        if (hasCrossMutualReception(pNameA, pObjA.lon, isDiurnalA, pNameB, pObjB.lon, isDiurnalB)) {
            seenRec.add(k);
            ptsRec = Math.min(15, ptsRec + 10);
            testemunhos.push({
                categoria: catLabel,
                peso: "+10",
                titulo: `Recepção Mútua: ${pNameA} (${mapaA.nome}) ⇄ ${pNameB} (${mapaB.nome})`,
                detalhe: desc
            });
        }
    };

    checkRecPair("Recepção Mútua", "Vênus", calcA.planetas.Vênus, "Marte", calcB.planetas.Marte, REL_DICT.sinastria_classica.recepcao_mutua);
    checkRecPair("Recepção Mútua", "Vênus", calcA.planetas.Vênus, "Sol", calcB.planetas.Sol, REL_DICT.sinastria_classica.recepcao_mutua);
    checkRecPair("Recepção Mútua", "Marte", calcA.planetas.Marte, "Vênus", calcB.planetas.Vênus, REL_DICT.sinastria_classica.recepcao_mutua);
    checkRecPair("Recepção Mútua", "Sol", calcA.planetas.Sol, "Vênus", calcB.planetas.Vênus, REL_DICT.sinastria_classica.recepcao_mutua);
    checkRecPair("Recepção Mútua (Luminares)", "Sol", calcA.planetas.Sol, "Lua", calcB.planetas.Lua, REL_DICT.sinastria_classica.recepcao_mutua);
    checkRecPair("Recepção Mútua (Luminares)", "Lua", calcA.planetas.Lua, "Sol", calcB.planetas.Sol, REL_DICT.sinastria_classica.recepcao_mutua);
    checkRecPair("Recepção Mútua (C.7)", reg7A, pReg7A, reg7B, pReg7B, "Cada mapa hospeda e protege o significador de parceria do outro em sua própria dignidade essencial.");
    checkRecPair("Recepção Mútua (ASC–C.7)", regAscA, calcA.planetas[regAscA], reg7B, pReg7B, REL_DICT.sinastria_classica.recepcao_mutua);
    checkRecPair("Recepção Mútua (ASC–C.7)", reg7A, pReg7A, regAscB, calcB.planetas[regAscB], REL_DICT.sinastria_classica.recepcao_mutua);

    // Recepção Unilateral (acolhimento por domicílio/exaltação quando não houve recepção mútua plena)
    if (ptsRec < 10) {
        let uniCount = 0;
        const checkUniRec = (guestNome, guestObj, guestOwner, hostNome, hostOwner, guestDiurnal) => {
            if (uniCount >= 2 || !guestObj || guestNome === hostNome) return;
            const rG = getDignityRulersAt(guestObj.lon, guestDiurnal);
            const modo = rG.domicilio === hostNome ? "Domicílio" : rG.exaltacao === hostNome ? "Exaltação" : null;
            if (!modo) return;
            uniCount += 1;
            ptsRec = Math.min(15, ptsRec + 5);
            testemunhos.push({
                categoria: "Acolhimento (Recepção)",
                peso: "+5",
                titulo: `${guestNome} (${guestOwner}) acolhido no ${modo} de ${hostNome} (${hostOwner})`,
                detalhe: "Recepção unilateral (al-Qabūl): um significador encontra boa vontade e amparo no território essencial do outro."
            });
        };
        checkUniRec("Vênus", calcA.planetas.Vênus, mapaA.nome, reg7B, mapaB.nome, isDiurnalA);
        checkUniRec("Vênus", calcB.planetas.Vênus, mapaB.nome, reg7A, mapaA.nome, isDiurnalB);
        checkUniRec("Lua", calcA.planetas.Lua, mapaA.nome, "Sol", mapaB.nome, isDiurnalA);
        checkUniRec("Lua", calcB.planetas.Lua, mapaB.nome, "Sol", mapaA.nome, isDiurnalB);
    }

    /* --- PILAR 5: SEITA & TEMPERAMENTO (AL-MIZĀJ) (TETO: 12 PTS) --- */
    const tempA = calcA.temperamento?.principal || "Equilibrado";
    const tempB = calcB.temperamento?.principal || "Equilibrado";
    const mesmaSeita = calcA.seita === calcB.seita;
    const complementar = (tempA === "Colérico" && tempB === "Fleumático") || (tempA === "Fleumático" && tempB === "Colérico") || (tempA === "Sanguíneo" && tempB === "Melancólico") || (tempA === "Melancólico" && tempB === "Sanguíneo");
    if (mesmaSeita) ptsTemp += 6;
    if (complementar || tempA === tempB) ptsTemp += 6;
    const tempComp = complementar
        ? "Temperamentos complementares: um equilibra o excesso do outro na convivência diária."
        : tempA === tempB
            ? "Temperamentos iguais: fácil compreensão de ritmo, pedindo atenção para não somar os mesmos excessos."
            : "Temperamentos distintos em ajuste dinâmico: enriquecem o convívio quando há diálogo.";

    // Bônus de Densidade de Ressonâncias (Regra da Repetição: +2 pts se >= 12 ressonâncias)
    const totalRes = ressonanciaEstrutural.totalRessonancias || 0;
    const bonusDensidade = totalRes >= 12 ? 2 : 0;

    const ptsPositivos = ptsAxis + ptsLotes + ptsVenus + ptsRec + ptsTemp + bonusDensidade;

    /* --- AJUSTE SUAVE DE MALÉFICOS SEM RECEPÇÃO (SEM SEVERIDADE) --- */
    let ajusteMalefico = 0;
    const maxAjustePermitido = ptsPositivos >= 60 ? 2 : 4;
    const checkSoftMalefic = (malOwner, malCalc, malDiurnal, tgtOwner, tgtCalc, tgtDiurnal) => {
        const targets = [
            { nome: "Sol", lon: tgtCalc.planetas.Sol.lon, isPlanet: true },
            { nome: "Lua", lon: tgtCalc.planetas.Lua.lon, isPlanet: true },
            { nome: "Vênus", lon: tgtCalc.planetas.Vênus.lon, isPlanet: true },
            { nome: "ASC", lon: norm360(tgtCalc.angulos.asc.lon), isPlanet: false },
            { nome: "DSC", lon: norm360(tgtCalc.angulos.dsc?.lon ?? (tgtCalc.angulos.asc.lon + 180)), isPlanet: false }
        ];
        for (const malNome of ["Saturno", "Marte"]) {
            const malObj = malCalc.planetas[malNome];
            if (!malObj) continue;
            for (const tgt of targets) {
                if (ajusteMalefico >= maxAjustePermitido) return;
                const diff = angularDiff(malObj.lon, tgt.lon);
                const hit = PTOLEMAIC.find((a) => ["Conjunção", "Quadratura", "Oposição"].includes(a.nome) && Math.abs(diff - a.deg) <= 2.0);
                if (!hit) continue;
                if (tgt.isPlanet && hasCrossMutualReception(malNome, malObj.lon, malDiurnal, tgt.nome, tgt.lon, tgtDiurnal)) continue;
                const orb = Math.abs(diff - hit.deg);
                ajusteMalefico = Math.min(maxAjustePermitido, ajusteMalefico + 2);
                testemunhos.push({
                    categoria: "Ponto de Ajuste (Suave)",
                    peso: "−2",
                    titulo: `${malNome} de ${malOwner} ${hit.glyph} ${hit.nome} ${tgt.nome} de ${tgtOwner} (${orb.toFixed(1)}°)`,
                    detalhe: REL_DICT.sinastria_classica.ajuste_malefico_suave
                });
            }
        }
    };
    checkSoftMalefic(mapaA.nome, calcA, isDiurnalA, mapaB.nome, calcB, isDiurnalB);
    checkSoftMalefic(mapaB.nome, calcB, isDiurnalB, mapaA.nome, calcA, isDiurnalA);

    const scoreTotal = Math.min(100, Math.max(15, ptsPositivos - ajusteMalefico));

    const indA = calculateIndividualRelationships(calcA, mapaA, refDate);
    const indB = calculateIndividualRelationships(calcB, mapaB, refDate);

    const filterSens = (ptsObj) => Object.entries(ptsObj)
        .filter(([nome]) => !String(nome).toLowerCase().includes("antiscion"))
        .map(([nome, lon]) => ({
            nome,
            lon,
            onlyConj: /lote|nodo|dod|vértex|vertex|san|sizígia/i.test(nome)
        }));

    const ptsSensA = filterSens(buildSensitivePointsMap(calcA, lotsA, reg7A, sanA));
    const ptsSensB = filterSens(buildSensitivePointsMap(calcB, lotsB, reg7B, sanB));

    const matchSensPoint = (degTr, pt, orbMax) => {
        if (pt.onlyConj) return angularDiff(degTr, pt.lon) <= orbMax;
        return Boolean(checkAspectSimple(degTr, pt.lon, orbMax));
    };

    const rsSyncNotas = [];
    const rsA = calcA.revolucaoSolar, rsB = calcB.revolucaoSolar;
    let revolucaoSolarComparada = null;
    if (rsA && rsB) {
        const ANG_SET = new Set([1, 4, 7, 10]);
        const venRSA = (rsA.planetasSR || []).find((p) => p.nome === "Vênus");
        const venRSB = (rsB.planetasSR || []).find((p) => p.nome === "Vênus");
        const r7RSA = (rsA.planetasSR || []).find((p) => p.nome === reg7A);
        const r7RSB = (rsB.planetasSR || []).find((p) => p.nome === reg7B);

        const ascSignA = rsA.ascSR?.signo || rsA.ascSigno || "";
        const ascSignB = rsB.ascSR?.signo || rsB.ascSigno || "";
        const destaquesRS = [];

        if (ascSignA && ascSignA === ascSignB) {
            const msg = `Mesmo Ascendente anual (${ascSignA}) na Revolução Solar vigente de ambos.`;
            rsSyncNotas.push(msg);
            destaquesRS.push({ tipo: "ASC_IGUAL", titulo: "Mesmo Ascendente Anual", detalhe: msg });
        }

        const venAngA = Boolean(venRSA && ANG_SET.has(Number(venRSA.casaSR)));
        const venAngB = Boolean(venRSB && ANG_SET.has(Number(venRSB.casaSR)));
        if (venAngA) rsSyncNotas.push(`Vênus angular (Casa ${venRSA.casaSR}) na Revolução Solar de ${mapaA.nome}.`);
        if (venAngB) rsSyncNotas.push(`Vênus angular (Casa ${venRSB.casaSR}) na Revolução Solar de ${mapaB.nome}.`);
        if (venAngA && venAngB) {
            destaquesRS.push({
                tipo: "VENUS_ANGULAR_DUPLA",
                titulo: "Vênus Angular Simultânea",
                detalhe: `Vênus está angular em ambos os mapas anuais (Casa ${venRSA.casaSR} em ${mapaA.nome} e Casa ${venRSB.casaSR} em ${mapaB.nome}).`
            });
        }

        const r7AngA = Boolean(r7RSA && ANG_SET.has(Number(r7RSA.casaSR)));
        const r7AngB = Boolean(r7RSB && ANG_SET.has(Number(r7RSB.casaSR)));
        if (r7AngA && r7AngB) {
            const msg = `Regentes da Casa 7 angulares simultaneamente: ${reg7A} (Casa ${r7RSA.casaSR} em ${mapaA.nome}) e ${reg7B} (Casa ${r7RSB.casaSR} em ${mapaB.nome}).`;
            rsSyncNotas.push(msg);
            destaquesRS.push({ tipo: "REG7_ANGULAR_DUPLO", titulo: "Regentes da Casa 7 Angulares", detalhe: msg });
        }

        const lotesRSA = rsA.lotesSR || rsA.partesSR || [];
        const lotesRSB = rsB.lotesSR || rsB.partesSR || [];
        for (const lA of lotesRSA) {
            if (typeof lA.lon !== "number") continue;
            for (const lB of lotesRSB) {
                if (typeof lB.lon !== "number") continue;
                const orb = angularDiff(lA.lon, lB.lon);
                if (orb <= 3.0) {
                    const msg = `${lA.nome} (RS ${mapaA.nome}) sobrepõe ${lB.nome} (RS ${mapaB.nome}) com orbe de ${orb.toFixed(2)}°.`;
                    destaquesRS.push({ tipo: "LOTE_RS_SOBREPOSTO", titulo: "Sobreposição de Lotes da RS", detalhe: msg });
                }
            }
        }

        revolucaoSolarComparada = {
            ano: rsA.ano || refDate.getUTCFullYear(),
            pessoaA: {
                nome: mapaA.nome,
                dataBR: rsA.dataBR || "",
                ascendente: rsA.ascSR?.formatado || ascSignA,
                ascSigno: ascSignA,
                venusCasaSR: venRSA?.casaSR || null,
                venusAngular: venAngA,
                regente7: reg7A,
                regente7CasaSR: r7RSA?.casaSR || null,
                regente7Angular: r7AngA
            },
            pessoaB: {
                nome: mapaB.nome,
                dataBR: rsB.dataBR || "",
                ascendente: rsB.ascSR?.formatado || ascSignB,
                ascSigno: ascSignB,
                venusCasaSR: venRSB?.casaSR || null,
                venusAngular: venAngB,
                regente7: reg7B,
                regente7CasaSR: r7RSB?.casaSR || null,
                regente7Angular: r7AngB
            },
            destaques: destaquesRS
        };
    }

    const bodyMap = { Sol: "Sun", Mercúrio: "Mercury", Vênus: "Venus", Marte: "Mars", Júpiter: "Jupiter", Saturno: "Saturn" };
    const baseY = refDate.getUTCFullYear(), baseM = refDate.getUTCMonth();
    const calendarioConvergencia = [];

    for (let mOff = 0; mOff < 12; mOff++) {
        const dtFirst = new Date(Date.UTC(baseY, baseM + mOff, 1, 12, 0, 0));
        const y = dtFirst.getUTCFullYear(), m = dtFirst.getUTCMonth();
        const daysInMonth = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
        const dtMid = new Date(Date.UTC(y, m, 15, 12, 0, 0));

        const pA = getProfectionInfo(mapaA, calcA, dtMid);
        const pB = getProfectionInfo(mapaB, calcB, dtMid);
        const scA = indA.radar12Meses[mOff]?.indiceGeral || 0;
        const scB = indB.radar12Meses[mOff]?.indiceGeral || 0;

        const baseSync = Math.round((scA + scB) * 0.35);
        let bonusMensal = 0;
        let bonusDiario = 0;
        const eventosEmComum = [];

        if (pA.profAnualCasa === pB.profAnualCasa && [1, 5, 7, 10, 11].includes(pA.profAnualCasa)) {
            bonusMensal += 15;
            eventosEmComum.push(`Sincronia Espelhada: ambos estão na Profecção Anual da Casa ${pA.profAnualCasa}!`);
        }
        if (pA.senhorAno === pB.senhorAno) {
            bonusMensal += 10;
            eventosEmComum.push(`Mesmo Comandante Temporal: ambos têm ${pA.senhorAno} como Senhor do Ano.`);
        }
        if (pA.regMensal === pB.regMensal) {
            bonusMensal += 8;
            eventosEmComum.push(`Sincronia Mensal: ambos têm ${pA.regMensal} como Senhor do Mês (${mapaA.nome}: ${pA.periodoMensalBR} · ${mapaB.nome}: ${pB.periodoMensalBR})!`);
        }

        const tmMid = Astronomy.MakeTime(dtMid);
        let sharedCount = 0;
        for (const [pNome, body] of [["Júpiter", "Jupiter"], ["Saturno", "Saturn"], ["Vênus", "Venus"], ["Marte", "Mars"]]) {
            const degTr = getPlanetLon(body, tmMid);
            const hA = ptsSensA.filter((x) => matchSensPoint(degTr, x, 2.0)).map((x) => x.nome);
            const hB = ptsSensB.filter((x) => matchSensPoint(degTr, x, 2.0)).map((x) => x.nome);
            if (hA.length && hB.length) {
                sharedCount += 1;
                if (sharedCount <= 3) {
                    bonusMensal += 5;
                    eventosEmComum.push(`Trânsito Compartilhado: ${pNome} ativa ${hA[0]} (${mapaA.nome}) e ${hB[0]} (${mapaB.nome}) no mesmo mês.`);
                }
            }
        }

        const lrA = findLunarReturnInMonth(calcA.planetas.Lua.lon, y, m, daysInMonth, mapaA.latitude, mapaA.longitude, mapaA.fusoHorario);
        const lrB = findLunarReturnInMonth(calcB.planetas.Lua.lon, y, m, daysInMonth, mapaB.latitude, mapaB.longitude, mapaB.fusoHorario);
        const checkLunarReturnCross = (lr, srcMapa, dstCalc, dstMapa) => {
            if (!lr || lr.ascLon === undefined) return;
            const dscLonDst = norm360(dstCalc?.angulos?.dsc?.lon ?? ((dstCalc?.angulos?.asc?.lon ?? 0) + 180));
            const ascLonDst = norm360(dstCalc?.angulos?.asc?.lon ?? 0);
            const venLonDst = dstCalc?.planetas?.Vênus?.lon;

            const targets = [
                { nome: "DSC (Casa 7)", lon: dscLonDst },
                ...(typeof venLonDst === "number" ? [{ nome: "Vênus", lon: venLonDst }] : []),
                { nome: "ASC (Casa 1)", lon: ascLonDst }
            ];
            for (const t of targets) {
                const orb = angularDiff(lr.ascLon, t.lon);
                if (orb <= 3.0) {
                    bonusMensal += 8;
                    eventosEmComum.push(`Revolução Lunar (${lr.dataBR} ${lr.horaBR}): ASC Lunar de ${srcMapa.nome} (${lr.ascFormatado}) cai sobre ${t.nome} de ${dstMapa.nome} (${orb.toFixed(1)}°).`);
                    break;
                }
            }
        };
        checkLunarReturnCross(lrA, mapaA, calcB, mapaB);
        checkLunarReturnCross(lrB, mapaB, calcA, mapaA);

        const nnTr = getMeanNorthNodeLonUtc(dtMid);
        const nsTr = norm360(nnTr + 180);
        for (const [nNome, nLon] of [["Nodo Norte", nnTr], ["Nodo Sul", nsTr]]) {
            const hitA = ptsSensA.find((pt) => /ASC|DSC|Vênus|Nodo|SAN/i.test(pt.nome) && angularDiff(nLon, pt.lon) <= 2.0);
            const hitB = ptsSensB.find((pt) => /ASC|DSC|Vênus|Nodo|SAN/i.test(pt.nome) && angularDiff(nLon, pt.lon) <= 2.0);
            if (hitA && hitB) {
                bonusMensal += 8;
                eventosEmComum.push(`Eixo Nodal (Al-Jawzahar): ${nNome} em trânsito ativa simultaneamente ${hitA.nome} (${mapaA.nome}) e ${hitB.nome} (${mapaB.nome}).`);
            }
        }

        const datasExatas = [];
        const seenKeys = new Set();
        const reg7ALon = calcA.planetas[reg7A].lon;
        const reg7BLon = calcB.planetas[reg7B].lon;

        for (let day = 1; day <= daysInMonth; day++) {
            const dt = new Date(Date.UTC(y, m, day, 12, 0, 0));
            const tm = Astronomy.MakeTime(dt);
            const dataBR = `${String(day).padStart(2, "0")}/${String(m + 1).padStart(2, "0")}/${y}`;

            for (const [tNome, body] of [["Vênus", "Venus"], ["Sol", "Sun"], ["Marte", "Mars"]]) {
                const tLon = getPlanetLon(body, tm);
                const hitA = ptsSensA.find((s) => matchSensPoint(tLon, s, 1.0));
                if (!hitA) continue;
                const hitB = ptsSensB.find((s) => matchSensPoint(tLon, s, 1.2));
                if (!hitB) continue;
                const k = `shared_${tNome}_${hitA.nome}_${hitB.nome}`;
                if (!seenKeys.has(k)) {
                    seenKeys.add(k);
                    bonusDiario = Math.min(25, bonusDiario + 5);
                    const acaoSync = tNome === "Vênus"
                        ? "favorecendo harmonia, conversas afetuosas e encontros"
                        : tNome === "Marte"
                            ? "elevando o magnetismo e a iniciativa direta (evite pressa)"
                            : "trazendo clareza, visibilidade e foco mútuo";
                    datasExatas.push({ dia: day, dataBR, tipo: "Trânsito Simultâneo", texto: `${tNome} toca ${hitA.nome} (${mapaA.nome}) e ${hitB.nome} (${mapaB.nome}) no mesmo dia, ${acaoSync}.` });
                }
            }

            const checkLordCross = (lordNome, srcNome, dstNome, dstPts) => {
                const body = bodyMap[lordNome];
                if (!body) return;
                const tLon = getPlanetLon(body, tm);
                const hit = dstPts.find((ds) => angularDiff(tLon, ds.lon) <= 1.0);
                if (hit) {
                    const k = `lord_${lordNome}_${hit.nome}`;
                    if (!seenKeys.has(k)) {
                        seenKeys.add(k);
                        bonusDiario = Math.min(25, bonusDiario + 5);
                        datasExatas.push({ dia: day, dataBR, tipo: "Senhor do Ano Cruzado", texto: `Senhor do Ano de ${srcNome} (${lordNome}) em conjunção exata a ${hit.nome} de ${dstNome} — ativa diretamente o regente anual de ${srcNome} sobre o mapa de ${dstNome}, abrindo oportunidade concreta de contato ou definição.` });
                    }
                }
            };
            checkLordCross(pA.senhorAno, mapaA.nome, mapaB.nome, ptsSensB);
            checkLordCross(pB.senhorAno, mapaB.nome, mapaA.nome, ptsSensA);

            const sLon = getPlanetLon("Sun", tm), mLon = getPlanetLon("Moon", tm);
            const elong = angularDiff(sLon, mLon);
            const isNew = elong <= 7.0, isFull = Math.abs(elong - 180) <= 7.0;
            if (isNew || isFull) {
                const nnDay = getMeanNorthNodeLonUtc(dt);
                const distNode = Math.min(angularDiff(mLon, nnDay), angularDiff(mLon, norm360(nnDay + 180)));
                const isEclipse = isNew ? distNode <= 16.5 : distNode <= 11.5;
                const lunNome = isEclipse
                    ? (isNew ? "Eclipse Solar" : "Eclipse Lunar")
                    : (isNew ? "Lua Nova" : "Lua Cheia");

                const matchLun = (pt) => {
                    if (!isEclipse) return angularDiff(mLon, pt.lon) <= 3.0 ? { tipo: "Conjunção" } : null;
                    const diff = angularDiff(mLon, pt.lon);
                    for (const [deg, nomeAsp] of [[0, "Conjunção"], [60, "Sextil"], [120, "Trígono"], [180, "Oposição"]]) {
                        if (Math.abs(diff - deg) <= 2.5) return { tipo: nomeAsp };
                    }
                    return null;
                };

                const hitObjA = ptsSensA.map((pt) => ({ pt, asp: matchLun(pt) })).find((x) => x.asp);
                const hitObjB = ptsSensB.map((pt) => ({ pt, asp: matchLun(pt) })).find((x) => x.asp);

                if (hitObjA && hitObjB) {
                    const k = `lun_dual_${lunNome}_${hitObjA.pt.nome}_${hitObjB.pt.nome}`;
                    if (!seenKeys.has(k)) {
                        seenKeys.add(k);
                        bonusDiario = Math.min(25, bonusDiario + (isEclipse ? 12 : 8));
                        datasExatas.push({
                            dia: day,
                            dataBR,
                            tipo: `${lunNome} Compartilhado`,
                            texto: `${lunNome} ativa simultaneamente ${hitObjA.pt.nome} (${mapaA.nome}, ${hitObjA.asp.tipo}) e ${hitObjB.pt.nome} (${mapaB.nome}, ${hitObjB.asp.tipo}).`
                        });
                    }
                } else if (hitObjA || hitObjB) {
                    const hit = hitObjA || hitObjB;
                    const dono = hitObjA ? mapaA.nome : mapaB.nome;
                    const k = `lun_${lunNome}_${hit.pt.nome}_${dono}`;
                    if (!seenKeys.has(k)) {
                        seenKeys.add(k);
                        bonusDiario = Math.min(25, bonusDiario + (isEclipse ? 7 : 4));
                        datasExatas.push({
                            dia: day,
                            dataBR,
                            tipo: lunNome,
                            texto: `${lunNome} forma ${hit.asp.tipo} com ${hit.pt.nome} (${dono}) em janela de convergência.`
                        });
                    }
                }
            }

            for (const [mNome, mBody, stepH] of [["Lua", "Moon", 6], ["Mercúrio", "Mercury", 24]]) {
                const stepMs = stepH * 3600000;
                const lPrev = getPlanetLon(mBody, Astronomy.MakeTime(new Date(dt.getTime() - stepMs)));
                const lNow = getPlanetLon(mBody, tm);
                const lNext = getPlanetLon(mBody, Astronomy.MakeTime(new Date(dt.getTime() + stepMs)));
                const sepA = checkAspectSimple(lPrev, reg7ALon, 2.0) && !checkAspectSimple(lNext, reg7ALon, 1.5);
                const appB = checkAspectSimple(lNow, reg7BLon, 1.5) || checkAspectSimple(lNext, reg7BLon, 1.5);
                const sepB = checkAspectSimple(lPrev, reg7BLon, 2.0) && !checkAspectSimple(lNext, reg7BLon, 1.5);
                const appA = checkAspectSimple(lNow, reg7ALon, 1.5) || checkAspectSimple(lNext, reg7ALon, 1.5);

                if ((sepA && appB) || (sepB && appA)) {
                    const k = `transl_${mNome}_${m}_${Math.floor(day / 4)}`;
                    if (!seenKeys.has(k)) {
                        seenKeys.add(k);
                        bonusDiario = Math.min(25, bonusDiario + 6);
                        const dirTxt = sepA && appB
                            ? `de ${reg7A} (${mapaA.nome}) para ${reg7B} (${mapaB.nome})`
                            : `de ${reg7B} (${mapaB.nome}) para ${reg7A} (${mapaA.nome})`;
                        datasExatas.push({
                            dia: day,
                            dataBR,
                            tipo: "Gatilho Mensageiro",
                            texto: `${mNome} em trânsito translada luz ${dirTxt} (janela de ${stepH}h), favorecendo mensagens, reaproximação ou contato direto entre o par.`
                        });
                    }
                }
            }
        }

        const finalSyncScore = Math.min(100, baseSync + Math.min(25, bonusMensal) + bonusDiario);
        const bilateral = (scA >= 45 && scB >= 45) || finalSyncScore >= 70;
        const parcial = !bilateral && ((scA >= 45 && scB >= 25) || (scB >= 45 && scA >= 25) || eventosEmComum.length > 0);
        const statusTiming = bilateral ? "Alta Sincronia Temporal" : parcial ? "Sincronia Parcial" : (scA >= 45 || scB >= 45) ? `Unilateral (${scA >= scB ? mapaA.nome : mapaB.nome})` : "Ritmo moderado";
        const notaSincronia = bilateral ? REL_DICT.sinastria_temporal_sincronia.convergencia_alta : parcial ? REL_DICT.sinastria_temporal_sincronia.convergencia_media : REL_DICT.sinastria_temporal_sincronia.convergencia_unilateral;
        const profeccoesDiarias = calcDailyProfectionsInMonth(mapaA, calcA, mapaB, calcB, y, m, daysInMonth, lotsA, lotsB);

        calendarioConvergencia.push({
            chave: `${y}-${String(m + 1).padStart(2, "0")}`,
            rotuloCurto: `${MESES_SHORT[m]}/${String(y).slice(2)}`,
            rotuloCompleto: `${MESES_FULL[m]} de ${y}`,
            syncScore: finalSyncScore,
            statusTiming,
            notaSincronia,
            eventosEmComum,
            profA: `${pA.age}a · C.${pA.profAnualCasa} anual / C.${pA.profMensalCasa} mensal (${pA.regMensal} · ${pA.periodoMensalBR} · ${scA}%)`,
            profB: `${pB.age}a · C.${pB.profAnualCasa} anual / C.${pB.profMensalCasa} mensal (${pB.regMensal} · ${pB.periodoMensalBR} · ${scB}%)`,
            revLunarA: lrA ? `${lrA.dataBR} às ${lrA.horaBR} · ASC ${lrA.ascFormatado}` : null,
            revLunarB: lrB ? `${lrB.dataBR} às ${lrB.horaBR} · ASC ${lrB.ascFormatado}` : null,
            datasExatas: datasExatas.sort((a, b) => a.dia - b.dia).slice(0, 10),
            profeccoesDiarias
        });
    }

    const melhorLabel = scoreTotal >= 75 ? "Vínculo Tradicional Muito Forte" : scoreTotal >= 55 ? "Boa Afinidade e Potencial de Parceria" : "Afinidade Moderada — Pede Ajuste de Ritmo";

    const totalConjExatas = conjExatas.length;
    const totalMesmoSigno = lotesMesmoSigno.length;
    const densTxt = bonusDensidade > 0 ? `, densidade de ressonâncias (+${bonusDensidade} pts)` : "";
    const ajusteTxt = ajusteMalefico > 0 ? ` e ajuste suave de −${ajusteMalefico} pts por ponto de atenção` : "";
    const resumoPar = `Teste de Vínculo (${mapaA.nome} × ${mapaB.nome}): O índice de ${scoreTotal}% (${melhorLabel}) resulta da soma entre o eixo 1–7 e luminares (${ptsAxis} pts), conjunções exatas de ângulos/planetas e Lotes/Dodecatemórias (${ptsLotes} pts — ${totalConjExatas} ${totalConjExatas === 1 ? "conjunção exata de mesmo grau" : "conjunções exatas de mesmo grau"} e ${totalMesmoSigno} ${totalMesmoSigno === 1 ? "par de lotes no mesmo signo" : "pares de lotes no mesmo signo"}), diálogo dos significadores afetivos e Regentes C7 (${ptsVenus} pts), recepção (${ptsRec} pts), seita/temperamento (${ptsTemp} pts)${densTxt}${ajusteTxt}.`;

    const safeRun = (label, fn, fallback) => {
        try {
            return fn();
        } catch (err) {
            console.error(`[Teste de Vínculo · ${label}]`, err.message);
            return fallback;
        }
    };

    const contatosHistoricos = safeRun("contatosHistoricos", () => calcHistoricalInterChartContacts(calcA, mapaA, calcB, mapaB, lotsA, lotsB, reg7A, reg7B, sanA, sanB, ressonanciaEstrutural), []);
    const estrelasCompartilhadas = safeRun("estrelasCompartilhadas", () => findSharedFixedStars(calcA, mapaA, calcB, mapaB), []);
    const distribuicoesSync = safeRun("distribuicoesSync", () => calcDistributionSync(calcA, mapaA, calcB, mapaB, refDate), null);
    const deceniosSync = safeRun("deceniosSync", () => calcDecennialsSync(calcA, mapaA, reg7A, calcB, mapaB, reg7B, refDate), null);
    const ingressoAries = safeRun("ingressoAries", () => calcAriesIngressSync(calcA, mapaA, calcB, mapaB, lotsA, lotsB, sanA, sanB, refDate), null);
    const sobreposicoesOcultas = safeRun("sobreposicoesOcultas", () => detectHiddenOverlaps(calcA, mapaA, lotsA, calcB, mapaB, lotsB), []);
    const direcoesRomanceComparativo = safeRun("direcoesRomanceComparativo", () => compareRomanceTimeDirections(indA.direcoesRomance, indB.direcoesRomance, calcA, mapaA, calcB, mapaB, refDate), null);

    const melhoresMesesSync = [...calendarioConvergencia].sort((a, b) => b.syncScore - a.syncScore).slice(0, 3);
    const sinteseSinastriaUnificada = `Na leitura integrada do Teste de Vínculo (${mapaA.nome} × ${mapaB.nome}), a estrutura natal aponta ${scoreTotal}% (${melhorLabel}), sustentada por ${testemunhos.length} testemunhos clássicos e ${ressonanciaEstrutural.totalRessonancias} ressonâncias diretas entre ângulos, pontos e lotes. Nos próximos 12 meses, os picos mais altos de convergência bilateral ocorrem em ${melhoresMesesSync.map((m) => `${m.rotuloCompleto} (${m.syncScore}%)`).join(", ")}.`;

    return {
        mapaA: { id: mapaA.id, nome: mapaA.nome, temperamento: tempA, seita: calcA.seita },
        mapaB: { id: mapaB.id, nome: mapaB.nome, temperamento: tempB, seita: calcB.seita },
        sizigias: { a: sanA, b: sanB },
        sinteseSinastriaUnificada,
        termometro: { score: scoreTotal, classificacao: melhorLabel, mesmaSeita, temperamentoNota: tempComp, testemunhos, pilares: { eixo: ptsAxis, lotes: ptsLotes, afetivos: ptsVenus, recepcao: ptsRec, temperamento: ptsTemp, bonusDensidade, ajusteMalefico } },
        ressonanciaEstrutural,
        sobreposicoesOcultas,
        contatosHistoricos,
        estrelasCompartilhadas,
        distribuicoesSync,
        deceniosSync,
        ingressoAries,
        direcoesRomanceA: indA.direcoesRomance,
        direcoesRomanceB: indB.direcoesRomance,
        direcoesRomanceComparativo,
        sincroniaRevolucaoSolar: rsSyncNotas,
        revolucaoSolarComparada,
        notaGatilhoDiario: REL_DICT.sinastria_temporal_sincronia.gatilho_diario_transito,
        calendarioConvergencia,
        pilaresClassicos4: generateTraditionalSynastryReport(calcA, mapaA, calcB, mapaB, lotsA, lotsB),
        introducaoSinastria: {
            metodo: REL_DICT.introducao_sinastria.metodo,
            criterioRessonancia: REL_DICT.introducao_sinastria.criterio_ressonancia,
            resumoPar
        }
    };
}

/* ==========================================================================
   SINASTRIA TRADICIONAL PELOS 4 PILARES CLÁSSICOS (AL-BĪRŪNĪ §492 / ABŪ MAʿSHAR)
   ========================================================================== */
const SYNASTRY_MOIETIES = {
    Sol: 7.5, Lua: 6.0, Saturno: 4.5, Júpiter: 4.5, Marte: 4.0, Vênus: 3.5, Mercúrio: 3.5
};

const SYNASTRY_ASPECT_ANGLES = [
    { name: "Conjunção", angle: 0, symbol: "☌", harmony: "forte" },
    { name: "Sextil", angle: 60, symbol: "⚹", harmony: "harmônico" },
    { name: "Quadratura", angle: 90, symbol: "□", harmony: "tenso" },
    { name: "Trígono", angle: 120, symbol: "△", harmony: "harmônico" },
    { name: "Oposição", angle: 180, symbol: "☍", harmony: "polarizado" }
];

function checkClassicalSynastryAspect(planetA, lonA, planetB, lonB, isPointB = false) {
    const signA = Math.floor(norm360(lonA) / 30);
    const signB = Math.floor(norm360(lonB) / 30);
    const signDiff = Math.abs(signA - signB);
    const wholeSignDist = signDiff > 6 ? 12 - signDiff : signDiff;
    const expectedSignDist = { 0: 0, 60: 2, 90: 3, 120: 4, 180: 6 };

    const diff = angularDiff(lonA, lonB);
    const maxOrb = isPointB
        ? (SYNASTRY_MOIETIES[planetA] || 3.5)
        : ((SYNASTRY_MOIETIES[planetA] || 3.5) + (SYNASTRY_MOIETIES[planetB] || 3.5));

    for (const asp of SYNASTRY_ASPECT_ANGLES) {
        const orb = Math.abs(diff - asp.angle);
        if (wholeSignDist === expectedSignDist[asp.angle] && orb <= maxOrb) {
            return {
                hasAspect: true,
                aspectName: asp.name,
                symbol: asp.symbol,
                harmony: asp.harmony,
                orb: Number(orb.toFixed(2)),
                isPartile: orb <= 1.0
            };
        }
    }
    return { hasAspect: false };
}

function generateTraditionalSynastryReport(calcA, mapaA, calcB, mapaB, lotsA = [], lotsB = []) {
    const nameA = mapaA?.nome || "Mapa A";
    const nameB = mapaB?.nome || "Mapa B";
    const tempA = calcA.temperamento?.principal || "Equilibrado";
    const tempB = calcB.temperamento?.principal || "Equilibrado";
    const rulerA = SIGNS[Math.floor(norm360(calcA.angulos.asc.lon) / 30)].regente;
    const rulerB = SIGNS[Math.floor(norm360(calcB.angulos.asc.lon) / 30)].regente;

    // Pilar 1: Temperamento & Regentes dos Ascendentes
    const tempText = tempA === tempB
        ? `Ambos possuem temperamento ${tempA}, gerando sintonia natural de ritmo biológico e estilo de comunicação.`
        : `${nameA} (${tempA}) e ${nameB} (${tempB}) combinam ritmos complementares que pedem ajuste consciente na rotina.`;
    const aspRulers = checkClassicalSynastryAspect(rulerA, calcA.planetas[rulerA].lon, rulerB, calcB.planetas[rulerB].lon);
    const rulerText = aspRulers.hasAspect
        ? `Os regentes dos Ascendentes — ${rulerA} (${nameA}) e ${rulerB} (${nameB}) — formam ${aspRulers.aspectName} (${aspRulers.orb}°), alinhando direção de vida e cooperação prática.`
        : `Os regentes dos Ascendentes (${rulerA} e ${rulerB}) não formam aspecto ptolomaico direto, conectando-se por outros pilares da sinastria.`;

    // Pilar 2: Aliança das Luminares (Sol & Lua)
    const lumPairs = [
        ["Sol", calcA, nameA, "Lua", calcB, nameB],
        ["Lua", calcA, nameA, "Sol", calcB, nameB],
        ["Lua", calcA, nameA, "Lua", calcB, nameB],
        ["Sol", calcA, nameA, "Sol", calcB, nameB]
    ];
    const lumNotes = [];
    for (const [p1, c1, n1, p2, c2, n2] of lumPairs) {
        const asp = checkClassicalSynastryAspect(p1, c1.planetas[p1].lon, p2, c2.planetas[p2].lon);
        if (asp.hasAspect) {
            lumNotes.push(`${p1} (${n1}) ${asp.symbol} ${p2} (${n2}) — ${asp.aspectName} (${asp.orb}°${asp.isPartile ? " · Partil" : ""})`);
        }
    }

    // Pilar 3: Significadores Afetivos (Vênus, Marte, Sol, Júpiter)
    const affPairs = [
        ["Vênus", "Marte"], ["Marte", "Vênus"], ["Vênus", "Sol"],
        ["Sol", "Vênus"], ["Vênus", "Júpiter"], ["Júpiter", "Vênus"]
    ];
    const affNotes = [];
    for (const [p1, p2] of affPairs) {
        const asp = checkClassicalSynastryAspect(p1, calcA.planetas[p1].lon, p2, calcB.planetas[p2].lon);
        if (asp.hasAspect) {
            affNotes.push(`${p1} (${nameA}) ${asp.symbol} ${p2} (${nameB}) — ${asp.aspectName} (${asp.orb}°${asp.isPartile ? " · Partil" : ""})`);
        }
    }

    // Pilar 4: Cruzamento de Partes Árabes (orbe estrito <= 3.0°)
    const lotNotes = [];
    const beneficsAndLights = ["Sol", "Lua", "Vênus", "Júpiter"];
    for (const lot of (lotsA || []).slice(0, 6)) {
        for (const pB of beneficsAndLights) {
            const asp = checkClassicalSynastryAspect(pB, calcB.planetas[pB].lon, lot.nome, lot.lon, true);
            if (asp.hasAspect && asp.orb <= 3.0 && ["Conjunção", "Sextil", "Trígono"].includes(asp.aspectName)) {
                lotNotes.push(`${pB} (${nameB}) ${asp.symbol} ${lot.nome} (${nameA}) — ${asp.aspectName} (${asp.orb}°)`);
            }
        }
    }

    const _san = (s) => {
        try {
            const { sanitizeAstroText } = require("./texts");
            return typeof sanitizeAstroText === "function" ? sanitizeAstroText(s) : String(s || "");
        } catch (_) {
            return String(s || "");
        }
    };

    return [
        { pilar: "1. Temperamento e Regentes dos Ascendentes", resumo: _san(`${tempText} ${rulerText}`) },
        { pilar: "2. Aliança das Luminares (Sol & Lua)", resumo: _san(lumNotes.length ? lumNotes.join(" · ") : "Sem aspecto ptolomaico estreito entre os luminares.") },
        { pilar: "3. Química Afetiva e Significadores", resumo: _san(affNotes.length ? affNotes.join(" · ") : "Significadores afetivos operam de forma discreta, dependendo dos ciclos temporais.") },
        { pilar: "4. Cruzamento de Partes Árabes (≤ 3°)", resumo: _san(lotNotes.length ? lotNotes.join(" · ") : "Sem conjunção ou aspecto harmônico estrito (≤ 3°) aos Lotes principais.") }
    ];
}

module.exports = {
    calculateIndividualRelationships,
    calculateSynastryAndSynchrony,
    checkClassicalSynastryAspect,
    generateTraditionalSynastryReport
};