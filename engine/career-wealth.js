/**
 * engine/career-wealth.js
 * Módulo Clássico de Carreira & Riqueza (al-ʿAmal wa-l-Māl)
 * Fontes: Ptolomeu (Tetrabiblos IV.4), Doroteu de Sídon, Abū Maʿshar, Al-Bīrūnī e Vettius Valens.
 * - Senhor da Ação (Lord of Action): Mercúrio, Vênus e Marte em contato com o MC / orientalidade / dignidade
 * - Triplicidades da Casa 2 (Riqueza) e Casa 10 (Carreira e Honra) — evolução ao longo da vida
 * - Lotes Clássicos: Fortuna, Espírito, Aquisição (Pars Substantiae: ASC + C2 − Reg. C2) e Ofício
 * - Liberação Zodiacal do Espírito (picos medidos a partir do Lote da Fortuna)
 * - Radar de 12 Meses para Carreira e Finanças (Profecções + Júpiter/Sol/Mercúrio/Vênus)
 */

const Astronomy = require("astronomy-engine");
const { norm360, getPlanetLon } = require("./ephemeris");
const { SIGNS, TRIPLICITY, decomposeLon, getDignityRulersAt, calcDoryphory } = require("./traditional");
const { angularDiff } = require("./today");

const ZR_SIGN_YEARS = [15, 8, 20, 25, 19, 20, 8, 15, 12, 27, 30, 12];
const MESES_SHORT = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
const MESES_FULL = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

const ACTION_DOMAINS = {
    Mercúrio: {
        titulo: "Intelecto, Dados, Escrita e Comércio",
        areas: "Tecnologia, análise de dados, sistemas, ensino, escrita técnica, contabilidade, administração, tradução e negociação.",
        estilo: "Ganha destaque pela clareza analítica, precisão documental, agilidade de aprendizado e resolução de problemas complexos."
    },
    Vênus: {
        titulo: "Artes, Diplomacia, Estética e Alianças",
        areas: "Design, arquitetura, artes, curadoria, mediação de relações, comunicação institucional, moda, cultura e negócios de alto valor agregado.",
        estilo: "Prospera ao criar harmonia, cultivar boas alianças, encantar o público e negociar com cortesia e senso estético."
    },
    Marte: {
        titulo: "Execução, Estratégia, Engenharia e Liderança Direta",
        areas: "Engenharia, operações, auditoria, gestão de crises, esportes, segurança, empreendedorismo direto e projetos de alta exigência.",
        estilo: "Conquista respeito pela coragem executiva, firmeza na tomada de decisão, iniciativa rápida e capacidade de sustentar pressão."
    },
    Sol: {
        titulo: "Direção, Autoridade Pública e Gestão",
        areas: "Cargos de liderança, gestão pública, direção estratégica, representação institucional e coordenação de equipes.",
        estilo: "Constrói reputação pela transparência, senso de honra, visão centralizadora e responsabilidade visível."
    },
    Júpiter: {
        titulo: "Direito, Finanças, Ensino Superior e Conselho",
        areas: "Direito, magistratura, gestão financeira, consultoria institucional, docência superior, políticas públicas e expansão de negócios.",
        estilo: "Cresce por meio da credibilidade ética, visão de longo prazo, bons conselhos e apoio de redes respeitáveis."
    },
    Saturno: {
        titulo: "Estrutura, Patrimônio, Engenharia e Longo Prazo",
        areas: "Planejamento estrutural, gestão patrimonial, imóveis, administração pública, arquivos, pesquisa profunda e engenharia.",
        estilo: "Consolida autoridade de forma gradual e indestrutível por meio de método, disciplina e constância."
    },
    Lua: {
        titulo: "Atendimento ao Público, Logística e Serviços",
        areas: "Serviços públicos, logística, hotelaria, alimentação, cuidados, gestão comunitária e operações voltadas ao cotidiano.",
        estilo: "Prospera pela adaptação rápida às necessidades do público, boa memória prática e sensibilidade ao mercado."
    }
};

