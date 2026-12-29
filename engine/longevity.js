function sanitizeTextSafe(text) {
    if (!text) return "";
    try {
        const { sanitizeAstroText } = require("./texts");
        return typeof sanitizeAstroText === "function" ? sanitizeAstroText(text) : String(text);
    } catch (_) {
        return String(text);
    }
}

const Astronomy = require("astronomy-engine");
const { norm360, getPlanetLon } = require("./ephemeris");
const { SIGNS, decomposeLon, getDignityRulersAt, calcAlcabitiusCusps, getHouseAlcabitius } = require("./traditional");
const { angularDiff } = require("./today");
const { DICIONARIOS_PEGASUS, getDictEntry } = require("./dicionarios-modulos");

const VIT_DICT = DICIONARIOS_PEGASUS.aba_vitalidade;

const OBLIQUITY_DEG = 23.4392911;
const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;
const NAIBOD_KEY = 0.98564733; // 0° 59' 08.33" = 1 ano solar

const HYLEGIACAL_HOUSES = [1, 10, 11, 7, 9];
const ANGULAR_HOUSES = [1, 4, 7, 10];
const CADENT_HOUSES = [3, 6, 9, 12];

const PLANET_MOIETY = {
    Sol: 7.5, Lua: 6.0, Saturno: 4.5, Júpiter: 4.5, Marte: 4.0, Vênus: 3.5, Mercúrio: 3.5
};

const PTOLEMAIC_ASPECTS = [
    { nome: "Conjunção", glyph: "☌", deg: 0, tipo: "conj" },
    { nome: "Sextil", glyph: "∗", deg: 60, tipo: "harm" },
    { nome: "Quadratura", glyph: "□", deg: 90, tipo: "tens" },
    { nome: "Trígono", glyph: "△", deg: 120, tipo: "harm" },
    { nome: "Oposição", glyph: "☍", deg: 180, tipo: "tens" }
];

const ALCOCODEN_YEARS = {
    Saturno: { menor: 30, medio: 43.5, maior: 57 },
    Júpiter: { menor: 12, medio: 45.5, maior: 79 },
    Marte: { menor: 15, medio: 40.5, maior: 66 },
    Sol: { menor: 19, medio: 69.5, maior: 120 },
    Vênus: { menor: 8, medio: 45, maior: 82 },
    Mercúrio: { menor: 20, medio: 48, maior: 76 },
    Lua: { menor: 25, medio: 66.5, maior: 108 }
};

const ANATOMIA_SIGNOS = {
    Áries: "Cabeça, olhos, sistema nervoso central e energia inflamatória",
    Touro: "Pescoço, garganta, tireoide, região cervical e metabolismo",
    Gêmeos: "Ombros, braços, mãos, pulmões, vias respiratórias e sistema nervoso periférico",
    Câncer: "Estômago, sistema digestivo, peito, fluidos corporais e sistema linfático",
    Leão: "Coração, sistema cardiovascular, coluna dorsal e calor vital",
    Virgem: "Intestinos, assimilação nutricional, baço e rotina metabólica",
    Libra: "Rins, região lombar, equilíbrio hídrico e sistema endócrino",
    Escorpião: "Sistema excretor, órgãos reprodutores, imunidade e processos regenerativos",
    Sagitário: "Fígado, quadris, coxas, nervo ciático e circulação arterial",
    Capricórnio: "Ossos, articulações, joelhos, dentes, pele e estrutura esquelética",
    Aquário: "Circulação venosa, tornozelos, panturrilhas e oxigenação",
    Peixes: "Pés, sistema linfático, retenção de líquidos e sensibilidade imunológica"
};

const MESES_SHORT = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
const MESES_FULL = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

function signedAngleDiff(a, b) {
    return ((a - b + 540) % 360) - 180;
}

function getAspectBetween(lonA, lonB, planetAName, planetBName = null) {
    const moiety = planetBName
        ? (PLANET_MOIETY[planetAName] || 4) + (PLANET_MOIETY[planetBName] || 4)
        : (PLANET_MOIETY[planetAName] || 4) + 3.0;

    const diff = angularDiff(lonA, lonB);
    let best = null;
    for (const asp of PTOLEMAIC_ASPECTS) {
        const orb = Math.abs(diff - asp.deg);
        if (orb <= moiety) {
            if (!best || orb < best.orb) {
                best = { ...asp, orb: Number(orb.toFixed(2)), moiety };
            }
        }
    }
    return best;
}

function scorePlanetAtDegree(planetName, targetLon, isDiurnal) {
    const r = getDignityRulersAt(targetLon, isDiurnal);
    let pts = 0;
    const dignidades = [];
    if (r.domicilio === planetName) { pts += 5; dignidades.push("Domicílio (+5)"); }
    if (r.exaltacao === planetName) { pts += 4; dignidades.push("Exaltação (+4)"); }
    if (r.triplicidade === planetName) { pts += 3; dignidades.push("Triplicidade (+3)"); }
    if (r.termo === planetName) { pts += 2; dignidades.push("Termo Egípcio (+2)"); }
    if (r.face === planetName) { pts += 1; dignidades.push("Face Caldeia (+1)"); }
    return { pts, dignidades };
}

function isPlanetDebilitated(p) {
    const d = (p.dignidades || []).join(" ");
    return d.includes("Exílio") || d.includes("Queda");
}

function isPlanetDignified(p) {
    const d = (p.dignidades || []).join(" ");
    return d.includes("Domicílio") || d.includes("Exaltação") || d.includes("Triplicidade");
}

function isCombustStrict(p, sunLon) {
    if (!p || p.nome === "Sol") return false;
    const dist = angularDiff(p.lon, sunLon);
    return dist > (17 / 60) && dist <= 8.5;
}

function isOrientalToSun(p, sunLon) {
    if (!p || p.nome === "Sol") return false;
    const d = norm360(sunLon - p.lon);
    return d > 0 && d < 180;
}

function hasMutualReception(p1, p2, isDiurnal) {
    if (!p1 || !p2) return false;
    const r1 = getDignityRulersAt(p1.lon, isDiurnal);
    const r2 = getDignityRulersAt(p2.lon, isDiurnal);
    const p1InP2 = r1.domicilio === p2.nome || r1.exaltacao === p2.nome;
    const p2InP1 = r2.domicilio === p1.nome || r2.exaltacao === p1.nome;
    return p1InP2 && p2InP1;
}

function isApplyingAspect(pFaster, pSlower, aspDeg) {
    if (!pFaster || !pSlower) return false;
    const speedRank = { Lua: 13.2, Mercúrio: 1.4, Vênus: 1.2, Sol: 1.0, Marte: 0.5, Júpiter: 0.08, Saturno: 0.03 };
    const dtDay = 0.05;
    const v1 = Number.isFinite(pFaster.speed)
        ? pFaster.speed * dtDay
        : (speedRank[pFaster.nome] || 0.5) * (pFaster.retrograde ? -1 : 1) * dtDay;
    const v2 = Number.isFinite(pSlower.speed)
        ? pSlower.speed * dtDay
        : (speedRank[pSlower.nome] || 0.5) * (pSlower.retrograde ? -1 : 1) * dtDay;
    const orbNow = Math.abs(angularDiff(pFaster.lon, pSlower.lon) - aspDeg);
    const orbNext = Math.abs(angularDiff(norm360(pFaster.lon + v1), norm360(pSlower.lon + v2)) - aspDeg);
    return orbNext < orbNow;
}

function calcFirdariaByAge(idade, seita) {
    const seqDiurna = [["Sol", 10], ["Vênus", 8], ["Mercúrio", 13], ["Lua", 9], ["Saturno", 11], ["Júpiter", 12], ["Marte", 7], ["Nodo Norte", 3], ["Nodo Sul", 2]];
    const seqNoturna = [["Lua", 9], ["Saturno", 11], ["Júpiter", 12], ["Marte", 7], ["Sol", 10], ["Vênus", 8], ["Mercúrio", 13], ["Nodo Norte", 3], ["Nodo Sul", 2]];
    const ordem = ["Sol", "Vênus", "Mercúrio", "Lua", "Saturno", "Júpiter", "Marte"];
    const seq = seita === "Diurna" ? seqDiurna : seqNoturna;
    const ciclo = (idade + 0.5) % 75.0;
    let acum = 0.0;
    for (const [pMaior, dur] of seq) {
        if (ciclo >= acum && ciclo < acum + dur) {
            if (pMaior.startsWith("Nodo")) return { maior: pMaior, sub: pMaior };
            const idxIni = ordem.indexOf(pMaior);
            const subIdx = Math.min(6, Math.floor((ciclo - acum) / (dur / 7.0)));
            return { maior: pMaior, sub: ordem[(idxIni + subIdx) % 7] };
        }
        acum += dur;
    }
    return { maior: "Sol", sub: "Sol" };
}

/* ==========================================================================
   BLOCO 1: CÁLCULO DO HYLEG (HILĀJ)
   ========================================================================== */
function calcHyleg(calculo, mapa = null) {
    const isDiurnal = (calculo.seita || "Diurna") === "Diurna";
    const ascSignIdx = calculo.angulos.asc.signIndex;
    const fortuna = calculo.partes?.[0] || decomposeLon(calculo.angulos.asc.lon);
    const san = calculo.sizigiaPrenatal || { type: "Lua Nova", lon: calculo.planetas.Lua.lon, formatado: calculo.planetas.Lua.formatado };
    const isLuaNova = String(san.type || "").toLowerCase().includes("nova") || String(san.type || "").toLowerCase().includes("conjun");

    const alcCusps = calcAlcabitiusCusps(calculo.angulos.asc.lon, calculo.angulos.mc.lon, mapa?.latitude || 0);
    const houseSIOf = (lon) => ((Math.floor(norm360(lon) / 30) - ascSignIdx + 12) % 12) + 1;
    const houseAlcOf = (lon) => getHouseAlcabitius(lon, alcCusps, true);

    const solAlc = houseAlcOf(calculo.planetas.Sol.lon);
    const luaAlc = houseAlcOf(calculo.planetas.Lua.lon);
    const fortAlc = houseAlcOf(fortuna.lon);
    const sanAlc = houseAlcOf(san.lon);

    const candSol = { id: "Sol", dictKey: "Sol", nome: "Sol", lon: calculo.planetas.Sol.lon, formatado: calculo.planetas.Sol.formatado, house: calculo.planetas.Sol.houseAlcabitius || solAlc.casaEfetiva, houseSI: calculo.planetas.Sol.house, regra5g: solAlc.promovidaPor5Graus, isPlanet: true };
    const candLua = { id: "Lua", dictKey: "Lua", nome: "Lua", lon: calculo.planetas.Lua.lon, formatado: calculo.planetas.Lua.formatado, house: calculo.planetas.Lua.houseAlcabitius || luaAlc.casaEfetiva, houseSI: calculo.planetas.Lua.house, regra5g: luaAlc.promovidaPor5Graus, isPlanet: true };
    const candAsc = { id: "Ascendente", dictKey: "Ascendente", nome: "Ascendente", lon: calculo.angulos.asc.lon, formatado: calculo.angulos.asc.formatado, house: 1, houseSI: 1, regra5g: false, isPlanet: false };
    const candFort = { id: "Fortuna", dictKey: "Lote_Fortuna", nome: "Lote da Fortuna", lon: fortuna.lon, formatado: fortuna.formatado, house: fortAlc.casaEfetiva, houseSI: houseSIOf(fortuna.lon), regra5g: fortAlc.promovidaPor5Graus, isPlanet: false };
    const candSan = { id: "SAN", dictKey: "SAN", nome: `Lunação Pré-Natal (${san.type || "SAN"})`, lon: san.lon, formatado: san.formatado || decomposeLon(san.lon).formatado, house: sanAlc.casaEfetiva, houseSI: houseSIOf(san.lon), regra5g: sanAlc.promovidaPor5Graus, isPlanet: false };

    const ordem = isDiurnal
        ? (isLuaNova ? [candSol, candLua, candAsc, candFort, candSan] : [candSol, candLua, candFort, candAsc, candSan])
        : (isLuaNova ? [candLua, candSol, candAsc, candFort, candSan] : [candLua, candSol, candFort, candAsc, candSan]);

    const planetasList = Object.values(calculo.planetas);
    const auditoria = [];
    let eleito = null;

    for (const cand of ordem) {
        const emCasaHilegiaca = HYLEGIACAL_HOUSES.includes(cand.house);
        const testemunhos = [];

        for (const p of planetasList) {
            const dig = scorePlanetAtDegree(p.nome, cand.lon, isDiurnal);
            if (dig.pts <= 0) continue;

            if (cand.isPlanet && p.nome === cand.nome) {
                if (dig.dignidades.some((d) => d.startsWith("Domicílio") || d.startsWith("Exaltação"))) {
                    testemunhos.push({
                        planeta: p.nome,
                        aspecto: "No próprio signo",
                        glyph: "★",
                        orb: 0,
                        pts: dig.pts,
                        dignidades: dig.dignidades,
                        house: p.house
                    });
                }
                continue;
            }

            const asp = getAspectBetween(p.lon, cand.lon, p.nome, cand.isPlanet ? cand.nome : null);
            if (asp) {
                testemunhos.push({
                    planeta: p.nome,
                    aspecto: asp.nome,
                    glyph: asp.glyph,
                    orb: asp.orb,
                    pts: dig.pts,
                    dignidades: dig.dignidades,
                    house: p.house
                });
            }
        }

        testemunhos.sort((a, b) => b.pts - a.pts || a.orb - b.orb);
        const distLuaSol = cand.id === "Lua" ? angularDiff(cand.lon, calculo.planetas.Sol.lon) : 99;
        const luaCombusta = cand.id === "Lua" && distLuaSol > (17 / 60) && distLuaSol <= 12.0;
        const candSignIdx = Math.floor(norm360(cand.lon) / 30);
        const solFeminino79 = isDiurnal && cand.id === "Sol" && [7, 9].includes(cand.house) && (candSignIdx % 2 === 1);
        const aprovado = emCasaHilegiaca && !luaCombusta && !solFeminino79 && testemunhos.length > 0;

        const notaCasaAlc = `Casa ${cand.house} Alcabitius${cand.regra5g ? " [regra dos 5°]" : ""}${cand.houseSI && cand.houseSI !== cand.house ? ` (C.${cand.houseSI} SI)` : ""}`;
        auditoria.push({
            candidato: cand.nome,
            posicao: cand.formatado,
            casa: cand.house,
            casaSI: cand.houseSI || cand.house,
            emCasaHilegiaca,
            testemunhos,
            aprovado,
            motivo: !emCasaHilegiaca
                ? `${notaCasaAlc} não é hilegíaca (exige Casas 1, 10, 11, 7 ou 9 em Alcabitius).`
                : luaCombusta
                    ? `Lua combusta (${distLuaSol.toFixed(1)}° do Sol) — na regra clássica de Bonatti e ʿUmar al-Ṭabarī, luminares combustos não podem ser eleitos Hyleg.`
                    : solFeminino79
                        ? `Sol em ${notaCasaAlc} em signo feminino (${SIGNS[candSignIdx].nome}) — pela regra de Bonatti e ʿUmar al-Ṭabarī, o Sol diurno nas Casas 7 ou 9 exige signo masculino para ser eleito Hyleg.`
                        : !testemunhos.length
                            ? `Em ${notaCasaAlc}, mas nenhum planeta com dignidade essencial neste grau forma aspecto ptolomaico.`
                            : `Em ${notaCasaAlc}; validado por ${testemunhos[0].planeta} (${testemunhos[0].aspecto}, orbe ${testemunhos[0].orb}°) com ${testemunhos[0].dignidades.join(", ")}.`
        });

        if (aprovado && !eleito) {
            eleito = {
                ...cand,
                posicao: cand.formatado,
                casa: cand.house,
                signIndex: Math.floor(norm360(cand.lon) / 30),
                signo: SIGNS[Math.floor(norm360(cand.lon) / 30)].nome,
                validadorPrincipal: testemunhos[0],
                todosTestemunhos: testemunhos,
                interpretacao: getDictEntry(VIT_DICT.hyleg, cand.dictKey, "")
            };
        }
    }

    const hylegDivisor = eleito
        ? getDignityRulersAt(eleito.lon, isDiurnal).termo
        : null;
    const aprovadosCount = auditoria.filter((a) => a.aprovado).length;

    return {
        encontrado: Boolean(eleito),
        seita: isDiurnal ? "Diurna" : "Noturna",
        sanTipo: isLuaNova ? "Conjunção (Lua Nova)" : "Oposição (Lua Cheia)",
        regraSol79: "Exige signo masculino em mapas diurnos (Bonatti / ʿUmar al-Ṭabarī)",
        divisorTermoHyleg: hylegDivisor,
        aprovadosCount,
        totalCandidatos: auditoria.length,
        eleito,
        auditoria,
        mensagemFallback: eleito ? null : VIT_DICT.hyleg.Sem_Hyleg
    };
}

/* ==========================================================================
   BLOCO 2: CÁLCULO DO ALCOCODEN (KADKHUDĀH) E RESERVA VITAL
   ========================================================================== */
