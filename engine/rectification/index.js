const Astronomy = require("astronomy-engine");
const { calculateChartPositions, calcAngles } = require("../ephemeris");
const { analyzeTraditionalChart, SIGNS, isAboveHorizon } = require("../traditional");
const { fmtLocalHHMM } = require("../today");
const { EVENT_CATEGORIES } = require("./constants");
const { getEventosRetificacao, saveEventosRetificacao } = require("./storage");
const {
    fmtLocalHHMMSS,
    getBaseBirthDate,
    getLocalDayBoundsUtc,
    getEgyptianTermLord,
    getChaldeanFaceLord,
    buildDayPlanetInterpolator
} = require("./helpers");
const {
    calcAnimodarPtolomeu,
    calcTrutinaHermes,
    evalBonattiPlanetaryHour
} = require("./nimudharat");
const { calcJanusTrutinaSuite } = require("./trutina-janus");
const {
    precomputeEventsContext,
    evaluateCandidateBiographical
} = require("./biographical");

const DEFAULT_WEIGHTS = {
    direcoesPrimarias: 1.0,
    profeccoes: 1.0,
    revolucaoSolar: 1.0,
    firdaria: 1.0,
    liberacaoZodiacal: 1.0,
    transitosAngulos: 1.0,
    animodar: 1.0,
    trutina: 1.0,
    horaPlanetaria: 1.0,
    fisionomia: 1.0
};

const SIGN_PHYS_SHORT = {
    Áries: "corpo enxuto e firme, ombros largos, rosto alongado, olhar direto e passo decidido",
    Touro: "estatura mediana, corpo forte e bem composto, pescoço firme, rosto largo e modos constantes",
    Gêmeos: "estatura esguia e ágil, membros alongados, rosto oval, olhar curioso e fala viva",
    Câncer: "estatura baixa a mediana, rosto arredondado, feições suaves, pele clara e postura discreta",
    Leão: "porte ereto e acima da média, ombros amplos, rosto largo, olhar seguro e voz grave",
    Virgem: "estatura mediana e bem proporcionada, corpo enxuto, rosto oval e expressão atenta",
    Libra: "porte harmonioso e elegante, rosto oval ou redondo equilibrado e maneiras afáveis",
    Escorpião: "corpo compacto, resistente e firme, rosto quadrado ou largo e olhar penetrante",
    Sagitário: "estatura alta e bem formada, rosto alongado, testa ampla e porte franco",
    Capricórnio: "estatura baixa a mediana, corpo seco e ossudo, rosto fino e postura sóbria",
    Aquário: "estatura mediana, corpo firme e bem composto, rosto alongado e trato urbano",
    Peixes: "estatura baixa a mediana, compleição macia, rosto cheio e olhos grandes e expressivos"
};

const PLANET_PHYS_MODIFIER = {
    Sol: "porte ereto e nobre, testa ampla, olhos claros ou vivos, tez luminosa",
    Lua: "feições suaves e arredondadas, pele clara ou macia, expressão receptiva",
    Mercúrio: "corpo esguio e ágil, rosto fino e alongado, olhar rápido e expressivo",
    Vênus: "traços harmoniosos, simetria agradável, sorriso fácil e modos graciosos",
    Marte: "compleição firme e seca, sobrancelhas marcantes, olhar direto e tez viva",
    Júpiter: "estatura boa e bem formada, rosto franco, testa larga e presença serena",
    Saturno: "estrutura enxuta e ossuda, feições sóbrias, olhar profundo e postura reservada"
};

function normalizeWeights(raw = {}) {
    const out = { ...DEFAULT_WEIGHTS };
    for (const k of Object.keys(DEFAULT_WEIGHTS)) {
        if (raw[k] !== undefined && !Number.isNaN(Number(raw[k]))) {
            out[k] = Math.max(0, Math.min(3, Number(raw[k])));
        }
    }
    return out;
}

function normalizeHorizonPrefs(raw = {}) {
    return {
        signo: String(raw?.signo || "").trim(),
        termo: String(raw?.termo || "").trim(),
        face: String(raw?.face || "").trim(),
        decano: String(raw?.decano || "").trim(),
        modoFiltro: raw?.modoFiltro === "restrito" ? "restrito" : "bonus"
    };
}