function fmtDateBR(msOrDate) {
    const dt = msOrDate instanceof Date ? msOrDate : new Date(msOrDate);
    if (Number.isNaN(dt.getTime())) return "—";
    return `${String(dt.getUTCDate()).padStart(2, "0")}/${String(dt.getUTCMonth() + 1).padStart(2, "0")}/${dt.getUTCFullYear()}`;
}

function getFortunaLon(calculo) {
    const fort = (calculo.partes || []).find((p) => String(p.nome || "").toLowerCase().includes("fortuna"));
    if (fort && fort.lon !== undefined) return norm360(fort.lon);
    const ascLon = norm360(calculo.angulos.asc.lon);
    const isDiurnal = (calculo.seita || "Diurna") === "Diurna";
    return isDiurnal
        ? norm360(ascLon + calculo.planetas.Lua.lon - calculo.planetas.Sol.lon)
        : norm360(ascLon + calculo.planetas.Sol.lon - calculo.planetas.Lua.lon);
}

function getEspiritoLon(calculo) {
    const esp = (calculo.partes || []).find((p) => String(p.nome || "").toLowerCase().includes("espírito") || String(p.nome || "").toLowerCase().includes("espirito"));
    if (esp && esp.lon !== undefined) return norm360(esp.lon);
    const ascLon = norm360(calculo.angulos.asc.lon);
    const isDiurnal = (calculo.seita || "Diurna") === "Diurna";
    return isDiurnal
        ? norm360(ascLon + calculo.planetas.Sol.lon - calculo.planetas.Lua.lon)
        : norm360(ascLon + calculo.planetas.Lua.lon - calculo.planetas.Sol.lon);
}

function calcAlmutemPoint(lon, isDiurnal) {
    const r = getDignityRulersAt(lon, isDiurnal);
    const sc = {};
    const add = (p, v) => { if (p) sc[p] = (sc[p] || 0) + v; };
    add(r.domicilio, 5);
    add(r.exaltacao, 4);
    add(r.triplicidade, 3);
    add(r.termo, 2);
    add(r.face, 1);
    const sorted = Object.entries(sc).sort((a, b) => b[1] - a[1]);
    return { vencedor: sorted[0]?.[0] || r.domicilio, pontos: sorted[0]?.[1] || 5 };
}