function calcAlcocoden(calculo, hylegRes) {
    if (!hylegRes?.encontrado || !hylegRes.eleito) {
        return { encontrado: false, mensagem: VIT_DICT.hyleg.Sem_Hyleg };
    }

    const isDiurnal = (calculo.seita || "Diurna") === "Diurna";
    const hyleg = hylegRes.eleito;
    const sunLon = calculo.planetas.Sol.lon;
    const planetasList = Object.values(calculo.planetas);

    const candidatos = [];
    for (const p of planetasList) {
        const dig = scorePlanetAtDegree(p.nome, hyleg.lon, isDiurnal);
        if (dig.pts <= 0) continue;

        let asp = null;
        if (hyleg.isPlanet && p.nome === hyleg.nome) {
            asp = { nome: "Próprio grau", glyph: "★", orb: 0 };
        } else {
            asp = getAspectBetween(p.lon, hyleg.lon, p.nome, hyleg.isPlanet ? hyleg.nome : null);
        }
        if (!asp) continue;

        const pHouseAlc = p.houseAlcabitius || p.house;
        const angRank = ANGULAR_HOUSES.includes(pHouseAlc) ? 3 : CADENT_HOUSES.includes(pHouseAlc) ? 1 : 2;
        candidatos.push({
            planeta: p.nome,
            posicao: p.formatado,
            house: pHouseAlc,
            houseSI: p.house,
            pts: dig.pts,
            dignidadesNoHyleg: dig.dignidades,
            aspecto: asp.nome,
            glyph: asp.glyph,
            orb: asp.orb,
            angRank,
            planetObj: p
        });
    }

    if (!candidatos.length) {
        return { encontrado: false, mensagem: "Nenhum planeta com dignidade essencial no grau do Hyleg o enxerga por aspecto ptolomaico." };
    }

    candidatos.sort((a, b) => b.pts - a.pts || a.orb - b.orb || b.angRank - a.angRank);
    const vencedor = candidatos[0];
    const alcP = vencedor.planetObj;
    const tab = ALCOCODEN_YEARS[alcP.nome];

    const alcHouse = alcP.houseAlcabitius || alcP.house;
    const tag5Alc = alcP.promovidaPor5Graus ? " [5°]" : "";
    const isAngular = ANGULAR_HOUSES.includes(alcHouse);
    const isCadent = CADENT_HOUSES.includes(alcHouse);
    const inDom = (alcP.dignidades || []).some((d) => d.startsWith("Domicílio"));
    const inDomOrExalt = inDom || (alcP.dignidades || []).some((d) => d.startsWith("Exaltação"));
    const isDeb = isPlanetDebilitated(alcP);
    const isComb = isCombustStrict(alcP, sunLon);

    let colunaBase = "medio", colunaLabel = "Anos Médios", anosBase = tab.medio;
    let motivoColuna = `Posição sucedente (Casa ${alcHouse} Alcabitius${tag5Alc}) ou peregrina sem debilidades severas.`;

    if (isCadent || alcP.retrograde || isComb || isDeb) {
        colunaBase = "menor"; colunaLabel = "Anos Menores"; anosBase = tab.menor;
        const razoes = [];
        if (isCadent) razoes.push(`Casa ${alcHouse} Alcabitius${tag5Alc} (cadente)`);
        if (alcP.retrograde) razoes.push("retrógrado");
        if (isComb) razoes.push("combusto (< 8°30' do Sol)");
        if (isDeb) razoes.push("em Exílio ou Queda");
        motivoColuna = `Condição restritiva: ${razoes.join(", ")}.`;
    } else if (isAngular && inDomOrExalt) {
        colunaBase = "maior"; colunaLabel = "Anos Maiores"; anosBase = tab.maior;
        motivoColuna = `Alcocoden angular em Alcabitius (Casa ${alcHouse}${tag5Alc}) e em Domicílio ou Exaltação.`;
    } else if (alcHouse === 8 && inDom) {
        colunaBase = "medio_maior"; colunaLabel = "Interpolação Médios–Maiores";
        anosBase = Number(((tab.medio + tab.maior) / 2).toFixed(1));
        motivoColuna = `Alcocoden em Domicílio na Casa 8 Alcabitius${tag5Alc} (sucedente): interpolação ponderada entre Anos Médios e Maiores.`;
    }

    let anosTotal = anosBase;
    const modificadores = [];

    for (const benNome of ["Júpiter", "Vênus"]) {
        if (benNome === alcP.nome) continue;
        const benP = calculo.planetas[benNome];
        const asp = getAspectBetween(benP.lon, alcP.lon, benNome, alcP.nome);
        if (!asp || !["Conjunção", "Sextil", "Trígono"].includes(asp.nome)) continue;
        if (asp.orb > 1.5 && !isApplyingAspect(benP, alcP, asp.deg) && !isApplyingAspect(alcP, benP, asp.deg)) continue;

        const benBom = isPlanetDignified(benP) && !benP.retrograde && !isPlanetDebilitated(benP);
        const menoresBen = ALCOCODEN_YEARS[benNome].menor;
        if (benBom) {
            anosTotal += menoresBen;
            modificadores.push({ tipo: "adicao", fator: `${benNome} ${asp.glyph} ${asp.nome} (${asp.orb}°) dignificado e direto`, deltaAnos: menoresBen, rotulo: `+${menoresBen} anos` });
        } else {
            const deltaY = Number((menoresBen / 12).toFixed(2));
            anosTotal += deltaY;
            modificadores.push({ tipo: "adicao", fator: `${benNome} ${asp.glyph} ${asp.nome} (${asp.orb}°) peregrino/moderado`, deltaAnos: deltaY, rotulo: `+${menoresBen} meses (+${deltaY} anos)` });
        }
    }

    for (const malNome of ["Saturno", "Marte"]) {
        if (malNome === alcP.nome) continue;
        const malP = calculo.planetas[malNome];
        const asp = getAspectBetween(malP.lon, alcP.lon, malNome, alcP.nome);
        if (!asp || !["Conjunção", "Quadratura", "Oposição"].includes(asp.nome)) continue;
        if (hasMutualReception(malP, alcP, isDiurnal)) {
            modificadores.push({ tipo: "neutro", fator: `${malNome} ${asp.glyph} ${asp.nome} (${asp.orb}°) mitigado por Recepção Mútua`, deltaAnos: 0, rotulo: "Mitigado" });
            continue;
        }
        const emSeita = (isDiurnal && malNome === "Saturno") || (!isDiurnal && malNome === "Marte");
        const malModerado = isPlanetDignified(malP) || emSeita;
        const menoresMal = ALCOCODEN_YEARS[malNome].menor;
        if (malModerado) {
            const deltaY = Number((menoresMal / 12).toFixed(2));
            anosTotal -= deltaY;
            modificadores.push({ tipo: "subtracao", fator: `${malNome} ${asp.glyph} ${asp.nome} (${asp.orb}°) moderado por dignidade/seita`, deltaAnos: -deltaY, rotulo: `−${menoresMal} meses (−${deltaY} anos)` });
        } else {
            anosTotal -= menoresMal;
            modificadores.push({ tipo: "subtracao", fator: `${malNome} ${asp.glyph} ${asp.nome} (${asp.orb}°) fora de seita`, deltaAnos: -menoresMal, rotulo: `−${menoresMal} anos` });
        }
    }

    const isSuperior = ["Saturno", "Júpiter", "Marte"].includes(alcP.nome);
    const isInferior = ["Vênus", "Mercúrio"].includes(alcP.nome);
    const oriental = isOrientalToSun(alcP, sunLon);
    if ((isSuperior && oriental) || (isInferior && !oriental)) {
        anosTotal += 2.0;
        modificadores.push({ tipo: "adicao", fator: `${alcP.nome} ${isSuperior ? "Oriental ao Sol (superior)" : "Ocidental ao Sol (inferior)"}`, deltaAnos: 2.0, rotulo: "+2 anos (Fase solar)" });
    }

    anosTotal = Number(Math.max(12, Math.min(115, anosTotal)).toFixed(1));
    const faixaKey = anosTotal >= 70 ? "alta" : anosTotal >= 50 ? "media" : "moderada";
    const alcDict = getDictEntry(VIT_DICT.alcocoden_planetas, alcP.nome, { papel: "", cuidado: "" });

    const deltaModificadores = Number((anosTotal - anosBase).toFixed(2));
    const divisorAtual = getDignityRulersAt(alcP.lon, isDiurnal).termo;
    const recepcaoComHyleg = hyleg.isPlanet
        ? hasMutualReception(alcP, calculo.planetas[hyleg.nome], isDiurnal)
        : false;
    const auditoriaResumo = {
        criteriosDesempate: "1º dignidade no Hyleg (pts) · 2º orbe · 3º angularidade Alcabitius",
        divisorTermoAtual: divisorAtual,
        recepcaoMutuaComHyleg: recepcaoComHyleg,
        deltaModificadores,
        totalModificadores: modificadores.length
    };

    return {
        encontrado: true,
        planeta: alcP.nome,
        posicao: alcP.formatado,
        casa: alcHouse,
        casaSI: alcP.house,
        dignidadesNoHyleg: vencedor.dignidadesNoHyleg,
        pontosNoHyleg: vencedor.pts,
        aspectoAoHyleg: `${vencedor.aspecto} (${vencedor.orb}°)`,
        tabelaPlaneta: tab,
        colunaBase,
        colunaLabel,
        motivoColuna: `${motivoColuna} ${alcDict.papel} Cuidado: ${alcDict.cuidado}`,
        anosBase,
        modificadores,
        anosReservaVital: anosTotal,
        auditoriaResumo,
        faixaMin: Math.max(10, Math.round(anosTotal - 10)),
        faixaMax: Math.round(anosTotal + 5),
        faixaClassificacao: VIT_DICT.alcocoden_faixas[faixaKey],
        rankingCandidatos: candidatos.map(({ planetObj, ...rest }) => rest)
    };
}

/* ==========================================================================
   DIREÇÕES PRIMÁRIAS DO HYLEG (PLÁCIDO · CHAVE DE NAIBOD) + INTERCEPÇÃO BENÉFICA
   ========================================================================== */
function eclipticToEquatorial(lonDeg) {
    const lam = norm360(lonDeg) * DEG2RAD;
    const eps = OBLIQUITY_DEG * DEG2RAD;
    const ra = norm360(Math.atan2(Math.sin(lam) * Math.cos(eps), Math.cos(lam)) * RAD2DEG);
    const dec = Math.asin(Math.max(-1, Math.min(1, Math.sin(lam) * Math.sin(eps)))) * RAD2DEG;
    return { ra, dec };
}

function directLonByOA(startLon, arcDeg, latDeg = 0) {
    const phi = Math.max(-62, Math.min(62, Number(latDeg) || 0)) * DEG2RAD;
    const getOA = (lon) => {
        const { ra, dec } = eclipticToEquatorial(lon);
        const ad = Math.asin(Math.max(-0.98, Math.min(0.98, Math.tan(phi) * Math.tan(dec * DEG2RAD)))) * RAD2DEG;
        return norm360(ra - ad);
    };
    const targetOA = norm360(getOA(startLon) + arcDeg);
    let lon = targetOA;
    for (let i = 0; i < 14; i++) {
        const err = signedAngleDiff(targetOA, getOA(lon));
        if (Math.abs(err) < 0.0005) break;
        lon = norm360(lon + err * 0.7);
    }
    return lon;
}

function placidusArcs(sigLon, promLon, ramc, latDeg) {
    const phi = Math.max(-62, Math.min(62, Number(latDeg) || 0)) * DEG2RAD;
    const eqS = eclipticToEquatorial(sigLon);
    const eqP = eclipticToEquatorial(promLon);

    const adOf = (decDeg) => {
        const x = Math.tan(phi) * Math.tan(decDeg * DEG2RAD);
        return Math.asin(Math.max(-0.98, Math.min(0.98, x))) * RAD2DEG;
    };

    const adS = adOf(eqS.dec), adP = adOf(eqP.dec);
    const dsaS = 90 + adS, nsaS = 90 - adS;
    const dsaP = 90 + adP, nsaP = 90 - adP;
    const raic = norm360(ramc + 180);

    const mdMcS = signedAngleDiff(eqS.ra, ramc);
    const isAbove = Math.abs(mdMcS) <= dsaS + 0.01;

    let arcDirect, arcConverse;
    if (isAbove) {
        const rS = mdMcS / Math.max(10, dsaS);
        const mdMcP = signedAngleDiff(eqP.ra, ramc);
        arcDirect = mdMcP - rS * dsaP;
        const rP = mdMcP / Math.max(10, dsaP);
        arcConverse = mdMcS - rP * dsaS;
    } else {
        const mdIcS = signedAngleDiff(eqS.ra, raic);
        const rS = mdIcS / Math.max(10, nsaS);
        const mdIcP = signedAngleDiff(eqP.ra, raic);
        arcDirect = mdIcP - rS * nsaP;
        const rP = mdIcP / Math.max(10, nsaP);
        arcConverse = mdIcS - rP * nsaS;
    }

    return { arcDirect, arcConverse };
}

function calcHylegPrimaryDirections(calculo, mapa, hylegRes, alcocoden, anaretaInicial, lotesFinais = []) {
    const sigLon = hylegRes?.encontrado ? hylegRes.eleito.lon : calculo.angulos.asc.lon;
    const sigNome = hylegRes?.encontrado ? hylegRes.eleito.nome : "Ascendente (fallback)";
    const ramc = eclipticToEquatorial(calculo.angulos.mc.lon).ra;
    const lat = Number(mapa.latitude) || 0;
    const birthYear = Number(String(mapa.dataNascimento).slice(0, 4)) || 2000;

    const ascSignIdx = calculo.angulos.asc.signIndex;
    const reg8Nome = SIGNS[(ascSignIdx + 7) % 12].regente;
    const alcNome = alcocoden?.encontrado ? alcocoden.planeta : null;

    const maleficosAlvo = new Set(["Saturno", "Marte", reg8Nome]);
    if (anaretaInicial?.planeta && calculo.planetas[anaretaInicial.planeta]) {
        maleficosAlvo.add(anaretaInicial.planeta);
    }

    const protetoresAlvo = new Set(["Júpiter", "Vênus"]);
    if (alcNome) protetoresAlvo.add(alcNome);

    const eventos = [];
    const pushEventsFor = (pNome, pLon, aspectsDegs, natureza) => {
        for (const asp of aspectsDegs) {
            const offsets = asp.deg === 0 || asp.deg === 180 ? [asp.deg] : [asp.deg, 360 - asp.deg];
            for (const off of offsets) {
                const targetLon = norm360(pLon + off);
                const { arcDirect, arcConverse } = placidusArcs(sigLon, targetLon, ramc, lat);
                for (const [sentido, rawArc] of [["Direta", arcDirect], ["Conversa", arcConverse]]) {
                    if (!Number.isFinite(rawArc)) continue;
                    const arc = norm360(rawArc);
                    if (arc > 1.0 && arc <= 95) {
                        const idade = Number((arc / NAIBOD_KEY).toFixed(1));
                        if (idade >= 1 && idade <= 95) {
                            eventos.push({
                                significador: sigNome,
                                promissor: pNome,
                                aspecto: asp.nome,
                                glyph: asp.glyph,
                                sentido,
                                natureza,
                                arco: Number(arc.toFixed(2)),
                                idade,
                                anoAprox: Math.round(birthYear + idade)
                            });
                        }
                    }
                }
            }
        }
    };

    for (const malNome of maleficosAlvo) {
        const p = calculo.planetas[malNome];
        if (!p) continue;
        pushEventsFor(malNome, p.lon, [
            { nome: "Conjunção", glyph: "☌", deg: 0 },
            { nome: "Quadratura", glyph: "□", deg: 90 },
            { nome: "Oposição", glyph: "☍", deg: 180 }
        ], "malefico");
    }

    for (const benNome of protetoresAlvo) {
        const p = calculo.planetas[benNome];
        if (!p) continue;
        pushEventsFor(benNome, p.lon, [
            { nome: "Conjunção", glyph: "☌", deg: 0 },
            { nome: "Sextil", glyph: "∗", deg: 60 },
            { nome: "Trígono", glyph: "△", deg: 120 }
        ], "benefico");
    }

    // Direções Primárias do Hyleg até Pars Mortis e Pars Anaretae (Bloco 3)
    for (const lot of (lotesFinais || [])) {
        if (lot.lon === undefined) continue;
        if (!/Pars Mortis|Pars Anaretae/i.test(lot.nome)) continue;
        pushEventsFor(lot.nome, lot.lon, [
            { nome: "Conjunção", glyph: "☌", deg: 0 },
            { nome: "Quadratura", glyph: "□", deg: 90 },
            { nome: "Oposição", glyph: "☍", deg: 180 }
        ], "malefico");
    }

    eventos.sort((a, b) => a.idade - b.idade);
    const limpos = [];
    for (const ev of eventos) {
        if (!limpos.some((x) => x.promissor === ev.promissor && x.aspecto === ev.aspecto && x.sentido === ev.sentido && Math.abs(x.idade - ev.idade) < 1.2)) {
            limpos.push(ev);
        }
    }

    const faixaBase = alcocoden?.encontrado ? alcocoden.anosReservaVital : null;
    const beneficos = limpos.filter((e) => e.natureza === "benefico");

    return limpos.map((ev) => {
        if (ev.natureza === "benefico") {
            return {
                ...ev,
                interceptadoPorBenefico: false,
                mitigadoPor: null,
                classificacao: ev.promissor === alcNome ? "Suporte do Alcocoden / Regeneração" : "Suporte Benéfico / Recuperação Vital",
                notaDidatica: VIT_DICT.direcoes_primarias_status.interceptado_por_benefico,
                critico: false
            };
        }

        // Intercepção benéfica: Júpiter, Vênus ou Alcocoden num raio de ±2.5 anos
        const protetores = beneficos.filter((b) => Math.abs(b.idade - ev.idade) <= 2.5);
        const protetor = protetores[0] || null;
        const dentroDaFaixa = faixaBase !== null && Math.abs(ev.idade - faixaBase) <= 6.0;

        let classificacao = "Teste de Saúde / Crise Superável";
        let notaDidatica = VIT_DICT.direcoes_primarias_status.antes_limite_alcocoden;
        let critico = false;

        if (dentroDaFaixa) {
            classificacao = protetor
                ? `Marco de Maturidade Avançada suavizado por ${protetor.promissor}`
                : "Marco de Maturidade Avançada (Faixa da Reserva Vital)";
            notaDidatica = protetor
                ? VIT_DICT.direcoes_primarias_status.interceptado_por_benefico
                : VIT_DICT.direcoes_primarias_status.faixa_maturidade_avancada;
            critico = true;
        } else if (protetor) {
            classificacao = `Teste Superável amortecido por ${protetor.promissor}`;
            notaDidatica = VIT_DICT.direcoes_primarias_status.interceptado_por_benefico;
        }

        return {
            ...ev,
            interceptadoPorBenefico: Boolean(protetor),
            mitigadoPor: protetor ? `${protetor.promissor} (${protetor.aspecto} aos ${protetor.idade}a)` : null,
            classificacao,
            notaDidatica,
            critico
        };
    });
}