/* Mapeia as fronteiras críticas na janela: troca de Signo, Termo Egípcio, Face Caldeia e Seita */
function buildSensitivityBoundaries(mapa, windowStartMs, windowEndMs, planetsAt, offsetMin) {
    const fronteiras = [];
    const stepMs = (windowEndMs - windowStartMs) > 6 * 3600000 ? 4 * 60000 : 60000;

    const stateAt = (ms) => {
        const ang = calcAngles(Astronomy.MakeTime(new Date(ms)), mapa.latitude, mapa.longitude);
        const planets = planetsAt(ms);
        const sIdx = Math.floor(ang.asc / 30);
        return {
            signo: SIGNS[sIdx].nome,
            termo: getEgyptianTermLord(ang.asc),
            face: getChaldeanFaceLord(ang.asc),
            seita: isAboveHorizon(planets.Sol, ang.asc) ? "Diurna" : "Noturna"
        };
    };

    let prev = stateAt(windowStartMs);
    for (let ms = windowStartMs + stepMs; ms <= windowEndMs; ms += stepMs) {
        const cur = stateAt(ms);
        const hora = fmtLocalHHMM(new Date(ms), offsetMin);

        if (cur.signo !== prev.signo) {
            fronteiras.push({
                horario: hora,
                tipo: "Troca de Signo Ascendente",
                mudanca: `De ${prev.signo} para ${cur.signo}`,
                impacto: "Altera todas as doze casas inteiras, o regente da vida, o perfil físico e os anos das Profecções."
            });
        }
        if (cur.seita !== prev.seita) {
            fronteiras.push({
                horario: hora,
                tipo: "Mudança de Seita",
                mudanca: `De ${prev.seita} para ${cur.seita}`,
                impacto: "Inverte a sequência da Firdaria, a fórmula dos Lotes Árabes e a hierarquia dos benéficos e maléficos."
            });
        }
        if (cur.termo !== prev.termo && cur.signo === prev.signo) {
            fronteiras.push({
                horario: hora,
                tipo: "Troca de Termo Egípcio",
                mudanca: `Termo de ${prev.termo} para ${cur.termo} em ${cur.signo}`,
                impacto: "Modifica o Divisor inicial das Direções Primárias e o peso dos planetas no Almuten."
            });
        }
        if (cur.face !== prev.face && cur.signo === prev.signo) {
            fronteiras.push({
                horario: hora,
                tipo: "Troca de Face Caldeia",
                mudanca: `Face de ${prev.face} para ${cur.face} em ${cur.signo}`,
                impacto: "Matiza a fisionomia e o primeiro impulso de apresentação do Ascendente."
            });
        }

        prev = cur;
        if (fronteiras.length >= 24) break;
    }

    return fronteiras;
}

/* Extrai as opções reais de Signo, Termo, Face e Decano presentes na janela pesquisada */
function buildHorizonOptions(mapa, windowStartMs, windowEndMs, offsetMin) {
    const stepMs = (windowEndMs - windowStartMs) > 6 * 3600000 ? 4 * 60000 : 60000;
    const maps = { signos: new Map(), termos: new Map(), faces: new Map(), decanos: new Map() };

    const register = (map, key, hora, extra) => {
        const prev = map.get(key);
        if (!prev) {
            map.set(key, { valor: key, inicio: hora, fim: hora, ...extra });
        } else {
            prev.fim = hora;
        }
    };

    for (let ms = windowStartMs; ms <= windowEndMs; ms += stepMs) {
        const ang = calcAngles(Astronomy.MakeTime(new Date(ms)), mapa.latitude, mapa.longitude);
        const sIdx = Math.floor(ang.asc / 30);
        const signo = SIGNS[sIdx].nome;
        const termo = getEgyptianTermLord(ang.asc);
        const face = getChaldeanFaceLord(ang.asc);
        const decNum = Math.min(3, Math.floor((ang.asc % 30) / 10) + 1);
        const hora = fmtLocalHHMM(new Date(ms), offsetMin);

        register(maps.signos, signo, hora, {
            label: signo,
            traco: SIGN_PHYS_SHORT[signo] || ""
        });
        register(maps.termos, termo, hora, {
            label: `Termo de ${termo}`,
            traco: PLANET_PHYS_MODIFIER[termo] || ""
        });
        register(maps.faces, face, hora, {
            label: `Face de ${face}`,
            traco: PLANET_PHYS_MODIFIER[face] || ""
        });
        register(maps.decanos, String(decNum), hora, {
            label: `${decNum}º Decano (${(decNum - 1) * 10}°–${decNum * 10}° · Face de ${face})`,
            traco: PLANET_PHYS_MODIFIER[face] || ""
        });
    }

    return {
        signos: [...maps.signos.values()],
        termos: [...maps.termos.values()],
        faces: [...maps.faces.values()],
        decanos: [...maps.decanos.values()]
    };
}

