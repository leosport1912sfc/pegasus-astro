/**
 * engine/predictive.js
 * Módulo Preditivo Clássico Árabe-Medieval:
 * - Capítulo 10: Firdarias e Subfirdarias (Fardārāt) + Retornos de Saturno e Júpiter
 * - Capítulo 11: Profecções Anuais e Mensais (al-Intihāʾ) + Revolução Solar (Taḥwīl al-Sana)
 */

const { calculateChartPositions, norm360 } = require("./ephemeris");
const { analyzeTraditionalChart } = require("./traditional");

const CHALDEAN_ORDER = ["Sol", "Vênus", "Mercúrio", "Lua", "Saturno", "Júpiter", "Marte"];

const FIRDARIA_DIURNAL = [
    { planeta: "Sol", anos: 10, isNode: false },
    { planeta: "Vênus", anos: 8, isNode: false },
    { planeta: "Mercúrio", anos: 13, isNode: false },
    { planeta: "Lua", anos: 9, isNode: false },
    { planeta: "Saturno", anos: 11, isNode: false },
    { planeta: "Júpiter", anos: 12, isNode: false },
    { planeta: "Marte", anos: 7, isNode: false },
    { planeta: "Nodo Norte", anos: 3, isNode: true },
    { planeta: "Nodo Sul", anos: 2, isNode: true }
];

const FIRDARIA_NOCTURNAL = [
    { planeta: "Lua", anos: 9, isNode: false },
    { planeta: "Saturno", anos: 11, isNode: false },
    { planeta: "Júpiter", anos: 12, isNode: false },
    { planeta: "Marte", anos: 7, isNode: false },
    { planeta: "Sol", anos: 10, isNode: false },
    { planeta: "Vênus", anos: 8, isNode: false },
    { planeta: "Mercúrio", anos: 13, isNode: false },
    { planeta: "Nodo Norte", anos: 3, isNode: true },
    { planeta: "Nodo Sul", anos: 2, isNode: true }
];

const SIGNS_PROFECTION = [
    { nome: "Áries", regente: "Marte" },
    { nome: "Touro", regente: "Vênus" },
    { nome: "Gêmeos", regente: "Mercúrio" },
    { nome: "Câncer", regente: "Lua" },
    { nome: "Leão", regente: "Sol" },
    { nome: "Virgem", regente: "Mercúrio" },
    { nome: "Libra", regente: "Vênus" },
    { nome: "Escorpião", regente: "Marte" },
    { nome: "Sagitário", regente: "Júpiter" },
    { nome: "Capricórnio", regente: "Saturno" },
    { nome: "Aquário", regente: "Saturno" },
    { nome: "Peixes", regente: "Júpiter" }
];

const HOUSE_THEMES_SHORT = {
    1: "identidade pessoal, vitalidade, aparência e iniciativas próprias",
    2: "finanças, sustento material, bens móveis e segurança prática",
    3: "comunicação, estudos práticos, escrita, irmãos e pequenas viagens",
    4: "lar, família de origem, raízes, casa própria e patrimônio imóvel",
    5: "alegria, criatividade, prazeres honestos, romances e filhos",
    6: "rotina de trabalho, saúde do corpo, organização diária e serviço técnico",
    7: "relacionamentos, parcerias duradouras, contratos e vida a dois",
    8: "recursos compartilhados, finanças conjuntas, heranças e transições",
    9: "estudos superiores, fé, filosofia, leis, concursos e viagens longas",
    10: "carreira, profissão, reputação pública, liderança e legado",
    11: "amizades fiéis, grupos, alianças profissionais e realização de projetos",
    12: "vida interior, privacidade, recolhimento, bastidores e superação de limites ocultos"
};