/* ==========================================================================
   BLOCO 3: ANARETA (QĀṬIʿ), LOTES FINAIS E CASA 4 / CASA 8
   ========================================================================== */
function calcAnaretaAndFinalLots(calculo, hylegRes, alcocoden, direcoesPre, mapa = null) {
    const isDiurnal = (calculo.seita || "Diurna") === "Diurna";
    const ascLon = calculo.angulos.asc.lon;
    const ascSignIdx = calculo.angulos.asc.signIndex;
    const regAscNome = SIGNS[ascSignIdx].regente;
    const regAscLon = calculo.planetas[regAscNome].lon;

    const c8SignIdx = (ascSignIdx + 7) % 12;
    const c4SignIdx = (ascSignIdx + 3) % 12;
    const c8Sign = SIGNS[c8SignIdx], c4Sign = SIGNS[c4SignIdx];
    const reg8 = calculo.planetas[c8Sign.regente], reg4 = calculo.planetas[c4Sign.regente];
    const ocup8 = Object.values(calculo.planetas).filter((p) => p.house === 8);
    const ocup4 = Object.values(calculo.planetas).filter((p) => p.house === 4);

    let anareta = null;
    const hylegLon = hylegRes?.encontrado ? hylegRes.eleito.lon : ascLon;
    const hylegNome = hylegRes?.encontrado ? hylegRes.eleito.nome : "Ascendente";
    const alcNome = alcocoden?.encontrado ? alcocoden.planeta : null;
    const ordemMal = isDiurnal ? ["Marte", "Saturno"] : ["Saturno", "Marte"];

    for (const mNome of ordemMal) {
        if (mNome === alcNome) continue;
        const mP = calculo.planetas[mNome];
        const asp = getAspectBetween(mP.lon, hylegLon, mNome, hylegRes?.eleito?.isPlanet ? hylegNome : null);
        if (asp && ["Conjunção", "Quadratura", "Oposição"].includes(asp.nome)) {
            anareta = {
                planeta: mNome, posicao: mP.formatado, signo: mP.signo, elemento: SIGNS[mP.signIndex].elemento, casa: mP.house,
                criterio: "Candidato 1 — Maléfico em aspecto tenso ao Hyleg",
                detalhe: `${mNome} (${mNome === ordemMal[0] ? "maléfico contrário à seita" : "maléfico da seita"}) forma ${asp.nome.toLowerCase()} (${asp.orb}°) ao ${hylegNome}.`
            };
            break;
        }
    }

    if (!anareta) {
        for (const p8 of [reg8, ...ocup8].filter(Boolean)) {
            if (p8.nome === alcNome) continue;
            const asp = getAspectBetween(p8.lon, hylegLon, p8.nome, hylegRes?.eleito?.isPlanet ? hylegNome : null);
            if (asp && ["Conjunção", "Quadratura", "Oposição"].includes(asp.nome)) {
                anareta = {
                    planeta: p8.nome, posicao: p8.formatado, signo: p8.signo, elemento: SIGNS[p8.signIndex].elemento, casa: p8.house,
                    criterio: "Candidato 2 — Significador da Casa 8 em aspecto tenso ao Hyleg",
                    detalhe: `${p8.nome} (${p8.nome === reg8.nome ? "Regente da Casa 8" : "Ocupante da Casa 8"}) forma ${asp.nome.toLowerCase()} (${asp.orb}°) ao ${hylegNome}.`
                };
                break;
            }
        }
    }

    if (!anareta) {
        const malFora = calculo.planetas[ordemMal[0]];
        const refP = malFora.nome !== alcNome ? malFora : reg8;
        anareta = {
            planeta: refP.nome, posicao: refP.formatado, signo: refP.signo, elemento: SIGNS[refP.signIndex].elemento, casa: refP.house,
            criterio: "Candidato 3 — Maléfico contrário à seita / Referência estrutural",
            detalhe: `${refP.nome} atua como principal ponto de vigilância preventiva para crises agudas ou desgastes físicos.`
        };
    }

    anareta.orientacaoPreventiva = getDictEntry(VIT_DICT.anareta_orientacao_preventiva, anareta.planeta, "Manter acompanhamento preventivo regular e hábitos equilibrados.");

    const houseOf = (lon) => ((Math.floor(norm360(lon) / 30) - ascSignIdx + 12) % 12) + 1;
    const makeLot = (nome, arabe, lon, formula, significado) => {
        const pos = decomposeLon(lon);
        const reg = SIGNS[pos.signIndex].regente;
        return {
            nome, arabe, formula, lon: pos.lon, signIndex: pos.signIndex, formatado: pos.formatado, signo: pos.signo,
            casa: houseOf(pos.lon), regente: reg, regenteCasa: calculo.planetas[reg]?.house || 1, significado
        };
    };

    const alcCuspsB3 = calcAlcabitiusCusps(ascLon, calculo.angulos.mc.lon, mapa?.latitude || 0);
    const cusp8Lon = norm360(alcCuspsB3?.[7] ?? (ascLon + 210));
    const fortunaLon = calculo.partes?.[0]?.lon ?? ascLon;
    const sanLon = calculo.sizigiaPrenatal?.lon ?? calculo.planetas.Lua.lon;
    const regSanNome = SIGNS[Math.floor(norm360(sanLon) / 30)].regente;
    const regSanLon = calculo.planetas[regSanNome]?.lon ?? calculo.planetas.Lua.lon;

    const parsMortisLon = norm360(calculo.planetas.Saturno.lon + cusp8Lon - calculo.planetas.Lua.lon);
    const parsMortisSign = SIGNS[Math.floor(parsMortisLon / 30)].nome;
    const parsAnaretaeLon = isDiurnal ? norm360(ascLon + calculo.planetas.Lua.lon - regAscLon) : norm360(ascLon + regAscLon - calculo.planetas.Lua.lon);
    const parsNemesisLon = isDiurnal ? norm360(ascLon + fortunaLon - calculo.planetas.Saturno.lon) : norm360(ascLon + calculo.planetas.Saturno.lon - fortunaLon);
    const anosCriticosLon = norm360(ascLon + regSanLon - calculo.planetas.Saturno.lon);

    const lotesFinais = [
        makeLot("Lote da Morte (Pars Mortis)", "Sahm al-Mawt", parsMortisLon, "Saturno + Cúspide da Casa 8 (Alcabitius) − Lua (sem inversão)", getDictEntry(VIT_DICT.lote_morte_por_signo, parsMortisSign, "")),
        makeLot("Lote do Destruidor (Pars Anaretae)", "Sahm al-Qāṭiʿ", parsAnaretaeLon, isDiurnal ? "ASC + Lua − Regente do ASC" : "ASC + Regente do ASC − Lua", "Aponta pontos de vulnerabilidade física e testes de vitalidade."),
        makeLot("Lote de Nêmesis", "Sahm al-Qiṣāṣ", parsNemesisLon, isDiurnal ? "ASC + Fortuna − Saturno" : "ASC + Saturno − Fortuna", "Declínio físico gradual e provações estruturais que cobram cautela."),
        makeLot("Lote dos Anos Críticos", "Sahm al-Sinīn al-Ḥarija", anosCriticosLon, `ASC + Regente da SAN (${regSanNome}) − Saturno`, "Identifica anos de maior exigência física nas profecções e trânsitos.")
    ];

    const analiseCasa8 = {
        signo: c8Sign.nome, elemento: c8Sign.elemento, regente: reg8.nome, regentePosicao: `${reg8.formatado} (Casa ${reg8.house})`, ocupantes: ocup8.map((p) => p.nome),
        leitura: `A Casa 8 em ${c8Sign.nome} (${c8Sign.elemento}), governada por ${reg8.nome} na Casa ${reg8.house}${ocup8.length ? ` e ocupada por ${ocup8.map((p) => p.nome).join(" e ")}` : ""}, descreve o perfil das crises agudas de saúde e procedimentos reparadores. ${getDictEntry(VIT_DICT.anareta_orientacao_preventiva, reg8.nome, "")}`
    };

    const analiseCasa4 = {
        signo: c4Sign.nome, regente: reg4.nome, regentePosicao: `${reg4.formatado} (Casa ${reg4.house})`, ocupantes: ocup4.map((p) => p.nome),
        leitura: `${getDictEntry(VIT_DICT.casa_4_desfecho_e_velhice, c4Sign.nome, "")} Regida por ${reg4.nome} na Casa ${reg4.house}${ocup4.length ? ` com ${ocup4.map((p) => p.nome).join(" e ")}` : ""}, conecta a serenidade da velhice e o legado familiar aos cuidados construídos ao longo da vida.`
    };

    if (anareta && !anareta.origem) {
        anareta.origem = anareta.criterio || "Principal agente de desgaste orgânico (al-Qāṭiʿ)";
    }
    return { anareta, lotesFinais, analiseCasa8, analiseCasa4 };
}

/* ==========================================================================
   BLOCO 5: HISTÓRICO BIOGRÁFICO DA SAÚDE (0 A 90 ANOS) + ANOS CLIMATÉRICOS
   ========================================================================== */

const VALENS_ZR_YEARS = [15, 8, 20, 25, 19, 20, 8, 15, 12, 27, 30, 12];
// Livro III, cap. 15K/12P: ciclo de anos críticos pelo signo do Lote da Fortuna (Áries..Peixes)
const VALENS_FORTUNA_CRITICAL_CYCLE = [9, 22, 20, 25, 12, 8, 30, 15, 12, 8, 30, 15];
// Livro II, cap. 36K: anatomia a partir do Lote da Fortuna (1º ao 12º signo)
const VALENS_FORTUNA_ANATOMY = [
    "Peito e tronco superior",
    "Flancos e costelas",
    "Abdômen e digestão",
    "Virilha e região pélvica",
    "Órgãos reprodutores",
    "Coxas e musculatura superior das pernas",
    "Joelhos e articulações de sustentação",
    "Panturrilhas e circulação periférica",
    "Pés e extremidades",
    "Cabeça e sistema nervoso central",
    "Rosto, pescoço e garganta",
    "Braços, ombros e sistema respiratório"
];

function fmtValensDateBR(ms) {
    const dt = new Date(ms);
    if (Number.isNaN(dt.getTime())) return "—";
    return `${String(dt.getUTCDate()).padStart(2, "0")}/${String(dt.getUTCMonth() + 1).padStart(2, "0")}/${dt.getUTCFullYear()}`;
}

function getFortunaLonForValens(calculo) {
    const fort = (calculo.partes || []).find((p) => String(p.nome || "").toLowerCase().includes("fortuna"));
    if (fort && typeof fort.lon === "number") return norm360(fort.lon);
    const ascLon = norm360(calculo.angulos.asc.lon);
    const isDiurnal = (calculo.seita || "Diurna") === "Diurna";
    return isDiurnal
        ? norm360(ascLon + calculo.planetas.Lua.lon - calculo.planetas.Sol.lon)
        : norm360(ascLon + calculo.planetas.Sol.lon - calculo.planetas.Lua.lon);
}

/**
 * Confirmação Helenística (Vettius Valens — Antologia, Livros II, III e IV):
 * 1) Diagnóstico de Seita & Fortuna Corporal (Lote da Fortuna como Ascendente do Corpo + 8º signo da Fortuna)
 * 2) Liberação Zodiacal da Fortuna (L1/L2) para constituição corporal, vigor e períodos de cuidado
 * 3) Anos Críticos de Valens (ciclo do signo da Fortuna + aspectos de maléficos à Fortuna)
 */