/* 1. Senhor da Ação (Lord of Action — Ptolomeu / Doroteu / Abū Maʿshar) */
function calcLordOfAction(calculo) {
    const mcLon = norm360(calculo.angulos.mc.lon);
    const sunLon = calculo.planetas.Sol.lon;
    const mcSignIdx = Math.floor(mcLon / 30);
    const regMcNome = SIGNS[mcSignIdx].regente;
    const isDiurnal = (calculo.seita || "Diurna") === "Diurna";
    const almutemMc = calcAlmutemPoint(mcLon, isDiurnal);

    // Candidatos naturais do ofício (Mercúrio, Vênus, Marte) + ocupantes da C10 + Regente/Almutem do MC
    const candidatos = ["Mercúrio", "Vênus", "Marte"].map((pNome) => {
        const p = calculo.planetas[pNome];
        let pts = 0;
        const motivos = [];

        const orbMc = angularDiff(p.lon, mcLon);
        const alcH = p.houseAlcabitius || p.house;
        if (orbMc <= 8.0) { pts += 12; motivos.push(`Conjunto ao grau do Meio do Céu (${orbMc.toFixed(1)}°)`); }
        else if (p.house === 10 || alcH === 10) { pts += 9; motivos.push(`Ocupa a Casa 10${alcH === 10 && p.house !== 10 ? " (Alcabitius)" : ""}`); }
        else if ([1, 7, 4].includes(alcH) || [1, 7, 4].includes(p.house)) { pts += 5; motivos.push(`Angular (Casa ${alcH} Alc.)`); }

        // Conexão com o Lote do Espírito (Sahm al-Ghayb — Abū Maʿshar / Ptolomeu IV.4)
        const espLon = getEspiritoLon(calculo);
        const espSignIdx = Math.floor(espLon / 30);
        if (p.signIndex === espSignIdx || SIGNS[espSignIdx].regente === pNome) {
            pts += 3;
            motivos.push("Vinculado ao Lote do Espírito (Sahm al-Ghayb)");
        }

        const diffMc = angularDiff(p.lon, mcLon);
        const aspMc = [60, 90, 120, 180].find((a) => Math.abs(diffMc - a) <= 6.0);
        if (aspMc !== undefined && orbMc > 8.0) {
            pts += 4;
            motivos.push(`Aspecta o MC (${aspMc}°)`);
        }

        // Orientalidade ao Sol (nasce antes do Sol — tradicionalmente dá visibilidade profissional)
        const diffSun = norm360(sunLon - p.lon);
        const oriental = diffSun > 15 && diffSun < 180;
        if (oriental) { pts += 5; motivos.push("Oriental ao Sol (estrela matutina)"); }

        if (p.essentialScore >= 4) { pts += 5; motivos.push(`Forte dignidade (${p.dignidades[0]})`); }
        else if (p.essentialScore > 0) { pts += 2; motivos.push(`Dignidade (${p.dignidades[0]})`); }

        if (pNome === regMcNome) { pts += 6; motivos.push("Regente do Meio do Céu"); }
        if (pNome === almutemMc.vencedor) { pts += 4; motivos.push("Almutem do Meio do Céu"); }
        if (p.retrograde) { pts -= 2; motivos.push("Retrógrado (atuação mais reflexiva)"); }

        return {
            planeta: pNome,
            posicao: p.formatado,
            casa: p.house,
            pontos: pts,
            motivos: motivos.length ? motivos : ["Atuação complementar por dignidade/casa"],
            perfil: ACTION_DOMAINS[pNome]
        };
    }).sort((a, b) => b.pontos - a.pontos);

    const principal = candidatos[0];
    const secundario = candidatos[1];
    const regMcP = calculo.planetas[regMcNome];

    return {
        principal,
        secundario,
        regenteMc: {
            planeta: regMcNome,
            posicao: regMcP.formatado,
            casa: regMcP.house,
            dignidades: regMcP.dignidades.join(", "),
            perfil: ACTION_DOMAINS[regMcNome]
        },
        almutemMc,
        ranking: candidatos
    };
}

/* 2. Triplicidades de Doroteu para Casa 2 (Riqueza) e Casa 10 (Carreira) */
function calcHouseTriplicityTrajectory(calculo, houseNum, labelTema) {
    const isDiurnal = (calculo.seita || "Diurna") === "Diurna";
    const ascSignIdx = calculo.angulos.asc.signIndex;
    const targetSignIdx = (ascSignIdx + houseNum - 1) % 12;
    const signObj = SIGNS[targetSignIdx];
    const trip = TRIPLICITY[signObj.elemento];

    const r1Nome = isDiurnal ? trip.day : trip.night;
    const r2Nome = isDiurnal ? trip.night : trip.day;
    const r3Nome = trip.part;

    const mapReg = (fase, nome) => {
        const p = calculo.planetas[nome];
        const status = p.totalScore >= 5 ? "Forte" : p.totalScore >= 0 ? "Equilibrado" : "Exigente";
        return {
            fase,
            planeta: nome,
            posicao: p.formatado,
            casa: p.house,
            score: p.totalScore,
            status,
            dignidades: p.dignidades.join(", ")
        };
    };

    const f1 = mapReg("1ª Fase (Início / Juventude)", r1Nome);
    const f2 = mapReg("2ª Fase (Maturidade / Consolidação)", r2Nome);
    const f3 = mapReg("3ª Fase (Apoio / Legado)", r3Nome);

    let diagnostico = "";
    if (f2.score - f1.score >= 3) {
        diagnostico = `Trajetória crescente em ${labelTema}: o início exige paciência e construção de base (${f1.planeta}, Casa ${f1.casa}), mas a maturidade traz forte consolidação e colheita (${f2.planeta}, Casa ${f2.casa}).`;
    } else if (f1.score - f2.score >= 3) {
        diagnostico = `Abertura rápida em ${labelTema}: as primeiras oportunidades surgem cedo sob ${f1.planeta} (Casa ${f1.casa}); na maturidade (${f2.planeta}), convém manter gestão prudente e diversificação.`;
    } else {
        diagnostico = `Constância ao longo da vida em ${labelTema}: ${f1.planeta} e ${f2.planeta} mantêm ritmo equilibrado, sustentados por ${f3.planeta} como apoio transversal.`;
    }

    return {
        casa: houseNum,
        signo: signObj.nome,
        elemento: signObj.elemento,
        regenteCasa: signObj.regente,
        fases: [f1, f2, f3],
        diagnostico
    };
}

