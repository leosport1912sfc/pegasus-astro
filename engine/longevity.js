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

    return { anareta, lotesFinais, analiseCasa8, analiseCasa4 };
}

/* ==========================================================================
   BLOCO 5: HISTÓRICO BIOGRÁFICO DA SAÚDE (0 A 90 ANOS) + ANOS CLIMATÉRICOS
   ========================================================================== */
function generateHealthBiography(calculo, mapa, hylegRes, alcocoden, anareta, direcoes, idadeAtual, lotesFinais = []) {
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

        for (let day = 1; day <= daysInMonth; day += 2) {
            const tm = Astronomy.MakeTime(new Date(Date.UTC(y, m, day, 12, 0, 0)));
            for (const [pNome, body, tipoP] of [["Saturno", "Saturn", "mal"], ["Marte", "Mars", "mal"], ["Júpiter", "Jupiter", "ben"], ["Vênus", "Venus", "ben"]]) {
                const tLon = getPlanetLon(body, tm);
                const tCasa = ((Math.floor(tLon / 30) - ascSignIdx + 12) % 12) + 1;
                if (day === 15 && tipoP === "mal" && [6, 8, 12].includes(tCasa)) {
                    scoreVig += 18;
                    eventos.push({ tipo: "vigilancia", texto: `${pNome} transita pela Casa ${tCasa} natal: ${pNome === "Saturno" ? "tende a gerar fadiga acumulada ou rigidez; priorize sono, aquecimento e exames de rotina" : "eleva o ritmo físico e o risco de desgaste por pressa; evite sobrecarga e excessos"}.` });
                }
                for (const pt of pontosVig) {
                    const diff = angularDiff(tLon, pt.lon);
                    const allowed = tipoP === "mal" ? [0, 90, 180] : [0, 60, 120];
                    for (const deg of allowed) {
                        if (Math.abs(diff - deg) <= 1.8) {
                            const aspN = deg === 0 ? "Conjunção" : deg === 60 ? "Sextil" : deg === 90 ? "Quadratura" : deg === 120 ? "Trígono" : "Oposição";
                            const k = `${pNome}_${aspN}_${pt.nome}`;
                            if (!seen.has(k)) {
                                seen.add(k);
                                if (tipoP === "mal") {
                                    scoreVig += 24;
                                    eventos.push({ tipo: "vigilancia", texto: `${pNome} em ${aspN} ao ${pt.nome} (~dia ${day}): ${pNome === "Saturno" ? "cobra moderação, descanso reparador e cuidado preventivo contra cansaço crônico" : "pede calma para evitar inflamações, estresse agudo ou imprudência física"}.` });
                                } else {
                                    scoreRec += 24;
                                    eventos.push({ tipo: "recuperacao", texto: `${pNome} em ${aspN} ao ${pt.nome} (~dia ${day} — suporte vital): ${pNome === "Júpiter" ? "favorece regeneração orgânica, boa resposta a tratamentos e alívio de tensões" : "traz equilíbrio, bem-estar físico e recuperação gradual da vitalidade"}.` });
                                }
                            }
                        }
                    }
                }
            }
        }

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
            eventos: eventos.slice(0, 5)
        });
    }
    return meses;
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

    const historicoVitalidade = generateHealthBiography(calculo, mapa, hyleg, alcocoden, bloco3.anareta, direcoes, idadeAtual, bloco3.lotesFinais);
    const mapaAnatomico = buildAnatomicalMap(calculo, hyleg, bloco3.anareta);
    const radarSaude12Meses = buildMonthlyHealthRadar(calculo, mapa, hyleg, alcocoden, bloco3.anareta, refDate);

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
        direcoesHyleg: direcoes,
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