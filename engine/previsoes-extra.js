const Astronomy = require("astronomy-engine");
const { norm360, getPlanetLon } = require("./ephemeris");
const { SIGNS, decomposeLon } = require("./traditional");
const { angularDiff } = require("./today");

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

        const ocupTxt = ocupantes.length
            ? ` No mapa natal, ${ocupantes.join(" e ")} ocupam essa casa e são despertados diretamente durante este ano.`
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

/* 6. Boletim Preditivo Personalizado (HTML estruturado pronto para Impressão / Salvar PDF) */
function buildPredictiveBulletinHTML(mapa, calculo, extra) {
    const f = calculo.firdaria;
    const pr = calculo.profeccoes;
    const rs = calculo.revolucaoSolar;
    return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Boletim Preditivo — ${mapa.nome}</title>
  <style>
    @page { size: A4 portrait; margin: 15mm 14mm; }
    * { box-sizing: border-box; }
    body { font-family: Georgia, "Times New Roman", serif; color: #221b13; background: #f2ead9; margin: 0; padding: 24px 14px 48px; line-height: 1.56; font-size: 10.5pt; }
    .wrap { max-width: 800px; margin: 0 auto; background: #fffdf8; padding: 28px 32px; border: 1.5px solid #d4c39c; border-radius: 12px; box-shadow: 0 10px 28px rgba(68,49,18,0.12); }
    .kicker { font-family: system-ui, sans-serif; font-size: 7.5pt; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: #9a6c20; }
    h1 { margin: 4px 0 4px; font-size: 19pt; color: #5b3e0d; }
    h2 { font-size: 12.5pt; color: #6c4b14; border-left: 3.5px solid #b58932; padding-left: 10px; margin: 20px 0 8px; }
    .meta { font-family: system-ui, sans-serif; font-size: 8.8pt; color: #625645; margin-bottom: 16px; border-bottom: 1px solid #e3d5b5; padding-bottom: 10px; }
    .box { background: #faf4e6; border: 1px solid #e2d3b2; border-left: 3px solid #b88228; border-radius: 8px; padding: 11px 14px; margin-bottom: 10px; break-inside: avoid; }
    .box p { margin: 4px 0; }
    table { width: 100%; border-collapse: collapse; margin: 8px 0 14px; font-size: 8.8pt; font-family: system-ui, -apple-system, sans-serif; }
    th, td { border: 1px solid #dfd0b0; padding: 6px 8px; text-align: left; vertical-align: top; }
    th { background: #f2e7cf; color: #5c4010; text-transform: uppercase; font-size: 7.5pt; letter-spacing: 0.04em; }
    .tag { display: inline-block; padding: 2px 7px; border-radius: 99px; font-size: 7.5pt; font-weight: 700; background: #efe1be; color: #6e4e18; }
    .tag-warn { background: #f9dedb; color: #9e2a20; }
    .top-bar { position: fixed; top: 14px; right: 18px; display: flex; gap: 8px; z-index: 99; }
    .btn-print { background: #8b621c; color: #fff; border: none; padding: 10px 16px; border-radius: 9px; cursor: pointer; font-weight: 700; font-family: system-ui, sans-serif; font-size: 0.85rem; box-shadow: 0 4px 12px rgba(0,0,0,0.2); }
    .btn-print:hover { background: #734f14; }
    @media print {
      body { background: #fff; padding: 0; }
      .wrap { border: none; box-shadow: none; padding: 0; max-width: 100%; }
      .top-bar { display: none !important; }
    }
  </style>
</head>
<body>
  <div class="top-bar">
    <button type="button" class="btn-print" onclick="window.print()">🖨 Salvar / Imprimir Boletim PDF</button>
  </div>
  <div class="wrap">
    <div class="kicker">TAḤĀWĪL SINĪ AL-MAWĀLĪD · PÉGASUS ASTROLOGIA ÁRABE &amp; MEDIEVAL</div>
    <h1>Boletim Preditivo — ${mapa.nome}</h1>
    <div class="meta">
      Referência: <strong>${extra.dataReferenciaBR || extra.dataReferencia}</strong> (${extra.idade} anos) ·
      Nascimento: ${mapa.dataNascimento}${mapa.horaNascimento ? ` às ${mapa.horaNascimento}` : ""} (${mapa.cidade}) ·
      Seita Natal: <strong>${calculo.seita}</strong>
    </div>

    <h2>1. Síntese Integrada do Período</h2>
    <div class="box">
      ${(extra.sinteseNarrativa || []).map((p) => `<p>${p}</p>`).join("")}
    </div>

    <h2>2. Relógios Principais, Seita RS × Natal &amp; Selos de Convergência</h2>
    <div class="box">
      <p><strong>Firdaria Vigente:</strong> ${f?.ativo?.planeta || "—"}${f?.subAtivo ? ` / ${f.subAtivo.subRegente}` : ""} · <strong>Profecção Anual:</strong> Casa ${pr?.atual?.casa || "—"} (${pr?.atual?.signo || "—"} · Senhor do Ano: ${pr?.atual?.senhorAno || "—"}) · <strong>Revolução Solar:</strong> ASC ${rs?.ascendenteSR || "—"} (Casa ${rs?.ascSRNaCasaNatal || "—"} natal).</p>
      ${extra.alertaSeitaRS ? `<p><strong>${extra.alertaSeitaRS.titulo}:</strong> ${extra.alertaSeitaRS.texto}</p>` : ""}
      ${extra.selosTestemunho.length ? extra.selosTestemunho.map((s) => `<p><span class="tag">${s.selo}</span> <strong>${s.planeta} (Casa ${s.casaNatal}):</strong> ${s.explicacao}</p>`).join("") : `<p>Sem repetições múltiplas exatas nesta data.</p>`}
    </div>

    <h2>3. Profecções Simultâneas dos 4 Pilares &amp; Liberação Zodiacal</h2>
    <table>
      <thead><tr><th>Pilar Profectado</th><th>Signo / Casa Natal</th><th>Regente</th><th>Interpretação</th></tr></thead>
      <tbody>
        ${Object.values(extra.profeccoesMultiplas || {}).map((v) => `
          <tr>
            <td><strong>${v.titulo}</strong><br><small>${v.tema}</small></td>
            <td><strong>${v.signo}</strong><br>Casa ${v.casaNatal} natal</td>
            <td><strong>${v.regente}</strong><br><small>C.${v.regenteCasaNatal} (${v.regenteDignidades})</small></td>
            <td>${v.interpretacao}</td>
          </tr>`).join("")}
      </tbody>
    </table>
    <div class="box">
      <p><strong>Liberação Zodiacal — Espírito (Carreira):</strong> ${extra.liberacaoZodiacal.espirito.leituraPratica || "—"}</p>
      <p><strong>Liberação Zodiacal — Fortuna (Saúde/Finanças):</strong> ${extra.liberacaoZodiacal.fortuna.leituraPratica || "—"}</p>
    </div>

    <h2>4. Calendário de Eclipses e Lunações no Mapa Natal (12 Meses)</h2>
    <table>
      <thead><tr><th>Data</th><th>Evento &amp; Duração</th><th>Posição &amp; Casa</th><th>Ativação &amp; Efeito</th></tr></thead>
      <tbody>
        ${extra.lunacoesEclipses.slice(0, 14).map((l) => `
          <tr>
            <td><strong>${l.dataBR}</strong></td>
            <td><span class="tag ${l.isEclipse ? "tag-warn" : ""}">${l.tipo}</span><br><small>${l.duracao || ""}</small></td>
            <td>${l.posicao}<br>Casa ${l.casaNatal}</td>
            <td><strong>${l.contatos.join("; ")}</strong><br>${l.efeito}</td>
          </tr>`).join("")}
      </tbody>
    </table>

    <h2>5. Próximos 12 Meses — Clima Dinâmico &amp; Gatilhos</h2>
    ${extra.mesesDinamicos.map((m) => `
      <div class="box">
        <strong>${m.rotuloMes}</strong> — <small>${m.cabecalhoCurto}</small>
        <p>${m.climaDinamico}</p>
        <ul style="margin:4px 0 0; padding-left:16px; font-size:8.8pt; font-family:system-ui,sans-serif;">
          ${(m.aspectos || []).slice(0, 4).map((a) => `<li><strong>${a.transito} ${a.glyph} ${a.natal}</strong> (${a.aspecto}, ${a.faixa}) — ${a.texto}</li>`).join("")}
        </ul>
      </div>`).join("")}
  </div>
</body>
</html>`;
}

module.exports = {
    buildPrevisoesExtra,
    buildPredictiveBulletinHTML
};