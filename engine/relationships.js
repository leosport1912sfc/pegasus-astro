const Astronomy = require("astronomy-engine");
const { norm360, getPlanetLon, calcAngles } = require("./ephemeris");
const { SIGNS, TRIPLICITY, decomposeLon, getDignityRulersAt, calcTwelfthPart } = require("./traditional");
const { angularDiff } = require("./today");
const { placidusArcs, NAIBOD_KEY } = require("./longevity");
const { DICIONARIOS_PEGASUS, getDictEntry } = require("./dicionarios-modulos");

const REL_DICT = DICIONARIOS_PEGASUS.aba_relacionamentos;

const PLANET_MOIETY = { Sol: 7.5, Lua: 6.0, Saturno: 4.5, Júpiter: 4.5, Marte: 4.0, Vênus: 3.5, Mercúrio: 3.5 };
const PTOLEMAIC = [
    { nome: "Conjunção", glyph: "☌", deg: 0, tipo: "conj" },
    { nome: "Sextil", glyph: "∗", deg: 60, tipo: "harm" },
    { nome: "Quadratura", glyph: "□", deg: 90, tipo: "tens" },
    { nome: "Trígono", glyph: "△", deg: 120, tipo: "harm" },
    { nome: "Oposição", glyph: "☍", deg: 180, tipo: "tens" }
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

const MESES_SHORT = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
const MESES_FULL = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

function checkAspectSimple(deg1, deg2, orbeMax = 2.0) {
    const diff = angularDiff(deg1, deg2);
    for (const asp of PTOLEMAIC) {
        const orb = Math.abs(diff - asp.deg);
        if (orb <= orbeMax) {
            return { tipo: asp.nome, glyph: asp.glyph, angulo: asp.deg, orb: Number(orb.toFixed(2)) };
        }
    }
    return null;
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
    const [y = 1995, m = 1, d = 1] = String(mapa?.dataNascimento || "1995-01-01").split("-").map(Number);
    const [hh = 12, mm = 0] = String(mapa?.horaNascimento || "12:00").split(":").map(Number);
    const tz = Number(mapa?.fusoHorario ?? -3);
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
}

/* Os 6 Lotes Árabes Relacionais */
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
    const espLon = getEspiritLon(calculo);

    const reg7Nome = SIGNS[(ascSignIdx + 6) % 12].regente;
    const reg7Lon = calculo.planetas[reg7Nome].lon;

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
        build("Casamento_Arabe", "Lote do Casamento (Árabe / Valens)", "casamento", ascLon + dscLon - venLon, "ASC + DSC − Vênus (Não inverte)", "casamento_arabe"),
        build("Casamento_Hermetico", "Lote do Casamento (Hermético)", "casamento", hermLon, hermFormula, "casamento_hermetico"),
        build("Eros", "Lote de Eros (Sahm al-ʿIshq)", "eros", isDiurnal ? (ascLon + venLon - espLon) : (ascLon + espLon - venLon), isDiurnal ? "ASC + Vênus − Espírito (Diurno)" : "ASC + Espírito − Vênus (Noturno)", "eros"),
        build("Uniao_Encontro", "Lote da União / Encontro (Abū Maʿshar 7.2)", "encontro", ascLon + dscLon - reg7Lon, "ASC + DSC − Regente C7 (Não inverte)", "uniao_encontro"),
        build("Amor_Prazer", "Lote do Amor e Prazer (Abū Maʿshar 5.3)", "eros", isDiurnal ? (ascLon + venLon - solLon) : (ascLon + solLon - venLon), isDiurnal ? "ASC + Vênus − Sol (Diurno)" : "ASC + Sol − Vênus (Noturno)", "amor_prazer"),
        build("Facilidade_Casamento", "Lote da Facilidade no Casamento (Abū Maʿshar 7.4)", "encontro", isDiurnal ? (ascLon + venLon - luaLon) : (ascLon + luaLon - venLon), isDiurnal ? "ASC + Vênus − Lua (Diurno)" : "ASC + Lua − Vênus (Noturno)", "facilidade_casamento")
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
    const refMs = Date.UTC(y, m - 1, d, 12, 0, 0);
    const daysSinceBday = Math.max(0, Math.floor((refMs - lastBdayMs) / DAY_MS));

    const monthStep = Math.floor(daysSinceBday / 30);
    const iniMs = lastBdayMs + monthStep * 30 * DAY_MS;
    const fimMs = iniMs + 29 * DAY_MS;

    const fmtDDMM = (ms) => {
        const dt = new Date(ms);
        return `${String(dt.getUTCDate()).padStart(2, "0")}/${String(dt.getUTCMonth() + 1).padStart(2, "0")}`;
    };

    const ascSignIdx = calculo.angulos.asc.signIndex;
    const profAnualCasa = (age % 12) + 1;
    const profAnualSignIdx = (ascSignIdx + profAnualCasa - 1) % 12;
    const profMensalCasa = ((profAnualCasa - 1 + monthStep) % 12) + 1;
    const profMensalSignIdx = (ascSignIdx + profMensalCasa - 1) % 12;

    return {
        age,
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

function calcRelationalPrimaryDirections(calculo, mapa, lots, reg7Nome) {
    const dsc = norm360(calculo.angulos.dsc?.lon ?? (calculo.angulos.asc.lon + 180));
    const birthYear = Number(String(mapa.dataNascimento).slice(0, 4)) || 2000;
    const promissores = [
        ["Vênus", calculo.planetas.Vênus.lon],
        ["Lua", calculo.planetas.Lua.lon],
        ["Sol", calculo.planetas.Sol.lon],
        [`Regente C7 (${reg7Nome})`, calculo.planetas[reg7Nome].lon],
        ["Lote Casamento (Hermético)", lots[1].lon],
        ["Lote Casamento (Árabe)", lots[0].lon]
    ];

    const marcos = [];
    for (const [nome, deg] of promissores) {
        const arcoDireto = norm360(deg - dsc);
        const idadeDireta = Number((arcoDireto / NAIBOD_KEY).toFixed(1));
        if (idadeDireta >= 15.0 && idadeDireta <= 85.0) {
            marcos.push({
                idadeExata: idadeDireta,
                anoAprox: birthYear + Math.floor(idadeDireta),
                sentido: "Direta",
                descricao: `Direção Primária: ${nome} alcança o Descendente (Casa 7)`
            });
        }

        const arcoConverso = norm360(dsc - deg);
        const idadeConversa = Number((arcoConverso / NAIBOD_KEY).toFixed(1));
        if (idadeConversa >= 15.0 && idadeConversa <= 85.0) {
            marcos.push({
                idadeExata: idadeConversa,
                anoAprox: birthYear + Math.floor(idadeConversa),
                sentido: "Conversa",
                descricao: `Direção Primária Conversa: Descendente alcança ${nome}`
            });
        }
    }
    return marcos.sort((a, b) => a.idadeExata - b.idadeExata);
}

/* ==========================================================================
   HISTÓRICO BIOGRÁFICO DA VIDA INTEIRA (0 A 85 ANOS)
   ========================================================================== */
function generateLifetimeBiography(calculo, mapa, lots, reg7Nome, idadeAtual, idadeMax = 85) {
    const anoNasc = Number(String(mapa.dataNascimento).slice(0, 4)) || 2000;
    const ascSignIdx = calculo.angulos.asc.signIndex;
    const seita = calculo.seita || "Diurna";

    const loteCasHermIdx = lots[1].signIndex;
    const loteErosIdx = lots[2].signIndex;

    const dispositoresChave = new Set([
        reg7Nome,
        "Vênus",
        lots[0].dispositor,
        lots[1].dispositor,
        lots[2].dispositor
    ]);

    const direcoes = calcRelationalPrimaryDirections(calculo, mapa, lots, reg7Nome);
    const linhaDoTempo = [];

    for (let idade = 0; idade <= idadeMax; idade++) {
        const anoCivil = anoNasc + idade;
        const casaProf = (idade % 12) + 1;
        const sigProfIdx = (ascSignIdx + idade) % 12;
        const senhorAno = SIGNS[sigProfIdx].regente;

        const sigProfLoteIdx = (loteCasHermIdx + idade) % 12;
        const casaProfLote = ((sigProfLoteIdx - ascSignIdx + 12) % 12) + 1;

        const sigProfErosIdx = (loteErosIdx + idade) % 12;
        const casaProfEros = ((sigProfErosIdx - ascSignIdx + 12) % 12) + 1;

        const fird = calcFirdariaByAge(idade, seita);

        let score = 0;
        const gatilhos = [];
        const focoSet = new Set();

        if ([5, 7, 11].includes(casaProf)) {
            score += 30;
            gatilhos.push(`Profecção Anual na Casa ${casaProf} (${SIGNS[sigProfIdx].nome})`);
            focoSet.add(casaProf === 7 ? "Casamento / Parceria Formal" : "Romance / Encontros");
        }

        if (dispositoresChave.has(senhorAno)) {
            score += 20;
            gatilhos.push(`Senhor do Ano: ${senhorAno} (regente afetivo)`);
        }

        if ([1, 7, 10].includes(casaProfLote)) {
            score += 25;
            gatilhos.push(`Lote do Casamento profectado atinge a Casa ${casaProfLote} (${SIGNS[sigProfLoteIdx].nome})`);
            focoSet.add("Casamento / Compromisso");
        }

        if ([1, 5, 7].includes(casaProfEros)) {
            score += 15;
            gatilhos.push(`Lote de Eros profectado na Casa ${casaProfEros} (${SIGNS[sigProfErosIdx].nome})`);
            focoSet.add("Paixão / Namoro");
        }

        if (dispositoresChave.has(fird.maior) || dispositoresChave.has(fird.sub)) {
            score += 15;
            gatilhos.push(`Firdaria ativa: ${fird.maior} / ${fird.sub}`);
        }

        const dpAtivas = direcoes.filter((dp) => Math.abs(dp.idadeExata - idade) <= 1.0);
        for (const dp of dpAtivas) {
            score += 25;
            gatilhos.push(`${dp.descricao} (~${dp.idadeExata} anos)`);
            focoSet.add("Marco Biográfico");
        }

        const scoreFinal = Math.min(100, score);
        const classificacao = scoreFinal >= 65
            ? "Pico Maior de Relacionamento"
            : scoreFinal >= 40
                ? "Janela Aberta (Favorável)"
                : scoreFinal >= 20
                    ? "Movimentação Moderada"
                    : "Período Neutro";

        linhaDoTempo.push({
            idade,
            periodo: `${anoCivil}–${anoCivil + 1}`,
            anoCivil,
            atual: idade === idadeAtual,
            casaProfeccao: casaProf,
            signoProfeccao: SIGNS[sigProfIdx].nome,
            senhorAno,
            loteCasamentoProfCasa: casaProfLote,
            loteCasamentoProfSigno: SIGNS[sigProfLoteIdx].nome,
            loteErosProfCasa: casaProfEros,
            loteErosProfSigno: SIGNS[sigProfErosIdx].nome,
            firdaria: `${fird.maior} / ${fird.sub}`,
            scoreAtivacao: scoreFinal,
            classificacao,
            focoPredominante: focoSet.size ? [...focoSet] : ["Rotina / Outras Áreas"],
            gatilhos
        });
    }

    return linhaDoTempo;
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
                const nextLon = norm360(planetP.lon + (planetP.retrograde ? -0.15 : 0.15));
                const nextOrb = Math.abs(angularDiff(nextLon, other.lon) - asp.deg);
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
   PARTE 1: MÓDULO INDIVIDUAL (PROMESSA + HISTÓRICO 0–85 ANOS + RADAR 12 MESES)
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
    const ramcNorm = norm360(Math.atan2(Math.sin(calculo.angulos.mc.lon * Math.PI / 180) * Math.cos(23.4392911 * Math.PI / 180), Math.cos(calculo.angulos.mc.lon * Math.PI / 180)) * 180 / Math.PI);
    const birthYear = Number(String(mapa.dataNascimento).slice(0, 4)) || 2000;

    const direcoesAfetivas = [];
    for (const ds of [{ nome: "Descendente", lon: dscPos.lon }, { nome: "Vênus", lon: venus.lon }, { nome: "Casamento (Árabe)", lon: lotes[0].lon }, { nome: "Casamento (Hermético)", lon: lotes[1].lon }]) {
        for (const dpNome of [...new Set(["Vênus", "Júpiter", "Lua", "Sol", reg7Nome])]) {
            if (ds.nome === dpNome) continue;
            const dp = calculo.planetas[dpNome];
            if (!dp) continue;
            const { arcDirect, arcConverse } = placidusArcs(ds.lon, dp.lon, ramcNorm, mapa.latitude);
            for (const [sentido, arc] of [["Direta", arcDirect], ["Conversa", arcConverse]]) {
                const idade = Number((arc / NAIBOD_KEY).toFixed(1));
                if (idade >= Math.max(14, profAtual.age - 1.0) && idade <= profAtual.age + 8) {
                    direcoesAfetivas.push({ significador: ds.nome, promissor: dpNome, sentido, idade, anoAprox: Math.round(birthYear + idade), atual: Math.abs(idade - profAtual.age) <= 1.0 });
                }
            }
        }
    }
    direcoesAfetivas.sort((a, b) => a.idade - b.idade);
    const temDirecaoAtual = direcoesAfetivas.some((d) => d.atual);

    const historicoVidaInteira = generateLifetimeBiography(calculo, mapa, lotes, reg7Nome, profAtual.age, 85);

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
                                dayHitsMap.set(key, {
                                    dia: day,
                                    dataBR: `${String(day).padStart(2, "0")}/${String(m + 1).padStart(2, "0")}/${y}`,
                                    transito: tNome,
                                    aspecto: aspNome,
                                    alvo: pt.nome,
                                    cat: pt.cat,
                                    orb: Number(err.toFixed(2)),
                                    isSenhorAno: tNome === profMes.senhorAno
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

    return {
        mapa: { id: mapa.id, nome: mapa.nome, sexo: mapa.sexo, seita: calculo.seita, idadeAtual: profAtual.age },
        introducao: REL_DICT.introducao_aba,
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
        historicoVidaInteira,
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
            conexoes.push({
                categoriaRessonancia: mesmoGrau ? "conjuncao_exata" : "aspecto_exato",
                tipoConexao: mesmoGrau ? "Mesmo Grau / Conjunção Exata" : `Aspecto Exato (${asp.tipo})`,
                prioridade: mesmoGrau ? 1 : 2,
                pontoA: `${nomeA} (${posA})`,
                pontoB: `${nomeB} (${posB})`,
                orb: asp.orb,
                significado: mesmoGrau
                    ? "Qualquer trânsito ou lunação neste grau ativa simultaneamente o ponto afetivo de ambos."
                    : "Trânsitos sobre este eixo disparam ambos os mapas ao mesmo tempo por aspecto harmônico ou dinâmico."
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
function calcHistoricalInterChartContacts(calcA, mapaA, calcB, mapaB, lotsA, lotsB, reg7A, reg7B, sanA, sanB) {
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

    const fmtBR = (dt) => {
        const d = String(dt.getUTCDate()).padStart(2, "0");
        const m = String(dt.getUTCMonth() + 1).padStart(2, "0");
        return `${d}/${m}/${dt.getUTCFullYear()}`;
    };

    const fmtMesAno = (dt) => `${MESES_FULL[dt.getUTCMonth()]} de ${dt.getUTCFullYear()}`;

    const describeMeaning = (nome1, nome2, tipo) => {
        const s = `${nome1} ${nome2}`.toLowerCase();
        if (tipo === "encontro_identico") {
            return `Convergência rara de sincronia mútua: o mesmo ponto (${nome1}) de ambos encontra-se no mesmo grau do zodíaco, criando um marco biográfico de forte espelhamento, reconhecimento imediato e alinhamento de destino.`;
        }
        if (s.includes("san") || s.includes("sizígia")) {
            return "Ativação pela Sizígia Pré-Natal (SAN): toca a lunação anterior ao nascimento (Māshāʾallāh / Ibn Ezra), despertando reconhecimento imediato e vínculos de forte marca vital.";
        }
        if (s.includes("vértex") || s.includes("vertex")) {
            return "Ativação do eixo do Vértex (Ponto do Destino): marca encontros imprevistos, viradas súbitas de trajetória e sincronicidades que aproximam os dois caminhos.";
        }
        if (s.includes("casamento") && !s.includes("facilidade")) {
            return "Ativação direta de compromisso e formalização: janela clássica de noivado, casamento, morar junto ou decisões sérias que definem o futuro do casal.";
        }
        if (s.includes("união") || s.includes("facilidade")) {
            return "Abertura de caminhos para encontro e aproximação: favorece cruzar caminhos, reencontros espontâneos e fluidez para engatar ou retomar um vínculo sem entraves.";
        }
        if (s.includes("eros") || s.includes("amor e prazer")) {
            return "Despertar de química, magnetismo e romance: período favorável a paixão, reaproximação afetiva, início de namoro ou renovação intensa do desejo e contentamento mútuo.";
        }
        if (s.includes("fortuna")) {
            return "Sincronia pelo Lote da Fortuna (Tychē): alinha o cotidiano, o bem-estar físico e as condições materiais de ambos, favorecendo convivência próspera e apoio prático.";
        }
        if (s.includes("nodo norte")) {
            return "Ativação pelo Nodo Norte (Cabeça do Dragão): amplifica oportunidades de união, acelera aproximações marcantes e expande o horizonte compartilhado.";
        }
        if (s.includes("nodo sul")) {
            return "Ativação pelo Nodo Sul (Cauda do Dragão): pede depuração de padrões antigos, clareza de limites e resgate maduro de vínculos com história em comum.";
        }
        if (s.includes("dod.")) {
            return "Ativação pela Dodecatemória (12ª Parte): desperta afinidades sutis e traços discretos do par que normalmente ficam nos bastidores, trazendo revelações afetivas.";
        }
        if (s.includes("dsc") || s.includes("reg. c7")) {
            return "Ativação do eixo de parceria (Casa 7): momento propício para encontro decisivo, reencontro marcante ou transição de amizade para relacionamento assumido.";
        }
        if (s.includes("vênus")) {
            return "Toque direto do significador natural do amor: favorece concórdia, declarações de afeto, cura de distâncias e abertura emocional genuína.";
        }
        if (s.includes("sol") || s.includes("lua")) {
            return "Alinhamento dos luminares: traz clareza de propósito, acolhimento cotidiano e sintonia prática entre o ritmo de vida e os planos de ambos.";
        }
        return "Contato estrutural de alta relevância: coloca os dois nativos na mesma sintonia temporal, favorecendo iniciativas concretas e aproximação.";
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

        if (sanObj && sanObj.lon !== undefined) {
            list.push({ nome: "SAN (Sizígia)", lon: norm360(sanObj.lon) });
        }
        if (calc.angulos.vertex?.lon !== undefined) {
            list.push({ nome: "Vértex", lon: norm360(calc.angulos.vertex.lon) });
        }

        return list;
    };

    const coreA = getCorePoints(calcA, lotsA, reg7A, sanA);
    const coreB = getCorePoints(calcB, lotsB, reg7B, sanB);
    const encontros = [];
    const seen = new Set();

    const scanDirectedToNatal = (srcList, srcBirth, srcNome, dstList, dstNome) => {
        for (const pSrc of srcList) {
            for (const pDst of dstList) {
                for (const [sentido, arco] of [["Direta", norm360(pDst.lon - pSrc.lon)], ["Conversa", norm360(pSrc.lon - pDst.lon)]]) {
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
                        periodoDias: `${fmtBR(dtIni)} a ${fmtBR(dtFim)} (pico em ${fmtBR(dtPico)} · 60 dias)`,
                        tipo: "direcao_cruzada",
                        badge: `Direção ${sentido}`,
                        idades: `${mapaA.nome}: ${ageA}a · ${mapaB.nome}: ${ageB}a`,
                        titulo: `${pSrc.nome} (${srcNome}) dirigido alcança ${pDst.nome} natal (${dstNome})`,
                        detalhe: `Arco primário de ${arco.toFixed(1)}° levando ${pSrc.nome} de ${srcNome} à conjunção exata com ${pDst.nome} natal de ${dstNome} (${decomposeLon(pDst.lon).formatado}).`,
                        significado: describeMeaning(pSrc.nome, pDst.nome, "direcao_cruzada")
                    });
                }
            }
        }
    };

    scanDirectedToNatal(coreA, bA, mapaA.nome, coreB, mapaB.nome);
    scanDirectedToNatal(coreB, bB, mapaB.nome, coreA, mapaA.nome);

    for (const pA of coreA) {
        const pB = coreB.find((x) => x.nome === pA.nome);
        if (!pB) continue;
        const baseDiff = norm360(pB.lon - pA.lon);
        const midBirthMs = (bA.ms + bB.ms) / 2;

        for (const extra of [0, 360]) {
            const deltaY = (baseDiff + extra) / (2 * NAIBOD_KEY);
            const picoMs = midBirthMs + deltaY * SOLAR_YEAR_MS;
            const dtPico = new Date(picoMs);
            const anoCivil = dtPico.getUTCFullYear();

            if (anoCivil >= anoMin && anoCivil <= anoMax) {
                const grauEncontro = norm360(pA.lon + ((picoMs - bA.ms) / SOLAR_YEAR_MS) * NAIBOD_KEY);
                const key = `dyn_${anoCivil}_${pA.nome}`;
                if (!seen.has(key)) {
                    seen.add(key);
                    const dtIni = new Date(picoMs - 30 * DAY_MS);
                    const dtFim = new Date(picoMs + 30 * DAY_MS);
                    const ageA = Math.floor((picoMs - bA.ms) / SOLAR_YEAR_MS);
                    const ageB = Math.floor((picoMs - bB.ms) / SOLAR_YEAR_MS);

                    encontros.push({
                        ano: anoCivil,
                        mesOrdenacao: dtPico.getUTCMonth() + 1,
                        mesAno: fmtMesAno(dtPico),
                        periodoDias: `${fmtBR(dtIni)} a ${fmtBR(dtFim)} (pico em ${fmtBR(dtPico)} · 60 dias)`,
                        tipo: "encontro_identico",
                        badge: "Ponto Idêntico (A × B)",
                        idades: `${mapaA.nome}: ${ageA}a · ${mapaB.nome}: ${ageB}a`,
                        titulo: `${pA.nome} de ${mapaA.nome} e ${pB.nome} de ${mapaB.nome} se encontram no mesmo grau`,
                        detalhe: `Por direção direta/conversa, o ponto ${pA.nome} de ambos converge exatamente em ${decomposeLon(grauEncontro).formatado}.`,
                        significado: describeMeaning(pA.nome, pB.nome, "encontro_identico")
                    });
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

    for (let ano = anoMin; ano <= anoMax; ano++) {
        const ageA = ano - bA.y;
        const ageB = ano - bB.y;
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
            const iniA = Date.UTC(ano, bA.m - 1, bA.d, 12, 0, 0);
            const fimA = Date.UTC(ano + 1, bA.m - 1, bA.d, 12, 0, 0);
            const iniB = Date.UTC(ano, bB.m - 1, bB.d, 12, 0, 0);
            const fimB = Date.UTC(ano + 1, bB.m - 1, bB.d, 12, 0, 0);

            const overlapIniMs = Math.max(iniA, iniB);
            const overlapFimMs = Math.min(fimA, fimB);
            const dtIni = new Date(overlapIniMs);
            const dtFim = new Date(Math.max(overlapIniMs + DAY_MS, overlapFimMs));
            const diasSobreposicao = Math.max(1, Math.round((dtFim.getTime() - dtIni.getTime()) / DAY_MS));

            encontros.push({
                ano,
                mesOrdenacao: dtIni.getUTCMonth() + 1,
                mesAno: `${MESES_SHORT[dtIni.getUTCMonth()]}/${dtIni.getUTCFullYear()} a ${MESES_SHORT[dtFim.getUTCMonth()]}/${dtFim.getUTCFullYear()}`,
                periodoDias: `${fmtBR(dtIni)} a ${fmtBR(dtFim)} (${diasSobreposicao} dias em comum)`,
                tipo: "profeccao_coincidente",
                badge: "Profecção Coincidente",
                idades: `${mapaA.nome}: ${ageA}a · ${mapaB.nome}: ${ageB}a`,
                titulo: `Sincronia Anual de Profecções em ${ano}`,
                detalhe: hits.join(" · "),
                significado: "Durante este intervalo de sobreposição entre os aniversários, os dois mapas operam sob o mesmo regente anual ou ativam simultaneamente a Casa 7, a Fortuna e os Lotes de Casamento um do outro — janela de alta receptividade mútua."
            });
        }
    }

    encontros.sort((a, b) => a.ano - b.ano || a.mesOrdenacao - b.mesOrdenacao);
    return encontros;
}

/* ==========================================================================
   MÓDULOS CLÁSSICOS EXTRAS DE SINASTRIA
   - Estrelas Fixas Compartilhadas
   - Distribuições / Divisores (Termos Egípcios)
   - Decênios (Aphesis de Vettius Valens — 129 meses a partir do Lote do Espírito)
   - Ingresso de Áries (Taḥwīl Sinī al-ʿĀlam — Equinócio de Primavera)
   - Revoluções Lunares Mensais Cruzadas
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
        { nome: "DSC", lon: calc.angulos.dsc.lon },
        { nome: "MC", lon: calc.angulos.mc.lon },
        { nome: "Sol", lon: calc.planetas.Sol.lon },
        { nome: "Lua", lon: calc.planetas.Lua.lon },
        { nome: "Vênus", lon: calc.planetas.Vênus.lon },
        { nome: "Marte", lon: calc.planetas.Marte.lon },
        { nome: "Mercúrio", lon: calc.planetas.Mercúrio.lon }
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

function calcDistributionSync(calcA, mapaA, calcB, mapaB, refDate) {
    const getDiv = (calc, mapa) => {
        const [bY, bM, bD] = String(mapa.dataNascimento).split("-").map(Number);
        const ageYears = (refDate.getTime() - Date.UTC(bY, bM - 1, bD, 12, 0, 0)) / (365.2422 * 86400000);
        const ascDir = norm360(calc.angulos.asc.lon + Math.max(0, ageYears) * NAIBOD_KEY);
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

/* Decênios (Aphesis Helenística — Vettius Valens · ciclos de 129 meses de 30 dias = 3870 dias) */
function calcDecennialsSync(calcA, mapaA, reg7A, calcB, mapaB, reg7B, refDate) {
    const MINOR_MONTHS = { Saturno: 30, Júpiter: 12, Marte: 15, Sol: 19, Vênus: 8, Mercúrio: 20, Lua: 25 };
    const DAY_MS = 86400000;
    const PERIOD_DAYS = 129 * 30; // 3870 dias (10 anos e 9 meses egípcios)

    const getDec = (calc, mapa) => {
        const [bY, bM, bD] = String(mapa.dataNascimento).split("-").map(Number);
        const birthMs = Date.UTC(bY, bM - 1, bD, 12, 0, 0);
        const elapsedDays = Math.max(0, (refDate.getTime() - birthMs) / DAY_MS);

        const espLon = getEspiritLon(calc);
        const planets = ["Sol", "Lua", "Mercúrio", "Vênus", "Marte", "Júpiter", "Saturno"]
            .map((nome) => ({ nome, dist: norm360(calc.planetas[nome].lon - espLon) }))
            .sort((a, b) => a.dist - b.dist)
            .map((x) => x.nome);

        const majorIdx = Math.floor(elapsedDays / PERIOD_DAYS) % 7;
        const maior = planets[majorIdx];
        const inMajorMonths = (elapsedDays % PERIOD_DAYS) / 30.0;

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

/* Ingresso de Áries (Taḥwīl Sinī al-ʿĀlam — Equinócio de Primavera 00°00' Áries) */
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
    const angles = calcAngles(Astronomy.MakeTime(exactDate), Number(mapaA.latitude) || 0, Number(mapaA.longitude) || 0);
    const ascLon = norm360(angles.asc);
    const dscLon = norm360(ascLon + 180);
    const mcLon = norm360(angles.mc);

    const localDt = new Date(exactMs - 3 * 3600000);
    const dataBR = `${String(localDt.getUTCDate()).padStart(2, "0")}/${String(localDt.getUTCMonth() + 1).padStart(2, "0")}/${localDt.getUTCFullYear()}`;
    const horaBR = `${String(localDt.getUTCHours()).padStart(2, "0")}:${String(localDt.getUTCMinutes()).padStart(2, "0")}`;

    const ingressAngles = [
        { nome: "ASC do Ingresso", lon: ascLon },
        { nome: "DSC do Ingresso", lon: dscLon },
        { nome: "MC do Ingresso", lon: mcLon }
    ];

    const getTargets = (calc, lots, sanObj) => [
        { nome: "ASC", lon: calc.angulos.asc.lon },
        { nome: "DSC", lon: calc.angulos.dsc.lon },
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

function findLunarReturnInMonth(luaNatalLon, y, m, daysInMonth, lat, lng) {
    const startMs = Date.UTC(y, m, 1, 0, 0, 0);
    const endMs = Date.UTC(y, m, daysInMonth, 23, 59, 0);
    let prevMs = startMs;
    let prevDiff = ((getPlanetLon("Moon", Astronomy.MakeTime(new Date(prevMs))) - luaNatalLon + 540) % 360) - 180;

    for (let ms = startMs + 12 * 3600000; ms <= endMs; ms += 12 * 3600000) {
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
            const angles = calcAngles(Astronomy.MakeTime(exactDate), Number(lat) || 0, Number(lng) || 0);
            const localDt = new Date(exactDate.getTime() - 3 * 3600000);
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
    return null;
}

/* 13ª Parte de Vettius Valens (13x) */
function calcValens13thPart(lon) {
    const signIdx = Math.floor(norm360(lon) / 30);
    const degInSign = norm360(lon) % 30;
    const targetLon = norm360(signIdx * 30 + degInSign * 13);
    const pos = decomposeLon(targetLon);
    return { ...pos, regente: SIGNS[pos.signIndex].regente };
}

/* Sobreposições Ocultas (< 1°): Dodecatemórias 12x, Valens 13x e Espelhos (Antiscia / Contra-Antiscia) */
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

/* ==========================================================================
   PROFECÇÕES DIÁRIAS CRUZADAS (CICLO DE 60 HORAS / 2,5 DIAS · VETTIUS VALENS)
   ========================================================================== */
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

/* ==========================================================================
   PARTE 2: MÓDULO COMPARATIVO (SINASTRIA + RESSONÂNCIA + SINCRONIA BILATERAL)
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
    const reg7A = SIGNS[dscA].regente, reg7B = SIGNS[dscB].regente;

    // 0. Ressonância Estrutural (inclui SAN / Sizígia por conjunção exata)
    const ressonanciaEstrutural = detectSharedResonance(calcA, mapaA, lotsA, reg7A, sanA, calcB, mapaB, lotsB, reg7B, sanB);

    // 1. Eixo 1–7 (máx +25)
    const checkAxis = (nomeSrc, pSrc, nomeDst, ascIdxDst, dscIdxDst) => {
        if (pSrc.signIndex === ascIdxDst) {
            ptsAxis = Math.min(25, ptsAxis + 12);
            testemunhos.push({ categoria: "Eixo 1–7", peso: "+12", titulo: `${nomeSrc} cai no Ascendente de ${nomeDst} (${SIGNS[ascIdxDst].nome})`, detalhe: REL_DICT.sinastria_classica.eixo_1_7 });
        } else if (pSrc.signIndex === dscIdxDst) {
            ptsAxis = Math.min(25, ptsAxis + 18);
            testemunhos.push({ categoria: "Eixo 1–7", peso: "+18", titulo: `${nomeSrc} cai na Casa 7 de ${nomeDst} (${SIGNS[dscIdxDst].nome})`, detalhe: REL_DICT.sinastria_classica.eixo_1_7 });
        }
    };
    checkAxis(`Ascendente de ${mapaA.nome}`, calcA.angulos.asc, mapaB.nome, ascB, dscB);
    checkAxis(`Sol de ${mapaA.nome}`, calcA.planetas.Sol, mapaB.nome, ascB, dscB);
    checkAxis(`Lua de ${mapaA.nome}`, calcA.planetas.Lua, mapaB.nome, ascB, dscB);
    checkAxis(`Sol de ${mapaB.nome}`, calcB.planetas.Sol, mapaA.nome, ascA, dscA);
    checkAxis(`Lua de ${mapaB.nome}`, calcB.planetas.Lua, mapaA.nome, ascA, dscA);

    // 2. Cruzamento dos Lotes Relacionais (máx +32)
    const checkLotCross = (srcNome, srcLots, dstNome, dstCalc) => {
        const targets = [
            { nome: "Vênus", lon: dstCalc.planetas.Vênus.lon },
            { nome: "Lua", lon: dstCalc.planetas.Lua.lon },
            { nome: "Sol", lon: dstCalc.planetas.Sol.lon },
            { nome: "Ascendente", lon: dstCalc.angulos.asc.lon },
            { nome: "Descendente", lon: dstCalc.angulos.dsc.lon }
        ];
        for (const l of srcLots.slice(0, 4)) {
            for (const t of targets) {
                const orb = angularDiff(l.lon, t.lon);
                if (orb <= 3.0) {
                    ptsLotes = Math.min(32, ptsLotes + 12);
                    testemunhos.push({
                        categoria: "Cruzamento de Lotes",
                        peso: "+12",
                        titulo: `${l.nome} de ${srcNome} em Conjunção com ${t.nome} de ${dstNome} (${orb.toFixed(1)}°)`,
                        detalhe: REL_DICT.sinastria_classica.cruzamento_lotes
                    });
                }
            }
        }
    };
    checkLotCross(mapaA.nome, lotsA, mapaB.nome, calcB);
    checkLotCross(mapaB.nome, lotsB, mapaA.nome, calcA);

    const conjExatas = ressonanciaEstrutural.conexoesSimultaneas.filter((r) => r.categoriaRessonancia === "conjuncao_exata");
    for (const r of conjExatas.slice(0, 2)) {
        ptsLotes = Math.min(32, ptsLotes + 10);
        testemunhos.push({
            categoria: "Ressonância Exata",
            peso: "+10",
            titulo: `Mesmo Grau: ${r.pontoA} × ${r.pontoB} (${r.orb}°)`,
            detalhe: r.significado
        });
    }

    const lotesMesmoSigno = ressonanciaEstrutural.conexoesSimultaneas.filter((r) => r.categoriaRessonancia === "lotes_mesmo_signo");
    if (lotesMesmoSigno.length) {
        const bonusMesmoSigno = Math.min(12, lotesMesmoSigno.length * 4);
        ptsLotes = Math.min(32, ptsLotes + bonusMesmoSigno);
        testemunhos.push({
            categoria: "Sincronia de Lotes",
            peso: `+${bonusMesmoSigno}`,
            titulo: `${lotesMesmoSigno.length} ${lotesMesmoSigno.length > 1 ? "pares de Lotes" : "par de Lotes"} no Mesmo Signo (Mesmo Dispositor)`,
            detalhe: "Os lotes afetivos de ambos compartilham o mesmo regente anual e despertam juntos quando trânsitos ou profecções ativam esses signos."
        });
    }

    // 3. Significadores Afetivos (máx +25)
    const checkVenus = (srcNome, venA, dstNome, dstCalc) => {
        for (const tNome of ["Marte", "Sol", "Lua", "Vênus"]) {
            const pB = dstCalc.planetas[tNome];
            const diff = angularDiff(venA.lon, pB.lon);
            for (const asp of PTOLEMAIC) {
                const orb = Math.abs(diff - asp.deg);
                if (orb <= 4.5) {
                    const basePts = asp.tipo === "tens" ? 7 : 9;
                    const partilBonus = orb <= 1.5 ? 2 : 0;
                    const pts = basePts + partilBonus;
                    ptsVenus = Math.min(25, ptsVenus + pts);
                    testemunhos.push({
                        categoria: "Significadores Afetivos",
                        peso: `+${pts}`,
                        titulo: `Vênus de ${srcNome} ${asp.glyph} ${asp.nome} ${tNome} de ${dstNome} (${orb.toFixed(1)}°${partilBonus ? " · Partil" : ""})`,
                        detalhe: asp.tipo === "tens" ? REL_DICT.sinastria_classica.tensao_dinamica : REL_DICT.sinastria_classica.harmonia_luminares_venus
                    });
                }
            }
        }
    };
    checkVenus(mapaA.nome, calcA.planetas.Vênus, mapaB.nome, calcB);
    checkVenus(mapaB.nome, calcB.planetas.Vênus, mapaA.nome, calcA);

    // 4. Recepção Mútua Inter-Mapas (máx +15)
    const isDiurnalA = calcA.seita === "Diurna", isDiurnalB = calcB.seita === "Diurna";
    const rVenA = getDignityRulersAt(calcA.planetas.Vênus.lon, isDiurnalA);
    const rVenB = getDignityRulersAt(calcB.planetas.Vênus.lon, isDiurnalB);
    for (const pNome of ["Marte", "Sol"]) {
        const rPB = getDignityRulersAt(calcB.planetas[pNome].lon, isDiurnalB);
        if ((rVenA.domicilio === pNome || rVenA.exaltacao === pNome) && (rPB.domicilio === "Vênus" || rPB.exaltacao === "Vênus")) {
            ptsRec = 15;
            testemunhos.push({ categoria: "Recepção Mútua", peso: "+15", titulo: `Recepção Mútua entre Vênus de ${mapaA.nome} e ${pNome} de ${mapaB.nome}`, detalhe: REL_DICT.sinastria_classica.recepcao_mutua });
        }
        const rPA = getDignityRulersAt(calcA.planetas[pNome].lon, isDiurnalA);
        if ((rVenB.domicilio === pNome || rVenB.exaltacao === pNome) && (rPA.domicilio === "Vênus" || rPA.exaltacao === "Vênus")) {
            ptsRec = 15;
            testemunhos.push({ categoria: "Recepção Mútua", peso: "+15", titulo: `Recepção Mútua entre Vênus de ${mapaB.nome} e ${pNome} de ${mapaA.nome}`, detalhe: REL_DICT.sinastria_classica.recepcao_mutua });
        }
    }

    const pReg7A = calcA.planetas[reg7A];
    const pReg7B = calcB.planetas[reg7B];
    if (pReg7A && pReg7B && reg7A !== reg7B) {
        const r7A = getDignityRulersAt(pReg7A.lon, isDiurnalA);
        const r7B = getDignityRulersAt(pReg7B.lon, isDiurnalB);
        if ((r7A.domicilio === reg7B || r7A.exaltacao === reg7B) && (r7B.domicilio === reg7A || r7B.exaltacao === reg7A)) {
            ptsRec = 15;
            testemunhos.push({
                categoria: "Recepção Mútua (C.7)",
                peso: "+15",
                titulo: `Recepção Mútua Cruzada entre Regente C7 de ${mapaA.nome} (${reg7A}) e Regente C7 de ${mapaB.nome} (${reg7B})`,
                detalhe: "Cada mapa hospeda e protege o significador de parceria do outro em sua própria dignidade essencial."
            });
        }
    }

    // 5. Temperamento e Seita (máx +12)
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

    const scoreTotal = Math.min(100, Math.max(15, ptsAxis + ptsLotes + ptsVenus + ptsRec + ptsTemp));

    // Sincronia Temporal Bilateral (12 meses)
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
    if (rsA && rsB) {
        const venRSA = (rsA.planetasSR || []).find((p) => p.nome === "Vênus");
        const venRSB = (rsB.planetasSR || []).find((p) => p.nome === "Vênus");
        if (venRSA && [1, 4, 7, 10].includes(Number(venRSA.casaSR))) rsSyncNotas.push(`Vênus angular (Casa ${venRSA.casaSR}) na Revolução Solar de ${mapaA.nome}.`);
        if (venRSB && [1, 4, 7, 10].includes(Number(venRSB.casaSR))) rsSyncNotas.push(`Vênus angular (Casa ${venRSB.casaSR}) na Revolução Solar de ${mapaB.nome}.`);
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

        const lrA = findLunarReturnInMonth(calcA.planetas.Lua.lon, y, m, daysInMonth, mapaA.latitude, mapaA.longitude);
        const lrB = findLunarReturnInMonth(calcB.planetas.Lua.lon, y, m, daysInMonth, mapaB.latitude, mapaB.longitude);
        const checkLunarReturnCross = (lr, srcMapa, dstCalc, dstMapa) => {
            if (!lr) return;
            const targets = [
                { nome: "DSC (Casa 7)", lon: dstCalc.angulos.dsc.lon },
                { nome: "Vênus", lon: dstCalc.planetas.Vênus.lon },
                { nome: "ASC (Casa 1)", lon: dstCalc.angulos.asc.lon }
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
                    datasExatas.push({ dia: day, dataBR, tipo: "Trânsito Simultâneo", texto: `${tNome} toca ${hitA.nome} (${mapaA.nome}) e ${hitB.nome} (${mapaB.nome}) no mesmo dia.` });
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
                        datasExatas.push({ dia: day, dataBR, tipo: "Senhor do Ano Cruzado", texto: `Senhor do Ano de ${srcNome} (${lordNome}) em conjunção exata a ${hit.nome} de ${dstNome}.` });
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

            for (const [mNome, mBody] of [["Lua", "Moon"], ["Mercúrio", "Mercury"]]) {
                const lPrev = getPlanetLon(mBody, Astronomy.MakeTime(new Date(dt.getTime() - 24 * 3600000)));
                const lNow = getPlanetLon(mBody, tm);
                const lNext = getPlanetLon(mBody, Astronomy.MakeTime(new Date(dt.getTime() + 24 * 3600000)));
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
                            tipo: "Transferência de Luz",
                            texto: `${mNome} em trânsito translada luz ${dirTxt}, atuando como mensageiro entre os regentes da Casa 7.`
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
    const resumoPar = `Análise do par (${mapaA.nome} × ${mapaB.nome}): O índice de ${scoreTotal}% (${melhorLabel}) resulta da soma entre o eixo 1–7 (${ptsAxis} pts), cruzamentos e ressonâncias de Lotes/Dodecatemórias (${ptsLotes} pts — ${totalConjExatas} ${totalConjExatas === 1 ? "conjunção exata de mesmo grau" : "conjunções exatas de mesmo grau"} e ${totalMesmoSigno} ${totalMesmoSigno === 1 ? "par de lotes no mesmo signo" : "pares de lotes no mesmo signo"}), diálogo dos significadores afetivos (${ptsVenus} pts), recepção mútua (${ptsRec} pts) e temperamento/seita (${ptsTemp} pts).`;

    const contatosHistoricos = calcHistoricalInterChartContacts(calcA, mapaA, calcB, mapaB, lotsA, lotsB, reg7A, reg7B, sanA, sanB);
    const estrelasCompartilhadas = findSharedFixedStars(calcA, mapaA, calcB, mapaB);
    const distribuicoesSync = calcDistributionSync(calcA, mapaA, calcB, mapaB, refDate);
    const deceniosSync = calcDecennialsSync(calcA, mapaA, reg7A, calcB, mapaB, reg7B, refDate);
    const ingressoAries = calcAriesIngressSync(calcA, mapaA, calcB, mapaB, lotsA, lotsB, sanA, sanB, refDate);
    const sobreposicoesOcultas = detectHiddenOverlaps(calcA, mapaA, lotsA, calcB, mapaB, lotsB);

    return {
        mapaA: { id: mapaA.id, nome: mapaA.nome, temperamento: tempA, seita: calcA.seita },
        mapaB: { id: mapaB.id, nome: mapaB.nome, temperamento: tempB, seita: calcB.seita },
        sizigias: { a: sanA, b: sanB },
        termometro: { score: scoreTotal, classificacao: melhorLabel, mesmaSeita, temperamentoNota: tempComp, testemunhos },
        ressonanciaEstrutural,
        sobreposicoesOcultas,
        contatosHistoricos,
        estrelasCompartilhadas,
        distribuicoesSync,
        deceniosSync,
        ingressoAries,
        sincroniaRevolucaoSolar: rsSyncNotas,
        notaGatilhoDiario: REL_DICT.sinastria_temporal_sincronia.gatilho_diario_transito,
        calendarioConvergencia,
        introducaoSinastria: {
            metodo: REL_DICT.introducao_sinastria.metodo,
            criterioRessonancia: REL_DICT.introducao_sinastria.criterio_ressonancia,
            resumoPar
        }
    };
}

module.exports = {
    calculateIndividualRelationships,
    calculateSynastryAndSynchrony
};