function evalHorizonMatch(ascLon, horizonPrefs = {}) {
    const signo = SIGNS[Math.floor(ascLon / 30)].nome;
    const termo = getEgyptianTermLord(ascLon);
    const face = getChaldeanFaceLord(ascLon);
    const decano = String(Math.min(3, Math.floor((ascLon % 30) / 10) + 1));

    let rawScore = 0;
    let matchesAll = true;
    const hits = [];

    if (horizonPrefs.signo) {
        if (horizonPrefs.signo === signo) { rawScore += 6.0; hits.push(`Signo ${signo}`); }
        else matchesAll = false;
    }
    if (horizonPrefs.termo) {
        if (horizonPrefs.termo === termo) { rawScore += 4.0; hits.push(`Termo de ${termo}`); }
        else matchesAll = false;
    }
    if (horizonPrefs.face) {
        if (horizonPrefs.face === face) { rawScore += 3.5; hits.push(`Face de ${face}`); }
        else matchesAll = false;
    }
    if (horizonPrefs.decano) {
        if (String(horizonPrefs.decano) === decano) { rawScore += 3.0; hits.push(`${decano}º Decano`); }
        else matchesAll = false;
    }

    return { rawScore, matchesAll, hits };
}

/* Constrói justificativa clássica em prosa corrida para um candidato */
function buildCandidateProse(cand, exactChart, totalEventos) {
    const ascSign = exactChart.angulos.asc.signo;
    const regAsc = SIGNS.find((s) => s.nome === ascSign)?.regente || "Sol";
    const regHouse = exactChart.planetas[regAsc]?.house || 1;
    const termoAsc = getEgyptianTermLord(exactChart.angulos.asc.lon);
    const faceAsc = getChaldeanFaceLord(exactChart.angulos.asc.lon);
    const fisionomia = SIGN_PHYS_SHORT[ascSign] || "porte equilibrado";
    const sc = cand.scoresPorTecnica || cand.weightedScores || {};

    const pilares = [];
    if ((sc.direcoesPrimarias || 0) > 0) pilares.push(`Direções Primárias com ${sc.direcoesPrimarias} pontos`);
    if ((sc.profeccoes || 0) > 0) pilares.push(`Profecções com ${sc.profeccoes} pontos`);
    if ((sc.revolucaoSolar || 0) > 0) pilares.push(`Revolução Solar com ${sc.revolucaoSolar} pontos`);
    if ((sc.firdaria || 0) > 0) pilares.push(`Firdaria com ${sc.firdaria} pontos`);
    if ((sc.liberacaoZodiacal || 0) > 0) pilares.push(`Liberação Zodiacal com ${sc.liberacaoZodiacal} pontos`);
    if ((sc.animodar || 0) > 0) pilares.push(`Animodar com ${sc.animodar} pontos`);
    if ((sc.trutina || 0) > 0) pilares.push(`Trutina de Hermes com ${sc.trutina} pontos`);
    if ((sc.fisionomia || 0) > 0) pilares.push(`Fisionomia e Horizonte com ${sc.fisionomia} pontos`);

    const pilarTxt = pilares.length
        ? `A sustentação deste horário apoia-se em ${pilares.slice(0, 4).join(", ")}.`
        : "Este horário apoia-se sobretudo na harmonia estrutural da hora planetária e dos ângulos natais.";

    const diffTxt = cand.diffMinutosBase === 0
        ? "mantém exatamente o horário registrado no mapa"
        : cand.diffMinutosBase > 0
            ? `avança ${cand.diffMinutosBase} minutos em relação à hora de referência`
            : `recua ${Math.abs(cand.diffMinutosBase)} minutos em relação à hora de referência`;

    const evTxt = totalEventos > 0
        ? ` No confronto com os ${totalEventos} eventos biográficos cadastrados, este minuto mostrou convergência consistente entre as casas ativadas e os fatos vividos.`
        : " Como ainda não há eventos biográficos cadastrados, o resultado reflete os métodos pré-natais e a radicalidade da hora; incluir de quatro a oito datas marcantes tornará o refino definitivo.";

    return {
        termoAsc,
        faceAsc,
        fisionomia: `Ascendente em ${ascSign}, sob o Termo Egípcio de ${termoAsc} e a Face Caldeia de ${faceAsc}: sugere ${fisionomia}, com o regente ${regAsc} atuando na Casa ${regHouse}.`,
        justificativa: `O horário de ${cand.horario} ${diffTxt}, colocando ${exactChart.angulos.asc.formatado} no Ascendente e ${exactChart.angulos.mc.formatado} no Meio do Céu, em uma carta ${exactChart.seita.toLowerCase()} governada pelo Almuten ${exactChart.almuten.vencedor}. ${pilarTxt} ${cand.bonatti?.relacao ? `${cand.bonatti.relacao}.` : ""}${evTxt}`
    };
}