const PROFECTION_HOUSE_TEXTS = {
    1: "Ano de reinício pessoal: o foco recai sobre identidade, saúde física, aparência, autonomia e novas iniciativas que definem o próximo ciclo de 12 anos.",
    2: "Ano de finanças e sustento: destaca renda, organização patrimonial, valorização de recursos próprios e decisões práticas sobre ganhos e despesas.",
    3: "Ano de estudos, comunicação e movimento: evidencia escrita, aprendizado técnico, contratos cotidianos, deslocamentos curtos e relação com irmãos ou próximos.",
    4: "Ano de raízes, lar e patrimônio: concentra a atenção em família, residência, imóveis, base emocional e encerramento ou fundação de estruturas duradouras.",
    5: "Ano de criação, prazer e afetos: favorece projetos autorais, romances, lazer honesto, filhos e expressão espontânea de talentos.",
    6: "Ano de rotina, trabalho e saúde: pede disciplina no serviço diário, ajustes de hábitos físicos, organização de processos e resolução de pendências práticas.",
    7: "Ano de parcerias e compromissos: coloca em evidência relacionamentos afetivos, sociedades, contratos formais, negociações abertas e vida a dois.",
    8: "Ano de recursos compartilhados e transição: envolve finanças conjuntas, dívidas ou heranças, acordos de terceiros e encerramento de ciclos antigos.",
    9: "Ano de horizonte amplo e saber superior: favorece estudos avançados, concursos, leis, filosofia, viagens longas e revisão de princípios de vida.",
    10: "Ano de carreira, honra e visibilidade: ativa diretamente a profissão, reputação pública, metas de longo prazo, liderança e reconhecimento por mérito.",
    11: "Ano de alianças, redes e colheita: destaca amizades estratégicas, apoio de grupos, realizações de projetos antigos e proteção por contatos influentes.",
    12: "Ano de recolhimento, bastidores e preparo: convida à revisão silenciosa, proteção da privacidade, superação de desgastes ocultos e preparação para o novo ciclo da Casa 1."
};

const MS_PER_YEAR = 365.2425 * 86400000;

function addYearsExact(dateObj, years) {
    return new Date(dateObj.getTime() + years * MS_PER_YEAR);
}

function fmtDateBR(d) {
    return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
}

function parseBirthDate(mapa) {
    const hora = mapa.horaNascimento && /^\d{2}:\d{2}/.test(mapa.horaNascimento)
        ? mapa.horaNascimento
        : "12:00";
    const iso = `${mapa.dataNascimento}T${hora.length === 5 ? `${hora}:00` : hora}`;
    const dt = new Date(iso);
    return Number.isNaN(dt.getTime()) ? new Date(`${mapa.dataNascimento}T12:00:00`) : dt;
}

function getCompletedAge(birthDate, refDate) {
    let age = refDate.getUTCFullYear() - birthDate.getUTCFullYear();
    const mDiff = refDate.getUTCMonth() - birthDate.getUTCMonth();
    if (mDiff < 0 || (mDiff === 0 && refDate.getUTCDate() < birthDate.getUTCDate())) {
        age--;
    }
    return Math.max(0, age);
}

function signedAngularDiff(targetLon, currentLon) {
    let d = norm360(targetLon) - norm360(currentLon);
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    return d;
}

function findExactReturnDate(mapa, planetKey, natalLon, approxDate, degPerDay) {
    let ts = approxDate.getTime();
    for (let i = 0; i < 8; i++) {
        const dt = new Date(ts);
        const testMap = {
            ...mapa,
            dataNascimento: dt.toISOString().slice(0, 10),
            horaNascimento: dt.toISOString().slice(11, 16),
            fusoHorario: "+00:00"
        };
        const raw = calculateChartPositions(testMap);
        const chart = raw?.planetas ? raw : analyzeTraditionalChart(raw, { seitaModo: "auto" });
        const curLon = chart?.planetas?.[planetKey]?.lon;
        if (curLon === undefined) break;

        const diff = signedAngularDiff(natalLon, curLon);
        if (Math.abs(diff) < 0.001) break;
        ts += (diff / degPerDay) * 86400000;
    }
    return new Date(ts);
}