function calcValensVitalityConfirmation(calculo, mapa, refDate = new Date()) {
    const isDiurnal = (calculo.seita || "Diurna") === "Diurna";
    const ascSignIdx = calculo.angulos.asc.signIndex;
    const fortLon = getFortunaLonForValens(calculo);
    const fortPos = decomposeLon(fortLon);
    const fortSignIdx = fortPos.signIndex;
    const fortHouse = ((fortSignIdx - ascSignIdx + 12) % 12) + 1;
    const dispFortNome = SIGNS[fortSignIdx].regente;
    const dispFortP = calculo.planetas[dispFortNome];

    const oitavoFortIdx = (fortSignIdx + 7) % 12;
    const oitavoFortSigno = SIGNS[oitavoFortIdx].nome;
    const oitavoFortReg = SIGNS[oitavoFortIdx].regente;

    const luminarSeitaNome = isDiurnal ? "Sol" : "Lua";
    const luminarSeitaP = calculo.planetas[luminarSeitaNome];
    const maleficoEmSeita = isDiurnal ? "Saturno" : "Marte";
    const maleficoForaSeita = isDiurnal ? "Marte" : "Saturno";
    const malForaP = calculo.planetas[maleficoForaSeita];
    const malEmP = calculo.planetas[maleficoEmSeita];

    const distMalForaFort = (malForaP.signIndex - fortSignIdx + 12) % 12;
    const anatomiaMalFora = VALENS_FORTUNA_ANATOMY[distMalForaFort] || "eixo orgânico sensível";

    const diagnosticoSeitaFortuna = {
        seita: calculo.seita,
        luminarSeita: {
            planeta: luminarSeitaNome,
            posicao: luminarSeitaP.formatado,
            casa: luminarSeitaP.house,
            dignidades: (luminarSeitaP.dignidades || []).join(", ") || "Peregrino"
        },
        fortunaCorporal: {
            posicao: fortPos.formatado,
            signo: fortPos.signo,
            casa: fortHouse,
            dispositor: dispFortNome,
            dispositorPos: dispFortP?.formatado || "—",
            dispositorCasa: dispFortP?.house || 1,
            dispositorDignidade: (dispFortP?.dignidades || []).join(", ") || "Peregrino"
        },
        oitavoDaFortuna: {
            signo: oitavoFortSigno,
            regente: oitavoFortReg
        },
        maleficoEmSeita: {
            planeta: maleficoEmSeita,
            posicao: malEmP.formatado,
            casa: malEmP.house
        },
        maleficoForaSeita: {
            planeta: maleficoForaSeita,
            posicao: malForaP.formatado,
            casa: malForaP.house,
            distanciaFortuna: distMalForaFort + 1,
            anatomiaValens: anatomiaMalFora
        },
        resumo: `Na leitura helenística de Vettius Valens (Seita ${calculo.seita}), o lastro vital parte do luminar de seita (${luminarSeitaNome} na Casa ${luminarSeitaP.house}) e do Lote da Fortuna em ${fortPos.formatado} (Casa ${fortHouse}, dispositor ${dispFortNome} na Casa ${dispFortP?.house || 1}). O maléfico em seita (${maleficoEmSeita}, C.${malEmP.house}) atua de forma mais contida, enquanto o maléfico fora de seita (${maleficoForaSeita}, C.${malForaP.house} — ${distMalForaFort + 1}º signo a partir da Fortuna) aponta atenção preventiva prioritária para ${anatomiaMalFora.toLowerCase()}. O 8º signo a partir da Fortuna cai em ${oitavoFortSigno} (regido por ${oitavoFortReg}), reforçando o eixo de renovação e vigilância orgânica.`
    };

    // 2) Liberação Zodiacal da Fortuna (Livro IV, cap. 4 e 8)
    const [bY = 1995, bM = 1, bD = 1] = String(mapa.dataNascimento || "1995-01-01").split("-").map(Number);
    const birthMs = Date.UTC(bY, bM - 1, bD, 12, 0, 0);
    const refMs = refDate.getTime();
    const DAY_MS = 86400000;

    const benSignSet = new Set([calculo.planetas.Júpiter.signIndex, calculo.planetas.Vênus.signIndex]);
    const malForaIdx = malForaP.signIndex;

    const l1List = [];
    let curMs = birthMs;
    let sIdx = fortSignIdx;
    for (let i = 0; i < 12; i++) {
        const yrs = VALENS_ZR_YEARS[sIdx];
        const durMs = yrs * 360 * DAY_MS;
        const endMs = curMs + durMs;
        const distFort = (sIdx - fortSignIdx + 12) % 12;
        const isPico = [0, 3, 6, 9].includes(distFort);
        const isVigilancia = sIdx === malForaIdx || sIdx === oitavoFortIdx;
        const isSuporte = benSignSet.has(sIdx);
        l1List.push({
            signIndex: sIdx,
            signo: SIGNS[sIdx].nome,
            regente: SIGNS[sIdx].regente,
            anos: yrs,
            startMs: curMs,
            endMs,
            inicioBR: fmtValensDateBR(curMs),
            fimBR: fmtValensDateBR(endMs),
            isPico,
            isVigilancia,
            isSuporte,
            ativo: refMs >= curMs && refMs < endMs
        });
        curMs = endMs;
        sIdx = (sIdx + 1) % 12;
        if ((endMs - birthMs) / (365.25 * DAY_MS) > 95) break;
    }

    const l1Ativo = l1List.find((x) => x.ativo) || l1List[0];
    const l2Lista = [];
    if (l1Ativo) {
        let cur2 = l1Ativo.startMs;
        let s2 = l1Ativo.signIndex;
        for (let step = 0; step < 24; step++) {
            const isLB = step === 12;
            if (isLB) s2 = (s2 + 6) % 12;
            const yrs2 = VALENS_ZR_YEARS[s2];
            const dur2 = yrs2 * 30 * DAY_MS;
            const end2 = Math.min(l1Ativo.endMs, cur2 + dur2);
            const distFort = (s2 - fortSignIdx + 12) % 12;
            const isPico = [0, 3, 6, 9].includes(distFort);
            const isVigilancia = s2 === malForaIdx || s2 === oitavoFortIdx;
            const isSuporte = benSignSet.has(s2);
            const status = isVigilancia
                ? "⚠ Vigilância Corporal"
                : isSuporte
                    ? "🛡 Suporte / Recuperação"
                    : isPico
                        ? "★ Alta Atividade Vital"
                        : "Fluxo Regular";
            const significadoCorporal = isVigilancia
                ? `Subcapítulo em ${SIGNS[s2].nome} (regido por ${SIGNS[s2].regente}): ativa o signo do maléfico fora de seita ou o 8º signo a partir da Fortuna, sinalizando fase de maior vulnerabilidade física, desgaste orgânico ou necessidade de exames e cautela redobrada.${isLB ? " O Afrouxamento do Vínculo (LB) marca uma virada brusca na dinâmica corporal." : ""}`
                : isSuporte
                    ? `Subcapítulo em ${SIGNS[s2].nome} (regido por ${SIGNS[s2].regente}): signo ocupado por benéfico natal (Júpiter/Vênus), favorecendo recuperação orgânica, boa resposta a tratamentos, alívio de sintomas e fortalecimento vital.${isLB ? " O Afrouxamento do Vínculo (LB) redireciona o ciclo para um novo patamar de equilíbrio." : ""}`
                    : isPico
                        ? `Subcapítulo em ${SIGNS[s2].nome} (regido por ${SIGNS[s2].regente}): signo angular a partir do Lote da Fortuna (1º, 4º, 7º ou 10º), elevando a intensidade física e o ritmo corporal; bom para ação e vigor, exigindo apenas atenção contra excessos.${isLB ? " O Afrouxamento do Vínculo (LB) introduz mudança relevante de ritmo." : ""}`
                        : `Subcapítulo em ${SIGNS[s2].nome} (regido por ${SIGNS[s2].regente}): fluxo corporal estável e moderado, adequado para manutenção da rotina, prevenção regular e preparação para os próximos ciclos angulares.${isLB ? " O Afrouxamento do Vínculo (LB) inaugura nova etapa do capítulo L1." : ""}`;
            l2Lista.push({
                signo: SIGNS[s2].nome,
                regente: SIGNS[s2].regente,
                inicioBR: fmtValensDateBR(cur2),
                fimBR: fmtValensDateBR(end2),
                isPico,
                isVigilancia,
                isSuporte,
                isLB,
                status,
                significadoCorporal,
                ativo: refMs >= cur2 && refMs < end2
            });
            cur2 = end2;
            if (cur2 >= l1Ativo.endMs) break;
            s2 = (s2 + 1) % 12;
        }
    }

    const l2Ativo = l2Lista.find((x) => x.ativo) || l2Lista[0] || null;
    const zrFortuna = {
        fortunaPos: fortPos.formatado,
        l1Ativo: l1Ativo ? { signo: l1Ativo.signo, regente: l1Ativo.regente, inicioBR: l1Ativo.inicioBR, fimBR: l1Ativo.fimBR, isPico: l1Ativo.isPico, isVigilancia: l1Ativo.isVigilancia } : null,
        l2Ativo,
        l2Lista,
        resumo: l1Ativo
            ? `Pela Liberação Zodiacal da Fortuna (Valens, Livro IV.4 — dedicada à constituição corporal), o capítulo L1 vigente corre em ${l1Ativo.signo} (${l1Ativo.inicioBR} a ${l1Ativo.fimBR}, regente ${l1Ativo.regente})${l2Ativo ? ` e o subcapítulo L2 em ${l2Ativo.signo} (${l2Ativo.inicioBR} a ${l2Ativo.fimBR} · ${l2Ativo.status})` : ""}.`
            : "Liberação Zodiacal da Fortuna calculada a partir do Lote da Fortuna."
    };

    // 3) Anos Críticos de Valens (Livro III, cap. 15K/12P)
    const cicloFortuna = VALENS_FORTUNA_CRITICAL_CYCLE[fortSignIdx] || 12;
    const criticalAgesMap = new Map();
    const addCrit = (age, motivo) => {
        if (age < 1 || age > 90) return;
        if (!criticalAgesMap.has(age)) criticalAgesMap.set(age, []);
        const arr = criticalAgesMap.get(age);
        if (!arr.includes(motivo)) arr.push(motivo);
    };

    for (let a = cicloFortuna; a <= 90; a += cicloFortuna) {
        addCrit(a, `Ciclo da Fortuna em ${fortPos.signo} (a cada ${cicloFortuna} anos · Valens III.15K)`);
    }

    // Ciclo por posição dos maléficos (Saturno e Marte) em relação ao Lote da Fortuna
    const malCyclesInfo = [];
    const distToCycle = {
        0: { ciclo: 2, rel: "Conjunção à Fortuna" },
        11: { ciclo: 12, rel: "12º signo da Fortuna" },
        6: { ciclo: 7, rel: "Oposição à Fortuna" },
        8: { ciclo: 9, rel: "Trígono à direita da Fortuna" },
        4: { ciclo: 5, rel: "Trígono à esquerda da Fortuna" },
        9: { ciclo: 10, rel: "Quadratura à direita da Fortuna" },
        3: { ciclo: 4, rel: "Quadratura à esquerda da Fortuna" },
        10: { ciclo: 11, rel: "Sextil à direita da Fortuna" },
        2: { ciclo: 3, rel: "Sextil à esquerda da Fortuna" }
    };

    for (const mNome of ["Saturno", "Marte"]) {
        const mP = calculo.planetas[mNome];
        const dist = (mP.signIndex - fortSignIdx + 12) % 12;
        const info = distToCycle[dist];
        if (info) {
            malCyclesInfo.push({ planeta: mNome, relacao: info.rel, ciclo: info.ciclo });
            // Para evitar excesso de ruído em ciclos curtos (2, 3, 4), destacamos na linha do tempo os múltiplos relevantes (>= 5) ou múltiplos de 7/9 coincidentes
            if (info.ciclo >= 5) {
                for (let a = info.ciclo; a <= 90; a += info.ciclo) {
                    addCrit(a, `Ciclo de ${mNome} (${info.rel} — a cada ${info.ciclo} anos · Valens III.15K)`);
                }
            }
        }
    }

    const anosCriticosLista = [...criticalAgesMap.entries()]
        .sort((a, b) => a[0] - b[0])
        .map(([idade, motivos]) => ({ idade, anoAprox: bY + idade, motivos }));

    return {
        diagnosticoSeitaFortuna,
        zrFortuna,
        anosCriticos: {
            cicloSignoFortuna: cicloFortuna,
            signoFortuna: fortPos.signo,
            ciclosMaleficos: malCyclesInfo,
            lista: anosCriticosLista
        },
        criticalAgesMap
    };
}

function generateHealthBiography(calculo, mapa, hylegRes, alcocoden, anareta, direcoes, idadeAtual, lotesFinais = [], valensCriticalMap = null) {
    const anoNasc = Number(String(mapa.dataNascimento).slice(0, 4)) || 2000;
    const ascSignIdx = calculo.angulos.asc.signIndex;
    const hylegSignIdx = hylegRes?.encontrado ? hylegRes.eleito.signIndex : ascSignIdx;
    const hylegLonBase = hylegRes?.encontrado ? hylegRes.eleito.lon : calculo.angulos.asc.lon;
    const latBio = Number(mapa.latitude) || 0;
    const anaretaPl = anareta.planeta;
    const casaAnareta = anareta.casa;
    const alcNome = alcocoden?.encontrado ? alcocoden.planeta : null;
    const seita = calculo.seita || "Diurna";
    const isDiurnalBio = seita === "Diurna";
    let prevDivisor = null;

    const historico = [];
    for (let idade = 0; idade <= 90; idade++) {
        const anoCivil = anoNasc + idade;
        const casaProf = (idade % 12) + 1;
        const sigProfIdx = (ascSignIdx + idade) % 12;
        const senhorAno = SIGNS[sigProfIdx].regente;

        const sigProfHylegIdx = (hylegSignIdx + idade) % 12;
        const casaProfHyleg = ((sigProfHylegIdx - ascSignIdx + 12) % 12) + 1;

        const fird = calcFirdariaByAge(idade, seita);
        const alertas = [];
        const protecoes = [];
        let nivelAtencao = 0;
        let isClimaterico = false;
        let temEscudoBenefico = false;

        let ptsProtecao = 0;

        if ([6, 8, 12].includes(casaProf)) {
            nivelAtencao += 20;
            alertas.push(`Profecção Anual na Casa ${casaProf} (${SIGNS[sigProfIdx].nome} — setor de saúde/revisão)`);
        } else if (casaProf === 1) {
            ptsProtecao += 5;
            protecoes.push("Profecção Anual na Casa 1 (Renovação física e vitalidade)");
        }

        if (casaProf === casaAnareta || senhorAno === anaretaPl) {
            nivelAtencao += 16;
            alertas.push(`Ativação do Anareta (${anaretaPl}) pela Profecção Anual`);
        }
        if (alcNome && (senhorAno === alcNome || fird.maior === alcNome || fird.sub === alcNome)) {
            ptsProtecao += 6;
            protecoes.push(`Suporte constitucional do Alcocoden (${alcNome})`);
        } else if (["Júpiter", "Vênus"].includes(fird.maior) && fird.maior !== anaretaPl) {
            ptsProtecao += 4;
            protecoes.push(`Firdaria benéfica (${fird.maior}/${fird.sub}) favorecendo recuperação`);
        }

        if ([6, 8, 12].includes(casaProfHyleg)) {
            nivelAtencao += 12;
            alertas.push(`Hyleg profectado transita pela Casa ${casaProfHyleg} (${SIGNS[sigProfHylegIdx].nome})`);
        }

        if (fird.maior === anaretaPl || fird.sub === anaretaPl) {
            nivelAtencao += 10;
            alertas.push(`Firdaria / Subfirdaria ativa o Anareta (${fird.maior}/${fird.sub})`);
        }

        // Divisor (al-Qāsim / Termo Egípcio do Hyleg dirigido por Ascensão Oblíqua · Naibod)
        const hylegDirLon = directLonByOA(hylegLonBase, idade * NAIBOD_KEY, latBio);
        const hylegDirFmt = decomposeLon(hylegDirLon).formatado;
        const divisorTermo = getDignityRulersAt(hylegDirLon, isDiurnalBio).termo;
        const trocouDivisor = prevDivisor !== null && divisorTermo !== prevDivisor;
        prevDivisor = divisorTermo;
        if (["Saturno", "Marte"].includes(divisorTermo)) {
            nivelAtencao += trocouDivisor ? 9 : 6;
            if (trocouDivisor) {
                alertas.push(`Mudança de Divisor (al-Qāsim): Hyleg dirigido (${hylegDirFmt}) entra no Termo Egípcio de ${divisorTermo} — fase de maior exigência física`);
            }
        } else if (["Júpiter", "Vênus"].includes(divisorTermo)) {
            ptsProtecao += 5;
            protecoes.push(`Divisor (al-Qāsim) benéfico: Hyleg dirigido (${hylegDirFmt}) em Termo Egípcio de ${divisorTermo}`);
            temEscudoBenefico = true;
        }

        // Ativação dos 4 Lotes Árabes do Bloco 3 na Linha do Tempo (com teto de +20/ano)
        const lotesBloco3Ativados = [];
        let ptsLotesAno = 0;
        for (const lot of (lotesFinais || [])) {
            if (lot.signIndex === undefined) continue;
            const hitAsc = sigProfIdx === lot.signIndex;
            const hitHyleg = sigProfHylegIdx === lot.signIndex;
            const lotProfIdx = (lot.signIndex + idade) % 12;
            const hitLotToAscOrHyleg = idade > 0 && (lotProfIdx === ascSignIdx || lotProfIdx === hylegSignIdx);
            if (hitAsc || hitHyleg || hitLotToAscOrHyleg) {
                const vias = [];
                if (hitAsc) vias.push("Profecção Anual (ASC)");
                if (hitHyleg) vias.push("Hyleg Profectado");
                if (hitLotToAscOrHyleg) vias.push(lotProfIdx === ascSignIdx ? "Lote Profectado → ASC" : "Lote Profectado → Hyleg");
                ptsLotesAno += (hitAsc || hitHyleg) ? 10 : 8;
                lotesBloco3Ativados.push({
                    nome: lot.nome,
                    arabe: lot.arabe,
                    signo: lot.signo,
                    casa: lot.casa,
                    regente: lot.regente,
                    via: vias.join(" · ")
                });
                alertas.push(`Lote Árabe (${lot.nome} · ${lot.signo}, C.${lot.casa}): ativado por ${vias.join(" e ")} (disp. ${lot.regente})`);
            }
        }
        nivelAtencao += Math.min(20, ptsLotesAno);

        // Anos Climatéricos Clássicos (múltiplos de 7 e 9)
        if (idade > 0 && (idade % 7 === 0 || idade % 9 === 0)) {
            isClimaterico = true;
            if (idade === 63) {
                nivelAtencao += 20;
                alertas.push("Ano Grande Climatérico (63 anos = 7 × 9 — marco clássico de transição vital)");
            } else if ([49, 56, 70, 77, 84].includes(idade)) {
                nivelAtencao += 12;
                alertas.push(`Ano Climatérico Setenário (${idade} anos — ciclo de renovação orgânica)`);
            } else {
                alertas.push(`Ciclo Climatérico (${idade} anos — ajuste de ritmo e rotina)`);
            }
        }

        // Anos Críticos de Vettius Valens (Livro III, cap. 15K — Fortuna & Maléficos)
        let isCriticoValens = false;
        const valensMotivos = valensCriticalMap ? (valensCriticalMap.get(idade) || []) : [];
        if (valensMotivos.length) {
            isCriticoValens = true;
            nivelAtencao += isClimaterico ? 10 : 8;
            for (const vm of valensMotivos) {
                alertas.push(`Valens: ${vm}`);
            }
        }

        // Direções Primárias na janela de ±1 ano (com teto de +36 maléfico e desconto global de proteção limitado a −14)
        let ptsDirMal = 0;
        for (const dp of direcoes) {
            if (Math.abs(dp.idade - idade) <= 1.0) {
                if (dp.natureza === "malefico") {
                    ptsDirMal += dp.interceptadoPorBenefico ? 14 : 24;
                    let msg = `Direção Primária (${dp.sentido}): ${dp.aspecto} de ${dp.promissor} (~${dp.idade} anos)`;
                    if (dp.interceptadoPorBenefico) {
                        msg += ` [🛡 Amortecido por ${dp.mitigadoPor}]`;
                        temEscudoBenefico = true;
                    }
                    alertas.push(msg);
                } else {
                    ptsProtecao += 6;
                    protecoes.push(`Direção Primária Protetora: ${dp.aspecto} de ${dp.promissor} (~${dp.idade} anos)`);
                    temEscudoBenefico = true;
                }
            }
        }
        nivelAtencao += Math.min(36, ptsDirMal) - Math.min(14, ptsProtecao);

        const indiceVigilancia = Math.min(100, Math.max(0, nivelAtencao));
        const statusVitalidade = indiceVigilancia >= 55
            ? "Alta Vigilância Preventiva"
            : indiceVigilancia >= 30
                ? "Atenção Moderada / Cuidado com Rotina"
                : protecoes.length > 0
                    ? "Vitalidade Protegida / Expansão"
                    : "Ciclo Estável";

        historico.push({
            idade,
            periodo: `${anoCivil}–${anoCivil + 1}`,
            anoCivil,
            atual: idade === idadeAtual,
            casaProfeccao: casaProf,
            signoProfeccao: SIGNS[sigProfIdx].nome,
            senhorAno,
            firdaria: `${fird.maior} / ${fird.sub}`,
            divisorTermo,
            hylegDirFmt,
            trocouDivisor,
            isClimaterico,
            isCriticoValens,
            valensMotivos,
            temEscudoBenefico,
            lotesBloco3Ativados,
            statusVitalidade,
            indiceVigilancia,
            alertasPreventivos: alertas,
            fatoresProtecao: protecoes
        });
    }
    return historico;
}

/* ==========================================================================
   BLOCO 6: MAPEAMENTO ANATÓMICO (5 EIXOS) & RADAR MENSAL (12 MESES)
   ========================================================================== */