function buildParecerGeral(mapa, topCandidatos, animodar, trutina, totalEventos, fronteiras) {
    const lider = topCandidatos[0];
    if (!lider) {
        return "Não foi possível consolidar um horário líder na janela escolhida. Amplie o intervalo de busca ou revise os eventos informados.";
    }

    const p1 = `A análise da natividade de ${mapa.nome} aponta o horário de ${lider.horario} como o ponto de maior convergência dentro da janela pesquisada, reunindo ${lider.scoreTotal} pontos de consistência geral. Nesse instante, sobe ${lider.asc} no Ascendente e culmina ${lider.mc} no Meio do Céu, configurando uma carta ${lider.seita.toLowerCase()} sob o comando do Almuten ${lider.almuten}.`;

    const animPart = animodar?.principal
        ? `Pelo Animodar da Sizígia Pré-Natal, o grau do regente ${animodar.almutenSizigia.planeta} alinha-se ao ${animodar.principal.ponto} às ${animodar.principal.horario}.`
        : "O Animodar não encontrou alinhamento exato dentro da margem estreita selecionada.";

    const trutPart = trutina?.principal
        ? trutina.principal.manual
            ? ` Pela Trutina de Hermes (variante personalizada no Tipo ${trutina.principal.tipo} para ${trutina.parametros?.mesesLunaresSelecionados || 10} meses lunares), a referência escolhida indica ${trutina.principal.horario}, adaptando o vínculo entre concepção e nascimento ao histórico gestacional informado.`
            : ` Pela Trutina de Hermes, a variante mais próxima indica ${trutina.principal.horario}, no Tipo ${trutina.principal.tipo}, confirmando o vínculo clássico entre o instante da concepção e o nascimento.`
        : "";

    const p2 = `${animPart}${trutPart} ${fronteiras.length ? `Dentro da janela examinada ocorrem ${fronteiras.length} fronteiras críticas de mudança de signo, termo, face ou seita, detalhadas abaixo para conferência.` : "Dentro desta janela o Ascendente mantém estabilidade de signo e seita."}`;

    const p3 = totalEventos >= 3
        ? `Com ${totalEventos} marcos biográficos cruzados simultaneamente por Direções Primárias, Profecções, Revolução Solar, Firdaria, Liberação Zodiacal e Trânsitos, recomenda-se confrontar os dois ou três primeiros horários no Comparador Lado a Lado e verificar qual retrato físico melhor espelha o nativo antes de aplicar a hora definitiva.`
        : `Foram considerados ${totalEventos} evento(s) biográfico(s) nesta rodada. Para transformar esta estimativa em uma retificação definitiva ao minuto, cadastre entre quatro e oito marcos datados de grande impacto, como mudanças de residência, conquistas profissionais, casamentos, cirurgias ou perdas familiares.`;

    return { p1, p2, p3 };
}