function describePlanetInNatal(calculo, planetName) {
    const p = calculo.planetas?.[planetName];
    if (!p) {
        if (planetName === "Nodo Norte") return "amplifica experiências e traz expansão rápida aos temas da casa onde reside no mapa natal";
        if (planetName === "Nodo Sul") return "convida à sobriedade, ao encerramento de excessos e ao refinamento do que é essencial";
        return "atua conforme a estrutura geral da natividade";
    }
    const casaTema = HOUSE_THEMES_SHORT[p.house] || "";
    const dig = p.dignidades?.join(", ") || "Peregrino";
    return `ocupa a Casa ${p.house} em ${p.signo} (${dig}), ativando diretamente os assuntos de ${casaTema}`;
}

/* ==========================================================================
   FIRDARIA (FARDĀRĀT · CICLO DE 75 ANOS)
   Com Firdaria Anterior + Última Sub, Vigente + Sub Vigente, Próxima Sub + Próxima Firdaria
   ========================================================================== */
function calculateFirdaria(calculo, mapa, refDate = new Date()) {
    const birthDate = parseBirthDate(mapa);
    const isDiurna = calculo.seita === "Diurna";
    const seq = isDiurna ? FIRDARIA_DIURNAL : FIRDARIA_NOCTURNAL;

    const ageFloat = Math.max(0, (refDate.getTime() - birthDate.getTime()) / MS_PER_YEAR);
    const cycleIndex = Math.floor(ageFloat / 75);
    const cycleStart = addYearsExact(birthDate, cycleIndex * 75);

    const periodos = [];
    let cursor = new Date(cycleStart.getTime());
    let ativoIdx = 0;
    let subAtivoIdx = -1;

    for (let pIdx = 0; pIdx < seq.length; pIdx++) {
        const item = seq[pIdx];
        const inicio = new Date(cursor.getTime());
        const fim = addYearsExact(inicio, item.anos);
        const isCurrentMajor = refDate >= inicio && refDate < fim;
        if (isCurrentMajor) ativoIdx = pIdx;

        const subperiodos = [];
        if (!item.isNode) {
            const subDurationYears = item.anos / 7;
            const startIdx = CHALDEAN_ORDER.indexOf(item.planeta);
            let subCursor = new Date(inicio.getTime());

            for (let i = 0; i < 7; i++) {
                const subPlaneta = CHALDEAN_ORDER[(startIdx + i) % 7];
                const subIni = new Date(subCursor.getTime());
                const subFim = addYearsExact(subIni, subDurationYears);
                const isCurrentSub = isCurrentMajor && refDate >= subIni && refDate < subFim;
                if (isCurrentSub) subAtivoIdx = i;

                subperiodos.push({
                    regente: item.planeta,
                    subRegente: subPlaneta,
                    inicio: fmtDateBR(subIni),
                    fim: fmtDateBR(subFim),
                    anoInicio: subIni.getUTCFullYear(),
                    anoFim: subFim.getUTCFullYear(),
                    ativo: isCurrentSub,
                    leitura: `Sub-regência de ${subPlaneta}: ${describePlanetInNatal(calculo, subPlaneta)}.`
                });
                subCursor = subFim;
            }
        }

        periodos.push({
            planeta: item.planeta,
            anos: item.anos,
            isNode: item.isNode,
            inicio: fmtDateBR(inicio),
            fim: fmtDateBR(fim),
            anoInicio: inicio.getUTCFullYear(),
            anoFim: fim.getUTCFullYear(),
            ativo: isCurrentMajor,
            leitura: `Período maior de ${item.planeta} (${item.anos} anos): ${describePlanetInNatal(calculo, item.planeta)}.`,
            subperiodos
        });
        cursor = fim;
    }

    const ativo = periodos[ativoIdx] || periodos[0];
    const subAtivo = subAtivoIdx >= 0 ? ativo.subperiodos[subAtivoIdx] : null;

    // Firdaria Anterior e Última Subfirdaria antes da Firdaria vigente
    const anterior = ativoIdx > 0 ? periodos[ativoIdx - 1] : null;
    const ultimaSubAnterior = anterior && anterior.subperiodos.length
        ? anterior.subperiodos[anterior.subperiodos.length - 1]
        : null;

    // Próxima Firdaria e Próxima Subfirdaria
    const proximaFirdaria = ativoIdx < periodos.length - 1 ? periodos[ativoIdx + 1] : null;
    let proximaSub = null;
    if (subAtivoIdx >= 0 && subAtivoIdx < ativo.subperiodos.length - 1) {
        proximaSub = ativo.subperiodos[subAtivoIdx + 1];
    } else if (proximaFirdaria && proximaFirdaria.subperiodos.length) {
        proximaSub = proximaFirdaria.subperiodos[0];
    }

    const explicacaoTecnica = `A Firdaria (do persa Fardārāt, sistematizada por Abū Maʿshar e Al-Bīrūnī) divide a vida em um grande ciclo de 75 anos governado sequencialmente pelos sete planetas clássicos e pelos Nodos Lunares. A ordem depende da Seita da carta: em natividades diurnas começa pelo Sol; em noturnas, pela Lua. Cada período planetário maior atua como o "rei" daquela estação da vida e se subdivide em sete subperíodos iguais (Subfirdarias) em ordem caldeia, que atuam como "ministros" executando os assuntos prometidos pelo planeta no mapa natal.`;

    let leituraAtual = `Você atravessa o período maior de ${ativo.planeta} (${ativo.inicio} a ${ativo.fim})`;
    if (subAtivo) {
        leituraAtual += `, sob a sub-regência de ${subAtivo.subRegente} (${subAtivo.inicio} a ${subAtivo.fim}). `;
    } else {
        leituraAtual += ` (os períodos nodais não possuem sub-regentes). `;
    }
    leituraAtual += `No mapa natal, ${ativo.planeta} ${describePlanetInNatal(calculo, ativo.planeta)}. `;
    if (subAtivo) {
        leituraAtual += `Como ministro imediato, ${subAtivo.subRegente} ${describePlanetInNatal(calculo, subAtivo.subRegente)}.`;
    }

    const casaFocoAtual = calculo.planetas?.[ativo.planeta]?.house || 1;

    return {
        seita: calculo.seita,
        ciclo: cycleIndex + 1,
        idadeAtual: Math.floor(ageFloat),
        explicacaoTecnica,
        anterior,
        ultimaSubAnterior,
        ativo,
        subAtivo,
        proximaSub,
        proximaFirdaria,
        casaFocoAtual,
        temaFocoAtual: HOUSE_THEMES_SHORT[casaFocoAtual] || "",
        leituraAtual,
        periodos
    };
}