const HUMORAL_REGIMEN = {
    Sanguíneo: {
        qualidades: "Quente e Úmido (Ar)",
        tendencia: "Boa vitalidade geral e recuperação rápida, mas suscetível a excessos alimentares, sobrecarga circulatória e dispersão de energia.",
        prevencao: "Priorize hidratação equilibrada, atividades aeróbicas regulares, moderação em açúcares/álcool e rotina consistente de sono."
    },
    Colérico: {
        qualidades: "Quente e Seco (Fogo)",
        tendencia: "Energia intensa e metabolismo acelerado, porém mais propenso a processos inflamatórios, estresse agudo, tensão muscular e impaciência.",
        prevencao: "Favoreça alimentos frescos e hidratantes, pausas estratégicas de resfriamento mental, alongamento e controle de sobrecargas físicas."
    },
    Melancólico: {
        qualidades: "Frio e Seco (Terra)",
        tendencia: "Resistência estrutural e constância, mas vulnerável à fadiga acumulada, rigidez articular, ressecamento e tensão nervosa prolongada.",
        prevencao: "Mantenha refeições quentes e nutritivas, exposição regular ao sol matinal, aquecimento antes de exercícios e sono reparador."
    },
    Fleumático: {
        qualidades: "Frio e Úmido (Água)",
        tendencia: "Boa capacidade de adaptação e calma orgânica, porém sujeito à lentidão metabólica, retenção de líquidos e oscilações de disposição.",
        prevencao: "Estimule o metabolismo com exercícios constantes, alimentação leve e morna, boa ventilação e organização ativa do ritmo diário."
    }
};

function describeHealthTransitMeaning(pNome, aspN, ptNome, tipoP, day, orb) {
    const aspLow = aspN.toLowerCase();
    const modo = aspN === "Conjunção"
        ? "atua por contato direto, concentrando o foco orgânico e tornando o efeito mais imediato"
        : aspN === "Oposição"
            ? "gera polarização e desgaste por excesso de demandas externas, pedindo equilíbrio de ritmo"
            : aspN === "Quadratura"
                ? "cria tensão aguda que testa os limites físicos e cobra ajustes práticos imediatos"
                : aspN === "Trígono"
                    ? "abre um fluxo harmônico de regeneração, alívio de sintomas e estabilidade"
                    : "oferece janela favorável para cuidados preventivos, exames e melhoria gradual";

    const alvoLow = String(ptNome || "").toLowerCase();
    const sentidoAlvo = alvoLow.includes("hyleg")
        ? "o Hyleg (ponto central da vitalidade e da energia física do organismo)"
        : alvoLow.includes("alcocoden")
            ? "o Alcocoden (reserva vital e capacidade de sustentação orgânica)"
            : alvoLow.includes("casa 6")
                ? "o Regente da Casa 6 (rotina de saúde, imunidade cotidiana e recuperação de desgastes)"
                : "o Regente da Casa 8 (processos profundos de regeneração e prevenção de crises)";

    const acaoPlaneta = tipoP === "mal"
        ? (pNome === "Saturno"
            ? "Saturno (frio e seco) tende a reduzir o vigor, provocar fadiga acumulada ou rigidez; priorize sono reparador, aquecimento, hidratação e exames de rotina"
            : "Marte (quente e seco) acelera o ritmo orgânico e eleva o risco de inflamações, estresse agudo ou pequenos acidentes por pressa; evite sobrecarga e excessos")
        : (pNome === "Júpiter"
            ? "Júpiter (quente e úmido — o Grande Benéfico) favorece regeneração vital, boa resposta a tratamentos, alívio de tensões e fortalecimento geral"
            : "Vênus (fria e úmida — o Pequeno Benéfico) traz equilíbrio humoral, bem-estar físico, relaxamento e recuperação suave da energia");

    return `${pNome} em ${aspLow} ao ${ptNome} (~dia ${day}, orbe ${orb.toFixed(1)}°): ${modo} sobre ${sentidoAlvo}. ${acaoPlaneta}.`;
}

function describePrimaryDirectionHealth(ev) {
    const prom = String(ev.promissor || "");
    const asp = String(ev.aspecto || "").toLowerCase();
    const baseSentido = ev.sentido === "Direta"
        ? "Na direção direta (movimento natural do zodíaco), o tema amadurece de forma progressiva e externa."
        : "Na direção conversa (movimento retrógrado do arco), o gatilho atua de maneira mais súbita ou por circunstâncias inesperadas.";

    let leitura = "";
    if (ev.natureza === "benefico") {
        leitura = `O Hyleg alcança ${prom} por ${asp} (${ev.arco}°), trazendo suporte vital, proteção orgânica e janela favorável para recuperação ou fortalecimento da saúde.`;
    } else if (/Pars Mortis|Pars Anaretae/i.test(prom)) {
        leitura = `O Hyleg atinge ${prom} por ${asp} (${ev.arco}°), um ponto sensível de vigilância clássica na tradição árabe-medieval que recomenda check-ups completos, prudência redobrada e redução de fatores de estresse.`;
    } else if (ev.critico) {
        leitura = `Arco de alta vigilância na faixa do Alcocoden: o Hyleg encontra ${prom} por ${asp} (${ev.arco}°), exigindo acompanhamento preventivo rigoroso, descanso adequado e atenção aos eixos orgânicos sensíveis.`;
    } else {
        leitura = `O Hyleg forma ${asp} com ${prom} (${ev.arco}°), sinalizando um período de teste físico ou ajuste de rotina que pede moderação e cuidados preventivos.`;
    }

    const mit = ev.mitigadoPor
        ? ` 🛡 Intercepção Benéfica ativa: a proximidade de ${ev.mitigadoPor} atua como escudo protetor, amortecendo o desgaste e favorecendo a recuperação.`
        : "";

    return `${leitura} ${baseSentido}${mit}`;
}

function buildAnatomicalMap(calculo, hylegRes, anareta) {
    const ascSignIdx = calculo.angulos.asc.signIndex;
    const sigAsc = SIGNS[ascSignIdx].nome;
    const sigLua = calculo.planetas.Lua.signo;
    const sigC6 = SIGNS[(ascSignIdx + 5) % 12].nome;
    const sigHyleg = hylegRes?.encontrado ? hylegRes.eleito.signo : sigAsc;
    const sigAnareta = anareta.signo;

    return [
        { eixo: "Ascendente (Corpo Físico)", signo: sigAsc, sistemas: ANATOMIA_SIGNOS[sigAsc] },
        { eixo: "Lua (Metabolismo e Sono)", signo: sigLua, sistemas: ANATOMIA_SIGNOS[sigLua] },
        { eixo: "Casa 6 (Rotina e Hábitos)", signo: sigC6, sistemas: ANATOMIA_SIGNOS[sigC6] },
        { eixo: `Hyleg (${hylegRes?.encontrado ? hylegRes.eleito.nome : "Ascendente"})`, signo: sigHyleg, sistemas: ANATOMIA_SIGNOS[sigHyleg] },
        { eixo: `Anareta (${anareta.planeta})`, signo: sigAnareta, sistemas: ANATOMIA_SIGNOS[sigAnareta] }
    ];
}

function buildMonthlyHealthRadar(calculo, mapa, hylegRes, alcocoden, anareta, refDate = new Date()) {
    const ascSignIdx = calculo.angulos.asc.signIndex;
    const hylegLon = hylegRes?.encontrado ? hylegRes.eleito.lon : calculo.angulos.asc.lon;
    const hylegNome = hylegRes?.encontrado ? hylegRes.eleito.nome : "Ascendente";
    const alcP = alcocoden?.encontrado ? calculo.planetas[alcocoden.planeta] : null;
    const reg6 = calculo.planetas[SIGNS[(ascSignIdx + 5) % 12].regente];
    const reg8 = calculo.planetas[SIGNS[(ascSignIdx + 7) % 12].regente];

    const pontosVig = [
        { nome: `Hyleg (${hylegNome})`, lon: hylegLon },
        ...(alcP ? [{ nome: `Alcocoden (${alcP.nome})`, lon: alcP.lon }] : []),
        { nome: `Reg. Casa 6 (${reg6.nome})`, lon: reg6.lon },
        { nome: `Reg. Casa 8 (${reg8.nome})`, lon: reg8.lon }
    ];

    const baseY = refDate.getUTCFullYear(), baseM = refDate.getUTCMonth();
    const meses = [];

    for (let mOff = 0; mOff < 12; mOff++) {
        const dtFirst = new Date(Date.UTC(baseY, baseM + mOff, 1, 12, 0, 0));
        const y = dtFirst.getUTCFullYear(), m = dtFirst.getUTCMonth();
        const daysInMonth = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();

        let scoreVig = 0, scoreRec = 0;
        const eventos = [];
        const seen = new Set();

        const hitsMap = new Map();
        for (let day = 1; day <= daysInMonth; day += 1) {
            const tm = Astronomy.MakeTime(new Date(Date.UTC(y, m, day, 12, 0, 0)));
            for (const [pNome, body, tipoP] of [["Saturno", "Saturn", "mal"], ["Marte", "Mars", "mal"], ["Júpiter", "Jupiter", "ben"], ["Vênus", "Venus", "ben"]]) {
                const tLon = getPlanetLon(body, tm);
                const tCasa = ((Math.floor(tLon / 30) - ascSignIdx + 12) % 12) + 1;
                if (day === 15 && tipoP === "mal" && [6, 8, 12].includes(tCasa)) {
                    scoreVig += 18;
                    eventos.push({
                        dia: 15,
                        tipo: "vigilancia",
                        isForte: true,
                        texto: `${pNome} transita pela Casa ${tCasa} natal ao longo do mês: ${pNome === "Saturno" ? "tende a gerar fadiga acumulada ou rigidez estrutural; priorize sono reparador, aquecimento e exames de rotina" : "eleva o ritmo físico e o risco de desgaste por pressa; evite sobrecarga, estresse agudo e excessos"}.`
                    });
                }
                for (const pt of pontosVig) {
                    const diff = angularDiff(tLon, pt.lon);
                    const allowed = tipoP === "mal" ? [0, 90, 180] : [0, 60, 120];
                    for (const deg of allowed) {
                        const orb = Math.abs(diff - deg);
                        if (orb <= 1.8) {
                            const aspN = deg === 0 ? "Conjunção" : deg === 60 ? "Sextil" : deg === 90 ? "Quadratura" : deg === 120 ? "Trígono" : "Oposição";
                            const k = `${pNome}_${aspN}_${pt.nome}`;
                            const prev = hitsMap.get(k);
                            if (!prev || orb < prev.orb) {
                                const isForte = deg === 0 || orb <= 0.5 || pt.nome.includes("Hyleg") || pt.nome.includes("Alcocoden");
                                hitsMap.set(k, {
                                    dia: day,
                                    orb,
                                    tipo: tipoP === "mal" ? "vigilancia" : "recuperacao",
                                    isForte,
                                    texto: describeHealthTransitMeaning(pNome, aspN, pt.nome, tipoP, day, orb)
                                });
                            }
                        }
                    }
                }
            }
        }
        for (const hItem of hitsMap.values()) {
            if (hItem.tipo === "vigilancia") scoreVig += hItem.isForte ? 26 : 18;
            else scoreRec += hItem.isForte ? 26 : 18;
            eventos.push(hItem);
        }
        eventos.sort((a, b) => (a.dia || 15) - (b.dia || 15));

        const estado = scoreVig >= 40 && scoreVig > scoreRec
            ? "Vigilância Preventiva"
            : scoreRec >= 24 && scoreRec >= scoreVig
                ? "Recuperação & Suporte"
                : "Ritmo Estável";

        meses.push({
            rotulo: `${MESES_SHORT[m]}/${String(y).slice(2)}`,
            rotuloCompleto: `${MESES_FULL[m]} de ${y}`,
            scoreVigilancia: Math.min(100, scoreVig),
            scoreRecuperacao: Math.min(100, scoreRec),
            estado,
            eventos
        });
    }
    return meses;
}


/* ==========================================================================
   BLOCO REORGANIZADO: APHESIS DE VALENS, RADAR 7º/9º E MEDICINA HUMORAL
   Fontes: Vettius Valens (Antologia, Livros II-IV), Doroteu, Galeno, Ibn Ezra, Ibn Sīnā
   ========================================================================== */

const TERMOS_EGIPCIOS_VALENS = {
    0: [{ r: "Júpiter", i: 0, f: 6 }, { r: "Vênus", i: 6, f: 12 }, { r: "Mercúrio", i: 12, f: 20 }, { r: "Marte", i: 20, f: 25 }, { r: "Saturno", i: 25, f: 30 }],
    1: [{ r: "Vênus", i: 0, f: 8 }, { r: "Mercúrio", i: 8, f: 14 }, { r: "Júpiter", i: 14, f: 22 }, { r: "Saturno", i: 22, f: 27 }, { r: "Marte", i: 27, f: 30 }],
    2: [{ r: "Mercúrio", i: 0, f: 6 }, { r: "Júpiter", i: 6, f: 12 }, { r: "Vênus", i: 12, f: 17 }, { r: "Marte", i: 17, f: 24 }, { r: "Saturno", i: 24, f: 30 }],
    3: [{ r: "Marte", i: 0, f: 7 }, { r: "Vênus", i: 7, f: 13 }, { r: "Mercúrio", i: 13, f: 19 }, { r: "Júpiter", i: 19, f: 26 }, { r: "Saturno", i: 26, f: 30 }],
    4: [{ r: "Júpiter", i: 0, f: 6 }, { r: "Vênus", i: 6, f: 11 }, { r: "Saturno", i: 11, f: 18 }, { r: "Mercúrio", i: 18, f: 24 }, { r: "Marte", i: 24, f: 30 }],
    5: [{ r: "Mercúrio", i: 0, f: 7 }, { r: "Vênus", i: 7, f: 17 }, { r: "Júpiter", i: 17, f: 21 }, { r: "Marte", i: 21, f: 28 }, { r: "Saturno", i: 28, f: 30 }],
    6: [{ r: "Saturno", i: 0, f: 6 }, { r: "Mercúrio", i: 6, f: 14 }, { r: "Júpiter", i: 14, f: 21 }, { r: "Vênus", i: 21, f: 28 }, { r: "Marte", i: 28, f: 30 }],
    7: [{ r: "Marte", i: 0, f: 7 }, { r: "Vênus", i: 7, f: 11 }, { r: "Mercúrio", i: 11, f: 19 }, { r: "Júpiter", i: 19, f: 24 }, { r: "Saturno", i: 24, f: 30 }],
    8: [{ r: "Júpiter", i: 0, f: 12 }, { r: "Vênus", i: 12, f: 17 }, { r: "Mercúrio", i: 17, f: 21 }, { r: "Saturno", i: 21, f: 26 }, { r: "Marte", i: 26, f: 30 }],
    9: [{ r: "Mercúrio", i: 0, f: 7 }, { r: "Júpiter", i: 7, f: 14 }, { r: "Vênus", i: 14, f: 22 }, { r: "Saturno", i: 22, f: 26 }, { r: "Marte", i: 26, f: 30 }],
    10: [{ r: "Mercúrio", i: 0, f: 7 }, { r: "Vênus", i: 7, f: 13 }, { r: "Júpiter", i: 13, f: 20 }, { r: "Marte", i: 20, f: 25 }, { r: "Saturno", i: 25, f: 30 }],
    11: [{ r: "Vênus", i: 0, f: 12 }, { r: "Júpiter", i: 12, f: 16 }, { r: "Mercúrio", i: 16, f: 19 }, { r: "Marte", i: 19, f: 28 }, { r: "Saturno", i: 28, f: 30 }]
};

const ANATOMIA_SIGNOS_HUMORAL = {
    0: "Cabeça, rosto, olhos, cérebro e regulação térmica aguda",
    1: "Pescoço, garganta, tireoide, cordas vocais e região cervical",
    2: "Pulmões, brônquios, ombros, braços, mãos e sistema nervoso periférico",
    3: "Estômago, mucosa gástrica, tórax e retenção de fluidos",
    4: "Coração, sistema cardiovascular, coluna dorsal e vitalidade central",
    5: "Intestinos, absorção digestiva, pâncreas e sistema nervoso entérico",
    6: "Rins, região lombar, equilíbrio hídrico, pele e eixo endócrino",
    7: "Sistema reprodutor, bexiga, cólon e processos de eliminação profunda",
    8: "Fígado, metabolismo lipídico, quadris, coxas e nervo ciático",
    9: "Ossos, joelhos, articulações, dentes e estrutura esquelética",
    10: "Circulação periférica, tornozelos, panturrilhas e sistema nervoso",
    11: "Pés, sistema linfático, imunidade basal e sensibilidade humoral"
};

function calcAOLocal(lonDeg, latDeg, obliquidade = 23.4392911) {
    const D2R = Math.PI / 180;
    const R2D = 180 / Math.PI;
    const lam = norm360(lonDeg) * D2R;
    const phi = (Number(latDeg) || 0) * D2R;
    const eps = obliquidade * D2R;
    const ar = norm360(Math.atan2(Math.sin(lam) * Math.cos(eps), Math.cos(lam)) * R2D);
    const dec = Math.asin(Math.sin(lam) * Math.sin(eps));
    const tp = Math.max(-1, Math.min(1, Math.tan(dec) * Math.tan(phi)));
    const da = Math.asin(tp) * R2D;
    return norm360(ar - da);
}

function fmtGrauMinSimple(gDec) {
    const g = Math.floor(gDec);
    const m = Math.round((gDec - g) * 60);
    const ga = m === 60 ? g + 1 : g;
    const ma = m === 60 ? 0 : m;
    return `${String(ga).padStart(2, "0")}°${String(ma).padStart(2, "0")}'`;
}