function runRectification(mapa, options = {}) {
    const modo = options.modo || "fino";
    const margemMin = Math.max(15, Math.min(240, Number(options.margemMinutos) || 60));
    const gestationMonths = Math.max(7, Math.min(11, Number(options.gestationMonths) || 10));
    const trutinaVariantRaw = String(options.trutinaVariant || "auto").trim().toUpperCase();
    const trutinaVariant = ["A", "B", "C", "D"].includes(trutinaVariantRaw) ? trutinaVariantRaw : "auto";
    const primaryKey = options.primaryKey === "naibod" ? "naibod" : "ptolemy";
    const turnoInicio = Number(options.turnoInicioHora ?? 6);
    const turnoFim = Number(options.turnoFimHora ?? 12);
    const weights = normalizeWeights(options.weights);
    const horizonPrefs = normalizeHorizonPrefs(options.horizonPrefs);

    const fuso = mapa.fusoHorario || "-03:00";
    const customTimes = [...new Set(
        (Array.isArray(options.customTimes) ? options.customTimes : [])
            .map((h) => String(h || "").trim())
            .filter((h) => /^\d{2}:\d{2}(:\d{2})?$/.test(h))
            .map((h) => (h.length === 5 ? `${h}:00` : h))
    )].slice(0, 12);
    const onlyCustomTimes = Boolean(options.onlyCustomTimes) && customTimes.length > 0;

    const { dayStartMs, dayEndMs, offsetMin } = getLocalDayBoundsUtc(mapa);
    const baseDate = getBaseBirthDate(mapa, "12:00:00");

    let windowStartMs = dayStartMs;
    let windowEndMs = dayEndMs;
    let stepMin = 10;

    if (modo === "fino") {
        windowStartMs = Math.max(dayStartMs, baseDate.getTime() - margemMin * 60000);
        windowEndMs = Math.min(dayEndMs, baseDate.getTime() + margemMin * 60000);
        stepMin = margemMin <= 45 ? 1 : 2;
    } else if (modo === "turno") {
        windowStartMs = dayStartMs + Math.max(0, Math.min(23, turnoInicio)) * 3600000;
        windowEndMs = dayStartMs + Math.max(turnoInicio + 1, Math.min(24, turnoFim)) * 3600000 - 60000;
        stepMin = 5;
    }

    const animodar = calcAnimodarPtolomeu(mapa, baseDate, windowStartMs, windowEndMs);
    const trutina = calcJanusTrutinaSuite(mapa, {
        gestationMonths,
        conceptionLat: options.conceptionLat,
        conceptionLng: options.conceptionLng
    });

    // Aplica variante manual da Trutina (ex.: parto cesariana / antecipação)
    if (trutina?.parametros) {
        trutina.parametros.tipoSelecionado = trutinaVariant === "auto"
            ? (trutina.parametros.tipoClassicoSugerido || "A")
            : trutinaVariant;
        trutina.parametros.modoVariante = trutinaVariant === "auto" ? "auto" : "manual";
    }

    if (trutinaVariant !== "auto" && Array.isArray(trutina?.porMesLunar)) {
        const mesAlvo = trutina.porMesLunar.find((m) => m.mesesLunares === gestationMonths) || trutina.porMesLunar[0];
        const varAlvo = mesAlvo?.variantes?.find((v) => v.tipo === trutinaVariant);
        if (varAlvo?.retificada) {
            trutina.principal = {
                ...(trutina.principal || {}),
                tipo: varAlvo.tipo,
                horario: varAlvo.retificada.horario,
                dataIso: varAlvo.retificada.dataIso,
                mesesLunares: mesAlvo.mesesLunares,
                manual: true
            };
        }
    }

    const eventos = Array.isArray(options.eventos)
        ? options.eventos
        : getEventosRetificacao(mapa.id);
    const eventsCtx = precomputeEventsContext(eventos, mapa, baseDate);
    const planetsAt = buildDayPlanetInterpolator(dayStartMs);

    const fronteirasSensibilidade = buildSensitivityBoundaries(mapa, windowStartMs, windowEndMs, planetsAt, offsetMin);
    const opcoesHorizonte = buildHorizonOptions(mapa, windowStartMs, windowEndMs, offsetMin);

    const curva = [];
    const avaliados = new Map();

    const trutinaCandidatesMs = [];
    for (const mes of (trutina.porMesLunar || [])) {
        for (const v of (mes.variantes || [])) {
            const isSelected = trutinaVariant !== "auto"
                && v.tipo === trutinaVariant
                && mes.mesesLunares === gestationMonths;
            v.selecionado = isSelected;

            const tMs = new Date(v.retificada.dataIso).getTime();
            if (Number.isNaN(tMs)) continue;

            if (trutinaVariant === "auto") {
                trutinaCandidatesMs.push({ ms: tMs, fator: v.classico ? 1.25 : 0.9 });
            } else if (v.tipo === trutinaVariant) {
                trutinaCandidatesMs.push({ ms: tMs, fator: mes.mesesLunares === gestationMonths ? 1.35 : 0.7 });
            }
        }
    }

    const evalAndStore = (ms, customKey = null) => {
        const key = customKey || Math.round(ms / 60000);
        if (avaliados.has(key)) return avaliados.get(key);
        const res = evaluateCandidateBiographical(ms, planetsAt, mapa, eventsCtx, primaryKey);

        const wDP = Number((res.scoresByTech.direcoesPrimarias * weights.direcoesPrimarias).toFixed(2));
        const wProf = Number((res.scoresByTech.profeccoes * weights.profeccoes).toFixed(2));
        const wRS = Number((res.scoresByTech.revolucaoSolar * weights.revolucaoSolar).toFixed(2));
        const wFird = Number((res.scoresByTech.firdaria * weights.firdaria).toFixed(2));
        const wZR = Number((res.scoresByTech.liberacaoZodiacal * weights.liberacaoZodiacal).toFixed(2));
        const wTr = Number((res.scoresByTech.transitosAngulos * weights.transitosAngulos).toFixed(2));

        let rawAnimodar = 0;
        if (animodar?.principal) {
            const diffA = Math.abs((ms - new Date(animodar.principal.dataIso).getTime()) / 60000);
            if (diffA <= 4) rawAnimodar = (5 - diffA) * 1.4;
        }

        let rawTrutina = 0;
        for (const tc of trutinaCandidatesMs) {
            const diffT = Math.abs((ms - tc.ms) / 60000);
            if (diffT <= 5) {
                const pts = (6 - diffT) * tc.fator;
                if (pts > rawTrutina) rawTrutina = pts;
            }
        }

        const bonusBonatti = evalBonattiPlanetaryHour(new Date(ms), res.ascSignIdx, mapa);
        const wAnim = Number((rawAnimodar * weights.animodar).toFixed(2));
        const wTrut = Number((rawTrutina * weights.trutina).toFixed(2));
        const wHora = Number((bonusBonatti.score * weights.horaPlanetaria).toFixed(2));
        const hMatch = evalHorizonMatch(res.ascLon, horizonPrefs);
        const wFis = Number((hMatch.rawScore * weights.fisionomia).toFixed(2));

        const scoreTotal = wDP + wProf + wRS + wFird + wZR + wTr + wAnim + wTrut + wHora + wFis;

        const full = {
            ...res,
            weightedScores: {
                direcoesPrimarias: wDP,
                profeccoes: wProf,
                revolucaoSolar: wRS,
                firdaria: wFird,
                liberacaoZodiacal: wZR,
                transitosAngulos: wTr,
                animodar: wAnim,
                trutina: wTrut,
                horaPlanetaria: wHora,
                fisionomia: wFis
            },
            bonatti: bonusBonatti,
            scoreTotal: Number(scoreTotal.toFixed(2)),
            matchesHorizon: hMatch.matchesAll,
            horizonHits: hMatch.hits
        };
        avaliados.set(key, full);
        return full;
    };

    for (let ms = windowStartMs; ms <= windowEndMs; ms += stepMin * 60000) {
        const item = evalAndStore(ms);
        curva.push({
            horario: fmtLocalHHMM(new Date(ms), offsetMin),
            signoAsc: SIGNS[item.ascSignIdx].nome,
            score: item.scoreTotal
        });
    }

    if (stepMin > 1) {
        const coarseSorted = [...avaliados.values()].sort((a, b) => b.scoreTotal - a.scoreTotal);
        const peaks = [];
        for (const c of coarseSorted) {
            if (!peaks.some((p) => Math.abs(p.ms - c.ms) < 25 * 60000)) {
                peaks.push(c);
                if (peaks.length >= 4) break;
            }
        }
        for (const pk of peaks) {
            for (let dMin = -stepMin; dMin <= stepMin; dMin++) {
                const m = pk.ms + dMin * 60000;
                if (m >= windowStartMs && m <= windowEndMs) evalAndStore(m);
            }
        }
    }

    if (animodar?.principal) evalAndStore(new Date(animodar.principal.dataIso).getTime());
    if (trutina?.principal) evalAndStore(new Date(trutina.principal.dataIso).getTime());
    evalAndStore(baseDate.getTime());

    // Avalia os horários escolhidos manualmente preservando os segundos exatos
    const customEvaluated = [];
    for (const horaStr of customTimes) {
        const dtCustom = new Date(`${mapa.dataNascimento}T${horaStr}${fuso}`);
        if (Number.isNaN(dtCustom.getTime())) continue;
        const cMs = dtCustom.getTime();
        const evaluated = evalAndStore(cMs, `custom_${cMs}`);
        customEvaluated.push({ ...evaluated, ms: cMs, horarioExato: horaStr, manual: true });
    }

    const allSorted = [...avaliados.values()].sort((a, b) => b.scoreTotal - a.scoreTotal);
    const hasPrefs = Boolean(horizonPrefs.signo || horizonPrefs.termo || horizonPrefs.face || horizonPrefs.decano);
    const poolRanking = (hasPrefs && horizonPrefs.modoFiltro === "restrito")
        ? allSorted.filter((c) => c.matchesHorizon)
        : allSorted;
    const listaFinal = poolRanking.length ? poolRanking : allSorted;

    let chosenRaw = [];
    if (onlyCustomTimes) {
        chosenRaw = [...customEvaluated].sort((a, b) => b.scoreTotal - a.scoreTotal);
    } else {
        chosenRaw = [...customEvaluated];
        const limiteTotal = Math.max(8, customEvaluated.length + 5);
        for (const cand of listaFinal) {
            if (chosenRaw.some((t) => Math.abs(t.ms - cand.ms) < 6 * 60000)) continue;
            chosenRaw.push({ ...cand, manual: false });
            if (chosenRaw.length >= limiteTotal) break;
        }
        chosenRaw.sort((a, b) => b.scoreTotal - a.scoreTotal);
    }

    const maxScore = Math.max(1, chosenRaw[0]?.scoreTotal || 1);
    const topCandidatos = chosenRaw.map((cand) => {
        const dt = new Date(cand.ms);
        const horaStr = cand.horarioExato || fmtLocalHHMMSS(dt, offsetMin);
        const exactChart = analyzeTraditionalChart(
            calculateChartPositions({ ...mapa, horaNascimento: horaStr }),
            { seitaModo: mapa.seitaModo }
        );

        const candBase = {
            horario: horaStr,
            horarioCurto: fmtLocalHHMM(dt, offsetMin),
            dataIso: dt.toISOString(),
            manual: Boolean(cand.manual),
            diffMinutosBase: Math.round((cand.ms - baseDate.getTime()) / 60000),
            confiancaPct: Math.min(99, Math.max(10, Math.round((cand.scoreTotal / maxScore) * 100))),
            scoreTotal: cand.scoreTotal,
            seita: exactChart.seita,
            asc: exactChart.angulos.asc.formatado,
            mc: exactChart.angulos.mc.formatado,
            almuten: exactChart.almuten.vencedor,
            fortuna: exactChart.partes[0]?.formatado || "—",
            espirito: exactChart.partes[1]?.formatado || "—",
            bonatti: cand.bonatti,
            scoresPorTecnica: cand.weightedScores,
            horizonHits: cand.horizonHits || [],
            detalhesEventos: cand.detalhesEventos
        };

        const prose = buildCandidateProse(candBase, exactChart, eventos.length);
        return { ...candBase, ...prose };
    });

    const porSignoMap = new Map();
    for (const cand of allSorted) {
        const sNome = SIGNS[cand.ascSignIdx].nome;
        const prev = porSignoMap.get(sNome);
        if (!prev || cand.scoreTotal > prev.melhorScore) {
            porSignoMap.set(sNome, {
                signo: sNome,
                regente: SIGNS[cand.ascSignIdx].regente,
                melhorHorario: fmtLocalHHMM(new Date(cand.ms), offsetMin),
                melhorScore: cand.scoreTotal
            });
        }
    }
    const rankingSignos = [...porSignoMap.values()].sort((a, b) => b.melhorScore - a.melhorScore);
    const parecerGeral = buildParecerGeral(mapa, topCandidatos, animodar, trutina, eventos.length, fronteirasSensibilidade);

    return {
        mapa: {
            id: mapa.id,
            nome: mapa.nome,
            dataNascimento: mapa.dataNascimento,
            horaBase: mapa.horaNascimento || "12:00:00",
            cidade: mapa.cidade
        },
        parametros: {
            modo,
            margemMinutos: margemMin,
            gestationMonths,
            trutinaVariant,
            customTimes,
            onlyCustomTimes,
            primaryKey,
            weights,
            totalEventos: eventos.length,
            janelaInicio: fmtLocalHHMM(new Date(windowStartMs), offsetMin),
            janelaFim: fmtLocalHHMM(new Date(windowEndMs), offsetMin)
        },
        parecerGeral,
        fronteirasSensibilidade,
        nimudharat: { animodar, trutina },
        rankingSignos,
        topCandidatos,
        curva,
        opcoesHorizonte,
        horizonPrefs
    };
}