/* 3. Liberação Zodiacal do Espírito (picos medidos a partir do Lote da Fortuna) */
function calcSpiritZodiacalReleasing(calculo, mapa, refDate) {
    const DAY_MS = 86400000;
    const [bY = 1995, bM = 1, bD = 1] = String(mapa.dataNascimento || "1995-01-01").split("-").map(Number);
    const birthMs = Date.UTC(bY, bM - 1, bD, 12, 0, 0);
    const refMs = refDate.getTime();

    const ascSignIdx = calculo.angulos.asc.signIndex;
    const fortLon = getFortunaLon(calculo);
    const espLon = getEspiritoLon(calculo);
    const fortSignIdx = Math.floor(fortLon / 30);
    const espSignIdx = Math.floor(espLon / 30);

    const isPeak = (sIdx) => [0, 3, 6, 9].includes((sIdx - fortSignIdx + 12) % 12);
    const houseFromFort = (sIdx) => ((sIdx - fortSignIdx + 12) % 12) + 1;
    const houseNatal = (sIdx) => ((sIdx - ascSignIdx + 12) % 12) + 1;

    let curMs = birthMs;
    let sIdx = espSignIdx;
    let l1Ativo = null;
    const l1List = [];

    for (let i = 0; i < 14 && curMs < birthMs + 95 * 360 * DAY_MS; i++) {
        const anos = ZR_SIGN_YEARS[sIdx];
        const endMs = curMs + anos * 360 * DAY_MS;
        const cf = houseFromFort(sIdx);
        const item = {
            signo: SIGNS[sIdx].nome,
            signIndex: sIdx,
            regente: SIGNS[sIdx].regente,
            anos,
            casaNatal: houseNatal(sIdx),
            casaFortuna: cf,
            isPico: isPeak(sIdx),
            isPicoMaximo: cf === 10,
            inicioBR: fmtDateBR(curMs),
            fimBR: fmtDateBR(endMs),
            ativo: refMs >= curMs && refMs < endMs,
            startMs: curMs,
            endMs
        };
        l1List.push(item);
        if (item.ativo) l1Ativo = item;
        curMs = endMs;
        sIdx = (sIdx + 1) % 12;
    }

    const l2List = [];
    if (l1Ativo) {
        let c2 = l1Ativo.startMs;
        let s2 = l1Ativo.signIndex;
        let steps = 0;
        while (c2 < l1Ativo.endMs - 60000 && steps < 28) {
            let isLB = false;
            if (steps === 12) {
                s2 = (l1Ativo.signIndex + 6) % 12;
                isLB = true;
            }
            const end2 = Math.min(l1Ativo.endMs, c2 + ZR_SIGN_YEARS[s2] * 30 * DAY_MS);
            const cf = houseFromFort(s2);
            l2List.push({
                signo: SIGNS[s2].nome,
                regente: SIGNS[s2].regente,
                casaNatal: houseNatal(s2),
                casaFortuna: cf,
                isPico: isPeak(s2),
                isPicoMaximo: cf === 10,
                isLB,
                inicioBR: fmtDateBR(c2),
                fimBR: fmtDateBR(end2),
                ativo: refMs >= c2 && refMs < end2
            });
            c2 = end2;
            s2 = (s2 + 1) % 12;
            steps++;
        }
    }

    const l2Ativo = l2List.find((x) => x.ativo) || l2List[0] || null;
    const clean = (arr) => arr.map(({ startMs, endMs, ...rest }) => rest);

    return {
        espiritoPos: decomposeLon(espLon).formatado,
        fortunaPos: decomposeLon(fortLon).formatado,
        l1Ativo: l1Ativo ? clean([l1Ativo])[0] : null,
        l2Ativo,
        l1Timeline: clean(l1List.slice(0, 8)),
        l2Proximos: l2List.slice(0, 10)
    };
}