function gerarAphesisTermosValens(lonInicial, latLocal, idadeAtual = 0, idadeMaxima = 85, chave = "PTOLOMEU_VALENS") {
    const longNorm = norm360(lonInicial);
    const aoIni = calcAOLocal(longNorm, latLocal);
    const fator = chave === "NAIBOD" ? 0.98564733 : 1.0;

    let signoAtual = Math.floor(longNorm / 30);
    let grauNoSigno = longNorm % 30;
    let idadeAcum = 0;
    const res = [];

    while (idadeAcum < idadeMaxima) {
        const termos = TERMOS_EGIPCIOS_VALENS[signoAtual] || [];
        for (const t of termos) {
            if (t.f <= grauNoSigno) continue;
            const iniReal = Math.max(t.i, grauNoSigno);
            const fimReal = t.f;
            const aoI = calcAOLocal(signoAtual * 30 + iniReal, latLocal);
            const aoF = calcAOLocal(signoAtual * 30 + fimReal, latLocal);
            const arcoI = norm360(aoI - aoIni);
            const arcoF = norm360(aoF - aoIni);
            const idI = arcoI / fator;
            const idF = (arcoF < arcoI ? arcoF + 360 : arcoF) / fator;
            if (idI >= idadeMaxima) {
                idadeAcum = idadeMaxima;
                break;
            }
            const nat = (t.r === "Júpiter" || t.r === "Vênus") ? "BENEFICO" : (t.r === "Marte" || t.r === "Saturno") ? "MALEFICO" : "MUTAVEL";
            const significadoContextual = t.r === "Júpiter"
                ? `Termo de Júpiter em ${SIGNS[signoAtual].nome}: fase de expansão vital, proteção humoral, boa resposta orgânica e maior resiliência física.`
                : t.r === "Vênus"
                    ? `Termo de Vênus em ${SIGNS[signoAtual].nome}: período de equilíbrio fisiológico, recuperação suave, estabilidade de hábitos e menor pressão física.`
                    : t.r === "Mercúrio"
                        ? `Termo de Mercúrio em ${SIGNS[signoAtual].nome}: ciclo mutável e adaptativo; vitalidade ligada ao sistema nervoso, ritmo mental, sono e organização da rotina.`
                        : t.r === "Marte"
                            ? `Termo de Marte em ${SIGNS[signoAtual].nome}: eleva o calor orgânico e a intensidade física; atenção preventiva a inflamações, estresse agudo, esforços excessivos e pequenos traumas.`
                            : `Termo de Saturno em ${SIGNS[signoAtual].nome}: período de exigência estrutural e resfriamento vital; pede disciplina, sono reparador, proteção articular e acompanhamento preventivo regular.`;
            res.push({
                signoIndex: signoAtual,
                signoNome: SIGNS[signoAtual].nome,
                regenteTermo: t.r,
                naturezaRegente: nat,
                grauInicioFormatado: fmtGrauMinSimple(iniReal),
                grauFimFormatado: fmtGrauMinSimple(fimReal),
                idadeInicio: Number(idI.toFixed(2)),
                idadeFim: Number(idF.toFixed(2)),
                duracaoAnos: Number((idF - idI).toFixed(2)),
                significadoContextual,
                ativoNaIdadeAtual: idadeAtual >= idI && idadeAtual < idF
            });
            idadeAcum = idF;
            if (idadeAcum >= idadeMaxima) break;
        }
        signoAtual = (signoAtual + 1) % 12;
        grauNoSigno = 0;
    }
    return res;
}

function gerarRadarCrisesValens(calculo, hylegRes, idadeMaxima = 85) {
    const isDiurnal = (calculo.seita || "Diurna") === "Diurna";
    const ascIdx = calculo.angulos.asc.signIndex;
    const epiLon = hylegRes?.encontrado ? hylegRes.eleito.lon : (isDiurnal ? calculo.planetas.Sol.lon : calculo.planetas.Lua.lon);
    const epiIdx = Math.floor(norm360(epiLon) / 30);

    const avancar = (b, p) => (((b + p) % 12) + 12) % 12;
    const crise7Asc = avancar(ascIdx, 6);
    const crise9Asc = avancar(ascIdx, 8);
    const crise7Epi = avancar(epiIdx, 6);
    const crise9Epi = avancar(epiIdx, 8);

    const avalSigno = (sigIdx) => {
        let delta = 0;
        const notas = [];
        for (const m of ["Marte", "Saturno"]) {
            if (calculo.planetas[m]?.signIndex === sigIdx) {
                const deSeita = (isDiurnal && m === "Saturno") || (!isDiurnal && m === "Marte");
                delta += deSeita ? 15 : 25;
                notas.push(`${m} natal em ${SIGNS[sigIdx].nome} (${deSeita ? "atenuado por seita" : "contrário à seita"})`);
            }
        }
        for (const b of ["Júpiter", "Vênus"]) {
            if (calculo.planetas[b]?.signIndex === sigIdx) {
                delta -= 15;
                notas.push(`Proteção de ${b} natal em ${SIGNS[sigIdx].nome}`);
            }
        }
        return { delta, notas };
    };

    const timeline = [];
    for (let idade = 0; idade <= idadeMaxima; idade++) {
        const profAsc = avancar(ascIdx, idade);
        const profEpi = avancar(epiIdx, idade);
        const regAsc = SIGNS[profAsc].regente;
        const gatilhos = [];
        let score = 0;

        if (profEpi === crise7Epi) { score += 30; gatilhos.push(`Crise do 7º do Epikratetor (${SIGNS[profEpi].nome})`); }
        if (profEpi === crise9Epi) { score += 25; gatilhos.push(`Crise do 9º do Epikratetor (${SIGNS[profEpi].nome})`); }
        if (profAsc === crise7Asc) { score += 25; gatilhos.push(`Crise do 7º do Ascendente (${SIGNS[profAsc].nome})`); }
        if (profAsc === crise9Asc) { score += 20; gatilhos.push(`Crise do 9º do Ascendente (${SIGNS[profAsc].nome})`); }

        if (idade > 0) {
            const m7 = idade % 7 === 0;
            const m9 = idade % 9 === 0;
            if (m7 && m9) { score += 35; gatilhos.push(`Grande Climatérico (${idade} anos = 7×9)`); }
            else if (idade === 49) { score += 25; gatilhos.push("Climatérico Quadrado (49 anos = 7×7)"); }
            else if (m7 || m9) { score += 15; gatilhos.push(`Climatérico de ${m7 ? "7" : "9"} (${idade} anos)`); }
        }

        const cAsc = avalSigno(profAsc);
        const cEpi = profEpi !== profAsc ? avalSigno(profEpi) : { delta: 0, notas: [] };
        score = Math.max(0, score + cAsc.delta + cEpi.delta);
        gatilhos.push(...cAsc.notas, ...cEpi.notas);

        let nivel = "NORMAL";
        if (score >= 55) nivel = "CRITICO_ALTO";
        else if (score >= 30) nivel = "ATENCAO_MODERADA";
        else if (idade > 0 && (idade % 7 === 0 || idade % 9 === 0)) nivel = "CLIMATERICO_PROTEGIDO";

        const leituraCompleta = nivel === "CRITICO_ALTO"
            ? `Convergência de alta vigilância (score ${score}): ${gatilhos.join(" · ")}. A Profecção do Ascendente em ${SIGNS[profAsc].nome} (regida por ${regAsc}) e do Epikratetor em ${SIGNS[profEpi].nome} somam fatores críticos de Valens, indicando ano-chave de testes físicos, check-ups completos e redução de sobrecargas.`
            : nivel === "ATENCAO_MODERADA"
                ? `Janela de atenção moderada (score ${score}): ${gatilhos.join(" · ")}. Sob a regência anual de ${regAsc} (${SIGNS[profAsc].nome}), recomenda-se acompanhar sinais de desgaste e evitar excessos.`
                : nivel === "CLIMATERICO_PROTEGIDO"
                    ? `Ano climatérico com proteção (score ${score}): ${gatilhos.join(" · ")}. Há marco natural de renovação orgânica, mas sem sobrecarga severa ou com amortecimento benéfico natal.`
                    : `Ciclo regular (score ${score}): Profecção do Ascendente em ${SIGNS[profAsc].nome} (regente ${regAsc}) e do Epikratetor em ${SIGNS[profEpi].nome}. ${gatilhos.length ? gatilhos.join(" · ") + "." : "Sem ativação crítica de 7º/9º signo ou climatérico."}`;
        timeline.push({
            idade,
            profecaoAscSigno: SIGNS[profAsc].nome,
            profecaoEpikratetorSigno: SIGNS[profEpi].nome,
            regenteAnualAsc: regAsc,
            gatilhos,
            scoreRisco: score,
            nivel,
            sintese: gatilhos.length ? gatilhos.join(" · ") : `Ano sem convergência crítica (Profecção Asc em ${SIGNS[profAsc].nome}, regido por ${regAsc}).`,
            leituraCompleta
        });
    }
    return timeline;
}

function calcTriplicidadeFasesValens(calculo) {
    const isDiurnal = (calculo.seita || "Diurna") === "Diurna";
    const lum = isDiurnal ? calculo.planetas.Sol : calculo.planetas.Lua;
    const elem = SIGNS[lum.signIndex].elemento;
    const tripMap = {
        Fogo: isDiurnal ? ["Sol", "Júpiter", "Saturno"] : ["Júpiter", "Sol", "Saturno"],
        Terra: isDiurnal ? ["Vênus", "Lua", "Marte"] : ["Lua", "Vênus", "Marte"],
        Ar: isDiurnal ? ["Saturno", "Mercúrio", "Júpiter"] : ["Mercúrio", "Saturno", "Júpiter"],
        Água: isDiurnal ? ["Vênus", "Marte", "Lua"] : ["Marte", "Vênus", "Lua"]
    };
    const regs = tripMap[elem] || ["Sol", "Júpiter", "Saturno"];
    const fasesNomes = ["1ª Fase (Juventude)", "2ª Fase (Maturidade)", "3ª Fase (Velhice / Legado)"];
    return regs.map((rNome, idx) => {
        const p = calculo.planetas[rNome];
        const status = p.totalScore >= 4 && !p.retrograde
            ? "Forte"
            : (p.retrograde || p.totalScore < 0)
                ? "Atenção"
                : "Moderado";
        const significadoFase = status === "Forte"
            ? `${rNome} governa esta etapa em condição favorável (Casa ${p.house}, ${(p.dignidades || []).join(", ") || "Peregrino"}), indicando boa sustentação orgânica, recuperação eficiente e estabilidade vital nesta fase da vida.`
            : status === "Atenção"
                ? `${rNome} atua com maior exigência nesta etapa (Casa ${p.house}${p.retrograde ? ", retrógrado" : ""}), sinalizando oscilações de energia ou necessidade de disciplina preventiva, acompanhamento médico regular e gestão cuidadosa de estresse.`
                : `${rNome} conduz esta fase em condição moderada (Casa ${p.house}, ${(p.dignidades || []).join(", ") || "Peregrino"}), mantendo equilíbrio desde que a rotina de sono, alimentação e exercícios seja preservada.`;
        return {
            fase: fasesNomes[idx],
            regente: rNome,
            posicao: p.formatado,
            casa: p.house,
            retrograde: Boolean(p.retrograde),
            dignidades: (p.dignidades || []).join(", ") || "Peregrino",
            condicao: `${status} (Casa ${p.house}${p.retrograde ? ", Retrógrado" : ""})`,
            significadoFase
        };
    });
}

function calcularMedicinaHumoralCompleta(calculo, mapa) {
    const ascIdx = calculo.angulos.asc.signIndex;
    const c6Idx = (ascIdx + 5) % 12;
    const regAscNome = SIGNS[ascIdx].regente;
    const regAscP = calculo.planetas[regAscNome];
    const luaP = calculo.planetas.Lua;
    const solP = calculo.planetas.Sol;
    const lat = Number(mapa.latitude ?? -19.9167);
    const hemisferio = lat < 0 ? "Sul" : "Norte";
    const elong = norm360(luaP.lon - solP.lon);
    const almuten = calculo.almutenFiguris?.vencedor || regAscNome;

    const qSigno = (s, p = 1) => {
        const r = s % 4;
        if (r === 0) return { quente: p, frio: 0, umido: 0, seco: p };
        if (r === 1) return { quente: 0, frio: p, umido: 0, seco: p };
        if (r === 2) return { quente: p, frio: 0, umido: p, seco: 0 };
        return { quente: 0, frio: p, umido: p, seco: 0 };
    };
    const qPlaneta = (pl, p = 1) => {
        if (pl === "Sol" || pl === "Marte") return { quente: p, frio: 0, umido: 0, seco: p };
        if (pl === "Lua" || pl === "Vênus") return { quente: 0, frio: p, umido: p, seco: 0 };
        if (pl === "Júpiter") return { quente: p, frio: 0, umido: p, seco: 0 };
        if (pl === "Saturno") return { quente: 0, frio: p, umido: 0, seco: p };
        return { quente: 0, frio: 0, umido: 0, seco: p };
    };
    const qFase = (e) => {
        if (e < 90) return { desc: "1º Quarto (Lua Nova → Crescente)", q: { quente: 1, frio: 0, umido: 1, seco: 0 } };
        if (e < 180) return { desc: "2º Quarto (Crescente → Cheia)", q: { quente: 1, frio: 0, umido: 0, seco: 1 } };
        if (e < 270) return { desc: "3º Quarto (Cheia → Minguante)", q: { quente: 0, frio: 1, umido: 0, seco: 1 } };
        return { desc: "4º Quarto (Minguante → Balsâmica)", q: { quente: 0, frio: 1, umido: 1, seco: 0 } };
    };
    const qEstacao = (sIdx, hem) => {
        const sa = hem === "Norte" ? sIdx : (sIdx + 6) % 12;
        if (sa <= 2) return { desc: `Primavera (${hem})`, q: { quente: 1, frio: 0, umido: 1, seco: 0 } };
        if (sa <= 5) return { desc: `Verão (${hem})`, q: { quente: 1, frio: 0, umido: 0, seco: 1 } };
        if (sa <= 8) return { desc: `Outono (${hem})`, q: { quente: 0, frio: 1, umido: 0, seco: 1 } };
        return { desc: `Inverno (${hem})`, q: { quente: 0, frio: 1, umido: 1, seco: 0 } };
    };

    const auditoria = [];
    auditoria.push({
        fator: "Signo do Ascendente",
        descricao: `${SIGNS[ascIdx].nome} (Peso duplo constitucional)`,
        qualidades: qSigno(ascIdx, 2),
        significadoTestemunho: "Representa o corpo físico direto e a estrutura basal; recebe peso 2 na medicina humoral (Ibn Sīnā / Ibn Ezra) por definir a matéria prima do organismo."
    });

    for (const p of Object.values(calculo.planetas)) {
        if (p.house === 1) {
            auditoria.push({
                fator: "Planeta na Casa 1",
                descricao: `${p.nome} presente no horizonte`,
                qualidades: qPlaneta(p.nome, 1),
                significadoTestemunho: "Planetas na 1ª Casa imprimem diretamente sua temperatura e umidade na aparência, no vigor e na reatividade física."
            });
        }
    }

    const qRegP = qPlaneta(regAscNome, 1);
    const qRegS = qSigno(regAscP.signIndex, 1);
    auditoria.push({
        fator: "Regente do Ascendente",
        descricao: `${regAscNome} em ${SIGNS[regAscP.signIndex].nome}`,
        qualidades: { quente: qRegP.quente + qRegS.quente, frio: qRegP.frio + qRegS.frio, umido: qRegP.umido + qRegS.umido, seco: qRegP.seco + qRegS.seco },
        significadoTestemunho: "Soma a natureza intrínseca do regente do Ascendente com o elemento do signo que ele ocupa, modulando o metabolismo e o ritmo fisiológico."
    });

    const fl = qFase(elong);
    const sl = qSigno(luaP.signIndex, 1);
    auditoria.push({
        fator: "Lua (Signo e Fase)",
        descricao: `Lua em ${SIGNS[luaP.signIndex].nome} · ${fl.desc}`,
        qualidades: { quente: sl.quente + fl.q.quente, frio: sl.frio + fl.q.frio, umido: sl.umido + fl.q.umido, seco: sl.seco + fl.q.seco },
        significadoTestemunho: "Na medicina galênica, a Lua governa os fluidos e humores corporais; seu signo e seu quarto lunar definem a hidratação e a circulação interna."
    });

    const est = qEstacao(solP.signIndex, hemisferio);
    auditoria.push({
        fator: "Estação Solar",
        descricao: `Sol em ${SIGNS[solP.signIndex].nome} · ${est.desc}`,
        qualidades: est.q,
        significadoTestemunho: "O quadrante sazonal do Sol ajustado ao hemisfério de nascimento acrescenta a tônica climática natural da estação."
    });
    auditoria.push({
        fator: "Almuten Figuris",
        descricao: `${almuten} (Tônica dominante do mapa)`,
        qualidades: qPlaneta(almuten, 1),
        significadoTestemunho: "Planeta de maior autoridade geral na genitura (Ibn Ezra); dá o tom final à predisposição temperamental e mental."
    });

    const totais = auditoria.reduce((acc, it) => ({
        quente: acc.quente + it.qualidades.quente,
        frio: acc.frio + it.qualidades.frio,
        umido: acc.umido + it.qualidades.umido,
        seco: acc.seco + it.qualidades.seco
    }), { quente: 0, frio: 0, umido: 0, seco: 0 });

    const rank = [
        { tipo: "Sanguíneo", val: totais.quente + totais.umido },
        { tipo: "Colérico", val: totais.quente + totais.seco },
        { tipo: "Melancólico", val: totais.frio + totais.seco },
        { tipo: "Fleumático", val: totais.frio + totais.umido }
    ].sort((a, b) => b.val - a.val);

    const primario = rank[0].tipo;
    const secundario = rank[1].tipo;

    // Gatilhos agudos: Marte ou Saturno em conjunção/quadratura/oposição ao Ascendente
    const gatilhosAgudos = [];
    for (const mNome of ["Marte", "Saturno"]) {
        const mP = calculo.planetas[mNome];
        const diff = angularDiff(mP.lon, calculo.angulos.asc.lon);
        const asp = [0, 90, 180].find((d) => Math.abs(diff - d) <= 7.0);
        if (asp !== undefined) {
            const aspLabel = asp === 0 ? "Conjunção" : asp === 90 ? "Quadratura" : "Oposição";
            gatilhosAgudos.push(mNome === "Marte"
                ? `${aspLabel} de Marte (${mP.formatado}) ao Ascendente: tendência a inflamações agudas, tensão muscular e sobrecarga por excesso de esforço.`
                : `${aspLabel} de Saturno (${mP.formatado}) ao Ascendente: tendência a rigidez articular, resfriamento periférico e fadiga por acúmulo de rotina.`);
        }
    }

    const protocolos = {
        Sanguíneo: {
            alimentacaoHidratacao: "Evitar excesso calórico, açúcares refinados e gorduras pesadas para não sobrecarregar o fígado e o sangue. Priorizar alimentos frescos, amargos digestivos naturais e hidratação constante.",
            exercicioMovimento: "Atividade física regular e vigorosa (como corrida e musculação) é essencial para dissipar o excesso de calor e umidade, mantendo intervalos adequados de recuperação muscular.",
            sonoVigilia: "Manter horários regulares de sono (7h a 8h), evitando dormir em excesso (que aumenta a umidade) ou virar noites sob estímulo mental intenso.",
            arClimaAmbiente: "Beneficia-se de ambientes bem ventilados, ar puro e temperaturas amenas ou levemente frescas; evitar locais abafados e calor úmido prolongado.",
            excrecaoMetabolismo: "Manter boa filtração renal e sudorese equilibrada por meio de exercícios aeróbicos e ingestão hídrica fracionada ao longo do dia.",
            paixoesAlmaMente: "Canalizar a alta vitalidade mental e social em projetos estruturados, evitando dispersão, hiperestimulação noturna e sobrecarga de compromissos."
        },
        Colérico: {
            alimentacaoHidratacao: "Priorizar alimentos refrescantes e umidificantes (frutas aquosas, vegetais verdes, grãos integrais) e reduzir picantes, cafeína em excesso e frituras que inflamam o calor seco.",
            exercicioMovimento: "Preferir treinos moderados, natação, caminhadas e alongamento profundo, evitando exaustão extrema sob sol forte ou competitividade excessiva sem pausa.",
            sonoVigilia: "Desacelerar o ritmo 1 hora antes de deitar para resfriar o sistema nervoso e prevenir insônia por hiperatividade mental.",
            arClimaAmbiente: "Buscar ambientes frescos, arborizados e com boa umidade relativa; proteger-se de exposição prolongada ao calor seco.",
            excrecaoMetabolismo: "Apoiar a função hepatobiliar e evitar desidratação rápida durante atividades físicas.",
            paixoesAlmaMente: "Praticar pausas deliberadas e regulação emocional para evitar irritabilidade, impaciência e desgaste adrenal."
        },
        Melancólico: {
            alimentacaoHidratacao: "Preferir refeições mornas, nutritivas, cozidas e levemente condimentadas (gengibre, canela, azeite), evitando alimentos muito frios, crus em excesso ou ultraprocessados secos.",
            exercicioMovimento: "Exercícios aeróbicos leves a moderados com regularidade diária para estimular a circulação periférica e aquecer articulações e músculos.",
            sonoVigilia: "Respeitar rotina fixa de sono restaurador, evitando privação de descanso que acentua o ressecamento nervoso.",
            arClimaAmbiente: "Ambientes ensolarados, aquecidos e bem iluminados favorecem o vigor físico; evitar frio intenso e correntes de vento gelado.",
            excrecaoMetabolismo: "Atenção à motilidade intestinal e hidratação morna (chás digestivos) para combater a tendência natural à secura.",
            paixoesAlmaMente: "Cultivar convívio social, lazer criativo e contato com a natureza para neutralizar a ruminação mental e o isolamento."
        },
        Fleumático: {
            alimentacaoHidratacao: "Adotar dieta leve, morna e secante (proteínas magras, especiarias aromáticas, vegetais assados), reduzindo laticínios pesados, doces e alimentos gelados.",
            exercicioMovimento: "Treinos dinâmicos e estimulantes (musculação progressiva, corrida, esportes aeróbicos) são indispensáveis para ativar o metabolismo basal.",
            sonoVigilia: "Evitar cochilos longos durante o dia e excesso de horas na cama, que intensificam a lentidão metabólica.",
            arClimaAmbiente: "Locais secos, ensolarados e arejados são ideais; evitar ambientes úmidos, frios ou pouco ventilados.",
            excrecaoMetabolismo: "Estimular a drenagem linfática e o metabolismo através de movimento diário e infusões termogênicas suaves.",
            paixoesAlmaMente: "Manter metas ativas e desafios estimulantes para evitar estagnação de rotina e letargia."
        }
    };

    return {
        qualidadesTotais: totais,
        temperamentoPrimario: primario,
        temperamentoSecundario: secundario,
        resumoCompacto: `${primario} (Q${totais.quente} · U${totais.umido} · F${totais.frio} · S${totais.seco})`,
        auditoriaFatores: auditoria,
        anatomiaVulnerabilidades: {
            signoCasa1: SIGNS[ascIdx].nome,
            sistemasCasa1: ANATOMIA_SIGNOS_HUMORAL[ascIdx],
            signoCasa6: SIGNS[c6Idx].nome,
            sistemasCasa6: ANATOMIA_SIGNOS_HUMORAL[c6Idx],
            gatilhosAgudos
        },
        seisCoisasNaoNaturais: protocolos[primario]
    };
}