function compareCandidateTimes(mapa, horarios = [], options = {}) {
    const { dayStartMs, offsetMin } = getLocalDayBoundsUtc(mapa);
    const baseDate = getBaseBirthDate(mapa, "12:00:00");
    const primaryKey = options.primaryKey === "naibod" ? "naibod" : "ptolemy";
    const weights = normalizeWeights(options.weights);
    const horizonPrefs = normalizeHorizonPrefs(options.horizonPrefs);
    const eventos = Array.isArray(options.eventos) ? options.eventos : getEventosRetificacao(mapa.id);
    const eventsCtx = precomputeEventsContext(eventos, mapa, baseDate);
    const planetsAt = buildDayPlanetInterpolator(dayStartMs);

    const fuso = mapa.fusoHorario || "-03:00";
    const listaLimpa = [...new Set(horarios.filter(Boolean).map((h) => String(h).trim()))].slice(0, 6);

    return listaLimpa.map((horaRaw) => {
        const hora = horaRaw.length === 5 ? `${horaRaw}:00` : horaRaw;
        const dt = new Date(`${mapa.dataNascimento}T${hora}${fuso}`);
        if (Number.isNaN(dt.getTime())) return null;

        const bio = evaluateCandidateBiographical(dt.getTime(), planetsAt, mapa, eventsCtx, primaryKey);
        const bonatti = evalBonattiPlanetaryHour(dt, bio.ascSignIdx, mapa);
        const exactChart = analyzeTraditionalChart(
            calculateChartPositions({ ...mapa, horaNascimento: hora }),
            { seitaModo: mapa.seitaModo }
        );

        const wDP = Number((bio.scoresByTech.direcoesPrimarias * weights.direcoesPrimarias).toFixed(2));
        const wProf = Number((bio.scoresByTech.profeccoes * weights.profeccoes).toFixed(2));
        const wRS = Number((bio.scoresByTech.revolucaoSolar * weights.revolucaoSolar).toFixed(2));
        const wFird = Number((bio.scoresByTech.firdaria * weights.firdaria).toFixed(2));
        const wZR = Number((bio.scoresByTech.liberacaoZodiacal * weights.liberacaoZodiacal).toFixed(2));
        const wTr = Number((bio.scoresByTech.transitosAngulos * weights.transitosAngulos).toFixed(2));
        const wHora = Number((bonatti.score * weights.horaPlanetaria).toFixed(2));
        const hMatch = evalHorizonMatch(bio.ascLon, horizonPrefs);
        const wFis = Number((hMatch.rawScore * weights.fisionomia).toFixed(2));

        const item = {
            horario: fmtLocalHHMMSS(dt, offsetMin),
            diffMinutosBase: Math.round((dt.getTime() - baseDate.getTime()) / 60000),
            seita: exactChart.seita,
            asc: exactChart.angulos.asc.formatado,
            mc: exactChart.angulos.mc.formatado,
            almuten: exactChart.almuten.vencedor,
            fortuna: exactChart.partes[0]?.formatado || "—",
            espirito: exactChart.partes[1]?.formatado || "—",
            bonatti,
            scoreTotal: Number((wDP + wProf + wRS + wFird + wZR + wTr + wHora + wFis).toFixed(2)),
            scoresPorTecnica: {
                direcoesPrimarias: wDP,
                profeccoes: wProf,
                revolucaoSolar: wRS,
                firdaria: wFird,
                liberacaoZodiacal: wZR,
                transitosAngulos: wTr,
                horaPlanetaria: wHora,
                fisionomia: wFis
            },
            horizonHits: hMatch.hits,
            detalhesEventos: bio.detalhesEventos
        };

        const prose = buildCandidateProse(item, exactChart, eventos.length);
        return { ...item, ...prose };
    }).filter(Boolean);
}

module.exports = {
    EVENT_CATEGORIES,
    DEFAULT_WEIGHTS,
    getEventosRetificacao,
    saveEventosRetificacao,
    calcAnimodarPtolomeu,
    calcTrutinaHermes,
    calcJanusTrutinaSuite,
    runRectification,
    compareCandidateTimes
};