/* ==========================================================================
   PROFECÇÕES ANUAIS E MENSAIS (AL-INTIHĀʾ)
   ========================================================================== */
function calculateProfections(calculo, mapa, refDate = new Date()) {
    const birthDate = parseBirthDate(mapa);
    const idade = getCompletedAge(birthDate, refDate);
    const ascSignIndex = calculo.angulos.asc.signIndex;

    const buildYearObj = (ageVal) => {
        const casa = (ageVal % 12) + 1;
        const signIndex = (ascSignIndex + casa - 1) % 12;
        const signMeta = SIGNS_PROFECTION[signIndex];
        const senhorAno = calculo.planetas?.[signMeta.regente];
        const ocupantes = Object.values(calculo.planetas || {}).filter((p) => p.house === casa);

        const anoInicio = new Date(birthDate.getTime());
        anoInicio.setUTCFullYear(birthDate.getUTCFullYear() + ageVal);
        const anoFim = new Date(anoInicio.getTime());
        anoFim.setUTCFullYear(anoInicio.getUTCFullYear() + 1);

        let leitura = PROFECTION_HOUSE_TEXTS[casa];
        if (senhorAno) {
            leitura += ` O Senhor do Ano (Chronokratōr) é ${senhorAno.nome}, que no mapa natal ${describePlanetInNatal(calculo, senhorAno.nome)}, conectando o tema anual diretamente a essa área.`;
        }
        if (ocupantes.length) {
            leitura += ` Planetas natais residentes na casa ativada: ${ocupantes.map((o) => `${o.nome} (${o.formatado})`).join(", ")}.`;
        }

        return {
            idade: ageVal,
            casa,
            signo: signMeta.nome,
            senhorAno: signMeta.regente,
            senhorAnoCasa: senhorAno?.house || 1,
            senhorAnoSigno: senhorAno?.signo || signMeta.nome,
            ocupantes: ocupantes.map((o) => o.nome),
            inicio: fmtDateBR(anoInicio),
            fim: fmtDateBR(anoFim),
            leitura
        };
    };

    const atual = buildYearObj(idade);
    const proximosAnos = [1, 2, 3].map((offset) => buildYearObj(idade + offset));

    const inicioAnoAtual = new Date(birthDate.getTime());
    inicioAnoAtual.setUTCFullYear(birthDate.getUTCFullYear() + idade);

    const mensais = Array.from({ length: 12 }, (_, m) => {
        const casaMes = ((atual.casa - 1 + m) % 12) + 1;
        const signIdxMes = (ascSignIndex + casaMes - 1) % 12;
        const sMeta = SIGNS_PROFECTION[signIdxMes];
        const dtMes = new Date(inicioAnoAtual.getTime());
        dtMes.setUTCMonth(inicioAnoAtual.getUTCMonth() + m);
        const dtFim = new Date(dtMes.getTime());
        dtFim.setUTCMonth(dtFim.getUTCMonth() + 1);
        const ativoMes = refDate >= dtMes && refDate < dtFim;

        return {
            mesNumero: m + 1,
            inicio: fmtDateBR(dtMes),
            casa: casaMes,
            signo: sMeta.nome,
            regente: sMeta.regente,
            tema: HOUSE_THEMES_SHORT[casaMes],
            ativo: ativoMes
        };
    });

    const explicacaoTecnica = `As Profecções Anuais (al-Intihāʾ) constituem um dos relógios mais antigos e precisos da tradição helenística e árabe-medieval (Doroteu, Abū Maʿshar). A cada aniversário (retorno solar), o Ascendente avança exatamente um signo inteiro (30°), ativando uma nova Casa do mapa natal e elegendo o regente desse signo como o Senhor do Ano (Chronokratōr). As Profecções Mensais seguem o mesmo princípio em escala reduzida: avançam um signo a cada mês a partir do signo anual, marcando os períodos exatos em que os eventos prometidos pelo ano se manifestam.`;

    return {
        idadeAtual: idade,
        explicacaoTecnica,
        atual,
        proximosAnos,
        mensais
    };
}

