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
const { SIGNS, decomposeLon } = require("./traditional");
const { angularDiff } = require("./today");
const { buildWholeSignDiagramSVG } = require("../public/js/chart-wheel");
const { calculateLunarReturn } = require("./lunar-return");

const ZR_YEARS = {
    Áries: 15, Touro: 8, Gêmeos: 20, Câncer: 25,
    Leão: 19, Virgem: 20, Libra: 8, Escorpião: 15,
    Sagitário: 12, Capricórnio: 27, Aquário: 30, Peixes: 12
};

const HOUSE_TOPICS_PT = {
    1: "corpo físico, iniciativa pessoal, vitalidade e direção de vida",
    2: "finanças próprias, ganhos pelo esforço, bens móveis e reserva material",
    3: "comunicação, estudos práticos, contratos curtos, irmãos e deslocamentos",
    4: "lar, família de origem, imóveis, patrimônio estável e bases privadas",
    5: "criatividade, romances, prazeres honestos, projetos autorais e filhos",
    6: "rotina técnica de trabalho, organização diária e cuidados com a saúde",
    7: "casamento, parcerias duradouras, sociedades e acordos formais",
    8: "recursos compartilhados, finanças conjuntas, impostos e transições profundas",
    9: "estudos superiores, filosofia, leis, fé, mentoria e viagens longas",
    10: "carreira, autoridade pública, reputação profissional e realização no ofício",
    11: "amizades leais, protetores, redes de apoio e frutos financeiros da carreira",
    12: "recolhimento, bastidores, vida interior, descanso e superação de desgastes ocultos"
};

const PLANET_TONE_PT = {
    Sol: "clareza de propósito, visibilidade pública, liderança e reconhecimento merecido",
    Lua: "mudanças cotidianas, sensibilidade prática, movimento no lar e fluxo de recursos",
    Mercúrio: "estudos, negociações, escrita, sistemas, conversas decisivas e acordos",
    Vênus: "concórdia, afeto, boas alianças, estética, prazer e favorecimento relacional",
    Marte: "iniciativa direta, coragem para agir e cortar excessos, pedindo calma estratégica",
    Júpiter: "expansão ordenada, proteção, bons conselhos, ética e abertura de portas",
    Saturno: "disciplina, paciência, estruturação de longo prazo e consolidação responsável"
};

function getHouseSI(ascSignIdx, lon) {
    return ((Math.floor(norm360(lon) / 30) - ascSignIdx + 12) % 12) + 1;
}

function getSignName(lon) {
    return SIGNS[Math.floor(norm360(lon) / 30)].nome;
}