const PRECESSAO_ANUAL_GRAUS = 50.29 / 3600;
const CATALOGO_ESTRELAS_VITAIS = [
    { nome: "Algenib", constelacao: "Pégaso", lonJ2000: 9.15, natureza: "Marte / Mercúrio", categoriaVital: "MODERADA_ATENCAO", efeitoVitalidade: "Aumento de calor agudo, febres passageiras ou desgaste por excesso de atividade mental." },
    { nome: "Sheratan", constelacao: "Áries", lonJ2000: 33.97, natureza: "Marte / Saturno", categoriaVital: "MODERADA_ATENCAO", efeitoVitalidade: "Impulso físico intenso; exige cautela com traumas físicos, quedas ou tensão na cabeça/pescoço." },
    { nome: "Hamal", constelacao: "Áries", lonJ2000: 37.65, natureza: "Marte / Saturno", categoriaVital: "CRISE_ANARETA", efeitoVitalidade: "Forte tensão marcial-saturnina; risco de acidentes, inflamações agudas ou rupturas físicas." },
    { nome: "Algol (Caput Algol)", constelacao: "Perseu", lonJ2000: 56.17, natureza: "Saturno / Júpiter", categoriaVital: "CRISE_ANARETA", efeitoVitalidade: "Marcador clássico de alerta vital severo na tradição; exige proteção rigorosa na região cervical/garganta." },
    { nome: "Alcyone (Plêiades)", constelacao: "Touro", lonJ2000: 60.00, natureza: "Lua / Marte", categoriaVital: "MODERADA_ATENCAO", efeitoVitalidade: "Sensibilidade ocular, respiratória ou febril; oscilações humorais." },
    { nome: "Aldebaran (Estrela Real)", constelacao: "Touro", lonJ2000: 69.78, natureza: "Marte", categoriaVital: "ESTABILIDADE_REAL", efeitoVitalidade: "Vigor, regeneração e força de comando, desde que evitados excessos inflamatórios." },
    { nome: "Rigel", constelacao: "Órion", lonJ2000: 76.83, natureza: "Júpiter / Saturno", categoriaVital: "ESTABILIDADE_REAL", efeitoVitalidade: "Sustentação estrutural, resistência física e recuperação após períodos de esforço." },
    { nome: "Betelgeuse", constelacao: "Órion", lonJ2000: 88.75, natureza: "Marte / Mercúrio", categoriaVital: "ESTABILIDADE_REAL", efeitoVitalidade: "Vitalidade ativa e proteção benéfica, pedindo apenas controle de ritmo." },
    { nome: "Sirius", constelacao: "Cão Maior", lonJ2000: 104.08, natureza: "Júpiter / Marte", categoriaVital: "ESTABILIDADE_REAL", efeitoVitalidade: "Alto calor vital e proteção constitucional; atenção apenas a picos de calor/febre." },
    { nome: "Regulus (Estrela Real)", constelacao: "Leão", lonJ2000: 149.83, natureza: "Marte / Júpiter", categoriaVital: "ESTABILIDADE_REAL", efeitoVitalidade: "Forte respaldo vital e resiliência cardíaca/central." },
    { nome: "Spica", constelacao: "Virgem", lonJ2000: 203.83, natureza: "Vênus / Marte", categoriaVital: "ESTABILIDADE_REAL", efeitoVitalidade: "Um dos maiores amortecedores benéficos da tradição; favorece cura e equilíbrio orgânico." },
    { nome: "Antares (Estrela Real)", constelacao: "Escorpião", lonJ2000: 249.77, natureza: "Marte / Júpiter", categoriaVital: "CRISE_ANARETA", efeitoVitalidade: "Intensidade extrema; combina vigor com risco de crises agudas, febres ou cirurgias se sem apoio benéfico." },
    { nome: "Deneb Algedi", constelacao: "Capricórnio", lonJ2000: 323.55, natureza: "Saturno / Júpiter", categoriaVital: "MODERADA_ATENCAO", efeitoVitalidade: "Exigência de disciplina corporal, estabilidade metabólica e atenção articular." },
    { nome: "Fomalhaut (Estrela Real)", constelacao: "Peixes Austrais", lonJ2000: 333.87, natureza: "Vênus / Mercúrio", categoriaVital: "ESTABILIDADE_REAL", efeitoVitalidade: "Proteção humoral e recuperação através de hábitos equilibrados e repouso." },
    { nome: "Scheat", constelacao: "Pégaso", lonJ2000: 359.37, natureza: "Marte / Mercúrio", categoriaVital: "CRISE_ANARETA", efeitoVitalidade: "Alerta tradicional para acidentes, crises súbitas ou desgaste nervoso intenso." }
];

function verificarEstrelasFixasDirigidas({ longHyleg, longAscendente, anoNascimento, latitudeLocal, idadeMaxima = 85, chave = "PTOLOMEU" }) {
    const ajustePrecessao = (anoNascimento - 2000) * PRECESSAO_ANUAL_GRAUS;
    const fatorChave = chave === "NAIBOD" ? 0.98564733 : 1.0;
    const pontos = [
        { nome: "Hyleg", ao: calcAOLocal(longHyleg, latitudeLocal) },
        { nome: "Ascendente", ao: calcAOLocal(longAscendente, latitudeLocal) }
    ];
    const contatos = [];
    for (const est of CATALOGO_ESTRELAS_VITAIS) {
        const lonNatal = norm360(est.lonJ2000 + ajustePrecessao);
        const aoEst = calcAOLocal(lonNatal, latitudeLocal);
        const posEst = decomposeLon(lonNatal);
        for (const pt of pontos) {
            const arco = norm360(aoEst - pt.ao);
            const idade = arco / fatorChave;
            if (idade > 0 && idade <= idadeMaxima) {
                contatos.push({
                    pontoDirigido: pt.nome,
                    estrela: est.nome,
                    constelacao: est.constelacao,
                    natureza: est.natureza,
                    categoriaVital: est.categoriaVital,
                    longitudeNatalAjustada: posEst.formatado,
                    arcoGraus: Number(arco.toFixed(2)),
                    idadeExata: Number(idade.toFixed(2)),
                    anoAprox: Math.round(anoNascimento + idade),
                    janelaAtuacao: {
                        inicio: Number(Math.max(0, idade - 1).toFixed(2)),
                        fim: Number((idade + 1).toFixed(2))
                    },
                    efeitoVitalidade: est.efeitoVitalidade
                });
            }
        }
    }
    return contatos.sort((a, b) => a.idadeExata - b.idadeExata);
}