/* ==========================================================================
   REVOLUÇÃO SOLAR (TAḤWĪL AL-SANA — ABŪ MAʿSHAR)
   ========================================================================== */
function calculateSolarReturn(calculo, mapa, profecAtual, refDate = new Date()) {
    const birthDate = parseBirthDate(mapa);
    const idade = getCompletedAge(birthDate, refDate);
    const approxSR = new Date(birthDate.getTime());
    approxSR.setUTCFullYear(birthDate.getUTCFullYear() + idade);

    const exactSRDate = findExactReturnDate(mapa, "Sol", calculo.planetas.Sol.lon, approxSR, 0.9856);
    const srMap = {
        ...mapa,
        dataNascimento: exactSRDate.toISOString().slice(0, 10),
        horaNascimento: exactSRDate.toISOString().slice(11, 16),
        fusoHorario: "+00:00"
    };

    const rawSR = calculateChartPositions(srMap);
    const chartSR = analyzeTraditionalChart(rawSR, { seitaModo: "auto" });
    const senhorAnoNome = profecAtual.senhorAno;
    const senhorNaSR = chartSR.planetas[senhorAnoNome];
    const ascSRNoNatal = ((chartSR.angulos.asc.signIndex - calculo.angulos.asc.signIndex + 12) % 12) + 1;

    const explicacaoTecnica = `A Revolução Solar (Taḥwīl al-Sana) é a carta levantada para o instante exato em que o Sol em trânsito retorna ao mesmo grau e minuto que ocupava no nascimento. Na obra de Abū Maʿshar (Taḥāwīl Sinī al-Mawālīd), a Revolução Solar nunca é lida isoladamente: ela funciona como o espelho anual da Profecção. Primeiro identifica-se a Casa profectada e o Senhor do Ano; em seguida, examina-se a condição desse Senhor do Ano na carta da Revolução Solar (sua dignidade, casa e se está livre de aflições) e qual Casa do mapa natal ascende no horizonte da Revolução.`;

    const sinteseIntegrada = `Como as técnicas se articulam neste ciclo: a Profecção Anual ativa a Casa ${profecAtual.casa} (${profecAtual.signo}) e entrega o governo do ano a ${senhorAnoNome}. Na Revolução Solar de ${exactSRDate.getUTCFullYear()}, ${senhorAnoNome} posiciona-se na Casa ${senhorNaSR?.house || 1} em ${senhorNaSR?.signo || ""} (${senhorNaSR?.dignidades?.join(", ") || "Peregrino"}${senhorNaSR?.retrograde ? ", Retrógrado" : ""}), enquanto o Ascendente anual (${chartSR.angulos.asc.formatado}) traz para o primeiro plano os temas da Casa ${ascSRNoNatal} natal (${HOUSE_THEMES_SHORT[ascSRNoNatal]}). Ao acompanhar as Profecções Mensais, os meses em que o signo mensal ativa a Casa ${profecAtual.casa}, a Casa ${ascSRNoNatal} ou a casa ocupada por ${senhorAnoNome} tendem a concentrar as decisões e viradas mais visíveis do ano.`;

    return {
        ano: exactSRDate.getUTCFullYear(),
        dataExataUtc: exactSRDate.toISOString(),
        dataFormatada: fmtDateBR(exactSRDate),
        ascendenteSR: chartSR.angulos.asc.formatado,
        ascSRNaCasaNatal: ascSRNoNatal,
        temaAscSRNatal: HOUSE_THEMES_SHORT[ascSRNoNatal],
        seitaSR: chartSR.seita,
        senhorAno: senhorAnoNome,
        senhorAnoNaSR: senhorNaSR ? {
            signo: senhorNaSR.signo,
            formatado: senhorNaSR.formatado,
            casaSR: senhorNaSR.house,
            dignidades: senhorNaSR.dignidades,
            retrograde: senhorNaSR.retrograde
        } : null,
        explicacaoTecnica,
        sinteseIntegrada,
        leitura: `A Revolução Solar de ${exactSRDate.getUTCFullYear()} (${fmtDateBR(exactSRDate)}) traz o Ascendente anual em ${chartSR.angulos.asc.formatado}, projetando os assuntos da Casa ${ascSRNoNatal} natal (${HOUSE_THEMES_SHORT[ascSRNoNatal]}) como cenário imediato do ano. O Senhor do Ano (${senhorAnoNome}) ocupa na carta solar a Casa ${senhorNaSR?.house || 1} em ${senhorNaSR?.signo || ""} (${senhorNaSR?.dignidades?.join(", ") || "Peregrino"}).`
    };
}