function parseFormattedLon(str) {
    if (!str) return null;
    const m = String(str).match(/([A-Za-zÀ-ÿ]+)\s+(\d{1,2})°(\d{2})'/);
    if (!m) return null;
    const idx = SIGNS.findIndex((s) => s.nome.toLowerCase() === m[1].toLowerCase());
    if (idx === -1) return null;
    return norm360(idx * 30 + Number(m[2]) + Number(m[3]) / 60);
}

function fmtIsoToBR(isoStr) {
    if (!isoStr || !/^\d{4}-\d{2}-\d{2}/.test(isoStr)) return isoStr || "—";
    const [y, m, d] = isoStr.slice(0, 10).split("-");
    return `${d}/${m}/${y}`;
}

function describePlanetStrength(p) {
    if (!p) return "em condição regular";
    const digs = (p.dignidades || []).join(", ");
    const retro = p.retrograde ? " (retrógrado — pede revisão antes de concluir)" : "";
    if (digs.includes("Domicílio") || digs.includes("Exaltação")) {
        return `em forte dignidade (${digs})${retro}, capaz de entregar frutos consistentes com autonomia`;
    }
    if (digs.includes("Exílio") || digs.includes("Queda")) {
        return `em terreno exigente (${digs})${retro}, pedindo método, paciência e apoio de boas alianças`;
    }
    return `em condição ${digs || "peregrina"}${retro}, respondendo ao esforço constante e bem planejado`;
}

/* 1. Profecções Múltiplas: Ascendente, Fortuna, Espírito e Casamento */
function calcMultipleProfections(calculo, idade) {
    const ascSignIdx = calculo.angulos.asc.signIndex;
    const ascLon = norm360(calculo.angulos.asc.lon);
    const dscLon = norm360(calculo.angulos.dsc?.lon ?? (ascLon + 180));

    const fortuna = (calculo.partes || []).find((p) => String(p.nome || "").toLowerCase().includes("fortuna")) || calculo.partes?.[0];
    const espirito = (calculo.partes || []).find((p) => String(p.nome || "").toLowerCase().includes("espírito") || String(p.nome || "").toLowerCase().includes("espirito")) || calculo.partes?.[1];
    const casamento = (calculo.partes || []).find((p) => String(p.nome || "").toLowerCase().includes("hermes"))
        || (calculo.partes || []).find((p) => String(p.nome || "").toLowerCase().includes("casamento"))
        || { lon: norm360(ascLon + dscLon - calculo.planetas.Vênus.lon) };

    const profectar = (lonBase, titulo, tema, focoUso) => {
        const basePos = decomposeLon(lonBase);
        const casaBase = ((basePos.signIndex - ascSignIdx + 12) % 12) + 1;
        const sIdx = (basePos.signIndex + idade) % 12;
        const signo = SIGNS[sIdx].nome;
        const regente = SIGNS[sIdx].regente;
        const casaNatal = ((sIdx - ascSignIdx + 12) % 12) + 1;
        const regP = calculo.planetas[regente];
        const ocupantes = Object.values(calculo.planetas || {}).filter((p) => p.house === casaNatal).map((p) => p.nome);
        const temaCasa = HOUSE_TOPICS_PT[casaNatal] || "questões práticas do período";
        const temaRegCasa = HOUSE_TOPICS_PT[regP?.house || casaNatal] || "este setor";

        const ocupTxt = ocupantes.length === 1
            ? ` No mapa natal, ${ocupantes[0]} ocupa essa casa e ganha destaque direto ao longo deste ano.`
            : ocupantes.length > 1
                ? ` No mapa natal, ${ocupantes.join(" e ")} ocupam essa casa e ganham destaque direto ao longo deste ano.`
                : "";

        const interpretacao = `Partindo de ${basePos.signo} (Casa ${casaBase} natal), o ponto avança aos ${idade} anos para ${signo} (Casa ${casaNatal} natal), conectando ${tema.toLowerCase()} aos assuntos de ${temaCasa}. O ativador anual é ${regente} — situado na Casa ${regP?.house || "—"} natal (${regP?.signo || "—"}), ${describePlanetStrength(regP)} — ligando o desfecho a ${temaRegCasa}.${ocupTxt}`;

        return {
            titulo,
            tema,
            focoUso,
            origemNatal: `${basePos.formatado} (C.${casaBase})`,
            signo,
            casaNatal,
            regente,
            regenteCasaNatal: regP?.house || 1,
            regenteSignoNatal: regP?.signo || signo,
            regenteDignidades: (regP?.dignidades || []).join(", ") || "Peregrino",
            ocupantesNatais: ocupantes,
            interpretacao
        };
    };

    return {
        ascendente: profectar(ascLon, "Ascendente (al-Ṭāliʿ)", "Identidade & Rumo Geral", "Define o tema central do ano, o corpo físico e o Senhor do Ano principal."),
        fortuna: profectar(fortuna?.lon ?? ascLon, "Lote da Fortuna (Sahm al-Saʿāda)", "Finanças, Recursos & Saúde", "Mostra onde surgem ganhos materiais, circunstâncias externas e cuidados físicos."),
        espirito: profectar(espirito?.lon ?? calculo.angulos.mc.lon, "Lote do Espírito (Sahm al-Ghayb)", "Carreira, Vocação & Ações", "Indica iniciativa consciente, ofício, direção intelectual e projetos profissionais."),
        casamento: profectar(casamento.lon, "Lote do Casamento (Sahm al-Tazwīj)", "Relacionamentos & Parcerias", "Mapeia a ativação de encontros marcantes, namoro, acordos e compromissos formais.")
    };
}

/* 2. Motor de Duplo e Triplo Testemunho + Alerta de Seita RS vs Natal + Sobreposições RS */
function calcConvergenceAndSR(calculo, profMult) {
    const counts = {};
    const addVote = (planeta, fonte) => {
        if (!planeta || String(planeta).startsWith("Nodo")) return;
        if (!counts[planeta]) counts[planeta] = [];
        if (!counts[planeta].includes(fonte)) counts[planeta].push(fonte);
    };

    const fAtivo = calculo.firdaria?.ativo?.planeta;
    const fSub = calculo.firdaria?.subAtivo?.subRegente;
    const senhorAno = calculo.profeccoes?.atual?.senhorAno;
    const divisor = calculo.direcoesPrimarias?.divisor;

    addVote(fAtivo, "Firdaria Maior");
    addVote(fSub, "Subfirdaria");
    addVote(senhorAno, "Senhor do Ano (Profecção ASC)");
    addVote(divisor, "Divisor (Direção Primária)");
    addVote(profMult.fortuna.regente, "Profecção da Fortuna");
    addVote(profMult.espirito.regente, "Profecção do Espírito");
    addVote(profMult.casamento.regente, "Profecção do Casamento");

    const rs = calculo.revolucaoSolar || null;
    const sobreposicoesRS = [];
    let alertaSeitaRS = null;

    if (rs) {
        const seitaNatal = calculo.seita || "Diurna";
        const seitaRS = rs.seitaSR || rs.seita || seitaNatal;
        if (seitaRS !== seitaNatal) {
            alertaSeitaRS = {
                divergente: true,
                titulo: `Mapa Natal ${seitaNatal} vs. Revolução Solar ${seitaRS}`,
                texto: seitaRS === "Noturna"
                    ? "Embora o seu mapa natal seja Diurno, a Revolução Solar deste ano ocorre à noite: Lua, Vênus e Marte ganham protagonismo e sensibilidade prática durante o ano solar, enquanto Saturno pede mais cautela e planejamento do que de costume."
                    : "Embora o seu mapa natal seja Noturno, a Revolução Solar deste ano ocorre durante o dia: Sol, Júpiter e Saturno assumem maior visibilidade, estrutura e peso executivo ao longo do ano solar, enquanto Marte pede medida nas reações."
            };
        } else {
            alertaSeitaRS = {
                divergente: false,
                titulo: `Harmonia de Seita (Natal e Revolução Solar ${seitaNatal})`,
                texto: `A Revolução Solar preserva a mesma seita ${seitaNatal.toLowerCase()} do seu nascimento, reforçando o ritmo natural e a força habitual dos planetas da sua equipe principal.`
            };
        }

        const casaAscRS = Number(rs.ascSRNaCasaNatal || rs.casaNatalDoAscSR);
        if (casaAscRS) {
            const temaAscRS = HOUSE_TOPICS_PT[casaAscRS] || "questões práticas";
            sobreposicoesRS.push({
                destaque: [1, 4, 7, 10].includes(casaAscRS),
                titulo: `Ascendente da Revolução Solar cai na Casa ${casaAscRS} Natal`,
                detalhe: [1, 4, 7, 10].includes(casaAscRS)
                    ? `Posição angular de alto relevo (Abū Maʿshar): traz ${temaAscRS} diretamente para o centro das decisões, da rotina e dos acontecimentos concretos do ano.`
                    : `Ativa os assuntos de ${temaAscRS} como cenário principal e prioridade prática ao longo do ano solar.`
            });
        }

        const planetasRS = Array.isArray(rs.planetasSR) ? rs.planetasSR : [];
        const dscLon = norm360(calculo.angulos.dsc?.lon ?? (calculo.angulos.asc.lon + 180));
        const pontosNataisChave = [
            { nome: "Ascendente Natal", lon: calculo.angulos.asc.lon, tema: "identidade, saúde e direção pessoal" },
            { nome: "Meio do Céu Natal", lon: calculo.angulos.mc.lon, tema: "carreira, honra pública e autoridade" },
            { nome: "Descendente Natal", lon: dscLon, tema: "relacionamentos, parcerias e contratos" },
            { nome: "Sol Natal", lon: calculo.planetas.Sol.lon, tema: "propósito central e reconhecimento" },
            { nome: "Lua Natal", lon: calculo.planetas.Lua.lon, tema: "rotina, bem-estar físico e vida doméstica" }
        ];

        for (const pr of planetasRS) {
            const prLon = pr.lon !== undefined ? norm360(pr.lon) : parseFormattedLon(pr.formatado);
            if (prLon === null) continue;
            if ([1, 10, 7, 4].includes(Number(pr.casaSR))) {
                addVote(pr.nome, `Angular na RS (Casa ${pr.casaSR})`);
            }
            for (const pn of pontosNataisChave) {
                const diff = angularDiff(prLon, pn.lon);
                if (diff <= 3.0) {
                    sobreposicoesRS.push({
                        destaque: true,
                        titulo: `${pr.nome} da Revolução Solar ☌ ${pn.nome} (${diff.toFixed(1)}°)`,
                        detalhe: `Sobreposição exata: ${pr.nome} no mapa do aniversário aciona diretamente ${pn.tema}, imprimindo ${PLANET_TONE_PT[pr.nome] || "foco intenso"} durante todo o ano.`
                    });
                }
            }
        }
    }

    const selosTestemunho = Object.entries(counts)
        .filter(([, fontes]) => fontes.length >= 2)
        .map(([planeta, fontes]) => {
            const p = calculo.planetas[planeta];
            const casaN = p?.house || 1;
            const grau = fontes.length >= 3 ? "Triplo Testemunho (Alta Probabilidade)" : "Duplo Testemunho";
            const temaCasa = HOUSE_TOPICS_PT[casaN] || "este setor";
            return {
                planeta,
                casaNatal: casaN,
                signoNatal: p?.signo || "",
                dignidades: (p?.dignidades || []).join(", ") || "Peregrino",
                nivel: fontes.length,
                selo: grau,
                fontes,
                explicacao: `${planeta} (Casa ${casaN} em ${p?.signo || "—"}, ${describePlanetStrength(p)}) repete-se em ${fontes.length} relógios simultâneos (${fontes.join(" + ")}). Pela Regra da Repetição clássica, os temas de ${temaCasa} tornam-se inevitáveis e prioritários neste período, trazendo ${PLANET_TONE_PT[planeta] || "movimento marcante"}.`
            };
        })
        .sort((a, b) => b.nivel - a.nivel);

    return { selosTestemunho, alertaSeitaRS, sobreposicoesRS: sobreposicoesRS.slice(0, 8) };
}

/* 3. Calendário de Eclipses e Lunações (12 meses) sobre o Mapa Natal */
function calcLunationsAndEclipses(calculo, refDate = new Date()) {
    const ascSignIdx = calculo.angulos.asc.signIndex;
    const dscLon = norm360(calculo.angulos.dsc?.lon ?? (calculo.angulos.asc.lon + 180));
    const pontosNatais = [
        { nome: "Ascendente", lon: calculo.angulos.asc.lon },
        { nome: "Descendente", lon: dscLon },
        { nome: "Meio do Céu", lon: calculo.angulos.mc.lon },
        ...Object.values(calculo.planetas).map((p) => ({ nome: p.nome, lon: p.lon })),
        ...(calculo.partes || []).slice(0, 2).map((pt) => ({ nome: `Lote de ${pt.nome}`, lon: pt.lon }))
    ];

    const startMs = refDate.getTime();
    const endMs = startMs + 365 * 86400000;
    const eventos = [];

    const searchPhases = (targetPhase, labelBase) => {
        let cur = new Date(startMs);
        while (cur.getTime() < endMs) {
            const found = Astronomy.SearchMoonPhase(targetPhase, cur, 35);
            if (!found) break;
            const dt = found.date;
            if (dt.getTime() > endMs) break;

            const tm = Astronomy.MakeTime(dt);
            const moonLon = getPlanetLon("Moon", tm);
            const jd = dt.getTime() / 86400000 + 2440587.5;
            const T = (jd - 2451545.0) / 36525.0;
            const nnLon = norm360(125.04452 - 1934.136261 * T);
            const distNode = Math.min(angularDiff(moonLon, nnLon), angularDiff(moonLon, norm360(nnLon + 180)));
            const isEclipse = distNode <= (targetPhase === 0 ? 16.5 : 11.5);
            const tipo = isEclipse
                ? (targetPhase === 0 ? "Eclipse Solar (Lua Nova)" : "Eclipse Lunar (Lua Cheia)")
                : labelBase;

            const contatos = [];
            for (const pt of pontosNatais) {
                const diff = angularDiff(moonLon, pt.lon);
                if (diff <= 3.0) {
                    contatos.push(`Conjunção a ${pt.nome} (${diff.toFixed(1)}°)`);
                } else if (Math.abs(diff - 180) <= 3.0) {
                    contatos.push(`Oposição a ${pt.nome} (${Math.abs(diff - 180).toFixed(1)}°)`);
                } else if (isEclipse && Math.abs(diff - 90) <= 2.2) {
                    contatos.push(`Quadratura a ${pt.nome} (${Math.abs(diff - 90).toFixed(1)}°)`);
                } else if (isEclipse && Math.abs(diff - 120) <= 2.2) {
                    contatos.push(`Trígono a ${pt.nome} (${Math.abs(diff - 120).toFixed(1)}°)`);
                }
            }

            if (contatos.length || isEclipse) {
                const pos = decomposeLon(moonLon);
                const casa = getHouseSI(ascSignIdx, moonLon);
                const temaCasa = HOUSE_TOPICS_PT[casa] || "esta área";
                const duracao = isEclipse
                    ? (targetPhase === 0 ? "Repercussão longa (6 meses a 1+ ano)" : "Repercussão média (3 a 6 meses)")
                    : "Ciclo curto (~28 dias)";

                const efeito = isEclipse
                    ? (targetPhase === 0
                        ? `Eclipse Solar na Casa ${casa}: marco de virada e reinício profundo em ${temaCasa}. Evite decisões impulsivas no dia exato; observe o novo cenário que se abre nas semanas seguintes.`
                        : `Eclipse Lunar na Casa ${casa}: culminação reveladora e encerramento de ciclos em ${temaCasa}, trazendo à tona o que estava nos bastidores.`)
                    : (targetPhase === 0
                        ? `Lua Nova na Casa ${casa}: boa semente para iniciar iniciativas práticas e ajustes ligados a ${temaCasa}.`
                        : `Lua Cheia na Casa ${casa}: momento de colheita, visibilidade e conclusão de pendências em ${temaCasa}.`);

                eventos.push({
                    dataIso: dt.toISOString().slice(0, 10),
                    dataBR: fmtIsoToBR(dt.toISOString().slice(0, 10)),
                    tipo,
                    isEclipse,
                    duracao,
                    posicao: pos.formatado,
                    signo: pos.signo,
                    regenteSigno: SIGNS[pos.signIndex].regente,
                    casaNatal: casa,
                    contatos: contatos.length ? contatos : [`Ativa a Casa ${casa} natal (${pos.signo})`],
                    efeito
                });
            }
            cur = new Date(dt.getTime() + 25 * 86400000);
        }
    };

    searchPhases(0, "Lua Nova");
    searchPhases(180, "Lua Cheia");

    return eventos.sort((a, b) => a.dataIso.localeCompare(b.dataIso));
}

/* 4. Liberação Zodiacal (Zodiacal Releasing · Vettius Valens) — Nível 1, Nível 2 e Nível 3 */
function calcZodiacalReleasingForLot(lotSignIdx, fortuneSignIdx, ascSignIdx, birthDateStr, refDate = new Date(), lotRole = "carreira") {
    const birthMs = new Date(`${birthDateStr}T12:00:00Z`).getTime();
    const refMs = refDate.getTime();
    const DAY_MS = 86400000;
    const YEAR_DAYS = 360;

    const isPeak = (sIdx) => [0, 3, 6, 9].includes((sIdx - fortuneSignIdx + 12) % 12);
    const houseFromFortune = (sIdx) => ((sIdx - fortuneSignIdx + 12) % 12) + 1;
    const houseNatal = (sIdx) => ((sIdx - ascSignIdx + 12) % 12) + 1;

    let cursorMs = birthMs;
    let sIdx = lotSignIdx;
    let l1Ativo = null;
    const l1Timeline = [];

    for (let i = 0; i < 16; i++) {
        const sNome = SIGNS[sIdx].nome;
        const durYears = ZR_YEARS[sNome];
        const endMs = cursorMs + durYears * YEAR_DAYS * DAY_MS;
        const ativo = refMs >= cursorMs && refMs < endMs;
        const iniIso = new Date(cursorMs).toISOString().slice(0, 10);
        const fimIso = new Date(endMs).toISOString().slice(0, 10);
        const entry = {
            signo: sNome,
            signIndex: sIdx,
            regente: SIGNS[sIdx].regente,
            casaNatal: houseNatal(sIdx),
            casaFortuna: houseFromFortune(sIdx),
            anos: durYears,
            inicio: iniIso,
            fim: fimIso,
            inicioBR: fmtIsoToBR(iniIso),
            fimBR: fmtIsoToBR(fimIso),
            culminacao: isPeak(sIdx),
            ativo,
            startMs: cursorMs,
            endMs
        };
        l1Timeline.push(entry);
        if (ativo) l1Ativo = entry;
        cursorMs = endMs;
        sIdx = (sIdx + 1) % 12;
        if (cursorMs > refMs + 30 * 365 * DAY_MS) break;
    }

    const buildSub = (parentSignIdx, startMs, endMs, unitDays) => {
        const lista = [];
        let cur = startMs;
        let idx = parentSignIdx;
        let steps = 0;
        while (cur < endMs - 60000 && steps < 28) {
            let lb = false;
            if (steps === 12) {
                idx = (parentSignIdx + 6) % 12;
                lb = true;
            }
            const sNome = SIGNS[idx].nome;
            const dur = ZR_YEARS[sNome];
            const end = Math.min(endMs, cur + dur * unitDays * DAY_MS);
            const iniIso = new Date(cur).toISOString().slice(0, 10);
            const fimIso = new Date(end).toISOString().slice(0, 10);
            lista.push({
                signo: sNome,
                signIndex: idx,
                regente: SIGNS[idx].regente,
                casaNatal: houseNatal(idx),
                casaFortuna: houseFromFortune(idx),
                duracaoUnidades: dur,
                inicio: iniIso,
                fim: fimIso,
                inicioBR: fmtIsoToBR(iniIso),
                fimBR: fmtIsoToBR(fimIso),
                culminacao: isPeak(idx),
                loosingOfBond: lb,
                ativo: refMs >= cur && refMs < end,
                startMs: cur,
                endMs: end
            });
            cur = end;
            idx = (idx + 1) % 12;
            steps++;
        }
        return lista;
    };

    const l2Lista = l1Ativo ? buildSub(l1Ativo.signIndex, l1Ativo.startMs, l1Ativo.endMs, 30) : [];
    const l2Ativo = l2Lista.find((x) => x.ativo) || null;
    const l3Lista = l2Ativo ? buildSub(l2Ativo.signIndex, l2Ativo.startMs, l2Ativo.endMs, 2.5) : [];
    const l3Ativo = l3Lista.find((x) => x.ativo) || null;

    const refIso = refDate.toISOString().slice(0, 10);
    const areaDesc = lotRole === "carreira" ? "carreira, projetos conscientes e direção profissional" : "saúde física, finanças e circunstâncias materiais";

    let leituraPratica = "";
    if (l1Ativo && l2Ativo) {
        const picoTxt = l2Ativo.culminacao
            ? ` O subperíodo atual está em Período de Pico (Casa ${l2Ativo.casaFortuna} a partir da Fortuna), elevando visibilidade, atividade e acontecimentos concretos.`
            : ` Este subperíodo atua como fase de construção e preparo nos bastidores (Casa ${l2Ativo.casaFortuna} da Fortuna).`;
        const lbTxt = l2Ativo.loosingOfBond
            ? " ⚡ Atenção: você atravessa um Afrouxamento do Vínculo (Loosing of the Bond), marco clássico de virada de capítulo e mudança de direção."
            : "";
        leituraPratica = `Em ${areaDesc}, o capítulo maior corre em ${l1Ativo.signo} (regente ${l1Ativo.regente}, Casa ${l1Ativo.casaNatal} natal · ${l1Ativo.inicioBR} a ${l1Ativo.fimBR}), afinado no momento pelo subperíodo de ${l2Ativo.signo} (${l2Ativo.regente}, ${l2Ativo.inicioBR} a ${l2Ativo.fimBR}), trazendo ${PLANET_TONE_PT[l2Ativo.regente] || "foco prático"} para ${HOUSE_TOPICS_PT[l2Ativo.casaNatal] || "este setor"}.${picoTxt}${lbTxt}`;
    }

    const clean = (arr) => arr.map(({ startMs, endMs, ...rest }) => rest);

    return {
        origemSigno: SIGNS[lotSignIdx].nome,
        l1Ativo: l1Ativo ? clean([l1Ativo])[0] : null,
        l2Ativo: l2Ativo ? clean([l2Ativo])[0] : null,
        l3Ativo: l3Ativo ? clean([l3Ativo])[0] : null,
        l2Proximos: clean(l2Lista.filter((x) => x.fim >= refIso).slice(0, 7)),
        l3Proximos: clean(l3Lista.filter((x) => x.fim >= refIso).slice(0, 8)),
        l1Proximos: clean(l1Timeline.filter((x) => x.fim >= refIso).slice(0, 5)),
        leituraPratica
    };
}

/* 5. Enriquecimento Dinâmico dos 12 Meses */
function enrichDynamic12Months(proximos12Meses, calculo, refDate = new Date()) {
    const ascSignIdx = calculo.angulos.asc.signIndex;
    const baseY = refDate.getUTCFullYear(), baseM = refDate.getUTCMonth();

    const classifyTheme = (a) => {
        const nat = String(a.natal || "").toLowerCase();
        if (a.isRelationshipLot || nat.includes("casamento") || nat.includes("eros") || nat.includes("união") || nat.includes("descendente") || [5, 7].includes(Number(a.natalCasa))) return "relacionamentos";
        if (nat.includes("meio do céu") || [2, 10, 11].includes(Number(a.natalCasa))) return "carreira";
        if (nat === "lua" || nat === "ascendente" || [1, 6, 8, 12].includes(Number(a.natalCasa))) return "saude";
        return "geral";
    };

    return (proximos12Meses || []).map((mes, idx) => {
        const dtIni = new Date(Date.UTC(baseY, baseM + idx, 2, 12, 0, 0));
        const dtFim = new Date(Date.UTC(baseY, baseM + idx + 1, 0, 12, 0, 0));
        const solIniLon = getPlanetLon("Sun", Astronomy.MakeTime(dtIni));
        const solFimLon = getPlanetLon("Sun", Astronomy.MakeTime(dtFim));
        const sIni = getSignName(solIniLon), sFim = getSignName(solFimLon);
        const cIni = getHouseSI(ascSignIdx, solIniLon), cFim = getHouseSI(ascSignIdx, solFimLon);

        const solDinamico = sIni === sFim
            ? `O Sol percorre ${sIni} (Casa ${cIni} natal)`
            : `O Sol transita de ${sIni} (Casa ${cIni}) para ${sFim} (Casa ${cFim})`;

        const venLon = getPlanetLon("Venus", Astronomy.MakeTime(new Date(Date.UTC(baseY, baseM + idx, 15, 12, 0, 0))));
        const marLon = getPlanetLon("Mars", Astronomy.MakeTime(new Date(Date.UTC(baseY, baseM + idx, 15, 12, 0, 0))));
        const climaDinamico = `${solDinamico}, enquanto Vênus atua em ${getSignName(venLon)} (Casa ${getHouseSI(ascSignIdx, venLon)}) e Marte movimenta ${getSignName(marLon)} (Casa ${getHouseSI(ascSignIdx, marLon)}).`;

        const fonte = Array.isArray(mes.todosAspectos) && mes.todosAspectos.length ? mes.todosAspectos : (mes.aspectos || []);
        const enriquecidos = fonte.map((a) => ({
            ...a,
            tema: classifyTheme(a),
            velocidade: ["Saturno", "Júpiter", "Nodo Norte", "Nodo Sul"].includes(a.transito) ? "lento" : "rapido"
        }));

        return {
            ...mes,
            climaDinamico,
            aspectosEnriquecidos: enriquecidos
        };
    });
}

function buildPrevisoesExtra(calculo, mapa, refDate = new Date()) {
    const [bYear, bMonth, bDay] = String(mapa.dataNascimento).split("-").map(Number);
    let idade = refDate.getUTCFullYear() - bYear;
    if (refDate.getUTCMonth() + 1 < bMonth || (refDate.getUTCMonth() + 1 === bMonth && refDate.getUTCDate() < bDay)) idade -= 1;
    idade = Math.max(0, idade);

    const ascSignIdx = calculo.angulos.asc.signIndex;
    const profMult = calcMultipleProfections(calculo, idade);
    const conv = calcConvergenceAndSR(calculo, profMult);
    const lunacoes = calcLunationsAndEclipses(calculo, refDate);

    const fort = (calculo.partes || []).find((p) => String(p.nome || "").toLowerCase().includes("fortuna")) || calculo.partes?.[0];
    const esp = (calculo.partes || []).find((p) => String(p.nome || "").toLowerCase().includes("espírito") || String(p.nome || "").toLowerCase().includes("espirito")) || calculo.partes?.[1];
    const fortIdx = fort?.signIndex ?? ascSignIdx;
    const espIdx = esp?.signIndex ?? calculo.angulos.mc.signIndex;

    const liberacaoZodiacal = {
        fortuna: calcZodiacalReleasingForLot(fortIdx, fortIdx, ascSignIdx, mapa.dataNascimento, refDate, "fortuna"),
        espirito: calcZodiacalReleasingForLot(espIdx, fortIdx, ascSignIdx, mapa.dataNascimento, refDate, "carreira")
    };

    const mesesDinamicos = enrichDynamic12Months(calculo.proximos12Meses, calculo, refDate);

    const fAtivo = calculo.firdaria?.ativo?.planeta || "—";
    const fSub = calculo.firdaria?.subAtivo?.subRegente || "";
    const topSelo = conv.selosTestemunho[0];
    const eclipsesLista = lunacoes.filter((l) => l.isEclipse);

    const sinteseNarrativa = [
        `Nesta data de referência (${fmtIsoToBR(refDate.toISOString().slice(0, 10))} · ${idade} anos), o panorama temporal de ${mapa.nome} combina a Firdaria de ${fAtivo}${fSub ? `/${fSub}` : ""} com a Profecção Anual do Ascendente em ${profMult.ascendente.signo} (Casa ${profMult.ascendente.casaNatal}, sob ${profMult.ascendente.regente}).${topSelo ? ` O destaque principal pela Regra da Repetição é ${topSelo.planeta} (${topSelo.selo} · ${topSelo.fontes.join(" + ")}), colocando a Casa ${topSelo.casaNatal} natal no centro das prioridades.` : ""}`,
        `Nas Profecções Simultâneas dos Lotes, o ano direciona finanças e saúde via ${profMult.fortuna.signo} (Casa ${profMult.fortuna.casaNatal}, regente ${profMult.fortuna.regente}), carreira e projetos via ${profMult.espirito.signo} (Casa ${profMult.espirito.casaNatal}, regente ${profMult.espirito.regente}) e relacionamentos via ${profMult.casamento.signo} (Casa ${profMult.casamento.casaNatal}, regente ${profMult.casamento.regente}).`,
        `Na Liberação Zodiacal (Vettius Valens), o Lote do Espírito percorre ${liberacaoZodiacal.espirito.l1Ativo?.signo || "—"}/${liberacaoZodiacal.espirito.l2Ativo?.signo || "—"}${liberacaoZodiacal.espirito.l2Ativo?.culminacao ? " (Período de Pico profissional)" : ""} e o Lote da Fortuna percorre ${liberacaoZodiacal.fortuna.l1Ativo?.signo || "—"}/${liberacaoZodiacal.fortuna.l2Ativo?.signo || "—"}${liberacaoZodiacal.fortuna.l2Ativo?.culminacao ? " (Período de Pico material/físico)" : ""}.${eclipsesLista.length ? ` Nos próximos 12 meses, ${eclipsesLista.length} ${eclipsesLista.length === 1 ? "eclipse ativa" : "eclipses ativam"} o seu mapa (destaque em ${eclipsesLista.slice(0, 2).map((e) => `${e.dataBR} — Casa ${e.casaNatal}`).join(" e ")}).` : ""}`
    ];

    return {
        dataReferencia: refDate.toISOString().slice(0, 10),
        dataReferenciaBR: fmtIsoToBR(refDate.toISOString().slice(0, 10)),
        idade,
        sinteseNarrativa,
        introducoes: {
            convergencia: "Na astrologia árabe e medieval (Abū Maʿshar, Al-Bīrūnī e Ibn Ezra), nenhum trânsito isolado gera um grande acontecimento sozinho. A Regra da Repetição busca planetas que se repetem em 2 ou 3 relógios simultâneos (Firdaria, Profecções, Direções Primárias e Revolução Solar) e compara a Seita do ano solar com a Seita natal.",
            profeccoesLotes: "Em vez de profectar apenas o Ascendente, Abū Maʿshar e Vettius Valens avançam simultaneamente 1 signo por ano a partir de 4 pilares: Ascendente (vida geral), Fortuna (dinheiro e saúde), Espírito (carreira e ações conscientes) e Casamento (vínculos), permitindo enxergar separadamente o que acontece em cada área.",
            liberacaoZodiacal: "A Liberação Zodiacal (Aphesis de Vettius Valens) divide a vida em capítulos maiores (Nível 1, anos), subperíodos (Nível 2, meses) e janelas finas (Nível 3, semanas) usando os anos menores dos planetas. Signos angulares ao Lote da Fortuna (1º, 4º, 7º e 10º) marcam Períodos de Pico (Culminação), e o Afrouxamento do Vínculo (Loosing of the Bond) assinala viradas decisivas.",
            syzygiae: "Eclipses e Lunações (Syzygiae) atuam como o ponteiro que dispara promessas já abertas pelos ciclos maiores. Eclipses Solares costumam repercutir por meses ou mais de um ano; Eclipses Lunares trazem culminações e fechamentos em 3 a 6 meses; Luas Novas e Cheias exatas (≤ 3°) marcam viradas mensais práticas."
        },
        profeccoesMultiplas: profMult,
        selosTestemunho: conv.selosTestemunho,
        alertaSeitaRS: conv.alertaSeitaRS,
        sobreposicoesRS: conv.sobreposicoesRS,
        lunacoesEclipses: lunacoes,
        liberacaoZodiacal,
        mesesDinamicos
    };
}

/* 6. Boletim Preditivo Personalizado (Mesmo padrão editorial do PDF do Mapa Natal: Capa + Paged.js + Estrelas + Tabelas Travadas) */
function buildPredictiveBulletinHTML(mapa, calculo, extra, options = {}) {
    const f = calculo.firdaria;
    const pr = calculo.profeccoes;
    const rs = calculo.revolucaoSolar;
    const PDF_THEMES = {
    light: {
      isDark: false, bgSolid: "#efe5cc", bgViewport: "#dfd2b2",
      cardBg: "rgba(252, 249, 242, 0.94)", elevBg: "rgba(236, 226, 200, 0.78)",
      blockBg: "rgba(255, 250, 238, 0.72)", monthBg: "rgba(252, 249, 242, 0.94)",
      textPrimary: "#241d15", textMuted: "#5e4e39",
      accent: "#a2711f", accentStrong: "#6e480c", accentSoft: "rgba(156, 108, 28, 0.12)",
      pageNumColor: "#7d5313", pageBorderScreen: "rgba(154, 114, 46, 0.48)",
      cronoTagColor: "#8b5e2b", zebraBg: "rgba(154, 114, 46, 0.045)",
      thBg: "rgba(154, 114, 46, 0.13)", tableBorder: "rgba(154, 114, 46, 0.30)",
      monthBorder: "#d5c5a3", monthHeadBorder: "#e3d6bc", monthDash: "#dfd1b6",
      okCol: "#186b3b", warnCol: "#ad2820",
      starStroke: "%239a722e", starDot: "%237d5313"
    },
    dark: {
      isDark: true, bgSolid: "#1b2538", bgViewport: "#121a29",
      cardBg: "rgba(33, 46, 70, 0.92)", elevBg: "rgba(42, 58, 86, 0.88)",
      blockBg: "rgba(33, 46, 70, 0.60)", monthBg: "rgba(25, 43, 72, 0.88)",
      textPrimary: "#f2ede2", textMuted: "#bcc8dc",
      accent: "#d4a64e", accentStrong: "#f0d58e", accentSoft: "rgba(212, 166, 78, 0.16)",
      pageNumColor: "#e2b85c", pageBorderScreen: "rgba(226, 178, 86, 0.52)",
      cronoTagColor: "#e8c16d", zebraBg: "rgba(255, 255, 255, 0.03)",
      thBg: "rgba(226, 178, 86, 0.14)", tableBorder: "rgba(226, 178, 86, 0.25)",
      monthBorder: "rgba(226, 178, 86, 0.28)", monthHeadBorder: "rgba(226, 178, 86, 0.22)", monthDash: "rgba(226, 178, 86, 0.24)",
      okCol: "#45dfa8", warnCol: "#f87878",
      starStroke: "%23e2b85c", starDot: "%23fff6e0"
    },
    obsidian: {
      isDark: true, bgSolid: "#090c12", bgViewport: "#05070a",
      cardBg: "rgba(16, 20, 30, 0.95)", elevBg: "rgba(22, 28, 42, 0.92)",
      blockBg: "rgba(18, 23, 34, 0.72)", monthBg: "rgba(16, 21, 32, 0.92)",
      textPrimary: "#f6f2e9", textMuted: "#a8b1c4",
      accent: "#e0a82e", accentStrong: "#f8d47a", accentSoft: "rgba(224, 168, 46, 0.17)",
      pageNumColor: "#f8d47a", pageBorderScreen: "rgba(224, 168, 46, 0.56)",
      cronoTagColor: "#f5cc6c", zebraBg: "rgba(255, 255, 255, 0.025)",
      thBg: "rgba(224, 168, 46, 0.15)", tableBorder: "rgba(224, 168, 46, 0.26)",
      monthBorder: "rgba(224, 168, 46, 0.30)", monthHeadBorder: "rgba(224, 168, 46, 0.24)", monthDash: "rgba(224, 168, 46, 0.25)",
      okCol: "#4cc38a", warnCol: "#f07167",
      starStroke: "%23f5d487", starDot: "%23fff6e0"
    },
    emerald: {
      isDark: true, bgSolid: "#071a17", bgViewport: "#04110f",
      cardBg: "rgba(12, 38, 33, 0.94)", elevBg: "rgba(17, 50, 44, 0.92)",
      blockBg: "rgba(13, 40, 35, 0.68)", monthBg: "rgba(12, 36, 31, 0.90)",
      textPrimary: "#f2f6f3", textMuted: "#9ec0b7",
      accent: "#d8b46a", accentStrong: "#f2d99d", accentSoft: "rgba(216, 180, 106, 0.18)",
      pageNumColor: "#f2d99d", pageBorderScreen: "rgba(216, 180, 106, 0.54)",
      cronoTagColor: "#ead092", zebraBg: "rgba(158, 230, 207, 0.035)",
      thBg: "rgba(216, 180, 106, 0.15)", tableBorder: "rgba(216, 180, 106, 0.26)",
      monthBorder: "rgba(216, 180, 106, 0.30)", monthHeadBorder: "rgba(216, 180, 106, 0.24)", monthDash: "rgba(216, 180, 106, 0.25)",
      okCol: "#52d19a", warnCol: "#ec776b",
      starStroke: "%239ee6cf", starDot: "%23f2d99d"
    },
    twilight: {
      isDark: true, bgSolid: "#120d24", bgViewport: "#0b0817",
      cardBg: "rgba(30, 23, 56, 0.94)", elevBg: "rgba(40, 31, 74, 0.92)",
      blockBg: "rgba(32, 24, 60, 0.68)", monthBg: "rgba(27, 21, 52, 0.90)",
      textPrimary: "#f5f2ff", textMuted: "#bab2da",
      accent: "#d9a86c", accentStrong: "#f3d2a4", accentSoft: "rgba(196, 181, 253, 0.18)",
      pageNumColor: "#f3d2a4", pageBorderScreen: "rgba(196, 181, 253, 0.52)",
      cronoTagColor: "#e6c3ff", zebraBg: "rgba(196, 181, 253, 0.04)",
      thBg: "rgba(196, 181, 253, 0.15)", tableBorder: "rgba(196, 181, 253, 0.26)",
      monthBorder: "rgba(196, 181, 253, 0.30)", monthHeadBorder: "rgba(196, 181, 253, 0.24)", monthDash: "rgba(196, 181, 253, 0.25)",
      okCol: "#5cd4a2", warnCol: "#f27b7b",
      starStroke: "%23dcd2ff", starDot: "%23f3d2a4"
    }
  };
    const rawTheme = String(options.theme || "light").toLowerCase();
    const theme = PDF_THEMES[rawTheme] ? rawTheme : "light";
    const tp = PDF_THEMES[theme];
    const isDark = tp.isDark;

    const bgSolid = tp.bgSolid;
    const bgViewport = tp.bgViewport;
    const pageNumColor = tp.pageNumColor;
    const pageBorderScreen = tp.pageBorderScreen;
    const textPrimary = tp.textPrimary;
    const textMuted = tp.textMuted;
    const accent = tp.accent;
    const accentStrong = tp.accentStrong;
    const blockBg = tp.blockBg;
    const monthBg = tp.monthBg;
    const zebraBg = tp.zebraBg;
    const thBg = tp.thBg;
    const tableBorder = tp.tableBorder;
    const starStroke = tp.starStroke;
    const starDot = tp.starDot;
    const starBgSvg = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'%3E%3Cg fill='none'%3E%3Cpath d='M24 18 L25.2 21.8 L29 23 L25.2 24.2 L24 28 L22.8 24.2 L19 23 L22.8 21.8 Z' fill='${starStroke}' fill-opacity='${isDark ? "0.18" : "0.13"}'/%3E%3Cpath d='M92 78 L93 81 L96 82 L93 83 L92 86 L91 83 L88 82 L91 81 Z' fill='${starStroke}' fill-opacity='${isDark ? "0.15" : "0.11"}'/%3E%3Ccircle cx='68' cy='28' r='1.1' fill='${starDot}' fill-opacity='${isDark ? "0.18" : "0.12"}'/%3E%3Ccircle cx='18' cy='88' r='1.0' fill='${starDot}' fill-opacity='${isDark ? "0.14" : "0.10"}'/%3E%3C/g%3E%3C/svg%3E")`;

    let natalDiagramSvg = "";
    try {
        natalDiagramSvg = buildWholeSignDiagramSVG({ ...calculo, nomeMapa: mapa.nome }, { theme });
    } catch (_) {
        natalDiagramSvg = "";
    }

    let rlData = null;
    let rlDiagramSvg = "";
    try {
        const refDt = options.dataReferencia ? new Date(`${options.dataReferencia}T12:00:00Z`) : new Date();
        rlData = calculateLunarReturn(calculo, mapa, isNaN(refDt.getTime()) ? new Date() : refDt);
        if (rlData && rlData.chartRL) {
            rlDiagramSvg = buildWholeSignDiagramSVG({ ...rlData.chartRL, nomeMapa: `RL ${mapa.nome} (${rlData.dataInicioBR})` }, { theme });
        }
    } catch (_) {
        rlData = null;
        rlDiagramSvg = "";
    }

    const cleanAspectText = (txt = "") => String(txt)
        .replace(/\s*Pela Regra de Ouro, ativar .*?movimenta diretamente relacionamentos\.?/gi, "")
        .replace(/\s*Sincronizado ao ciclo anual \(.*?\)\./gi, "")
        .trim();

    return `<!DOCTYPE html>
<html lang="pt-BR" data-theme="${theme}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link rel="icon" href="/enif.ico" type="image/x-icon" />
  <title>Boletim Preditivo — ${mapa.nome}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700&family=EB+Garamond:ital,wght@0,400;0,600;1,400&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    @page {
      size: A4 portrait;
      margin: 15mm 14mm 17mm 14mm;
      background-color: ${bgSolid};
      background-image: ${starBgSvg};
      @bottom-center {
        content: "— " counter(page) " —";
        font-family: Georgia, serif;
        font-size: 8.5pt;
        color: ${pageNumColor};
      }
    }
    @page :first { margin: 0; @bottom-center { content: none; } }
    * { box-sizing: border-box; }
    html, body {
      margin: 0 !important;
      padding: 0 !important;
      background-color: ${bgSolid} !important;
      color: ${textPrimary};
      font-family: Georgia, "Palatino Linotype", "Book Antiqua", serif;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    .report-sheet { max-width: 820px; margin: 0 auto; }
    .pdf-cover {
      min-height: 297mm;
      height: 297mm;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      text-align: center;
      padding: 24mm 20mm;
    }
    .cover-emblem {
      width: 78px;
      height: 78px;
      object-fit: contain;
      border-radius: 16px;
      background: #070b14;
      padding: 8px;
      border: 1.5px solid ${accent};
      margin-bottom: 18px;
    }
    .cover-art {
      max-width: 300px;
      width: 100%;
      max-height: 250px;
      object-fit: cover;
      border-radius: 14px;
      border: 2px solid ${accent};
      margin: 20px auto;
      display: block;
    }
    .kicker {
      font-family: Inter, system-ui, sans-serif;
      font-size: 7.4pt;
      font-weight: 700;
      letter-spacing: 0.13em;
      text-transform: uppercase;
      color: ${accentStrong};
      display: block;
    }
    .cover-title {
      font-family: Cinzel, Georgia, serif;
      font-size: 21pt;
      letter-spacing: 0.04em;
      margin: 8px 0 4px;
      color: ${textPrimary};
    }
    .cover-sub {
      font-family: Cinzel, Georgia, serif;
      font-size: 10.5pt;
      color: ${accentStrong};
      margin: 0;
    }
    .cover-native {
      font-family: Inter, system-ui, sans-serif;
      font-size: 11.5pt;
      font-weight: 700;
      letter-spacing: 0.12em;
      color: ${accentStrong};
      margin: 12px 0 6px;
    }
    .cover-meta {
      font-family: Inter, system-ui, sans-serif;
      font-size: 8.6pt;
      color: ${textMuted};
      margin: 0;
      line-height: 1.5;
    }
    .page-break { break-before: page; page-break-before: always; }
    .chapter-title {
      font-family: Cinzel, Georgia, serif;
      font-size: 13pt;
      font-weight: 600;
      color: ${textPrimary};
      border-left: 3.5px solid ${accent};
      padding-left: 11px;
      margin: 4px 0 11px;
    }
    .sub-heading {
      font-family: Cinzel, Georgia, serif;
      font-size: 10.2pt;
      color: ${accentStrong};
      margin: 14px 0 6px;
    }
    .native-banner-line {
      font-family: Inter, system-ui, sans-serif;
      font-size: 8.4pt;
      line-height: 1.48;
      color: ${textPrimary};
      border-left: 3.5px solid ${accent};
      background: ${blockBg};
      padding: 7px 12px;
      border-radius: 0 8px 8px 0;
      margin-bottom: 12px;
    }
    .chart-box-pdf {
      max-width: 410px;
      margin: 8px auto 14px;
      text-align: center;
      padding: 8px;
      border: 1px solid ${tableBorder};
      border-radius: 10px;
      background: ${blockBg};
      break-inside: avoid;
    }
    .chart-box-pdf svg { max-width: 390px !important; width: 100% !important; height: auto !important; }
    .editorial-block {
      background: ${blockBg};
      border: 1px solid ${tableBorder};
      border-left: 3.5px solid ${accent};
      border-radius: 0 8px 8px 0;
      padding: 9px 13px;
      margin-bottom: 11px;
      break-inside: avoid;
    }
    .editorial-block.allow-flow { break-inside: auto; }
    .editorial-block h3 {
      font-family: Georgia, serif;
      font-size: 9.6pt;
      color: ${accentStrong};
      margin: 0 0 5px;
    }
    .editorial-block p {
      font-size: 8.5pt;
      line-height: 1.52;
      margin: 4px 0;
      text-align: justify;
    }
    .table-card {
      border: 1px solid ${tableBorder};
      border-radius: 6px;
      margin: 6px 0 13px;
      break-inside: avoid;
    }
    .table-card.allow-split {
      break-inside: auto;
      border: none;
      border-radius: 0;
    }
    table.data-table {
      width: 100%;
      table-layout: fixed;
      border-collapse: collapse;
      font-family: Inter, system-ui, sans-serif;
    }
    table.data-table th {
      background: ${thBg};
      color: ${accentStrong};
      font-size: 6.9pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      padding: 5.5px 6px;
      border-top: 1px solid ${tableBorder};
      border-bottom: 1.3px solid ${accent};
      text-align: left;
      vertical-align: middle;
    }
    table.data-table td {
      padding: 5px 6px;
      font-size: 7.8pt;
      line-height: 1.36;
      border-bottom: 1px solid ${tableBorder};
      vertical-align: top;
      overflow-wrap: break-word;
      color: ${textPrimary};
    }
    table.data-table tbody tr:nth-child(even) { background: ${zebraBg}; }
    table.data-table tbody tr { break-inside: avoid; }
    .tbl-prof th:nth-child(1), .tbl-prof td:nth-child(1) { width: 20%; }
    .tbl-prof th:nth-child(2), .tbl-prof td:nth-child(2) { width: 14%; }
    .tbl-prof th:nth-child(3), .tbl-prof td:nth-child(3) { width: 14%; }
    .tbl-prof th:nth-child(4), .tbl-prof td:nth-child(4) { width: 52%; }
    .tbl-eclipses th:nth-child(1), .tbl-eclipses td:nth-child(1) { width: 13%; white-space: nowrap; }
    .tbl-eclipses th:nth-child(2), .tbl-eclipses td:nth-child(2) { width: 20%; }
    .tbl-eclipses th:nth-child(3), .tbl-eclipses td:nth-child(3) { width: 16%; }
    .tbl-eclipses th:nth-child(4), .tbl-eclipses td:nth-child(4) { width: 51%; }
    .tag {
      display: inline-block;
      padding: 1.5px 6px;
      border-radius: 99px;
      font-family: Inter, system-ui, sans-serif;
      font-size: 6.9pt;
      font-weight: 700;
      background: ${isDark ? "rgba(212, 166, 78, 0.22)" : "#efe1be"};
      color: ${accentStrong};
    }
    .tag-warn {
      background: ${isDark ? "rgba(248, 120, 120, 0.22)" : "#f9dedb"};
      color: ${isDark ? "#fca5a5" : "#9e2a20"};
    }
    .pdf-month-card {
      border: 1px solid ${tableBorder};
      border-left: 3px solid ${accent};
      background: ${monthBg};
      border-radius: 6px;
      padding: 7px 10px;
      margin-bottom: 8px;
      break-inside: avoid;
      font-size: 8pt;
      line-height: 1.32;
    }
    .pdf-month-head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 8px;
      border-bottom: 1px solid ${tableBorder};
      padding-bottom: 3px;
      margin-bottom: 4px;
      font-family: Inter, system-ui, sans-serif;
      font-weight: 700;
      font-size: 8.5pt;
      color: ${accentStrong};
    }
    .pdf-month-sub { font-weight: 600; font-size: 7.3pt; color: ${textMuted}; text-align: right; }
    .pdf-month-list { margin: 4px 0 0; padding-left: 14px; font-family: Inter, system-ui, sans-serif; }
    .pdf-month-list li { margin-bottom: 2.5px; font-size: 7.6pt; line-height: 1.3; }
  </style>
  <script>window.PagedConfig = { auto: false };</script>
  <style data-pagedjs-ignore>
    body { background-color: ${bgViewport} !important; padding: 62px 0 48px !important; }
    .pagedjs_pages { display: flex !important; flex-direction: column !important; align-items: center !important; width: 100% !important; }
    .pagedjs_page {
      margin: 16px auto !important;
      border: 1.5px solid ${pageBorderScreen} !important;
      border-radius: 6px !important;
      box-shadow: 0 10px 30px rgba(0,0,0,${isDark ? "0.42" : "0.18"}) !important;
      background-color: ${bgSolid} !important;
      background-image: ${starBgSvg} !important;
    }
    #pdf-floating-bar {
      position: fixed;
      top: 14px;
      right: 22px;
      z-index: 99999;
      display: flex;
      gap: 10px;
      align-items: center;
      background: rgba(19, 35, 59, 0.94);
      color: #f5f0e4;
      padding: 8px 14px;
      border-radius: 10px;
      border: 1px solid rgba(226, 178, 86, 0.6);
      box-shadow: 0 6px 20px rgba(0,0,0,0.3);
      font-family: Inter, system-ui, sans-serif;
      font-size: 0.83rem;
    }
    .btn-print {
      background: linear-gradient(135deg, #f0d58e, #c8963e);
      color: #161108;
      border: none;
      padding: 7px 14px;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 700;
      font-size: 0.8rem;
    }
    @media print {
      body { padding: 0 !important; background-color: ${bgSolid} !important; }
      #pdf-floating-bar { display: none !important; }
      .pagedjs_pages { display: block !important; width: auto !important; }
      .pagedjs_page { margin: 0 !important; border: none !important; border-radius: 0 !important; box-shadow: none !important; }
    }
  </style>
</head>
<body>
  <div class="report-sheet">
    <!-- CAPA EDITORIAL -->
    <section class="pdf-cover">
      <img src="/images/uploads/enif.png" onerror="this.onerror=null;this.src='/enif.ico';" alt="Emblema Pégasus" class="cover-emblem" />
      <span class="kicker">TAḤĀWĪL SINĪ AL-MAWĀLĪD · RELÓGIOS TEMPORAIS</span>
      <h1 class="cover-title">BOLETIM PREDITIVO — PÉGASUS</h1>
      <p class="cover-sub">ASTROLOGIA ÁRABE &amp; MEDIEVAL</p>
      <img src="/images/capitulos/previsoes.jpg" onerror="this.style.display='none'" alt="Previsões Astrológicas" class="cover-art" />
      <p class="cover-native">${mapa.nome.toUpperCase()}</p>
      <p class="cover-meta">
        Data de Referência: <strong>${extra.dataReferenciaBR || extra.dataReferencia}</strong> (${extra.idade} anos)<br />
        Nascimento: ${fmtIsoToBR(mapa.dataNascimento)}${mapa.horaNascimento ? ` às ${mapa.horaNascimento}` : ""} · ${mapa.cidade} · Seita ${calculo.seita}
      </p>
    </section>

    <!-- SEÇÃO 1: VISÃO NATAL & SÍNTESE INTEGRADA -->
    <section class="page-break">
      <span class="kicker">SEÇÃO 1 · VISÃO GERAL &amp; REGRA DA REPETIÇÃO</span>
      <h2 class="chapter-title">Síntese Integrada do Período (${extra.dataReferenciaBR || extra.dataReferencia})</h2>
      <div class="native-banner-line">
        <strong>${mapa.nome}</strong> (${extra.idade} anos) · <strong>Firdaria:</strong> ${f?.ativo?.planeta || "—"}${f?.subAtivo ? ` / ${f.subAtivo.subRegente}` : ""} ·
        <strong>Profecção Anual:</strong> Casa ${pr?.atual?.casa || "—"} (${pr?.atual?.signo || "—"} · ${pr?.atual?.senhorAno || "—"}) ·
        <strong>Revolução Solar:</strong> ASC ${rs?.ascendenteSR || "—"} (Casa ${rs?.ascSRNaCasaNatal || "—"} natal).
      </div>
      ${natalDiagramSvg ? `<div class="chart-box-pdf">${natalDiagramSvg}</div>` : ""}
      <div class="editorial-block allow-flow">
        <h3>Panorama dos Relógios do Tempo</h3>
        ${(extra.sinteseNarrativa || []).map((p) => `<p>${p}</p>`).join("")}
      </div>
      <div class="editorial-block allow-flow">
        <h3>Seita da Revolução Solar × Natal &amp; Selos de Convergência</h3>
        ${extra.alertaSeitaRS ? `<p><strong>${extra.alertaSeitaRS.titulo}:</strong> ${extra.alertaSeitaRS.texto}</p>` : ""}
        ${extra.selosTestemunho.length
            ? extra.selosTestemunho.map((s) => `<p><span class="tag">${s.selo}</span> <strong>${s.planeta} (Casa ${s.casaNatal}):</strong> ${s.explicacao}</p>`).join("")
            : `<p>Sem repetições múltiplas exatas nesta data de referência.</p>`}
      </div>
    </section>

    <!-- SEÇÃO 2: PROFECÇÕES DOS 4 PILARES & LIBERAÇÃO ZODIACAL -->
    <section class="page-break">
      <span class="kicker">SEÇÃO 2 · AL-INTIHĀʾ &amp; ZODIACAL RELEASING</span>
      <h2 class="chapter-title">Profecções Simultâneas dos 4 Pilares &amp; Liberação Zodiacal</h2>
      <div class="table-card allow-split">
        <table class="data-table tbl-prof">
          <thead><tr><th>Pilar Profectado</th><th>Signo / Casa</th><th>Regente</th><th>Interpretação</th></tr></thead>
          <tbody>
            ${Object.values(extra.profeccoesMultiplas || {}).map((v) => `
              <tr>
                <td><strong>${v.titulo}</strong><div style="font-size:7pt;color:${textMuted};">${v.tema}</div></td>
                <td><strong>${v.signo}</strong><div style="font-size:7pt;color:${textMuted};">Casa ${v.casaNatal} natal</div></td>
                <td><strong>${v.regente}</strong><div style="font-size:7pt;color:${textMuted};">C.${v.regenteCasaNatal} (${v.regenteDignidades})</div></td>
                <td>${v.interpretacao}</td>
              </tr>`).join("")}
          </tbody>
        </table>
      </div>
      <div class="editorial-block">
        <h3>Liberação Zodiacal — Lote do Espírito (Carreira) &amp; Lote da Fortuna (Saúde/Finanças)</h3>
        <p><strong>Espírito (Carreira e Ações):</strong> ${extra.liberacaoZodiacal.espirito.leituraPratica || "—"}</p>
        <p style="margin-top:6px;"><strong>Fortuna (Recursos e Saúde):</strong> ${extra.liberacaoZodiacal.fortuna.leituraPratica || "—"}</p>
      </div>
    </section>

    <!-- SEÇÃO 3: ECLIPSES E LUNAÇÕES -->
    <section class="page-break">
      <span class="kicker">SEÇÃO 3 · SYZYGIAE (12 MESES)</span>
      <h2 class="chapter-title">Calendário de Eclipses e Lunações no Mapa Natal</h2>
      <div class="table-card allow-split">
        <table class="data-table tbl-eclipses">
          <thead><tr><th>Data</th><th>Evento &amp; Duração</th><th>Posição &amp; Casa</th><th>Ativação &amp; Efeito</th></tr></thead>
          <tbody>
            ${extra.lunacoesEclipses.slice(0, 14).map((l) => `
              <tr>
                <td><strong>${l.dataBR}</strong></td>
                <td><span class="tag ${l.isEclipse ? "tag-warn" : ""}">${l.tipo}</span><div style="font-size:7pt;color:${textMuted};margin-top:2px;">${l.duracao || ""}</div></td>
                <td><strong>${l.posicao}</strong><div style="font-size:7pt;color:${textMuted};">Casa ${l.casaNatal} natal</div></td>
                <td><strong>${l.contatos.join("; ")}</strong><div style="margin-top:2px;">${l.efeito}</div></td>
              </tr>`).join("")}
          </tbody>
        </table>
      </div>
    </section>

    <!-- SEÇÃO 4: PRÓXIMOS 12 MESES -->
    <section class="page-break">
      <span class="kicker">SEÇÃO 4 · CALENDÁRIO MENSAL DE TRÂNSITOS &amp; PROFECÇÕES</span>
      <h2 class="chapter-title">Próximos 12 Meses — Clima Dinâmico &amp; Gatilhos</h2>
      ${extra.mesesDinamicos.map((m) => `
        <div class="pdf-month-card">
          <div class="pdf-month-head">
            <span>${m.rotuloMes}</span>
            <span class="pdf-month-sub">${m.cabecalhoCurto}</span>
          </div>
          <p style="margin:0 0 3px;">${m.climaDinamico}</p>
          <ul class="pdf-month-list">
            ${(m.aspectos || []).slice(0, 4).map((a) => `<li><strong>${a.transito} ${a.glyph} ${a.natal}</strong> (${a.aspecto}, ${a.faixa}) — ${cleanAspectText(a.texto)}</li>`).join("")}
          </ul>
        </div>`).join("")}
    </section>

    ${rlData ? `
    <!-- SEÇÃO 5: REVOLUÇÃO LUNAR MENSAL & CRONOLOGIA INTERNA -->
    <section class="page-break">
      <span class="kicker">SEÇÃO 5 · AL-TAḤWĪL AL-SHAHRĪ (~27,3 DIAS)</span>
      <h2 class="chapter-title">Revolução Lunar Mensal (${rlData.dataInicioBR} a ${rlData.dataFimBR})</h2>
      <div class="editorial-block allow-flow">
        <h3>Síntese do Mês Lunar (${rlData.dataInicioBR} às ${rlData.horaInicioBR} · Seita ${rlData.seitaRL})</h3>
        <p>${rlData.sinteseMensal || ""}</p>
        <p style="margin-top:4px;"><strong>ASC da RL:</strong> ${rlData.ascRL} (Casa ${rlData.ascRLNaCasaNatal} natal) · <strong>Regente do Mês:</strong> ${rlData.regenteAscRL} (C.${rlData.regenteAscRLCasa} RL) · <strong>Senhor do Ano na RL:</strong> ${rlData.senhorAno} (${rlData.senhorAnoPosRL}, C.${rlData.senhorAnoCasaRL} RL) · <strong>Lua:</strong> ${rlData.luaRLPos} (C.${rlData.luaRLCasa} RL).</p>
      </div>
      ${(rlData.ordemPrioridade || []).length ? `
      <div class="editorial-block allow-flow" style="margin-top:6px;">
        <h3>Ordem de Prioridade na Revolução Lunar (Os 4 Fatores que Mandam no Mês)</h3>
        ${rlData.ordemPrioridade.map((f) => `<p style="margin:2.5px 0;"><strong>${f.ordem}. ${f.titulo}:</strong> ${f.texto}</p>`).join("")}
      </div>` : ""}
      ${rlDiagramSvg ? `<div class="chart-box-pdf">${rlDiagramSvg}</div>` : ""}
      ${rlData.luaRetornoAnalise ? `
      <div class="editorial-block allow-flow" style="margin-top:6px;">
        <h3>1. Posição da Lua de Retorno (Casa ${rlData.luaRetornoAnalise.casaRL} RL · Dignidade Natal: ${rlData.luaRetornoAnalise.dignidadeNatal})</h3>
        <p style="margin:2px 0;">${rlData.luaRetornoAnalise.resumoInterpretativo || `Palco cotidiano do mês: ${rlData.luaRetornoAnalise.temaCasaRL}.`}</p>
        ${(rlData.luaRetornoAnalise.separativos || []).length ? `
          <p style="margin:4px 0 2px;"><strong>Aspectos Separativos (já em curso):</strong></p>
          ${rlData.luaRetornoAnalise.separativos.map((a) => `<p style="margin:2px 0;">• <strong>${a.titulo || a.planeta}:</strong> ${a.interpretacao || a.texto}</p>`).join("")}` : ""}
        ${(rlData.luaRetornoAnalise.aplicativos || []).length ? `
          <p style="margin:4px 0 2px;"><strong>Aspectos Aplicativos (próximas semanas):</strong></p>
          ${rlData.luaRetornoAnalise.aplicativos.map((a) => `<p style="margin:2px 0;">• <strong>${a.titulo || a.planeta}:</strong> ${a.interpretacao || a.texto}</p>`).join("")}` : ""}
      </div>` : ""}
      ${(rlData.sobreposicoes || []).length ? `
      <div class="editorial-block allow-flow" style="margin-top:6px;">
        <h3>2. Sobreposições Exatas (RL × Natal &amp; Revolução Solar)</h3>
        ${rlData.sobreposicoes.map((s) => `<p style="margin:2px 0;">★ ${s}</p>`).join("")}
      </div>` : ""}
      ${(rlData.cronologiaInterna || []).length ? `
      <h3 style="margin-top:8px;">Cronologia Interna do Mês — Movimento da Lua na RL (${rlData.cronologiaInterna.length} gatilhos)</h3>
      <div class="table-card allow-split">
        <table class="data-table">
          <thead><tr><th>Data &amp; Hora</th><th>Lua em Trânsito</th><th>Gatilho</th><th>Destaque</th><th>Leitura Prática</th></tr></thead>
          <tbody>
            ${rlData.cronologiaInterna.map((ev) => `
              <tr style="${ev.tipo === "angulo" ? `background:${thBg}; font-weight:600;` : ""}">
                <td style="white-space:nowrap;"><strong>${ev.dataBR}</strong> ${ev.horaBR}</td>
                <td style="white-space:nowrap;">${ev.luaPos}</td>
                <td style="white-space:nowrap;">${ev.simbolo} ${ev.alvo}</td>
                <td>${ev.papel}</td>
                <td>${ev.descricao}</td>
              </tr>`).join("")}
          </tbody>
        </table>
      </div>` : ""}
    </section>` : ""}
  </div>

  <script>
    (function () {
      function montarBarra(pronto, total) {
        let bar = document.getElementById("pdf-floating-bar");
        if (!bar) {
          bar = document.createElement("div");
          bar.id = "pdf-floating-bar";
          document.body.appendChild(bar);
        }
        bar.innerHTML = pronto
          ? '<span>' + (total ? (total + ' páginas prontas') : 'Boletim pronto') + '</span><button type="button" class="btn-print" onclick="window.print()">🖨 Salvar / Imprimir PDF</button>'
          : '<span>Paginando boletim...</span>';
      }
      montarBarra(false, 0);
      window.addEventListener("load", function () {
        const fallbackTimer = setTimeout(function () {
          montarBarra(true, document.querySelectorAll(".pagedjs_page").length || 0);
        }, 25000);
        async function iniciarPaginacao() {
          if (window.PagedPolyfill && typeof window.PagedPolyfill.preview === "function") {
            try {
              const flow = await window.PagedPolyfill.preview();
              clearTimeout(fallbackTimer);
              montarBarra(true, flow && flow.total ? flow.total : document.querySelectorAll(".pagedjs_page").length);
              return;
            } catch (_) {}
          }
          clearTimeout(fallbackTimer);
          montarBarra(true, 0);
        }
        const script = document.createElement("script");
        script.src = "/js/paged.polyfill.js";
        script.async = true;
        script.onload = iniciarPaginacao;
        script.onerror = function () {
          const fallbackScript = document.createElement("script");
          fallbackScript.src = "https://unpkg.com/pagedjs/dist/paged.polyfill.js";
          fallbackScript.async = true;
          fallbackScript.onload = iniciarPaginacao;
          fallbackScript.onerror = function () {
            clearTimeout(fallbackTimer);
            montarBarra(true, 0);
          };
          document.head.appendChild(fallbackScript);
        };
        document.head.appendChild(script);
      });
    })();
  </script>
</body>
</html>`;
}

module.exports = {
    buildPrevisoesExtra,
    buildPredictiveBulletinHTML
};