function calculateLongevityAnalysis(calculo, mapa, refDate = new Date()) {
    const [bYear, bMonth, bDay] = String(mapa.dataNascimento).split("-").map(Number);
    let idadeAtual = refDate.getUTCFullYear() - bYear;
    if (refDate.getUTCMonth() + 1 < bMonth || (refDate.getUTCMonth() + 1 === bMonth && refDate.getUTCDate() < bDay)) idadeAtual -= 1;
    idadeAtual = Math.max(0, idadeAtual);

    const hyleg = calcHyleg(calculo, mapa);
    const alcocoden = calcAlcocoden(calculo, hyleg);
    const direcoesPre = calcHylegPrimaryDirections(calculo, mapa, hyleg, alcocoden, null);
    const bloco3 = calcAnaretaAndFinalLots(calculo, hyleg, alcocoden, direcoesPre, mapa);
    const direcoes = calcHylegPrimaryDirections(calculo, mapa, hyleg, alcocoden, bloco3.anareta, bloco3.lotesFinais);

    const direcoesEnriquecidas = (direcoes || []).map((ev) => ({
        ...ev,
        significadoDetalhado: describePrimaryDirectionHealth(ev)
    }));
    const tempPrincipal = calculo.temperamento?.principal || "Equilibrado";
    const regimeHumoral = HUMORAL_REGIMEN[tempPrincipal] || {
        qualidades: "Equilíbrio Humoral Misto",
        tendencia: "Constituição balanceada, com boa margem de adaptação quando mantém regularidade de sono, alimentação e exercício.",
        prevencao: "Preserve constância de horários, hidratação e check-ups periódicos nos anos climatéricos e de maior vigilância."
    };
    const valensRaw = calcValensVitalityConfirmation(calculo, mapa, refDate);
    const latLocal = Number(mapa.latitude ?? -19.9167);
    const idadeDecimal = Number(((refDate.getTime() - Date.UTC(bYear, bMonth - 1, bDay, 12, 0, 0)) / (365.2425 * 86400000)).toFixed(2));
    const epiLon = hyleg?.encontrado ? hyleg.eleito.lon : (calculo.seita === "Diurna" ? calculo.planetas.Sol.lon : calculo.planetas.Lua.lon);
    const aphesisAscendente = gerarAphesisTermosValens(calculo.angulos.asc.lon, latLocal, Math.max(0, idadeDecimal), 85);
    const aphesisEpikratetor = gerarAphesisTermosValens(epiLon, latLocal, Math.max(0, idadeDecimal), 85);
    const radarCrises7e9 = gerarRadarCrisesValens(calculo, hyleg, 85);
    const triplicidadeFasesValens = calcTriplicidadeFasesValens(calculo);
    const medicinaHumoral = calcularMedicinaHumoralCompleta(calculo, mapa);
    const estrelasFixasDirigidas = verificarEstrelasFixasDirigidas({ longHyleg: epiLon, longAscendente: calculo.angulos.asc.lon, anoNascimento: bYear, latitudeLocal: latLocal, idadeMaxima: 85 });
    const { criticalAgesMap: _valensMap, ...confirmacaoValens } = valensRaw;
    const historicoVitalidade = generateHealthBiography(calculo, mapa, hyleg, alcocoden, bloco3.anareta, direcoesEnriquecidas, idadeAtual, bloco3.lotesFinais, _valensMap);
    const mapaAnatomico = buildAnatomicalMap(calculo, hyleg, bloco3.anareta);
    const radarSaude12Meses = buildMonthlyHealthRadar(calculo, mapa, hyleg, alcocoden, bloco3.anareta, refDate);

    // Painel Direto de Estimativas de Longevidade & Idades Críticas de Morte / Anareta (Ligado aos Métodos & Autores)
    const dirsCriticasMorte = (direcoesEnriquecidas || [])
        .filter((ev) => ev.natureza === "malefico" && (ev.critico || /Pars Mortis|Pars Anaretae/i.test(ev.promissor) || (bloco3.anareta && ev.promissor === bloco3.anareta.planeta)))
        .slice(0, 8)
        .map((ev) => ({
            idade: ev.idade,
            anoAprox: ev.anoAprox,
            titulo: `${ev.significador} → ${ev.glyph} ${ev.promissor} (${ev.aspecto}, ${ev.sentido}, arco ${ev.arco}°)` ,
            mitigadoPor: ev.mitigadoPor || null,
            descricao: `${ev.significador} → ${ev.glyph} ${ev.promissor} (${ev.aspecto}, ${ev.sentido}, arco ${ev.arco}°)${ev.mitigadoPor ? ` [Amortecido por ${ev.mitigadoPor}]` : ""}`,
            significadoCompleto: ev.significadoDetalhado || `Arco equatorial crítico de ${ev.arco}° (~${ev.idade} anos) envolvendo ${ev.promissor}.`
        }));
    const valensCriticosAltos = (radarCrises7e9 || [])
        .filter((r) => r.nivel === "CRITICO_ALTO" && r.idade >= 18)
        .map((r) => ({
            idade: r.idade,
            anoAprox: bYear + r.idade,
            score: r.scoreRisco,
            sintese: r.sintese,
            significadoCompleto: r.leituraCompleta
        }));
    const estrelasAnaretas = (estrelasFixasDirigidas || [])
        .filter((st) => st.categoriaVital === "CRISE_ANARETA" && st.idadeExata >= 18)
        .map((st) => ({
            idade: st.idadeExata,
            anoAprox: st.anoAprox,
            estrela: st.estrela,
            ponto: st.pontoDirigido,
            natureza: st.natureza,
            janela: `${st.janelaAtuacao.inicio}–${st.janelaAtuacao.fim}a`,
            significadoCompleto: `${st.pontoDirigido} dirigido atinge ★ ${st.estrela} (${st.longitudeNatalAjustada}, natureza ${st.natureza}) aos ~${st.idadeExata} anos (~${st.anoAprox}, janela ${st.janelaAtuacao.inicio}–${st.janelaAtuacao.fim}a). ${st.efeitoVitalidade}`
        }));

    const metodosEstimativa = [
        {
            id: "alcocoden",
            metodo: "1. Cálculo da Reserva Vital pelo Alcocoden (al-Kadkhudāh)",
            autores: "Māshāʾallāh · ʿUmar al-Ṭabarī · Abū Maʿshar · Al-Bīrūnī · Guido Bonatti",
            processo: "Após eleger o Hyleg (Doador da Vida) em casa hilegíaca, identifica-se o planeta com maior dignidade essencial no grau do Hyleg que o enxerga por aspecto ptolomaico. Conforme sua força de casa e dignidade, atribui-se sua tabela de anos (Menores, Médios, Maiores ou Interpolação) e aplicam-se adições/subtrações por aspectos aplicativos de benéficos e maléficos.",
            resultadoChave: alcocoden?.encontrado
                ? `${alcocoden.planeta} · Base ${alcocoden.anosBase} anos → Final ${alcocoden.anosReservaVital} anos (~${Math.round(bYear + alcocoden.anosReservaVital)}) · Faixa principal: ${alcocoden.faixaMin} a ${alcocoden.faixaMax} anos`
                : "Sem Alcocoden clássico eleito por aspecto ptolomaico",
            leituraEspecifica: alcocoden?.encontrado
                ? `Neste mapa, ${alcocoden.planeta} (${alcocoden.posicao}, Casa ${alcocoden.casa}, aspecto ${alcocoden.aspectoAoHyleg}) fornece ${alcocoden.anosBase} anos pela coluna "${alcocoden.colunaLabel || alcocoden.colunaBase}". Após a cascata de modificadores (${alcocoden.auditoriaResumo?.deltaModificadores >= 0 ? "+" : ""}${alcocoden.auditoriaResumo?.deltaModificadores ?? 0} anos), a reserva vital estimada fixa-se em ${alcocoden.anosReservaVital} anos (~${Math.round(bYear + alcocoden.anosReservaVital)}). Na prática medieval, esta idade não é uma sentença isolada, mas o "teto de combustível" que indica em qual década os arcos anaretas do Tasyīr têm maior força conclusiva.`
                : "Quando nenhum planeta dignificado no grau do Hyleg o aspecta, a tradição árabe-medieval (Bonatti / Abū Maʿshar) orienta avaliar a duração da vida diretamente pelos arcos primários do Hyleg (Tasyīr) e pela força do Ascendente e da Fortuna."
        },
        {
            id: "tasyir",
            metodo: "2. Direções Primárias do Hyleg ao Anareta & Lotes Finais (Tasyīr)",
            autores: "Cláudio Ptolomeu (Tetrabiblos III.10) · Abū Maʿshar · Al-Bīrūnī · Guido Bonatti",
            processo: "Dirige-se o grau do Hyleg pelo equador celeste (arcos de Plácido com Chave de Naibod: 0°59'08″ = 1 ano solar) em sentido Direto e Converso até o encontro exato com o Anareta (al-Qāṭiʿ), maléficos, Pars Mortis ou Pars Anaretae, verificando se há Intercepção Benéfica (Júpiter/Vênus/Alcocoden em ±2,5 anos).",
            resultadoChave: dirsCriticasMorte.length
                ? `${dirsCriticasMorte.length} arco(s) anareta(s)/crítico(s) mapeado(s)`
                : "Nenhum arco anareta severo identificado na faixa",
            itens: dirsCriticasMorte
        },
        {
            id: "valens",
            metodo: "3. Convergência de Crises do 7º/9º Signo & Anos Climatéricos",
            autores: "Vettius Valens (Antologia, Livros III e IV) · Doroteu de Sídon",
            processo: "Cruza anualmente a profecção por signos inteiros do Ascendente e do Epikratetor quando alcançam o 7º signo (oposição) ou o 9º signo (crise superior), somando o peso dos Anos Climatéricos (múltiplos de 7 e 9, com ápice em 49 = 7×7 e 63 = 7×9) e a ocupação natal de maléficos/benéficos.",
            resultadoChave: valensCriticosAltos.length
                ? `${valensCriticosAltos.length} ano(s) de convergência crítica alta na vida adulta`
                : "Sem convergências críticas altas na vida adulta",
            itens: valensCriticosAltos
        },
        {
            id: "estrelas",
            metodo: "4. Contatos Dirigidos com Estrelas Fixas Anaretas (Precessão Natal)",
            autores: "Cláudio Ptolomeu · Al-Bīrūnī (Kitāb al-Tafhīm) · Guido Bonatti",
            processo: "Ajusta a longitude eclíptica J2000 das estrelas fixas de alto impacto vital (Algol, Hamal, Antares, Scheat) pela precessão de 50,29″/ano para o ano de nascimento e calcula o arco em Ascensão Oblíqua local a partir do Hyleg e do Ascendente (janela ativa de ±1° ≈ ±1 ano).",
            resultadoChave: estrelasAnaretas.length
                ? `${estrelasAnaretas.length} contato(s) com estrela anareta na vida adulta`
                : "Sem contatos com estrelas anaretas na vida adulta",
            itens: estrelasAnaretas
        }
    ];

    // Cálculo Clássico de Longevidade Máxima por Vettius Valens (Antologia, Livro III.14K/11P):
    // Soma dos 3 fatores da Fortuna: Tempo de Ascensão Local do signo da Fortuna + Anos Menores do 1º Dispositor + Anos Menores do 2º Dispositor
    const VALENS_MINOR_YEARS = { Saturno: 30, Júpiter: 12, Marte: 15, Sol: 19, Vênus: 8, Mercúrio: 20, Lua: 25 };
    const fortLonV = getFortunaLonForValens(calculo);
    const fortSignIdxV = Math.floor(norm360(fortLonV) / 30);
    const aoFortStart = calcAOLocal(fortSignIdxV * 30, latLocal);
    const aoFortEnd = calcAOLocal(((fortSignIdxV + 1) % 12) * 30, latLocal);
    const tempoAscFortuna = Number(norm360(aoFortEnd - aoFortStart).toFixed(2));
    const disp1FortNome = SIGNS[fortSignIdxV].regente;
    const disp1FortP = calculo.planetas[disp1FortNome];
    const anosDisp1 = VALENS_MINOR_YEARS[disp1FortNome] || 15;
    const disp2FortNome = SIGNS[disp1FortP.signIndex].regente;
    const anosDisp2 = VALENS_MINOR_YEARS[disp2FortNome] || 15;
    const valensSomaBruta = Number((tempoAscFortuna + anosDisp1 + anosDisp2).toFixed(1));
    const valensIdadeMaxima = Math.min(95, Math.round(valensSomaBruta));
    const valensAnoCivilMax = bYear + valensIdadeMaxima;

    // Cálculo de Teto Máximo por Subgrupo
    const tasyirIdadeFinal = alcocoden?.encontrado ? alcocoden.anosReservaVital : null;
    const tasyirIdadeMaxima = alcocoden?.encontrado
        ? alcocoden.faixaMax
        : (dirsCriticasMorte.length ? Math.round(dirsCriticasMorte[dirsCriticasMorte.length - 1].idade) : 75);
    const tasyirAnoCivilMax = bYear + Math.round(tasyirIdadeMaxima);

    // Medicina Humoral: sustentação constitucional (Al-Mizāj)
    const totQ = medicinaHumoral.qualidadesTotais;
    const valsQ = [totQ.quente, totQ.umido, totQ.frio, totQ.seco];
    const dispersaoHumoral = Math.max(...valsQ) - Math.min(...valsQ);
    const temGatilhoAgudo = (medicinaHumoral.anatomiaVulnerabilidades?.gatilhosAgudos || []).length > 0;
    const bonusSustentacao = dispersaoHumoral <= 2 && !temGatilhoAgudo ? 8 : (dispersaoHumoral <= 3 ? 5 : 2);
    const baseHumoralRef = Math.max(tasyirIdadeMaxima, valensIdadeMaxima);
    const humoralIdadeMaxima = Math.min(95, Math.round(baseHumoralRef + bonusSustentacao));
    const humoralAnoCivilMax = bYear + humoralIdadeMaxima;

    const estimativasPorSubgrupo = {
        tasyirMedieval: {
            titulo: "Estimativa de Longevidade — Tasyīr Medieval (Alcocoden + Direções + Estrelas Fixas)",
            autores: "Māshāʾallāh · ʿUmar al-Ṭabarī · Abū Maʿshar · Al-Bīrūnī · Guido Bonatti · Ptolomeu",
            idadeReferencia: tasyirIdadeFinal,
            idadeMaximaEstimada: tasyirIdadeMaxima,
            anoCivilMaximo: tasyirAnoCivilMax,
            faixaTexto: alcocoden?.encontrado ? `${alcocoden.faixaMin} a ${alcocoden.faixaMax} anos` : `Até ~${tasyirIdadeMaxima} anos`,
            processo: "Elege o Hyleg nas casas hilegíacas (1, 10, 11, 7, 9), encontra o Alcocoden (planeta mais dignificado que aspecta o Hyleg), aplica a tabela de anos (Menores/Médios/Maiores) com modificadores aplicativos e cruza com os arcos equatoriais (Plácido/Naibod) ao Anareta, Lotes Finais e Estrelas Fixas.",
            sintese: alcocoden?.encontrado
                ? `Alcocoden ${alcocoden.planeta} (${alcocoden.colunaLabel || alcocoden.colunaBase}): reserva base de ${alcocoden.anosBase} anos e reserva final de ${alcocoden.anosReservaVital} anos (~${Math.round(bYear + alcocoden.anosReservaVital)}), com teto máximo estimado em ${tasyirIdadeMaxima} anos (~${tasyirAnoCivilMax}).`
                : `Sem Alcocoden ptolomaico; teto de referência estimado pelos arcos primários do Hyleg até ${tasyirIdadeMaxima} anos (~${tasyirAnoCivilMax}).`,
            direcoesCriticas: dirsCriticasMorte,
            estrelasAnaretas
        },
        aphesisValens: {
            titulo: "Estimativa de Longevidade — Aphesis & Lote da Fortuna (Vettius Valens)",
            autores: "Vettius Valens (Antologia, Livros III.14K, III.15K e IV) · Doroteu de Sídon",
            idadeMaximaEstimada: valensIdadeMaxima,
            anoCivilMaximo: valensAnoCivilMax,
            somaBruta: valensSomaBruta,
            formulaDetalhada: `Ascensão Oblíqua local de ${SIGNS[fortSignIdxV].nome} (${tempoAscFortuna}°) + Anos Menores de ${disp1FortNome} (${anosDisp1}a) + Anos Menores de ${disp2FortNome} (${anosDisp2}a) = ${valensSomaBruta} anos`,
            processo: "No Livro III.14K da Antologia, Vettius Valens estima o teto de longevidade somando o tempo de ascensão do signo do Lote da Fortuna na latitude natal aos anos menores de seu dispositor e do dispositor seguinte, cruzando esse horizonte com as Crises do 7º/9º signo e os Anos Climatéricos (múltiplos de 7 e 9, especialmente 49 e 63).",
            sintese: `Pela soma dos 3 fatores da Fortuna em ${SIGNS[fortSignIdxV].nome} (${disp1FortNome} → ${disp2FortNome}), a idade máxima estimada pelo método de Valens é de ${valensIdadeMaxima} anos (~${valensAnoCivilMax}).`,
            convergenciasCriticas: valensCriticosAltos
        },
        medicinaHumoral: {
            titulo: "Sustentação Constitucional & Potencial Máximo — Medicina Humoral (Al-Mizāj)",
            autores: "Galeno · Ibn Sīnā (Cânone da Medicina) · Abraham Ibn Ezra",
            idadeMaximaEstimada: humoralIdadeMaxima,
            anoCivilMaximo: humoralAnoCivilMax,
            bonusSustentacao,
            dispersaoHumoral,
            processo: "A Medicina Humoral não impõe um corte fatalista: ela avalia o grau de equilíbrio das 4 qualidades primitivas (Quente, Úmido, Frio, Seco) e a presença de gatilhos agudos ao Ascendente para estimar o potencial máximo de preservação orgânica quando o protocolo das 6 Coisas Não-Naturais é seguido com disciplina.",
            sintese: `Com temperamento ${medicinaHumoral.temperamentoPrimario} / ${medicinaHumoral.temperamentoSecundario} (dispersão humoral ${dispersaoHumoral} pts${temGatilhoAgudo ? ", com gatilho agudo ao horizonte" : ", sem gatilho agudo tenso ao horizonte"}), a manutenção disciplinada das 6 Coisas Não-Naturais favorece a sustentação do organismo até o potencial máximo de ~${humoralIdadeMaxima} anos (~${humoralAnoCivilMax}).`
        }
    };

    const estimativasLongevidade = {
        alcocodenEncontrado: Boolean(alcocoden?.encontrado),
        planetaAlcocoden: alcocoden?.planeta || "—",
        anosBase: alcocoden?.anosBase ?? null,
        anosFinais: alcocoden?.anosReservaVital ?? null,
        anoCivilEstimado: alcocoden?.anosReservaVital ? Math.round(bYear + alcocoden.anosReservaVital) : null,
        faixaMin: alcocoden?.faixaMin ?? null,
        faixaMax: alcocoden?.faixaMax ?? null,
        colunaLabel: alcocoden?.colunaLabel || alcocoden?.colunaBase || "",
        direcoesCriticasMorte: dirsCriticasMorte,
        valensCriticosAltos,
        estrelasAnaretas,
        metodosEstimativa,
        sinteseDireta: alcocoden?.encontrado
            ? `Pelo cálculo clássico do Alcocoden (${alcocoden.planeta}, ${alcocoden.colunaLabel || alcocoden.colunaBase} — Māshāʾallāh / Bonatti), a estimativa base é de ${alcocoden.anosBase} anos e a estimativa final após modificadores é de ${alcocoden.anosReservaVital} anos (~${Math.round(bYear + alcocoden.anosReservaVital)}), com faixa principal de encerramento/teste vital entre ${alcocoden.faixaMin} e ${alcocoden.faixaMax} anos. Pela Regra da Repetição, os anos em que múltiplos métodos (Alcocoden + Tasyīr + Valens 7º/9º + Estrelas Fixas) coincidem representam os marcos mais conclusivos de crise vital ou término da vida.`
            : `Sem Alcocoden clássico eleito por aspecto ptolomaico; a avaliação das idades críticas apoia-se na convergência entre Direções Primárias do Hyleg (Tasyīr), Radar de Vettius Valens (7º/9º + Climatéricos) e Estrelas Fixas Dirigidas.`
    };

    return {
        mapa: {
            id: mapa.id,
            nome: mapa.nome,
            dataNascimento: mapa.dataNascimento,
            seita: calculo.seita,
            idadeAtual,
            temperamento: calculo.temperamento?.principal || "Equilibrado",
            temperamentoContagem: calculo.temperamento?.contagem || null
        },
        introducao: VIT_DICT.introducao_aba,
        notaEtica: "As análises deste módulo baseiam-se na medicina humoral e na astrologia clássica árabe-medieval como ferramentas educativas de prevenção e autoconhecimento, não substituindo diagnóstico ou acompanhamento médico.",
        glossarioDidatico: {
            anosClimatericos: "Ciclos clássicos de renovação orgânica a cada 7 e 9 anos (com marco principal aos 63 anos = 7 × 9), úteis para reforçar exames preventivos e ajustes de rotina.",
            intercepcaoBenefica: "Quando Júpiter, Vênus ou o Alcocoden formam aspecto harmônico próximo (±2,5 anos) a uma direção exigente, amortecendo desgastes e favorecendo a recuperação."
        },
        hyleg,
        alcocoden,
        auditoriaTecnica: {
            hylegAprovados: hyleg?.aprovadosCount ?? 0,
            totalCandidatosHyleg: hyleg?.totalCandidatos ?? (hyleg?.auditoria?.length || 0),
            divisorTermoHyleg: hyleg?.divisorTermoHyleg || null,
            alcocodenBase: alcocoden?.anosBase ?? null,
            alcocodenDelta: alcocoden?.auditoriaResumo?.deltaModificadores ?? 0,
            alcocodenFinal: alcocoden?.anosReservaVital ?? null,
            lotesBloco3Total: bloco3.lotesFinais?.length || 0,
            direcoesComPars: direcoes.filter((ev) => /Pars Mortis|Pars Anaretae/i.test(ev.promissor)).length
        },
        anareta: bloco3.anareta,
        lotesFinais: bloco3.lotesFinais,
        analiseCasa8: bloco3.analiseCasa8,
        analiseCasa4: bloco3.analiseCasa4,
        mapaAnatomico,
        historicoVitalidade,
        radarSaude12Meses,
        regimeHumoral,
        confirmacaoValens,
        aphesisValens: { idadeDecimal: Math.max(0, idadeDecimal), latLocal, triplicidadeFases: triplicidadeFasesValens, aphesisAscendente, aphesisEpikratetor, radarCrises7e9 },
        medicinaHumoral,
        estrelasFixasDirigidas,
        estimativasLongevidade,
        estimativasPorSubgrupo,
        direcoesHyleg: direcoesEnriquecidas,
        tabelaAnosClassica: ALCOCODEN_YEARS
    };
}

module.exports = {
    calculateLongevityAnalysis,
    calcHyleg,
    calcAlcocoden,
    placidusArcs,
    NAIBOD_KEY,
    ALCOCODEN_YEARS,
    PLANETARY_YEARS: ALCOCODEN_YEARS
};