/* ==========================================================================
   RETORNOS DE SATURNO (~29,46 ANOS) E JÚPITER (~11,86 ANOS)
   ========================================================================== */
function calculatePlanetaryReturns(calculo, mapa, refDate = new Date()) {
    const birthDate = parseBirthDate(mapa);
    const isDiurna = calculo.seita === "Diurna";

    const saturnCycle = 29.457;
    const jupiterCycle = 11.862;

    const satDesc = [
        "1º Retorno (~29–30 anos): marco clássico de transição para a maturidade plena, cobrança de responsabilidades concretas, consolidação de carreira e revisão de estruturas frágeis.",
        "2º Retorno (~58–60 anos): estação de colheita do legado construído, redefinição de autoridade, sabedoria prática e organização patrimonial para a etapa madura.",
        "3º Retorno (~88–89 anos): fechamento de grandes ciclos de vida, sobriedade e transmissão de memória e valores às gerações seguintes."
    ];

    const saturnReturns = [1, 2, 3].map((n, i) => {
        const dt = addYearsExact(birthDate, saturnCycle * n);
        return {
            ciclo: `${n}º Retorno de Saturno`,
            idadeAprox: Math.round(saturnCycle * n),
            dataAprox: fmtDateBR(dt),
            passado: dt < refDate,
            descricao: satDesc[i]
        };
    });

    const jupiterReturns = [1, 2, 3, 4, 5, 6].map((n) => {
        const dt = addYearsExact(birthDate, jupiterCycle * n);
        return {
            ciclo: `${n}º Retorno de Júpiter`,
            idadeAprox: Math.round(jupiterCycle * n),
            dataAprox: fmtDateBR(dt),
            passado: dt < refDate
        };
    });

    const sat = calculo.planetas.Saturno;
    const jup = calculo.planetas.Júpiter;

    return {
        explicacaoTecnica: `Na astrologia tradicional árabe-medieval, os retornos dos dois planetas superiores — Saturno (ciclo de ~29,5 anos) e Júpiter (ciclo de ~11,9 anos) — funcionam como marcos estruturais do amadurecimento humano. Diferente de leituras genéricas, o juízo clássico avalia o retorno a partir de três critérios: (1) a Seita da carta (Saturno é mais construtivo em cartas diurnas e mais exigente em noturnas; Júpiter é o grande benéfico diurno), (2) a Dignidade Essencial natal do planeta e (3) a Casa de signo inteiro onde ele reside e as casas que governa.`,
        saturno: {
            natal: `${sat.formatado} · Casa ${sat.house} (${sat.dignidades.join(", ")})`,
            casaTema: HOUSE_THEMES_SHORT[sat.house],
            notaSeita: isDiurna
                ? `Em carta diurna, Saturno pertence à seita em favor: seus retornos tendem a consolidar estrutura, autoridade e maturidade com menos peso destrutivo, exigindo constância especialmente nos assuntos da Casa ${sat.house} (${HOUSE_THEMES_SHORT[sat.house]}).`
                : `Em carta noturna, Saturno atua fora de seita: seus retornos funcionam como testes rigorosos que podam excessos e cobram disciplina paciente nos temas da Casa ${sat.house} (${HOUSE_THEMES_SHORT[sat.house]}).`,
            retornos: saturnReturns
        },
        jupiter: {
            natal: `${jup.formatado} · Casa ${jup.house} (${jup.dignidades.join(", ")})`,
            casaTema: HOUSE_THEMES_SHORT[jup.house],
            notaSeita: isDiurna
                ? `Em carta diurna, Júpiter é o grande benéfico em seita: seus retornos a cada ~12 anos abrem janelas claras de expansão, proteção, estudos e oportunidades ligadas à Casa ${jup.house} (${HOUSE_THEMES_SHORT[jup.house]}).`
                : `Em carta noturna, Júpiter mantém sua natureza benéfica, renovando a confiança e trazendo crescimento concreto especialmente nos temas da Casa ${jup.house} (${HOUSE_THEMES_SHORT[jup.house]}).`,
            retornos: jupiterReturns
        }
    };
}

module.exports = {
    calculateFirdaria,
    calculateProfections,
    calculateSolarReturn,
    calculatePlanetaryReturns
};