/* 4. Orquestrador Principal: Promessa + Lotes + Radar 12 Meses */
function calculateCareerAndWealth(calculo, mapa, refDate = new Date()) {
    const ascLon = norm360(calculo.angulos.asc.lon);
    const mcLon = norm360(calculo.angulos.mc.lon);
    const ascSignIdx = calculo.angulos.asc.signIndex;
    const c2SignIdx = (ascSignIdx + 1) % 12;
    const c10SignIdx = (ascSignIdx + 9) % 12;
    const c11SignIdx = (ascSignIdx + 10) % 12;

    const reg2Nome = SIGNS[c2SignIdx].regente;
    const reg10Nome = SIGNS[c10SignIdx].regente;
    const reg11Nome = SIGNS[c11SignIdx].regente;
    const reg2P = calculo.planetas[reg2Nome];
    const reg10P = calculo.planetas[reg10Nome];

    const lordOfAction = calcLordOfAction(calculo);
    const tripRiqueza = calcHouseTriplicityTrajectory(calculo, 2, "Finanças e Patrimônio (Casa 2)");
    const tripCarreira = calcHouseTriplicityTrajectory(calculo, 10, "Carreira e Reputação (Casa 10)");

    // Lotes Clássicos de Riqueza e Carreira
    const fortLon = getFortunaLon(calculo);
    const espLon = getEspiritoLon(calculo);
    const cusp2Lon = norm360(ascLon + 30);
    // Lote da Aquisição / Substância (Pars Substantiae — Abū Maʿshar / Al-Bīrūnī): ASC + Cúspide II − Regente II (sem inversão)
    const aquisicaoLon = norm360(ascLon + cusp2Lon - reg2P.lon);
    // Lote da Vitória (Hermético): ASC + Júpiter − Espírito (diurno) / inverso (noturno)
    const isDiurnal = (calculo.seita || "Diurna") === "Diurna";
    const vitoriaLon = isDiurnal
        ? norm360(ascLon + calculo.planetas.Júpiter.lon - espLon)
        : norm360(ascLon + espLon - calculo.planetas.Júpiter.lon);

    const makeLot = (nome, arabe, lon, formula, uso) => {
        const pos = decomposeLon(lon);
        const house = ((pos.signIndex - ascSignIdx + 12) % 12) + 1;
        const disp = SIGNS[pos.signIndex].regente;
        const dispP = calculo.planetas[disp];
        return {
            nome,
            arabe,
            lon: pos.lon,
            signo: pos.signo,
            formatado: pos.formatado,
            house,
            dispositor: disp,
            dispositorCasa: dispP?.house || 1,
            dispositorDignidade: (dispP?.dignidades || []).join(", "),
            formula,
            uso
        };
    };

    const lotes = [
        makeLot("Lote da Fortuna", "Sahm al-Saʿāda", fortLon, isDiurnal ? "ASC + Lua − Sol (Diurno)" : "ASC + Sol − Lua (Noturno)", "Fluxo material, sustento concreto e circunstâncias financeiras."),
        makeLot("Lote do Espírito", "Sahm al-Ghayb", espLon, isDiurnal ? "ASC + Sol − Lua (Diurno)" : "ASC + Lua − Sol (Noturno)", "Vocação consciente, iniciativa profissional e grandes escolhas."),
        makeLot("Lote da Aquisição (Substância)", "Sahm al-Māl", aquisicaoLon, "ASC + Cúspide II − Regente C2 (sem inversão)", "Ganhos diretos pelo trabalho, renda própria e acúmulo de bens."),
        makeLot("Lote da Vitória", "Sahm al-Ghalaba", vitoriaLon, isDiurnal ? "ASC + Júpiter − Espírito (Diurno)" : "ASC + Espírito − Júpiter (Noturno)", "Aprovações, conquistas em concursos, vitórias em disputas e reconhecimento.")
    ];

    const zrEspirito = calcSpiritZodiacalReleasing(calculo, mapa, refDate);

    // Radar de 12 Meses para Carreira (C10/MC/Espírito) e Finanças (C2/C11/Fortuna/Aquisição)
    const [bY = 1995, bM = 1, bD = 1] = String(mapa.dataNascimento || "1995-01-01").split("-").map(Number);
    const baseY = refDate.getUTCFullYear();
    const baseM = refDate.getUTCMonth();

    const dispFort = lotes[0].dispositor;
    const dispEsp = lotes[1].dispositor;
    const dispAq = lotes[2].dispositor;
    const dispVit = lotes[3].dispositor;
    const dispCarreiraSet = new Set([dispEsp, dispVit]);
    const dispRiquezaSet = new Set([dispFort, dispAq]);
    const todosDispositoresLotes = [...new Set([dispFort, dispEsp, dispAq, dispVit])];

    const pontosCarreira = [
        { nome: "Meio do Céu (MC)", lon: mcLon, cat: "carreira" },
        { nome: `Regente C10 (${reg10Nome})`, lon: reg10P.lon, cat: "carreira" },
        { nome: `Senhor da Ação (${lordOfAction.principal.planeta})`, lon: calculo.planetas[lordOfAction.principal.planeta].lon, cat: "carreira" },
        { nome: "Lote do Espírito", lon: espLon, cat: "carreira", onlyConj: true, dispositor: dispEsp },
        { nome: "Lote da Vitória", lon: vitoriaLon, cat: "carreira", onlyConj: true, dispositor: dispVit },
        { nome: `Dispositor do Lote do Espírito (${dispEsp})`, lon: calculo.planetas[dispEsp].lon, cat: "carreira" },
        ...(dispVit !== dispEsp ? [{ nome: `Dispositor do Lote da Vitória (${dispVit})`, lon: calculo.planetas[dispVit].lon, cat: "carreira" }] : [])
    ];
    const pontosRiqueza = [
        { nome: `Regente C2 (${reg2Nome})`, lon: reg2P.lon, cat: "riqueza" },
        { nome: "Júpiter natal", lon: calculo.planetas.Júpiter.lon, cat: "riqueza" },
        { nome: "Lote da Fortuna", lon: fortLon, cat: "riqueza", onlyConj: true, dispositor: dispFort },
        { nome: "Lote da Aquisição", lon: aquisicaoLon, cat: "riqueza", onlyConj: true, dispositor: dispAq },
        { nome: `Dispositor do Lote da Fortuna (${dispFort})`, lon: calculo.planetas[dispFort].lon, cat: "riqueza" },
        ...(dispAq !== dispFort ? [{ nome: `Dispositor do Lote da Aquisição (${dispAq})`, lon: calculo.planetas[dispAq].lon, cat: "riqueza" }] : [])
    ];
    const todosAlvos = [...pontosCarreira, ...pontosRiqueza];
    const bodyMapCW = { Sol: "Sun", Mercúrio: "Mercury", Vênus: "Venus", Marte: "Mars", Júpiter: "Jupiter", Saturno: "Saturn" };

    const radar12Meses = [];
    for (let mOff = 0; mOff < 12; mOff++) {
        const dtFirst = new Date(Date.UTC(baseY, baseM + mOff, 1, 12, 0, 0));
        const y = dtFirst.getUTCFullYear(), m = dtFirst.getUTCMonth();
        const daysInMonth = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();

        // Profecção Anual e Mensal no dia 15
        let age = y - bY;
        if (m + 1 < bM || (m + 1 === bM && 15 < bD)) age -= 1;
        age = Math.max(0, age);
        const profAnualCasa = (age % 12) + 1;
        const senhorAno = SIGNS[(ascSignIdx + profAnualCasa - 1) % 12].regente;
        const lastBdayMs = Date.UTC(bY + age, bM - 1, bD, 12, 0, 0);
        const daysSince = Math.max(0, Math.floor((Date.UTC(y, m, 15, 12, 0, 0) - lastBdayMs) / 86400000));
        const mStep = Math.min(11, Math.floor(daysSince / 30));
        const profMensalCasa = ((profAnualCasa - 1 + mStep) % 12) + 1;
        const regMensal = SIGNS[(ascSignIdx + profMensalCasa - 1) % 12].regente;

        let scoreCarreira = 18;
        let scoreRiqueza = 18;
        const destaques = [];

        if ([10, 1, 9].includes(profAnualCasa)) scoreCarreira += 14;
        if ([2, 11, 8].includes(profAnualCasa)) scoreRiqueza += 14;
        if ([10, 6, 9].includes(profMensalCasa)) { scoreCarreira += 18; destaques.push(`Profecção Mensal na Casa ${profMensalCasa}`); }
        if ([2, 11, 8].includes(profMensalCasa)) { scoreRiqueza += 18; destaques.push(`Profecção Mensal na Casa ${profMensalCasa}`); }
        if (regMensal === reg10Nome || regMensal === lordOfAction.principal.planeta) { scoreCarreira += 10; destaques.push(`${regMensal} rege o mês`); }
        else if (dispCarreiraSet.has(regMensal)) { scoreCarreira += 8; destaques.push(`${regMensal} (Dispositor de Lote) rege o mês`); }
        if (regMensal === reg2Nome || regMensal === reg11Nome || regMensal === "Júpiter") { scoreRiqueza += 10; destaques.push(`${regMensal} favorece ganhos no mês`); }
        else if (dispRiquezaSet.has(regMensal)) { scoreRiqueza += 8; destaques.push(`${regMensal} (Dispositor de Lote) ativa ganhos no mês`); }

        const hitsMap = new Map();
        const transitNames = [...new Set(["Júpiter", "Sol", "Vênus", "Mercúrio", senhorAno, ...todosDispositoresLotes])];
        const bodies = transitNames.filter((n) => bodyMapCW[n]).map((n) => [n, bodyMapCW[n]]);
        for (let day = 1; day <= daysInMonth; day += 2) {
            const tm = Astronomy.MakeTime(new Date(Date.UTC(y, m, day, 12, 0, 0)));
            for (const [pNome, body] of bodies) {
                const tLon = getPlanetLon(body, tm);
                for (const pt of todosAlvos) {
                    const diff = angularDiff(tLon, pt.lon);
                    const allowed = pt.onlyConj ? [0] : [0, 60, 120];
                    const isDispProprioLote = Boolean(pt.dispositor && pt.dispositor === pNome);
                    for (const deg of allowed) {
                        const maxOrb = isDispProprioLote && deg === 0 ? 3.0 : 1.2;
                        const err = Math.abs(diff - deg);
                        if (err <= maxOrb) {
                            const aspNome = deg === 0 ? "Conjunção" : deg === 60 ? "Sextil" : "Trígono";
                            const k = `${pNome}_${aspNome}_${pt.nome}`;
                            const prev = hitsMap.get(k);
                            if (!prev || err < prev.orb) {
                                const acaoCW = pNome === "Júpiter"
                                    ? "abre portas, favorece aprovações, crédito e expansão concreta"
                                    : pNome === "Vênus"
                                        ? "facilita acordos diplomáticos, boa receptividade e ganhos por alianças"
                                        : pNome === "Sol"
                                            ? "traz visibilidade pública, clareza de metas e reconhecimento por superiores"
                                            : pNome === "Mercúrio"
                                                ? "agiliza contratos, entrevistas, propostas e organização técnica"
                                                : pNome === "Marte"
                                                    ? "impulsiona execução rápida e coragem competitiva"
                                                    : "consolida estruturas, prazos e responsabilidades de longo prazo";
                                const focoCW = pt.cat === "carreira"
                                    ? "cargo, autoridade, reputação e entregas profissionais"
                                    : "ganhos financeiros, patrimônio e negociação de valores";
                                hitsMap.set(k, {
                                    dia: day,
                                    dataBR: `${String(day).padStart(2, "0")}/${String(m + 1).padStart(2, "0")}/${y}`,
                                    transito: pNome,
                                    aspecto: aspNome,
                                    alvo: pt.nome,
                                    cat: pt.cat,
                                    orb: Number(err.toFixed(2)),
                                    isSenhorAno: pNome === senhorAno,
                                    isDispositorLote: isDispProprioLote,
                                    interpretacao: isDispProprioLote
                                        ? `${pNome} (Dispositor do ${pt.nome}) em conjunção ao próprio lote: ${acaoCW}, ativando diretamente ${focoCW}.`
                                        : `${pNome} em ${aspNome.toLowerCase()} ao ${pt.nome}: ${acaoCW}, beneficiando ${focoCW}.`
                                });
                            }
                        }
                    }
                }
            }
        }

        const gatilhos = [...hitsMap.values()].sort((a, b) => a.dia - b.dia);
        let trCar = 0, trRiq = 0;
        for (const g of gatilhos) {
            const pts = g.aspecto === "Conjunção" ? 12 : 6;
            if (g.cat === "carreira") trCar += pts;
            else trRiq += pts;
        }

        scoreCarreira = Math.min(100, scoreCarreira + Math.min(44, trCar));
        scoreRiqueza = Math.min(100, scoreRiqueza + Math.min(44, trRiq));
        const indiceGeral = Math.round((scoreCarreira + scoreRiqueza) / 2);

        radar12Meses.push({
            chave: `${y}-${String(m + 1).padStart(2, "0")}`,
            rotuloCurto: `${MESES_SHORT[m]}/${String(y).slice(2)}`,
            rotuloCompleto: `${MESES_FULL[m]} de ${y}`,
            profMensalCasa,
            regMensal,
            senhorAno,
            scoreCarreira,
            scoreRiqueza,
            indiceGeral,
            destaques: [...new Set(destaques)],
            gatilhos: gatilhos.slice(0, 8)
        });
    }

    const doriforia = calculo.doriforia || calcDoryphory(calculo.planetas, (calculo.seita || "Diurna") === "Diurna");
    const topMeses = [...radar12Meses].sort((a, b) => b.indiceGeral - a.indiceGeral).slice(0, 3);
    const sinteseExecutiva = `Na vocação de ${mapa.nome}, o Senhor da Ação é ${lordOfAction.principal.planeta} (${lordOfAction.principal.posicao}, Casa ${lordOfAction.principal.casa}), apoiado pelo Meio do Céu em ${SIGNS[c10SignIdx].nome} (regido por ${reg10Nome} na Casa ${reg10P.house}) e pela Casa 2 em ${SIGNS[c2SignIdx].nome} (regida por ${reg2Nome} na Casa ${reg2P.house}). Na Liberação Zodiacal do Espírito, o capítulo atual corre em ${zrEspirito.l1Ativo?.signo}/${zrEspirito.l2Ativo?.signo}${zrEspirito.l2Ativo?.isPicoMaximo ? " (★ Pico Máximo / Culminação profissional)" : zrEspirito.l2Ativo?.isPico ? " (★ Período de Pico)" : ""}. Os meses mais favoráveis para entregas, negócios e ganhos nos próximos 12 meses são ${topMeses.map((m) => `${m.rotuloCompleto} (${m.indiceGeral}%)`).join(", ")}.`;

    return {
        mapa: { id: mapa.id, nome: mapa.nome, seita: calculo.seita },
        sinteseExecutiva,
        lordOfAction,
        doriforia,
        triplicidadeCarreira: tripCarreira,
        triplicidadeRiqueza: tripRiqueza,
        lotes,
        zrEspirito,
        radar12Meses
    };
}

module.exports = { calculateCareerAndWealth, calcLordOfAction };