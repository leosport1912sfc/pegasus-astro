function sanitizeTextSafe(text) {
    if (!text) return "";
    try {
        const { sanitizeAstroText } = require("./texts");
        return typeof sanitizeAstroText === "function" ? sanitizeAstroText(text) : String(text);
    } catch (_) {
        return String(text);
    }
}

/**
 * engine/partnerships.js
 * Módulo Clássico Independente de Parcerias, Amor & Casamento (al-Tazwīj wa-l-Maḥabba)
 * Fontes: Ptolomeu (Tetrabiblos IV.5), Doroteu de Sídon, Vettius Valens (Antologia, Livros II e IV),
 * Abū Maʿshar, Al-Bīrūnī (Kitāb al-Tafhīm) e Abraham Ibn Ezra.
 *
 * Recursos:
 * - Senhor da União & Significadores Afetivos (Regente C7, Vênus e Co-significador por Sexo em Alcabitius + SI)
 * - Descendente (Casa 7) & Almuten do Descendente
 * - Ressonâncias Ocultas & Testemunhos de Apoio (Recepção, Dodecatemórias, Antíscia e Estrelas Fixas Partís)
 * - Matriz de Dinâmicas & Perfis de Parceria (6 Arquétipos Clássicos · Top 3 Compatíveis)
 * - Triplicidades de Doroteu da Casa 7 (Casamento/Parcerias) e da Casa 5 (Romance/Afetos)
 * - 6 Lotes Relacionais Clássicos (al-Sihām) com Regra de Dois Eixos (Regente vê Lote -> Lote vê Ascendente)
 * - Liberação Zodiacal de Eros (Vettius Valens · L1/L2 com Picos ★ e Afrouxamento do Vínculo LB ⚡)
 * - Linha do Tempo Anual Afetiva de Vida Inteira (18 a 75 anos) + Radar Afetivo de 12 Meses (varredura diária)
 */

const Astronomy = require("astronomy-engine");
const { norm360, getPlanetLon } = require("./ephemeris");
const { SIGNS, TRIPLICITY, decomposeLon, getDignityRulersAt } = require("./traditional");
const { angularDiff } = require("./today");

const ZR_SIGN_YEARS = [15, 8, 20, 25, 19, 20, 8, 15, 12, 27, 30, 12];
const MESES_SHORT = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
const MESES_FULL = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

const UNION_PLANET_PROFILE = {
    Vênus: {
        titulo: "Concórdia, Diplomacia e Afinidade Estética",
        estilo: "Atrai vínculos pela cortesia, sensibilidade afetiva, bom gosto e busca genuína por harmonia e reciprocidade.",
        ambiente: "Encontros sociais, ambientes culturais, círculos artísticos, eventos de convivência agradável ou mediação de amigos."
    },
    Lua: {
        titulo: "Acolhimento, Memória Afetiva e Convivência Diária",
        estilo: "Constrói laços profundos pelo cuidado cotidiano, escuta empática, intimidade doméstica e sensação de pertencimento.",
        ambiente: "Rotina compartilhada, ambientes familiares, círculos próximos de confiança e projetos comunitários."
    },
    Sol: {
        titulo: "Nobreza, Admiração Mútua e Clareza de Propósito",
        estilo: "Busca parcerias baseadas em lealdade aberta, respeito recíproco, orgulho saudável e metas de vida visíveis.",
        ambiente: "Espaços institucionais, ambientes de liderança, eventos públicos e projetos de destaque."
    },
    Mercúrio: {
        titulo: "Afinidade Intelectual, Diálogo e Versatilidade",
        estilo: "Sustenta a relação por meio da conversa viva, curiosidade mútua, humor inteligente e clareza nos acordos.",
        ambiente: "Estudos, trabalho técnico, viagens curtas, grupos de interesse intelectual e comunicações frequentes."
    },
    Marte: {
        titulo: "Intensidade, Iniciativa e Lealdade Protetora",
        estilo: "Vive o vínculo com franqueza direta, magnetismo forte, coragem para tomar a iniciativa e firme defesa da relação.",
        ambiente: "Atividades dinâmicas, desafios compartilhados, esportes, ambientes de ação prática ou projetos exigentes."
    },
    Júpiter: {
        titulo: "Generosidade, Ética e Expansão de Horizontes",
        estilo: "Constrói parcerias pautadas por confiança ampla, valores filosóficos comuns, otimismo e suporte mútuo duradouro.",
        ambiente: "Estudos superiores, viagens, círculos jurídicos, culturais, acadêmicos ou projetos de crescimento coletivo."
    },
    Saturno: {
        titulo: "Compromisso Sólido, Maturidade e Constância",
        estilo: "Prefere vínculos seletivos, sérios e duradouros, que amadurecem com o tempo pela responsabilidade e fidelidade à palavra.",
        ambiente: "Ambientes profissionais estruturados, instituições duradouras, círculos maduros e parcerias de longo prazo."
    }
};

const HOUSE_PARTNERSHIP_MEANING = {
    1: "iniciativa própria, presença pessoal e atração direta pela autenticidade",
    2: "segurança material compartilhada, estabilidade prática e valores concretos",
    3: "diálogo cotidiano, mensagens, estudos práticos, vizinhança e deslocamentos curtos",
    4: "vida íntima, lar, raízes familiares, moradia e construção de patrimônio comum",
    5: "romance, namoro, criatividade, alegria compartilhada e afetos espontâneos",
    6: "rotina diária, ambiente de trabalho técnico e cuidado prático mútuo",
    7: "casamento, compromisso formal, parcerias duradouras e contratos abertos",
    8: "intimidade profunda, finanças conjuntas, confiança reservada e transições",
    9: "afinidade filosófica, estudos superiores, viagens longas e visão de mundo",
    10: "vida pública, carreira, reputação social e metas profissionais compartilhadas",
    11: "amizades fiéis, círculos sociais, projetos coletivos e afinidade de ideais",
    12: "discrição, bastidores, intimidade silenciosa e amadurecimento reservado"
};

function fmtDateBR(msOrDate) {
    const d = msOrDate instanceof Date ? msOrDate : new Date(msOrDate);
    return `${String(d.getUTCDate()).padStart(2, "0")}/${String(d.getUTCMonth() + 1).padStart(2, "0")}/${d.getUTCFullYear()}`;
}

function getSignDistance(signA, signB) {
    const diff = Math.abs(signA - signB);
    return diff > 6 ? 12 - diff : diff;
}

function getPlanetConditionLabel(p, isDiurnal) {
    if (!p) return "Peregrino";
    const digs = (p.dignidades || []).join(", ") || "Peregrino";
    const parts = [];
    if (digs.includes("Domicílio") || digs.includes("Exaltação")) {
        parts.push(`dignidade forte (${digs})`);
    } else if (digs.includes("Exílio") || digs.includes("Queda")) {
        parts.push(`dignidade exigente (${digs})`);
    } else if (/Face|Termo/i.test(digs)) {
        parts.push(`dignidade menor de ${digs}`);
    } else {
        parts.push("peregrino");
    }

    const inSect = p.nome === "Mercúrio"
        ? null
        : isDiurnal
            ? ["Sol", "Júpiter", "Saturno"].includes(p.nome)
            : ["Lua", "Vênus", "Marte"].includes(p.nome);

    const isChariot = String(p.solarCondition || "").includes("em sua carruagem");
    const isCombust = p.solarCondition === "Combusto";

    if (inSect === true && isCombust) {
        parts.push(`em seita ${isDiurnal ? "diurna" : "noturna"}, porém combusto (atuação discreta)`);
    } else {
        if (inSect === true) parts.push("em seita");
        else if (inSect === false) parts.push("fora de seita");
        if (p.solarCondition === "Cazimi") parts.push("Cazimi (protegido no coração do Sol)");
        else if (isChariot) parts.push(`${p.solarCondition} (in curru suo · protegido)`);
        else if (p.solarCondition && p.solarCondition !== "Livre") parts.push(p.solarCondition.toLowerCase());
    }
    if (p.retrograde) parts.push("retrógrado");
    return parts.join(" · ");
}

function getFortunaLon(calculo) {
    const pt = (calculo.partes || []).find((x) => x.nome === "Fortuna");
    if (pt && typeof pt.lon === "number") return norm360(pt.lon);
    const asc = calculo.angulos.asc.lon;
    const sol = calculo.planetas.Sol.lon;
    const lua = calculo.planetas.Lua.lon;
    return calculo.seita === "Diurna" ? norm360(asc + lua - sol) : norm360(asc + sol - lua);
}

function getEspiritoLon(calculo) {
    const pt = (calculo.partes || []).find((x) => x.nome === "Espírito");
    if (pt && typeof pt.lon === "number") return norm360(pt.lon);
    const asc = calculo.angulos.asc.lon;
    const sol = calculo.planetas.Sol.lon;
    const lua = calculo.planetas.Lua.lon;
    return calculo.seita === "Diurna" ? norm360(asc + sol - lua) : norm360(asc + lua - sol);
}

function calcAlmutemPoint(lon, isDiurnal) {
    const r = getDignityRulersAt(lon, isDiurnal);
    const pts = {};
    const add = (p, v) => { if (p) pts[p] = (pts[p] || 0) + v; };
    add(r.domicilio, 5);
    add(r.exaltacao, 4);
    add(r.triplicidade, 3);
    add(r.termo, 2);
    add(r.face, 1);
    const sorted = Object.entries(pts).sort((a, b) => b[1] - a[1]);
    return { vencedor: sorted[0]?.[0] || r.domicilio, pontos: sorted[0]?.[1] || 5 };
}

function calcDodecatemoriaLon(lon) {
    const n = norm360(lon);
    const signIdx = Math.floor(n / 30);
    const degInSign = n % 30;
    return norm360(signIdx * 30 + degInSign * 12);
}

function calcAntisciaLon(lon) {
    return norm360(180 - norm360(lon));
}

/* ==========================================================================
   1. SENHOR DA UNIÃO & SIGNIFICADORES AFETIVOS + DESCENDENTE & ALMUTEM C7
   ========================================================================== */
function calcLordOfUnion(calculo, mapa, erosLon, casArabeLon) {
    const isDiurnal = calculo.seita === "Diurna";
    const isFem = String(mapa?.sexo || "").toLowerCase() === "feminino";
    const ascSignIdx = calculo.angulos.asc.signIndex;
    const dscLon = norm360(calculo.angulos.dsc?.lon ?? (calculo.angulos.asc.lon + 180));
    const dscSignIdx = (ascSignIdx + 6) % 12;
    const dscSignObj = SIGNS[dscSignIdx];
    const reg7Nome = dscSignObj.regente;
    const reg7P = calculo.planetas[reg7Nome];
    const almutemDsc = calcAlmutemPoint(dscLon, isDiurnal);
    const ocupantes7 = Object.values(calculo.planetas || {}).filter((p) => p.house === 7);

    const erosSignIdx = Math.floor(erosLon / 30);
    const casSignIdx = Math.floor(casArabeLon / 30);
    const dispEros = SIGNS[erosSignIdx].regente;
    const dispCas = SIGNS[casSignIdx].regente;

    // Candidatos clássicos: Regente C7, Vênus, Co-significador por sexo (Lua para homens; Sol/Marte para mulheres) e ocupantes C7
    const candidateNames = [
        reg7Nome,
        "Vênus",
        isFem ? "Sol" : "Lua",
        ...(isFem ? ["Marte"] : []),
        ...ocupantes7.map((p) => p.nome)
    ];
    const uniqueCandidates = [...new Set(candidateNames)].filter((n) => calculo.planetas[n]);

    const ranking = uniqueCandidates.map((nome) => {
        const p = calculo.planetas[nome];
        let pontos = 0;
        const motivos = [];
        const alcHouse = p.houseAlcabitius || p.house;
        const digs = (p.dignidades || []).join(", ") || "Peregrino";

        if (nome === reg7Nome) { pontos += 5; motivos.push(`Regente da Casa 7 (${dscSignObj.nome})`); }
        if (nome === "Vênus") { pontos += 4; motivos.push("Significadora universal do amor e concórdia"); }
        if (!isFem && nome === "Lua") { pontos += 3; motivos.push("Co-significadora afetiva em carta masculina"); }
        if (isFem && nome === "Sol") { pontos += 3; motivos.push("Co-significador conjugal em carta feminina (diurna/geral)"); }
        if (isFem && nome === "Marte") { pontos += 2; motivos.push("Co-significador de atração em carta feminina"); }
        if (p.house === 7 || alcHouse === 7) { pontos += 5; motivos.push("Ocupa a Casa 7 (Descendente)"); }
        else if ([1, 10, 4].includes(alcHouse)) { pontos += 3; motivos.push(`Angular em Alcabitius (Casa ${alcHouse})`); }
        else if ([5, 11].includes(alcHouse)) { pontos += 2; motivos.push(`Sucedente benéfica (Casa ${alcHouse})`); }

        if (digs.includes("Domicílio") || digs.includes("Exaltação")) { pontos += 3; motivos.push(`Forte dignidade (${digs})`); }
        else if (/Face|Termo/i.test(digs)) { pontos += 1; motivos.push(`Dignidade menor (${digs})`); }
        else if (digs.includes("Exílio") || digs.includes("Queda")) { pontos -= 2; motivos.push(`Dignidade exigente (${digs})`); }

        if (p.solarCondition === "Cazimi") { pontos += 2; motivos.push("Cazimi (no coração do Sol)"); }
        else if (String(p.solarCondition || "").includes("em sua carruagem")) { pontos += 2; motivos.push("Em Sua Carruagem (protegido)"); }
        else if (p.solarCondition === "Combusto") { pontos -= 2; motivos.push("Combusto (atuação discreta)"); }

        if (p.retrograde) { pontos -= 1; motivos.push("Retrógrado (amadurecimento gradual)"); }
        if (nome === dispEros || nome === dispCas) { pontos += 2; motivos.push("Dispositor de Lote Relacional"); }
        if (nome === almutemDsc.vencedor) { pontos += 2; motivos.push("Almuten do Descendente"); }

        const dDsc = angularDiff(p.lon, dscLon);
        if (dDsc <= 8 || Math.abs(dDsc - 120) <= 6 || Math.abs(dDsc - 60) <= 5) {
            pontos += 2;
            motivos.push("Testemunho harmônico/direto ao Descendente");
        }

        return {
            planeta: nome,
            pontos,
            posicao: p.formatado,
            signo: p.signo,
            casa: p.house,
            casaAlcabitius: alcHouse,
            dignidades: digs,
            condicaoResumo: getPlanetConditionLabel(p, isDiurnal),
            perfil: UNION_PLANET_PROFILE[nome],
            motivos
        };
    }).sort((a, b) => b.pontos - a.pontos);

    const principal = ranking[0];
    const secundario = ranking[1] || null;
    const diferenca = secundario ? principal.pontos - secundario.pontos : principal.pontos;
    const criterioDesempate = secundario
        ? `${principal.planeta} lidera o eixo afetivo (${principal.pontos} pts contra ${secundario.pontos} pts de ${secundario.planeta}, margem de +${diferenca} pts) por reunir ${principal.motivos.slice(0, 2).join(" e ").toLowerCase()}.`
        : `${principal.planeta} concentra o comando afetivo do mapa (${principal.pontos} pts).`;

    return {
        principal,
        secundario,
        ranking,
        criterioDesempate: sanitizeTextSafe(criterioDesempate),
        descendente: {
            signo: dscSignObj.nome,
            elemento: dscSignObj.elemento,
            posicao: decomposeLon(dscLon).formatado,
            regente: {
                planeta: reg7Nome,
                posicao: reg7P.formatado,
                casa: reg7P.house,
                casaAlcabitius: reg7P.houseAlcabitius || reg7P.house,
                dignidades: (reg7P.dignidades || []).join(", ") || "Peregrino",
                condicaoResumo: getPlanetConditionLabel(reg7P, isDiurnal),
                perfil: UNION_PLANET_PROFILE[reg7Nome]
            },
            ocupantes: ocupantes7.map((o) => `${o.nome} (${o.formatado})`),
            almutemDsc
        }
    };
}

/* ==========================================================================
   2. RESSONÂNCIAS OCULTAS & TESTEMUNHOS DE APOIO (RECEPÇÃO, DODECATEMÓRIA,
      ANTÍSCIA E ESTRELAS FIXAS PARTÍS NOS PONTOS AFETIVOS)
   ========================================================================== */

/* Catálogo Clássico de Estrelas Fixas nos Relacionamentos & Casamento (J2000 · Precessão 50,29''/ano)
   Fontes: Al-Ṣūfī, Abū Maʿshar, Ibn Ezra e Tratados das Estrelas Behenianas */
const CONJUGAL_FIXED_STARS = [
    // 1. Estrelas de Harmonia, Aliança e Elevação Conjugal
    { nome: "Spica", arabe: "Al-Simāk al-Aʿzal", lon2000: 203.8333, mag: 1, categoria: "harmonia", natureza: "Vênus e Marte (Benéfica de 1ª mag.)", efeito: "Uma das estrelas mais auspiciosas para uniões. Traz proteção ao casamento, parceria com pessoa gentil, culta ou bem-sucedida, e facilidade para resolver conflitos com diplomacia." },
    { nome: "Alphecca", aliases: ["Gemma"], arabe: "Al-Fakka", lon2000: 222.2667, mag: 2, categoria: "harmonia", natureza: "Vênus e Mercúrio", efeito: "Associada à Coroa Boreal. Favorece lealdade, afeto refinado, reconciliações e prestígio adquirido por meio de parcerias ou do cônjuge." },
    { nome: "Vega", arabe: "Al-Nasr al-Wāqiʿ", lon2000: 285.3167, mag: 1, categoria: "harmonia", natureza: "Vênus e Mercúrio", efeito: "Traz encanto, idealismo elevado, afinidade estética/intelectual e relações construídas com dignidade e respeito mútuo." },
    { nome: "Altair", arabe: "Al-Nasr al-Ṭāʾir", lon2000: 301.7667, mag: 1, categoria: "harmonia", natureza: "Marte e Júpiter", efeito: "Confere coragem para assumir compromissos, parcerias dinâmicas e união com pessoas ativas, francas e determinadas." },
    { nome: "Fomalhaut", arabe: "Fam al-Ḥūt", lon2000: 333.85, mag: 1, categoria: "harmonia", natureza: "Vênus e Mercúrio", efeito: "Favorece vínculos baseados em afinidade espiritual, empatia profunda, entrega sincera e ideais compartilhados." },
    // 2. Estrelas de Intensidade, Testes e Exigência Relacional
    { nome: "Algol", arabe: "Raʾs al-Ghūl", lon2000: 56.1667, mag: 2, categoria: "exigencia", natureza: "Saturno e Júpiter", efeito: "Paixões intensas, ciúme ou crises de controle nos vínculos; exige maturidade emocional e autocontrole para não transformar atração forte em desgaste." },
    { nome: "Antares", arabe: "Qalb al-ʿAqrab", lon2000: 249.7667, mag: 1, categoria: "exigencia", natureza: "Marte e Júpiter", efeito: "Relações marcantes, intensas e transformadoras, mas sujeitas a disputas de poder ou excesso de franqueza se não houver paciência mútua." },
    { nome: "Denebola", arabe: "Dhanab al-Asad", lon2000: 171.6167, mag: 2, categoria: "exigencia", natureza: "Saturno e Vênus", efeito: "Traz espírito crítico exigente, necessidade de independência e tendência a atrasos ou revisões afetivas até encontrar estabilidade." },
    { nome: "Zuben Elgenubi", arabe: "Al-Kiffa al-Janūbiyya", lon2000: 225.0833, mag: 3, categoria: "exigencia", natureza: "Saturno e Marte", efeito: "Cobra retidão ética e justiça nos acordos conjugais; desfavorece relações baseadas apenas em interesse, mas recompensa compromissos íntegros." },
    { nome: "Princeps", arabe: "Boieiro", lon2000: 213.15, mag: 3, categoria: "exigencia", natureza: "Mercúrio e Saturno", efeito: "Favorece uniões baseadas em respeito intelectual, profundidade de diálogo, rigor ético e parceria duradoura." }
];

function evaluateConjugalFixedStars(calculo, mapa, lotes = []) {
    const [bY = 2000] = String(mapa?.dataNascimento || "2000-01-01").split("-").map(Number);
    const precessionDeg = (bY - 2000) * (50.29 / 3600);
    const ascSignIdx = calculo.angulos.asc.signIndex;
    const dscLon = norm360(calculo.angulos.dsc?.lon ?? (calculo.angulos.asc.lon + 180));
    const reg7Nome = SIGNS[(ascSignIdx + 6) % 12].regente;
    const reg7P = calculo.planetas[reg7Nome];
    const isFem = String(mapa?.sexo || "").toLowerCase() === "feminino";
    const coSigNome = isFem ? "Sol" : "Lua";

    const alvos = [
        { nome: "Descendente", lon: dscLon, tipo: "angulo", planetaObj: reg7P },
        { nome: "Vênus", lon: calculo.planetas.Vênus.lon, tipo: "planeta", planetaObj: calculo.planetas.Vênus },
        { nome: "Lua", lon: calculo.planetas.Lua.lon, tipo: "planeta", planetaObj: calculo.planetas.Lua },
        ...(reg7Nome !== "Vênus" && reg7Nome !== "Lua" ? [{ nome: `Regente C7 (${reg7Nome})`, rawPlaneta: reg7Nome, lon: reg7P.lon, tipo: "planeta", planetaObj: reg7P }] : []),
        ...(coSigNome !== "Lua" && coSigNome !== reg7Nome ? [{ nome: coSigNome, lon: calculo.planetas[coSigNome].lon, tipo: "planeta", planetaObj: calculo.planetas[coSigNome] }] : []),
        ...(lotes || []).slice(0, 4).map((l) => ({
            nome: `Lote ${l.nome}`,
            lon: l.lon,
            tipo: "lote",
            planetaObj: calculo.planetas[l.dispositor]
        }))
    ];

    const buildDignityNote = (alvo) => {
        const p = alvo.planetaObj;
        if (!p) return "";
        const digs = (p.dignidades || []).join(", ") || "Peregrino";
        const refLabel = alvo.tipo === "planeta" ? p.nome : (alvo.tipo === "angulo" ? `o regente do Descendente (${p.nome})` : `o dispositor do lote (${p.nome})`);
        if (digs.includes("Domicílio") || digs.includes("Exaltação")) {
            return `Regra medieval de dignidade: como ${refLabel} possui dignidade maior (${digs}), a força do planeta prevalece sobre a estrela e canaliza seu lado mais construtivo e estável.`;
        }
        if (digs.includes("Exílio") || digs.includes("Queda")) {
            return `Regra medieval de dignidade: como ${refLabel} está em condição exigente (${digs}), a estrela exige maior prudência, paciência e maturidade emocional para converter intensidade em solidez.`;
        }
        return `Regra medieval de dignidade: com ${refLabel} em condição ${digs}, a estrela tinge de forma nítida este ponto e recompensa escolhas conscientes e alinhadas aos valores do casal.`;
    };

    const hits = [];
    const seenKeys = new Set();

    // 1. Varredura exata do Catálogo Conjugal de 10 Estrelas (orbe estrita <= 1.2°; 1ª mag. até 1.5°; lotes <= 1.0°)
    for (const star of CONJUGAL_FIXED_STARS) {
        const starLon = norm360(star.lon2000 + precessionDeg);
        const pos = decomposeLon(starLon);
        for (const alvo of alvos) {
            const orb = angularDiff(starLon, alvo.lon);
            const maxOrb = alvo.tipo === "lote" ? 1.0 : (star.mag === 1 ? 1.5 : 1.15);
            if (orb <= maxOrb) {
                const key = `${star.nome.toLowerCase()}_${alvo.nome.toLowerCase()}`;
                if (seenKeys.has(key)) continue;
                seenKeys.add(key);
                hits.push({
                    estrela: star.nome,
                    arabe: star.arabe,
                    alvo: alvo.nome,
                    alvoTipo: alvo.tipo,
                    alvoLon: alvo.lon,
                    lon: starLon,
                    posicao: pos.formatado,
                    orb: Number(orb.toFixed(2)),
                    partil: orb <= 1.0,
                    categoria: star.categoria,
                    categoriaLabel: star.categoria === "harmonia" ? "Harmonia & Elevação Conjugal" : "Intensidade & Exigência Relacional",
                    natureza: star.natureza,
                    efeito: sanitizeTextSafe(star.efeito),
                    notaDignidade: sanitizeTextSafe(buildDignityNote(alvo))
                });
            }
        }
    }

    return hits.sort((a, b) => a.orb - b.orb).slice(0, 6);
}

function calcPartnershipResonances(calculo, mapa, lotes = []) {
    const ascSignIdx = calculo.angulos.asc.signIndex;
    const dscLon = norm360(calculo.angulos.dsc?.lon ?? (calculo.angulos.asc.lon + 180));
    const dscSignIdx = (ascSignIdx + 6) % 12;
    const reg7Nome = SIGNS[dscSignIdx].regente;
    const reg7 = calculo.planetas[reg7Nome];
    const venus = calculo.planetas.Vênus;
    const isFem = String(mapa?.sexo || "").toLowerCase() === "feminino";
    const coSigNome = isFem ? "Sol" : "Lua";
    const coSig = calculo.planetas[coSigNome];

    const recepcoes = [];
    const checkRec = (pA, pB) => {
        if (!pA || !pB || pA.nome === pB.nome) return;
        const aInB = SIGNS[pA.signIndex].regente === pB.nome;
        const bInA = SIGNS[pB.signIndex].regente === pA.nome;
        const dist = getSignDistance(pA.signIndex, pB.signIndex);
        const aspectado = [0, 2, 3, 4, 6].includes(dist);
        if (aInB && bInA) {
            recepcoes.push(`Recepção Mútua por Domicílio entre ${pA.nome} (C.${pA.house}) e ${pB.nome} (C.${pB.house}): forte cooperação e acolhimento recíproco nos vínculos.`);
        } else if (aInB && aspectado) {
            recepcoes.push(`${pB.nome} acolhe ${pA.nome} em seu domicílio com testemunho por signo inteiro, suavizando exigências afetivas.`);
        } else if (bInA && aspectado) {
            recepcoes.push(`${pA.nome} acolhe ${pB.nome} em seu domicílio com testemunho por signo inteiro, convertendo contatos em acordos construtivos.`);
        }
    };
    checkRec(reg7, venus);
    checkRec(reg7, coSig);
    checkRec(venus, coSig);

    // Dodecatemórias dos 3 pontos afetivos centrais
    const makeDod = (rotulo, lon) => {
        const dLon = calcDodecatemoriaLon(lon);
        const pos = decomposeLon(dLon);
        const casa = ((pos.signIndex - ascSignIdx + 12) % 12) + 1;
        return {
            origem: rotulo,
            posicao: pos.formatado,
            signo: pos.signo,
            casa,
            regente: SIGNS[pos.signIndex].regente,
            tema: HOUSE_PARTNERSHIP_MEANING[casa]
        };
    };
    const dodecatemorias = [
        makeDod("Descendente (Casa 7)", dscLon),
        makeDod(`Regente da Casa 7 (${reg7Nome})`, reg7.lon),
        makeDod("Vênus natal", venus.lon)
    ];

    // Antíscia (espelhamento solsticial) de Vênus e Regente da 7 sobre planetas/ângulos (orbe <= 2.5°)
    const antisciaHits = [];
    const pontosAnt = [
        { nome: "Vênus", lon: venus.lon },
        ...(reg7Nome !== "Vênus" ? [{ nome: `Regente C7 (${reg7Nome})`, lon: reg7.lon }] : []),
        { nome: coSigNome, lon: coSig.lon }
    ];
    const alvosAnt = [
        ...Object.values(calculo.planetas).map((p) => ({ nome: p.nome, lon: p.lon, house: p.house })),
        { nome: "Ascendente", lon: calculo.angulos.asc.lon, house: 1 },
        { nome: "Descendente", lon: dscLon, house: 7 }
    ];
    for (const src of pontosAnt) {
        const antLon = calcAntisciaLon(src.lon);
        for (const tgt of alvosAnt) {
            if (tgt.nome === src.nome || src.nome.includes(tgt.nome)) continue;
            const err = angularDiff(antLon, tgt.lon);
            if (err <= 2.5) {
                antisciaHits.push({
                    origem: src.nome,
                    antisciaPos: decomposeLon(antLon).formatado,
                    alvo: tgt.nome,
                    alvoCasa: tgt.house,
                    orb: Number(err.toFixed(2)),
                    nota: sanitizeTextSafe(`A Antíscia de ${src.nome} (${decomposeLon(antLon).formatado}) espelha diretamente ${tgt.nome} (Casa ${tgt.house}, orbe ${err.toFixed(2)}°), criando sintonia discreta de bastidores.`)
                });
            }
        }
    }

    // Estrelas Fixas Conjugais & Partís (catálogo clássico de 10 estrelas + partís natais sobre pontos e lotes afetivos)
    const estrelasPartis = evaluateConjugalFixedStars(calculo, mapa, lotes);

    const nivel = (recepcoes.length > 0 || antisciaHits.length > 0 || estrelasPartis.length > 0)
        ? (recepcoes.length + antisciaHits.length + estrelasPartis.length >= 3 ? "Forte" : "Moderada")
        : "Discreta";

    const resumo = sanitizeTextSafe(
        `As ressonâncias sutis do eixo afetivo reúnem ${dodecatemorias.length} Dodecatemórias ativas (${dodecatemorias.map((d) => `${d.origem} → ${d.signo} C.${d.casa}`).join("; ")})` +
        `${recepcoes.length ? `, ${recepcoes.length} testemunho(s) de Recepção` : ""}` +
        `${antisciaHits.length ? `, ${antisciaHits.length} contato(s) por Antíscia` : ""}` +
        `${estrelasPartis.length ? ` e ${estrelasPartis.length} Estrela(s) Fixa(s) partil(is) (${estrelasPartis.map((e) => `${e.estrela} com ${e.alvo}`).join(", ")})` : ""}.`
    );

    return { nivel, resumo, recepcoes, dodecatemorias, antisciaHits, estrelasPartis };
}

/* ==========================================================================
   3. MATRIZ DE DINÂMICAS & PERFIS DE PARCERIA (6 ARQUÉTIPOS CLÁSSICOS)
   ========================================================================== */
function detectPartnershipArchetypes(calculo, mapa, lordOfUnion) {
    const ascSignIdx = calculo.angulos.asc.signIndex;
    const dscSign = SIGNS[(ascSignIdx + 6) % 12].nome;
    const c5Sign = SIGNS[(ascSignIdx + 4) % 12].nome;
    const reg7Nome = lordOfUnion.descendente.regente.planeta;
    const reg7 = calculo.planetas[reg7Nome];
    const venus = calculo.planetas.Vênus;
    const lua = calculo.planetas.Lua;
    const sol = calculo.planetas.Sol;
    const marte = calculo.planetas.Marte;
    const jup = calculo.planetas.Júpiter;

    const archetypes = [
        {
            id: "profundo_leal",
            titulo: "Vínculo Profundo, Reservado & Leal",
            perfil: "Afinidade com parceiros intensos, discretos, observadores e leais, que priorizam confiança absoluta e intimidade verdadeira.",
            ambiente: "Ambientes reservados, encontros individuais de conversa profunda e contextos de confiança construída no tempo.",
            score: 0,
            motivos: []
        },
        {
            id: "intelectual_comunicativo",
            titulo: "Parceria Intelectual & de Afinidade Mental",
            perfil: "Atração por pessoas articuladas, independentes, curiosas e lúcidas, com quem o diálogo flui e o respeito às ideias sustenta o afeto.",
            ambiente: "Estudos, trabalho técnico, eventos culturais, grupos de debate, viagens curtas e trocas digitais/escritas.",
            score: 0,
            motivos: []
        },
        {
            id: "estruturado_patrimonial",
            titulo: "União Estruturada, Madura & de Construção Patrimonial",
            perfil: "Vocação para compromissos estáveis, duradouros e pragmáticos, focados em segurança material, palavra cumprida e projeto de vida sólido.",
            ambiente: "Ambientes profissionais, círculos maduros, instituições duradouras e relações amadurecidas passo a passo.",
            score: 0,
            motivos: []
        },
        {
            id: "publico_social",
            titulo: "Aliança Social, Pública & de Projetos em Comum",
            perfil: "Relacionamentos que florescem em meio a redes de amizade, ideais compartilhados, admiração profissional e metas coletivas.",
            ambiente: "Grupos de afinidade, apresentações por amigos leais, carreira, eventos sociais e projetos colaborativos.",
            score: 0,
            motivos: []
        },
        {
            id: "acolhedor_familiar",
            titulo: "Encontro Acolhedor, Familiar & Protetor",
            perfil: "Busca por calor humano, rotina afetiva harmoniosa, proteção mútua e construção de um lar acolhedor e estável.",
            ambiente: "Círculos familiares, vizinhança, convivência cotidiana serena e contextos de cuidado mútuo.",
            score: 0,
            motivos: []
        },
        {
            id: "romance_magnetismo",
            titulo: "Romance Vibrante, Criativo & de Forte Magnetismo",
            perfil: "Dinâmica marcada por entusiasmo, atração espontânea, expressão autoral, admiração estética e celebração da vida a dois.",
            ambiente: "Eventos culturais, artes, lazer, viagens, ambientes criativos e encontros com química imediata.",
            score: 0,
            motivos: []
        }
    ];

    const byId = Object.fromEntries(archetypes.map((a) => [a.id, a]));
    const add = (id, pts, motivo) => {
        byId[id].score += pts;
        if (motivo && !byId[id].motivos.includes(motivo)) byId[id].motivos.push(motivo);
    };

    if (["Escorpião", "Peixes", "Câncer"].includes(dscSign)) add("profundo_leal", 4, `Casa 7 em ${dscSign}`);
    if (reg7 && [4, 8, 12].includes(reg7.house)) add("profundo_leal", 3, `Regente C7 (${reg7Nome}) na Casa ${reg7.house}`);
    if (["Escorpião", "Peixes", "Capricórnio"].includes(venus.signo)) add("profundo_leal", 2, `Vênus em ${venus.signo}`);
    if (marte && marte.nome === reg7Nome) add("profundo_leal", 2, "Marte governa a Casa 7");

    if (["Gêmeos", "Libra", "Aquário", "Virgem"].includes(dscSign)) add("intelectual_comunicativo", 4, `Casa 7 em ${dscSign}`);
    if (["Gêmeos", "Libra", "Aquário"].includes(venus.signo)) add("intelectual_comunicativo", 4, `Vênus em ${venus.signo}`);
    if (["Gêmeos", "Libra", "Aquário", "Virgem"].includes(lua.signo)) add("intelectual_comunicativo", 3, `Lua em ${lua.signo}`);
    if (reg7 && [3, 9, 10, 11].includes(reg7.house)) add("intelectual_comunicativo", 2, `Regente C7 na Casa ${reg7.house}`);

    if (["Touro", "Capricórnio", "Virgem"].includes(dscSign)) add("estruturado_patrimonial", 4, `Casa 7 em ${dscSign}`);
    if (reg7 && [2, 4, 10].includes(reg7.house)) add("estruturado_patrimonial", 3, `Regente C7 na Casa ${reg7.house}`);
    if (["Touro", "Capricórnio", "Virgem"].includes(venus.signo) || [2, 4, 10].includes(venus.house)) add("estruturado_patrimonial", 2, `Vênus na Casa ${venus.house}`);
    if (reg7Nome === "Saturno" || ["Touro", "Capricórnio"].includes(c5Sign)) add("estruturado_patrimonial", 2, "Ênfase em constância e terra");

    if (["Aquário", "Libra", "Sagitário", "Leão"].includes(dscSign)) add("publico_social", 3, `Casa 7 em ${dscSign}`);
    if ([10, 11, 9].includes(venus.house)) add("publico_social", 4, `Vênus na Casa ${venus.house}`);
    if (reg7 && [10, 11, 9, 7].includes(reg7.house)) add("publico_social", 3, `Regente C7 na Casa ${reg7.house}`);
    if (sol && [10, 11, 7].includes(sol.house)) add("publico_social", 2, `Sol na Casa ${sol.house}`);

    if (["Câncer", "Touro", "Peixes"].includes(dscSign)) add("acolhedor_familiar", 4, `Casa 7 em ${dscSign}`);
    if (reg7 && [4, 2, 1].includes(reg7.house)) add("acolhedor_familiar", 4, `Regente C7 na Casa ${reg7.house}`);
    if (["Câncer", "Touro", "Peixes"].includes(lua.signo) || [2, 4].includes(lua.house)) add("acolhedor_familiar", 3, `Lua na Casa ${lua.house}`);

    if (["Leão", "Áries", "Sagitário", "Libra"].includes(dscSign) || ["Leão", "Áries", "Sagitário", "Libra"].includes(c5Sign)) {
        add("romance_magnetismo", 3, `Eixo afetivo em signo de Fogo/Ar`);
    }
    if (["Leão", "Áries", "Libra", "Peixes"].includes(venus.signo) || venus.house === 5) add("romance_magnetismo", 3, `Vênus em ${venus.signo}`);
    if (jup && [5, 7, 11].includes(jup.house)) add("romance_magnetismo", 2, `Júpiter na Casa ${jup.house}`);
    if (reg7 && [5, 1, 7].includes(reg7.house)) add("romance_magnetismo", 2, `Regente C7 na Casa ${reg7.house}`);

    return archetypes
        .sort((a, b) => b.score - a.score)
        .slice(0, 3)
        .map((a) => ({
            id: a.id,
            titulo: a.titulo,
            perfil: sanitizeTextSafe(a.perfil),
            ambiente: sanitizeTextSafe(a.ambiente),
            score: a.score,
            motivo: a.motivos.slice(0, 2).join(" e ")
        }));
}

/* ==========================================================================
   4. TRIPLICIDADES DE DOROTEU (CASA 7 — CASAMENTO · CASA 5 — ROMANCE)
   ========================================================================== */
function calcHouseTriplicityTrajectory(calculo, houseNum, labelTema) {
    const isDiurnal = calculo.seita === "Diurna";
    const ascSignIdx = calculo.angulos.asc.signIndex;
    const hSignIdx = (ascSignIdx + houseNum - 1) % 12;
    const signObj = SIGNS[hSignIdx];
    const trip = TRIPLICITY[signObj.elemento];
    if (!trip) return null;

    const r1 = isDiurnal ? trip.day : trip.night;
    const r2 = isDiurnal ? trip.night : trip.day;
    const r3 = trip.part;

    const describeLord = (nome, fase) => {
        const p = calculo.planetas[nome];
        const alcH = p.houseAlcabitius || p.house;
        const boaCasa = [1, 4, 5, 7, 9, 10, 11].includes(alcH);
        const digno = p.essentialScore >= 2;
        const status = boaCasa && digno
            ? "Forte — fase de abertura afetiva, estabilidade e reciprocidade"
            : boaCasa
                ? "Favorável — bons encontros e consolidação mediante escolha consciente"
                : p.essentialScore < 0
                    ? "Exigente — pede seletividade, paciência e amadurecimento dos critérios"
                    : "Moderada — progresso gradual nos vínculos e acordos";
        return {
            fase,
            planeta: nome,
            posicao: p.formatado,
            casa: p.house,
            casaAlcabitius: alcH,
            dignidades: (p.dignidades || []).join(", ") || "Peregrino",
            condicaoResumo: getPlanetConditionLabel(p, isDiurnal),
            status,
            score: (boaCasa ? 2 : 0) + (digno ? 2 : p.essentialScore < 0 ? -1 : 1)
        };
    };

    const fases = [
        describeLord(r1, "1ª Fase da Vida (Juventude)"),
        describeLord(r2, "2ª Fase da Vida (Maturidade)"),
        describeLord(r3, "Regente Participante (Apoio Contínuo)")
    ];

    const tendencia = fases[1].score > fases[0].score
        ? `Curva ascendente em ${labelTema}: a maturidade traz vínculos mais estáveis, claros e gratificantes do que os primeiros ciclos.`
        : fases[0].score > fases[1].score
            ? `Abertura precoce em ${labelTema}: boa fluidez afetiva desde cedo, pedindo cultivo intencional e manutenção na maturidade.`
            : `Estabilidade constante em ${labelTema} ao longo das duas grandes metades da vida.`;

    return {
        casa: houseNum,
        signo: signObj.nome,
        elemento: signObj.elemento,
        tendencia: sanitizeTextSafe(tendencia),
        diagnostico: sanitizeTextSafe(tendencia),
        fases
    };
}

/* ==========================================================================
   5. LIBERAÇÃO ZODIACAL DE EROS (VETTIUS VALENS · L1/L2)
   ========================================================================== */
function calcErosZodiacalReleasing(calculo, mapa, refDate, erosLon) {
    const DAY_MS = 86400000;
    const [bY = 1995, bM = 1, bD = 1] = String(mapa.dataNascimento || "1995-01-01").split("-").map(Number);
    const birthMs = Date.UTC(bY, bM - 1, bD, 12, 0, 0);
    const refMs = refDate.getTime();

    const ascSignIdx = calculo.angulos.asc.signIndex;
    const dscSignIdx = (ascSignIdx + 6) % 12;
    const fortLon = getFortunaLon(calculo);
    const fortSignIdx = Math.floor(fortLon / 30);
    const erosSignIdx = Math.floor(erosLon / 30);
    const venusSignIdx = calculo.planetas.Vênus.signIndex;

    const isPeak = (sIdx) => [0, 3, 6, 9].includes((sIdx - fortSignIdx + 12) % 12) || sIdx === dscSignIdx || sIdx === venusSignIdx;
    const houseFromFort = (sIdx) => ((sIdx - fortSignIdx + 12) % 12) + 1;
    const houseNatal = (sIdx) => ((sIdx - ascSignIdx + 12) % 12) + 1;

    let curMs = birthMs;
    let sIdx = erosSignIdx;
    let l1Ativo = null;
    const l1List = [];

    for (let i = 0; i < 14 && curMs < birthMs + 95 * 360 * DAY_MS; i++) {
        const anos = ZR_SIGN_YEARS[sIdx];
        const endMs = curMs + anos * 360 * DAY_MS;
        const cf = houseFromFort(sIdx);
        const hNat = houseNatal(sIdx);
        const item = {
            signo: SIGNS[sIdx].nome,
            signIndex: sIdx,
            regente: SIGNS[sIdx].regente,
            anos,
            casaNatal: hNat,
            casaFortuna: cf,
            isPico: isPeak(sIdx),
            isPicoMaximo: hNat === 7 || hNat === 1 || cf === 10 || sIdx === venusSignIdx,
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
            const hNat = houseNatal(s2);
            l2List.push({
                signo: SIGNS[s2].nome,
                regente: SIGNS[s2].regente,
                casaNatal: hNat,
                casaFortuna: cf,
                isPico: isPeak(s2),
                isPicoMaximo: hNat === 7 || hNat === 1 || cf === 10 || s2 === venusSignIdx,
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
    const l1Capitulos = l1List.map((item) => ({
        ...item,
        inicioMs: item.startMs,
        fimMs: item.endMs
    }));

    const resumo = sanitizeTextSafe(l1Ativo
        ? `A Liberação Zodiacal a partir do Lote de Eros (${decomposeLon(erosLon).formatado}) encontra-se no grande capítulo L1 de ${l1Ativo.signo} (${l1Ativo.inicioBR} a ${l1Ativo.fimBR}, regido por ${l1Ativo.regente})${l2Ativo ? ` e no subcapítulo L2 de ${l2Ativo.signo} (${l2Ativo.inicioBR} a ${l2Ativo.fimBR}, regido por ${l2Ativo.regente})` : ""}.${l2Ativo?.isPicoMaximo ? " ★ Este é um Período de Pico Máximo Afetivo (ativação direta de eixo angular, Casa 7 ou signo de Vênus), fase de alta visibilidade para encontros e definições conjugais." : l2Ativo?.isPico ? " ★ Este é um Período de Pico na Liberação de Eros, favorecendo aproximações marcantes e decisões de parceria." : " Fase de ritmo regular, propícia ao amadurecimento afetivo e ao preparo de bases para o próximo pico."}`
        : "Liberação Zodiacal de Eros calculada pelo método clássico de Vettius Valens.");

    return {
        erosPos: decomposeLon(erosLon).formatado,
        fortunaPos: decomposeLon(fortLon).formatado,
        resumo,
        l1Ativo: l1Ativo ? clean([l1Ativo])[0] : null,
        l2Ativo,
        l1Timeline: clean(l1List.slice(0, 8)),
        l1Capitulos,
        l2Lista: l2List
    };
}

/* ==========================================================================
   6. LINHA DO TEMPO ANUAL AFETIVA DE VIDA INTEIRA (18 A 75 ANOS)
   ========================================================================== */
function buildLifetimePartnershipTimeline(calculo, mapa, zrEros, lordOfUnion, lotes, tripCasamento, tripRomance) {
    const [bY = 1995, bM = 1, bD = 1] = String(mapa.dataNascimento || "1995-01-01").split("-").map(Number);
    const ascSignIdx = calculo.angulos.asc.signIndex;
    const reg7Nome = SIGNS[(ascSignIdx + 6) % 12].regente;
    const reg5Nome = SIGNS[(ascSignIdx + 4) % 12].regente;
    const lordUnion = lordOfUnion.principal.planeta;
    const dispSet = new Set((lotes || []).map((l) => l.dispositor));
    const venusSignIdx = calculo.planetas.Vênus.signIndex;
    const dscSignIdx = (ascSignIdx + 6) % 12;
    const fortSignIdx = Math.floor(getFortunaLon(calculo) / 30);
    const curYear = new Date().getUTCFullYear();

    const l1List = zrEros?.l1Capitulos || [];
    const findZrAtYear = (year) => {
        const midMs = Date.UTC(year, 6, 1, 12, 0, 0);
        const l1 = l1List.find((c) => midMs >= c.inicioMs && midMs < c.fimMs) || l1List[l1List.length - 1] || null;
        if (!l1) return { l1Signo: "—", l2Signo: "—", isPico: false, isPicoMaximo: false, isLB: false };
        const DAY_MS = 86400000;
        let cur2 = l1.inicioMs;
        let idx2 = l1.signIndex;
        let l2Hit = null;
        for (let step = 0; step < 24; step++) {
            const isLB = step === 12;
            if (isLB) idx2 = (idx2 + 6) % 12;
            const dMs = (ZR_SIGN_YEARS[idx2] * 30) * DAY_MS;
            const end2 = Math.min(l1.fimMs, cur2 + dMs);
            if (midMs >= cur2 && midMs < end2) {
                const distFort = (idx2 - fortSignIdx + 12) % 12;
                const hNat = ((idx2 - ascSignIdx + 12) % 12) + 1;
                l2Hit = {
                    signo: SIGNS[idx2].nome,
                    isPico: [0, 3, 6, 9].includes(distFort) || idx2 === dscSignIdx || idx2 === venusSignIdx,
                    isPicoMaximo: hNat === 7 || hNat === 1 || distFort === 9 || idx2 === venusSignIdx,
                    isLB
                };
                break;
            }
            cur2 = end2;
            if (cur2 >= l1.fimMs) break;
            idx2 = (idx2 + 1) % 12;
        }
        return {
            l1Signo: l1.signo,
            l2Signo: l2Hit?.signo || l1.signo,
            isPico: Boolean(l2Hit?.isPico || l1.isPico),
            isPicoMaximo: Boolean(l2Hit?.isPicoMaximo),
            isLB: Boolean(l2Hit?.isLB)
        };
    };

    const timeline = [];
    for (let age = 18; age <= 75; age++) {
        const ano = bY + age;
        const profCasa = (age % 12) + 1;
        const profSignIdx = (ascSignIdx + profCasa - 1) % 12;
        const profSigno = SIGNS[profSignIdx].nome;
        const senhorAno = SIGNS[profSignIdx].regente;
        const zr = findZrAtYear(ano);

        let scoreParceria = 30;
        let scoreRomance = 30;
        const marcos = [];

        if (profCasa === 7) { scoreParceria += 32; scoreRomance += 18; marcos.push("Profecção na Casa 7 (Ano Clássico de Casamento e Parcerias)"); }
        else if (profCasa === 5) { scoreRomance += 30; scoreParceria += 14; marcos.push("Profecção na Casa 5 (Romance, Namoro e Afetos)"); }
        else if (profCasa === 11) { scoreParceria += 18; scoreRomance += 16; marcos.push("Profecção na Casa 11 (Encontros por Redes e Alianças)"); }
        else if (profCasa === 1) { scoreParceria += 18; scoreRomance += 14; marcos.push("Profecção na Casa 1 (Recomeço Pessoal e Magnetismo)"); }
        else if (profCasa === 4) { scoreParceria += 14; marcos.push("Profecção na Casa 4 (Lar, Vida a Dois e Bases Familiares)"); }

        if (profSignIdx === venusSignIdx) { scoreRomance += 14; scoreParceria += 10; marcos.push("Profecção ativa o signo natal de Vênus"); }
        if (senhorAno === reg7Nome) { scoreParceria += 16; marcos.push(`Senhor do Ano é o Regente da Casa 7 (${reg7Nome})`); }
        if (senhorAno === "Vênus") { scoreRomance += 16; scoreParceria += 10; marcos.push("Vênus assume como Senhora do Ano"); }
        if (senhorAno === lordUnion && senhorAno !== reg7Nome && senhorAno !== "Vênus") {
            scoreParceria += 12;
            marcos.push(`Senhor do Ano é o Senhor da União (${lordUnion})`);
        }
        if (senhorAno === reg5Nome) { scoreRomance += 10; }
        if (dispSet.has(senhorAno)) { scoreParceria += 6; scoreRomance += 6; }

        if (zr.isPicoMaximo) { scoreParceria += 20; scoreRomance += 16; marcos.push(`★ Pico Máximo na Liberação de Eros (${zr.l1Signo}/${zr.l2Signo})`); }
        else if (zr.isPico) { scoreParceria += 12; scoreRomance += 10; marcos.push(`★ Período de Pico na Liberação de Eros (${zr.l1Signo}/${zr.l2Signo})`); }
        if (zr.isLB) { scoreParceria += 10; scoreRomance += 8; marcos.push("⚡ Afrouxamento do Vínculo (Virada de Capítulo Afetivo)"); }

        if ([24, 36, 48, 60, 72].includes(age)) {
            scoreParceria += 10;
            scoreRomance += 8;
            marcos.push(`Retorno de Júpiter (${age} anos — expansão e renovação de alianças)`);
        }
        if (age === 29 || age === 30 || age === 58 || age === 59) {
            scoreParceria += 8;
            marcos.push(`Retorno de Saturno (${age} anos — consolidação de compromissos maduros)`);
        }

        const faseIdx = age < 28 ? 0 : (age < 56 ? 1 : 2);
        const faseLabel = faseIdx === 0 ? "1ª Fase (Juventude)" : (faseIdx === 1 ? "2ª Fase (Maturidade)" : "3ª Fase (Consolidação)");
        const regFaseCas = tripCasamento?.fases?.[faseIdx]?.planeta || "—";
        const regFaseRom = tripRomance?.fases?.[faseIdx]?.planeta || "—";
        const faseBonus = tripCasamento?.fases?.[faseIdx]?.score || 0;
        if (faseBonus >= 3) { scoreParceria += 6; scoreRomance += 4; }

        scoreParceria = Math.min(100, Math.max(15, scoreParceria));
        scoreRomance = Math.min(100, Math.max(15, scoreRomance));
        const indiceGeral = Math.round((scoreParceria + scoreRomance) / 2);

        const temaCasa = HOUSE_PARTNERSHIP_MEANING[profCasa] || "movimentos gerais do ciclo afetivo";
        const leituraAno = sanitizeTextSafe(
            `Aos ${age} anos (${ano}), a Profecção Anual ativa a Casa ${profCasa} em ${profSigno} (Senhor do Ano: ${senhorAno}), voltando o foco prático das relações para ${temaCasa}. Na Liberação Zodiacal de Eros, corre o capítulo ${zr.l1Signo}/${zr.l2Signo}${zr.isPicoMaximo ? " em Pico Máximo de visibilidade, encontros e definições conjugais" : zr.isPico ? " em Período de Pico afetivo" : " em ritmo de amadurecimento gradual"}${zr.isLB ? " com Afrouxamento do Vínculo (virada de capítulo relacional)" : ""}. Na ${faseLabel}, os regentes de triplicidade de Doroteu são ${regFaseCas} (Casamento) e ${regFaseRom} (Romance).`
        );

        timeline.push({
            idade: age,
            ano,
            isAnoAtual: ano === curYear,
            profCasa,
            profSigno,
            senhorAno,
            zrL1: zr.l1Signo,
            zrL2: zr.l2Signo,
            zrPico: zr.isPico,
            zrPicoMax: zr.isPicoMaximo,
            zrLB: zr.isLB,
            faseLabel,
            regFaseCas,
            regFaseRom,
            scoreParceria,
            scoreRomance,
            indiceGeral,
            leituraAno,
            marcos: marcos.length ? marcos : [`Ciclo anual da Casa ${profCasa} (${profSigno}) sob ${senhorAno}`]
        });
    }

    const topAnos = [...timeline]
        .sort((a, b) => b.indiceGeral - a.indiceGeral)
        .slice(0, 6)
        .sort((a, b) => a.ano - b.ano);

    return {
        idadeInicial: 18,
        idadeFinal: 75,
        anoInicial: bY + 18,
        anoFinal: bY + 75,
        anoAtual: curYear,
        anos: timeline,
        topAnos,
        topAnosVida: topAnos
    };
}

function describePartnershipTransitMeaning(pNome, aspNome, pt, isDispProprioLote, isSenhorAno, estrelasConjugais = []) {
    const aspLow = aspNome.toLowerCase();
    const modoAsp = aspNome === "Conjunção"
        ? "une diretamente sua força ao ponto afetivo ativado, concentrando foco e gerando encontros, reaproximações ou definições concretas e visíveis"
        : aspNome === "Trígono"
            ? "abre um fluxo natural de sintonia, acolhimento, reciprocidade e fluidez emocional sem atritos excessivos"
            : "oferece uma janela prática de aproximação que recompensa iniciativa ativa, convites e diálogo franco";

    const perfilPlaneta = {
        Vênus: "Vênus desperta encanto, harmonia, boa vontade mútua, gestos de carinho e clima especialmente favorável a encontros, namoro e reconciliações",
        Júpiter: "Júpiter (o Grande Benéfico) traz expansão afetiva, generosidade, otimismo realista, proteção ao vínculo e abertura para formalização de acordos",
        Sol: "o Sol ilumina o tema com clareza de intenções, visibilidade pública para a relação, sinceridade e decisões conscientes sobre compromisso",
        Mercúrio: "Mercúrio agiliza conversas decisivas, mensagens, reencontros, convites e alinhamento transparente de expectativas a dois",
        Marte: "Marte acende magnetismo, calor afetivo, coragem para tomar a iniciativa e decisão firme para destravar situações paradas",
        Saturno: "Saturno traz seriedade, maturidade, estabilidade emocional e peso de compromisso duradouro ao vínculo"
    }[pNome] || `${pNome} movimenta diretamente este ponto relacional do mapa`;

    const alvoLow = String(pt.nome || "").toLowerCase();
    let sentidoAlvo = pt.cat === "parceria"
        ? "o eixo de casamento, compromissos formais e parcerias duradouras"
        : "o romance, a atração mútua e a vida afetiva espontânea";
    if (alvoLow.includes("descendente")) sentidoAlvo = "o Descendente (Casa 7 — casamento, parcerias duradouras, contratos afetivos e abertura ao outro)";
    else if (alvoLow.includes("regente c7")) sentidoAlvo = "o Regente da Casa 7 (motor prático dos compromissos, do perfil do parceiro e da convivência a dois)";
    else if (alvoLow.includes("regente c5")) sentidoAlvo = "o Regente da Casa 5 (ritmo do namoro, do encantamento romântico e da expressão afetiva)";
    else if (alvoLow.includes("senhor da união")) sentidoAlvo = "o Senhor da União (principal significador afetivo e eixo condutor das parcerias nesta natividade)";
    else if (alvoLow.includes("vênus natal")) sentidoAlvo = "Vênus natal (fonte natural de afeto, harmonia, beleza, magnetismo e reciprocidade relacional)";
    else if (alvoLow.includes("lote de eros")) sentidoAlvo = "o Lote de Eros (Sahm al-ʿIshq — desejo, química afetiva, atração mútua e escolhas do coração)";
    else if (alvoLow.includes("casamento (árabe)")) sentidoAlvo = "o Lote do Casamento Árabe (Sahm al-Tazwīj — formalização, união estável e pacto conjugal)";
    else if (alvoLow.includes("casamento (valens)")) sentidoAlvo = "o Lote do Casamento de Valens (Sahm al-Tazwīj · Wālīs — harmonia conjugal, benesses e suporte mútuo)";
    else if (alvoLow.includes("casamento (homens") || alvoLow.includes("casamento (mulheres")) sentidoAlvo = "o Lote Estrutural do Casamento (Hermes / Abū Maʿshar — solidez e durabilidade do matrimônio)";
    else if (alvoLow.includes("união")) sentidoAlvo = "o Lote da União e do Encontro (Sahm al-Ijtimāʿ — primeiro encontro marcante, aproximação e início de vínculo)";
    else if (alvoLow.includes("amor e prazer")) sentidoAlvo = "o Lote do Amor e Prazer (Sahm al-Maḥabba wa-l-Ladhdha — namoro, afinidade romântica e alegria na convivência)";

    const extras = [];
    if (isDispProprioLote) {
        extras.push("Por ser o próprio Dispositor do Lote em conjunção, o planeta 'destrava' a promessa natal desse lote com máxima objetividade");
    }
    if (isSenhorAno) {
        extras.push("Como atua também como Senhor do Ano da Profecção (Cronocrator), este trânsito ganha peso prioritário e alta probabilidade de produzir fatos concretos no período");
    }
    if (Array.isArray(estrelasConjugais) && estrelasConjugais.length) {
        for (const st of estrelasConjugais) {
            const effClean = String(st.efeito || "").replace(/\.$/, "");
            extras.push(`Em conjunção corporal (≤ 1°), ativa diretamente a estrela fixa conjugal ${st.estrela} (${st.arabe} · ${st.natureza}): ${effClean.charAt(0).toLowerCase() + effClean.slice(1)}`);
        }
    }
    const extraTxt = extras.length ? ` ${extras.join(". ")}.` : "";

    return sanitizeTextSafe(
        `${pNome} em ${aspLow} a ${pt.nome}: ${modoAsp}. ${perfilPlaneta}, incidindo diretamente sobre ${sentidoAlvo}.${extraTxt}`
    );
}

/* ==========================================================================
   7. ORQUESTRADOR PRINCIPAL: PARCERIAS (AL-TAZWĪJ WA-L-MAḤABBA)
   ========================================================================== */
function calculatePartnerships(calculo, mapa, refDate = new Date()) {
    const isDiurnal = calculo.seita === "Diurna";
    const isFem = String(mapa?.sexo || "").toLowerCase() === "feminino";
    const ascLon = calculo.angulos.asc.lon;
    const dscLon = norm360(calculo.angulos.dsc?.lon ?? (ascLon + 180));
    const ascSignIdx = calculo.angulos.asc.signIndex;
    const c7SignIdx = (ascSignIdx + 6) % 12;
    const c5SignIdx = (ascSignIdx + 4) % 12;

    const reg7Nome = SIGNS[c7SignIdx].regente;
    const reg5Nome = SIGNS[c5SignIdx].regente;
    const reg7P = calculo.planetas[reg7Nome];
    const reg5P = calculo.planetas[reg5Nome];
    const venus = calculo.planetas.Vênus;
    const sol = calculo.planetas.Sol;
    const jup = calculo.planetas.Júpiter;
    const sat = calculo.planetas.Saturno;

    const fortLon = getFortunaLon(calculo);
    const espLon = getEspiritoLon(calculo);

    // 6 Lotes Relacionais Clássicos (fórmulas ortodoxas)
    const casArabeLon = norm360(ascLon + dscLon - venus.lon);
    const casValensLon = isDiurnal ? norm360(ascLon + jup.lon - venus.lon) : norm360(ascLon + venus.lon - jup.lon);
    const casSexoLon = isFem ? norm360(ascLon + sat.lon - venus.lon) : norm360(ascLon + venus.lon - sol.lon);
    const erosLon = isDiurnal ? norm360(ascLon + venus.lon - espLon) : norm360(ascLon + espLon - venus.lon);
    const amorPrazerLon = isDiurnal ? norm360(ascLon + espLon - fortLon) : norm360(ascLon + fortLon - espLon);
    const uniaoLon = isDiurnal ? norm360(ascLon + sat.lon - venus.lon) : norm360(ascLon + venus.lon - sat.lon);

    const makeLot = (nome, arabe, lon, formula, uso) => {
        const pos = decomposeLon(lon);
        const casa = ((pos.signIndex - ascSignIdx + 12) % 12) + 1;
        const dispNome = SIGNS[pos.signIndex].regente;
        const dispP = calculo.planetas[dispNome];
        const digDisp = (dispP?.dignidades || []).join(", ") || "Peregrino";
        const condDisp = getPlanetConditionLabel(dispP, isDiurnal);

        // Regra de dois eixos: 1º Regente vê Lote -> 2º Lote vê Ascendente
        const distReg = getSignDistance(pos.signIndex, dispP.signIndex);
        const regenteVeLote = [0, 2, 3, 4, 6].includes(distReg);
        const distAsc = getSignDistance(pos.signIndex, ascSignIdx);
        const loteVeAsc = [0, 2, 3, 4, 6].includes(distAsc);

        const aspNames = { 0: "por conjunção", 2: "por sextil", 3: "por quadratura", 4: "por trígono", 6: "por oposição" };
        let relacaoTrad = "";
        if (regenteVeLote && loteVeAsc) {
            relacaoTrad = `${dispNome} (Casa ${dispP.house} em ${dispP.signo}, ${condDisp}) testemunha este Lote ${aspNames[distReg]} e o Lote vê o Ascendente ${aspNames[distAsc]}, assegurando respaldo direto do dispositor e integração prática aos temas de ${HOUSE_PARTNERSHIP_MEANING[dispP.house]}.`;
        } else if (regenteVeLote && !loteVeAsc) {
            relacaoTrad = `${dispNome} (Casa ${dispP.house} em ${dispP.signo}, ${condDisp}) testemunha este Lote ${aspNames[distReg]}, sustentando o assunto via ${HOUSE_PARTNERSHIP_MEANING[dispP.house]}; contudo, por estar em casa aversa ao Ascendente (Casa ${casa}), pede cultivo intencional e atuação discreta.`;
        } else if (!regenteVeLote && loteVeAsc) {
            relacaoTrad = `Embora o Lote tenha visibilidade ao Ascendente (${aspNames[distAsc]}), seu regente ${dispNome} (Casa ${dispP.house} em ${dispP.signo}, ${condDisp}) encontra-se em aversão a ${pos.signo}, exigindo mediação consciente e articulação deliberada com ${HOUSE_PARTNERSHIP_MEANING[dispP.house]}.`;
        } else {
            relacaoTrad = `Tanto ${dispNome} (Casa ${dispP.house} em ${dispP.signo}) quanto o Ascendente estão em aversão a este Lote (Casa ${casa}), indicando que o tema amadurece nos bastidores e responde fortemente a ativações temporais (profecções e trânsitos).`;
        }

        const leituraPersonalizada = sanitizeTextSafe(
            `Em ${pos.signo} na Casa ${casa}, vincula este ponto a ${HOUSE_PARTNERSHIP_MEANING[casa]}. ${relacaoTrad}`
        );

        return {
            nome,
            arabe,
            lon,
            posicao: pos.formatado,
            signo: pos.signo,
            casa,
            dispositor: dispNome,
            dispositorCasa: dispP?.house || 1,
            dispositorDignidade: digDisp,
            formula,
            uso,
            regenteVeLote,
            loteVeAsc,
            leituraPersonalizada
        };
    };

    const lotes = [
        makeLot("Casamento (Árabe)", "Sahm al-Tazwīj", casArabeLon, "ASC + DSC − Vênus (sem inversão)", "União formal, compromisso estável e pacto conjugal."),
        makeLot("Casamento (Valens)", "Sahm al-Tazwīj (Wālīs)", casValensLon, isDiurnal ? "ASC + Júpiter − Vênus (Diurno)" : "ASC + Vênus − Júpiter (Noturno)", "Harmonia conjugal, suporte mútuo e benesses da parceria."),
        makeLot(
            isFem ? "Casamento (Mulheres · Hermes)" : "Casamento (Homens · Hermes)",
            isFem ? "Sahm al-Tazwīj li-l-Nisāʾ" : "Sahm al-Tazwīj li-l-Rijāl",
            casSexoLon,
            isFem ? "ASC + Saturno − Vênus" : "ASC + Vênus − Sol",
            "Indicador estrutural clássico de matrimônio e durabilidade do vínculo."
        ),
        makeLot("Eros (Desejo & Atração)", "Sahm al-ʿIshq", erosLon, isDiurnal ? "ASC + Vênus − Espírito (Diurno)" : "ASC + Espírito − Vênus (Noturno)", "Atração mútua, química afetiva, escolhas do coração e base da Liberação de Eros."),
        makeLot("Amor e Prazer (Abū Maʿshar)", "Sahm al-Maḥabba wa-l-Ladhdha", amorPrazerLon, isDiurnal ? "ASC + Espírito − Fortuna (Diurno)" : "ASC + Fortuna − Espírito (Noturno)", "Romance, namoro, encantamento e prazer na convivência a dois."),
        makeLot("União / Encontro (Abū Maʿshar)", "Sahm al-Ijtimāʿ", uniaoLon, isDiurnal ? "ASC + Saturno − Vênus (Diurno)" : "ASC + Vênus − Saturno (Noturno)", "O ato de se unir, o primeiro encontro marcante e o início de um laço sério.")
    ];

    const lordOfUnion = calcLordOfUnion(calculo, mapa, erosLon, casArabeLon);
    const ressonancias = calcPartnershipResonances(calculo, mapa, lotes);
    const perfisParceria = detectPartnershipArchetypes(calculo, mapa, lordOfUnion);
    const tripCasamento = calcHouseTriplicityTrajectory(calculo, 7, "Casamento e Parcerias");
    const tripRomance = calcHouseTriplicityTrajectory(calculo, 5, "Romance e Afetos");
    const zrEros = calcErosZodiacalReleasing(calculo, mapa, refDate, erosLon);

    // Radar Afetivo de 12 Meses (Varredura Diária — dia 1 ao fim do mês)
    const [bY = 1995, bM = 1, bD = 1] = String(mapa.dataNascimento || "1995-01-01").split("-").map(Number);
    const baseY = refDate.getUTCFullYear();
    const baseM = refDate.getUTCMonth();

    const todosDispositoresLotes = [...new Set(lotes.map((l) => l.dispositor))];
    const dispParceriaSet = new Set(lotes.slice(0, 3).map((l) => l.dispositor));
    const dispRomanceSet = new Set(lotes.slice(3).map((l) => l.dispositor));

    const pontosParceria = [
        { nome: "Descendente (DSC)", lon: dscLon, cat: "parceria" },
        { nome: `Regente C7 (${reg7Nome})`, lon: reg7P.lon, cat: "parceria" },
        ...(lordOfUnion.principal.planeta !== reg7Nome ? [{ nome: `Senhor da União (${lordOfUnion.principal.planeta})`, lon: calculo.planetas[lordOfUnion.principal.planeta].lon, cat: "parceria" }] : []),
        { nome: "Lote do Casamento (Árabe)", lon: casArabeLon, cat: "parceria", onlyConj: true, dispositor: lotes[0].dispositor },
        { nome: "Lote do Casamento (Valens)", lon: casValensLon, cat: "parceria", onlyConj: true, dispositor: lotes[1].dispositor },
        { nome: `Lote ${lotes[2].nome}`, lon: casSexoLon, cat: "parceria", onlyConj: true, dispositor: lotes[2].dispositor }
    ];
    const pontosRomance = [
        { nome: "Vênus natal", lon: venus.lon, cat: "romance" },
        ...(reg5Nome !== "Vênus" && reg5Nome !== reg7Nome ? [{ nome: `Regente C5 (${reg5Nome})`, lon: reg5P.lon, cat: "romance" }] : []),
        { nome: "Lote de Eros", lon: erosLon, cat: "romance", onlyConj: true, dispositor: lotes[3].dispositor },
        { nome: "Lote do Amor e Prazer", lon: amorPrazerLon, cat: "romance", onlyConj: true, dispositor: lotes[4].dispositor },
        { nome: "Lote da União / Encontro", lon: uniaoLon, cat: "romance", onlyConj: true, dispositor: lotes[5].dispositor }
    ];
    const todosAlvos = [...pontosParceria, ...pontosRomance];
    // Estrelas fixas em trânsito são ativadas exclusivamente por conjunção corporal (≤ 1°)
    // e apenas quando a estrela já estiver conjunta a um planeta ou ângulo natal
    const estrelasAtivas = (ressonancias?.estrelasPartis || []).filter(
        (st) => st.alvoTipo === "planeta" || st.alvoTipo === "angulo"
    );
    for (const st of estrelasAtivas) {
        let attached = false;
        for (const pt of todosAlvos) {
            if (!pt.onlyConj && angularDiff(pt.lon, st.alvoLon ?? st.lon) <= 0.25) {
                if (!pt.estrelasConjugais) pt.estrelasConjugais = [];
                if (!pt.estrelasConjugais.some((x) => x.estrela === st.estrela)) {
                    pt.estrelasConjugais.push(st);
                }
                attached = true;
            }
        }
        if (!attached) {
            todosAlvos.push({
                nome: `${st.alvo} (★ ${st.estrela})`,
                lon: st.lon,
                cat: st.categoria === "harmonia" ? "romance" : "parceria",
                onlyConj: true,
                maxOrbCustom: 1.0,
                estrelasConjugais: [st]
            });
        }
    }
    const bodyMap = { Sol: "Sun", Mercúrio: "Mercury", Vênus: "Venus", Marte: "Mars", Júpiter: "Jupiter", Saturno: "Saturn" };

    const radar12Meses = [];
    for (let mOff = 0; mOff < 12; mOff++) {
        const dtFirst = new Date(Date.UTC(baseY, baseM + mOff, 1, 12, 0, 0));
        const y = dtFirst.getUTCFullYear();
        const m = dtFirst.getUTCMonth();
        const daysInMonth = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();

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

        let scoreParceria = 18;
        let scoreRomance = 18;
        const destaques = [];

        if ([7, 1, 4, 11].includes(profAnualCasa)) scoreParceria += 14;
        if ([5, 7, 11].includes(profAnualCasa)) scoreRomance += 14;
        if ([7, 4, 1].includes(profMensalCasa)) { scoreParceria += 18; destaques.push(`Profecção Mensal na Casa ${profMensalCasa}`); }
        if ([5, 11].includes(profMensalCasa)) { scoreRomance += 18; destaques.push(`Profecção Mensal na Casa ${profMensalCasa}`); }
        if (regMensal === reg7Nome || regMensal === lordOfUnion.principal.planeta) { scoreParceria += 10; destaques.push(`${regMensal} rege o mês`); }
        else if (dispParceriaSet.has(regMensal)) { scoreParceria += 8; destaques.push(`${regMensal} (Dispositor de Lote) rege o mês`); }
        if (regMensal === "Vênus" || regMensal === reg5Nome) { scoreRomance += 10; destaques.push(`${regMensal} favorece encontros no mês`); }
        else if (dispRomanceSet.has(regMensal)) { scoreRomance += 8; destaques.push(`${regMensal} (Dispositor de Lote) ativa romance no mês`); }

        const hitsMap = new Map();
        const transitNames = [...new Set(["Júpiter", "Vênus", "Sol", "Mercúrio", "Marte", senhorAno, ...todosDispositoresLotes])];
        const bodies = transitNames.filter((n) => bodyMap[n]).map((n) => [n, bodyMap[n]]);

        for (let day = 1; day <= daysInMonth; day += 1) {
            const tm = Astronomy.MakeTime(new Date(Date.UTC(y, m, day, 12, 0, 0)));
            for (const [pNome, body] of bodies) {
                const tLon = getPlanetLon(body, tm);
                for (const pt of todosAlvos) {
                    const diff = angularDiff(tLon, pt.lon);
                    const allowed = pt.onlyConj ? [0] : [0, 60, 120];
                    const isDispProprioLote = Boolean(pt.dispositor && pt.dispositor === pNome);
                    for (const deg of allowed) {
                        const maxOrb = pt.maxOrbCustom ?? (isDispProprioLote && deg === 0 ? 3.0 : 1.2);
                        const err = Math.abs(diff - deg);
                        if (err <= maxOrb) {
                            const aspNome = deg === 0 ? "Conjunção" : deg === 60 ? "Sextil" : "Trígono";
                            const k = `${pNome}_${aspNome}_${pt.nome}`;
                            const prev = hitsMap.get(k);
                            if (!prev || err < prev.orb) {
                                const isSenhor = pNome === senhorAno;
                                // Regra estrita: estrela fixa só ativa em conjunção corporal (deg === 0) com orbe ≤ 1° à própria estrela
                                const estrelasHit = (deg === 0 && Array.isArray(pt.estrelasConjugais))
                                    ? pt.estrelasConjugais.filter((st) => angularDiff(tLon, st.lon) <= 1.0)
                                    : [];
                                const temEstrelaConjugal = estrelasHit.length > 0;
                                const isForte = deg === 0 || isSenhor || isDispProprioLote || temEstrelaConjugal || ((pNome === "Vênus" || pNome === "Júpiter") && err <= 0.6) || err <= 0.35;
                                const pesoGatilho = (deg === 0 ? 4 : deg === 120 ? 2 : 1) + (isSenhor ? 3 : 0) + (isDispProprioLote ? 3 : 0) + (temEstrelaConjugal ? 2 : 0) + ((pNome === "Vênus" || pNome === "Júpiter") ? 2 : 0) + (err <= 0.4 ? 2 : 0);
                                hitsMap.set(k, {
                                    dia: day,
                                    dataBR: `${String(day).padStart(2, "0")}/${String(m + 1).padStart(2, "0")}/${y}`,
                                    transito: pNome,
                                    aspecto: aspNome,
                                    alvo: pt.nome,
                                    cat: pt.cat,
                                    orb: Number(err.toFixed(2)),
                                    isSenhorAno: isSenhor,
                                    isDispositorLote: isDispProprioLote,
                                    estrelasConjugais: estrelasHit.map((st) => ({
                                        estrela: st.estrela,
                                        arabe: st.arabe,
                                        categoria: st.categoria,
                                        natureza: st.natureza
                                    })),
                                    isForte,
                                    pesoGatilho,
                                    interpretacao: describePartnershipTransitMeaning(pNome, aspNome, pt, isDispProprioLote, isSenhor, estrelasHit)
                                });
                            }
                        }
                    }
                }
            }
        }

        const gatilhos = [...hitsMap.values()].sort((a, b) => a.dia - b.dia);
        let trPar = 0, trRom = 0;
        for (const g of gatilhos) {
            const pts = g.aspecto === "Conjunção" ? 12 : 6;
            if (g.cat === "parceria") trPar += pts;
            else trRom += pts;
        }

        scoreParceria = Math.min(100, scoreParceria + Math.min(44, trPar));
        scoreRomance = Math.min(100, scoreRomance + Math.min(44, trRom));
        const indiceGeral = Math.round((scoreParceria + scoreRomance) / 2);

        radar12Meses.push({
            chave: `${y}-${String(m + 1).padStart(2, "0")}`,
            rotuloCurto: `${MESES_SHORT[m]}/${String(y).slice(2)}`,
            rotuloCompleto: `${MESES_FULL[m]} de ${y}`,
            profMensalCasa,
            regMensal,
            senhorAno,
            scoreParceria,
            scoreRomance,
            indiceGeral,
            destaques: [...new Set(destaques)],
            gatilhos
        });
    }

    const topMeses = [...radar12Meses].sort((a, b) => b.indiceGeral - a.indiceGeral).slice(0, 3);
    const sinteseExecutiva = sanitizeTextSafe(
        `No eixo de parcerias de ${mapa.nome}, o Senhor da União é ${lordOfUnion.principal.planeta} (${lordOfUnion.principal.posicao}, Casa ${lordOfUnion.principal.casa}), sustentado pelo Descendente em ${SIGNS[c7SignIdx].nome} (regido por ${reg7Nome} na Casa ${reg7P.house}) e por Vênus em ${venus.signo} (Casa ${venus.house}). Na Liberação Zodiacal de Eros, o ciclo atual corre em ${zrEros.l1Ativo?.signo}/${zrEros.l2Ativo?.signo}${zrEros.l2Ativo?.isPicoMaximo ? " (★ Pico Máximo Afetivo)" : zrEros.l2Ativo?.isPico ? " (★ Período de Pico)" : ""}. Os meses de maior abertura para encontros, aproximações e acordos afetivos nos próximos 12 meses são ${topMeses.map((m) => `${m.rotuloCompleto} (${m.indiceGeral}%)`).join(", ")}.`
    );

    const linhaTempoAnual = buildLifetimePartnershipTimeline(calculo, mapa, zrEros, lordOfUnion, lotes, tripCasamento, tripRomance);

    const EXALT_BY_SIGN_IDX = {
        0: "Sol", 1: "Lua", 3: "Júpiter", 5: "Mercúrio",
        6: "Saturno", 9: "Marte", 11: "Vênus"
    };
    const buildSigInfo = (p) => ({
        planeta: p.nome,
        signo: p.signo,
        signIndex: p.signIndex,
        posicao: p.formatado,
        casa: p.house,
        casaAlcabitius: p.houseAlcabitius || p.house,
        dignidades: (p.dignidades || []).join(", ") || "Peregrino",
        condicaoResumo: getPlanetConditionLabel(p, isDiurnal),
        temaCasa: HOUSE_PARTNERSHIP_MEANING[p.house]
    });

    const ascSignObj = SIGNS[ascSignIdx];
    const regAscP = calculo.planetas[ascSignObj.regente];
    const significadoresNaturais = {
        asc: {
            signo: ascSignObj.nome,
            posicao: decomposeLon(ascLon).formatado,
            regente: ascSignObj.regente,
            regenteCasa: regAscP?.house || 1,
            regentePosicao: regAscP?.formatado || "—",
            regenteCondicao: getPlanetConditionLabel(regAscP, isDiurnal)
        },
        sol: buildSigInfo(calculo.planetas.Sol),
        lua: buildSigInfo(calculo.planetas.Lua),
        venus: buildSigInfo(calculo.planetas.Vênus),
        marte: buildSigInfo(calculo.planetas.Marte),
        mercurio: buildSigInfo(calculo.planetas.Mercúrio),
        jupiter: buildSigInfo(calculo.planetas.Júpiter)
    };

    // Recepções natais internas entre os significadores do Perfil de Parcerias (Domicílio e Exaltação)
    const recepcoesPerfil = [];
    const poolNatal = [...new Set(["Sol", "Lua", "Vênus", "Marte", "Mercúrio", "Júpiter", ascSignObj.regente, reg7Nome])]
        .map((n) => calculo.planetas[n])
        .filter(Boolean);
    for (let i = 0; i < poolNatal.length; i++) {
        for (let j = i + 1; j < poolNatal.length; j++) {
            const p1 = poolNatal[i];
            const p2 = poolNatal[j];
            const p1InP2Dom = SIGNS[p1.signIndex].regente === p2.nome;
            const p2InP1Dom = SIGNS[p2.signIndex].regente === p1.nome;
            const p1InP2Ex = EXALT_BY_SIGN_IDX[p1.signIndex] === p2.nome;
            const p2InP1Ex = EXALT_BY_SIGN_IDX[p2.signIndex] === p1.nome;
            const dist = getSignDistance(p1.signIndex, p2.signIndex);
            const aspectado = [0, 2, 3, 4, 6].includes(dist);

            if (p1InP2Dom && p2InP1Dom) {
                recepcoesPerfil.push(sanitizeTextSafe(`Recepção Mútua por Domicílio entre ${p1.nome} (C.${p1.house}) e ${p2.nome} (C.${p2.house}).`));
            } else if ((p1InP2Dom || p1InP2Ex) && (p2InP1Dom || p2InP1Ex)) {
                recepcoesPerfil.push(sanitizeTextSafe(`Recepção Mútua (Domicílio/Exaltação) entre ${p1.nome} (C.${p1.house}) e ${p2.nome} (C.${p2.house}).`));
            } else if (aspectado && p1InP2Dom) {
                recepcoesPerfil.push(sanitizeTextSafe(`${p2.nome} (C.${p2.house}) recebe ${p1.nome} (C.${p1.house}) por Domicílio com testemunho.`));
            } else if (aspectado && p2InP1Dom) {
                recepcoesPerfil.push(sanitizeTextSafe(`${p1.nome} (C.${p1.house}) recebe ${p2.nome} (C.${p2.house}) por Domicílio com testemunho.`));
            }
        }
    }
    significadoresNaturais.recepcoesNatal = recepcoesPerfil.slice(0, 6);

    return {
        mapa: { id: mapa.id, nome: mapa.nome, seita: calculo.seita, sexo: mapa.sexo || "masculino" },
        sinteseExecutiva,
        significadoresNaturais,
        lordOfUnion,
        ressonancias,
        perfisParceria,
        triplicidadeCasamento: tripCasamento,
        triplicidadeRomance: tripRomance,
        lotes,
        zrEros,
        radar12Meses,
        linhaTempoAnual
    };
}


/* ==========================================================================
   8. COMPARATIVO DE PARCERIAS ENTRE DOIS MAPAS (A × B)
   ========================================================================== */
function checkPairAspectClassical(lonA, lonB, maxOrb = 5.0) {
    const signA = Math.floor(norm360(lonA) / 30);
    const signB = Math.floor(norm360(lonB) / 30);
    const signDist = getSignDistance(signA, signB);
    const diff = angularDiff(lonA, lonB);
    const defs = [
        { deg: 0, sDist: 0, nome: "Conjunção", glyph: "☌", tom: "harm" },
        { deg: 60, sDist: 2, nome: "Sextil", glyph: "⚹", tom: "harm" },
        { deg: 90, sDist: 3, nome: "Quadratura", glyph: "□", tom: "tenso" },
        { deg: 120, sDist: 4, nome: "Trígono", glyph: "△", tom: "harm" },
        { deg: 180, sDist: 6, nome: "Oposição", glyph: "☍", tom: "tenso" }
    ];
    for (const d of defs) {
        if (signDist === d.sDist) {
            const orb = Math.abs(diff - d.deg);
            if (orb <= maxOrb) {
                return { ...d, orb: Number(orb.toFixed(2)), partil: orb <= 1.0 };
            }
        }
    }
    return null;
}

function comparePartnerships(calcA, mapaA, calcB, mapaB, refDate = new Date()) {
    const dadosA = calculatePartnerships(calcA, mapaA, refDate);
    const dadosB = calculatePartnerships(calcB, mapaB, refDate);

    const nomeA = mapaA?.nome || "Mapa A";
    const nomeB = mapaB?.nome || "Mapa B";
    const tempA = calcA.temperamento?.principal || calcA.temperamentoInfo?.principal || "Equilibrado";
    const tempB = calcB.temperamento?.principal || calcB.temperamentoInfo?.principal || "Equilibrado";

    const luA = dadosA.lordOfUnion.principal.planeta;
    const luB = dadosB.lordOfUnion.principal.planeta;
    const reg7A = dadosA.lordOfUnion.descendente.regente.planeta;
    const reg7B = dadosB.lordOfUnion.descendente.regente.planeta;

    const EXALT_BY_SIGN_CMP = {
        0: "Sol", 1: "Lua", 3: "Júpiter", 5: "Mercúrio",
        6: "Saturno", 9: "Marte", 11: "Vênus"
    };
    const regAscA = SIGNS[calcA.angulos.asc.signIndex].regente;
    const regAscB = SIGNS[calcB.angulos.asc.signIndex].regente;

    const getPointObj = (calc, key) => {
        if (key === "ASC") {
            const lon = norm360(calc.angulos.asc.lon);
            return { nome: "Ascendente", lon, formatado: decomposeLon(lon).formatado, signIndex: calc.angulos.asc.signIndex, isAngle: true };
        }
        if (key === "DSC") {
            const lon = norm360(calc.angulos.dsc?.lon ?? (calc.angulos.asc.lon + 180));
            const sIdx = Math.floor(lon / 30);
            return { nome: "Descendente", lon, formatado: decomposeLon(lon).formatado, signIndex: sIdx, isAngle: true };
        }
        return calc.planetas[key] || null;
    };

    // 1. Contatos Estruturais Diretos entre Eixos de Parceria (A × B) — incluindo ASC, Sol, Lua, Vênus, Marte, Mercúrio e Júpiter
    const contatosEixo = [];
    const pairsCheck = [
        { pA: "ASC", labelA: `Ascendente de ${nomeA}`, pB: "ASC", labelB: `Ascendente de ${nomeB}`, orb: 5.5, peso: 15, desc: "alinha postura pessoal, presença física e ritmo imediato de convivência" },
        { pA: regAscA, labelA: `Regente do ASC de ${nomeA} (${regAscA})`, pB: regAscB, labelB: `Regente do ASC de ${nomeB} (${regAscB})`, orb: 6.0, peso: 14, desc: "conecta os dois regentes dos Ascendentes, facilitando direção de vida comum" },
        { pA: luA, labelA: `Senhor da União de ${nomeA} (${luA})`, pB: luB, labelB: `Senhor da União de ${nomeB} (${luB})`, orb: 6.5, peso: 16, desc: "alinha diretamente o modo como ambos conduzem vínculos e expectativas de parceria" },
        { pA: reg7A, labelA: `Regente C7 de ${nomeA} (${reg7A})`, pB: reg7B, labelB: `Regente C7 de ${nomeB} (${reg7B})`, orb: 6.0, peso: 14, desc: "conecta os dois regentes de casamento e compromisso formal" },
        { pA: "Sol", labelA: `Sol de ${nomeA}`, pB: "Lua", labelB: `Lua de ${nomeB}`, orb: 8.5, peso: 15, desc: "gera sintonia clássica de propósitos e convivência cotidiana (Ptolomeu IV.5)" },
        { pA: "Lua", labelA: `Lua de ${nomeA}`, pB: "Sol", labelB: `Sol de ${nomeB}`, orb: 8.5, peso: 15, desc: "sustenta acolhimento emocional recíproco e acordo de vontades" },
        { pA: "Sol", labelA: `Sol de ${nomeA}`, pB: "Sol", labelB: `Sol de ${nomeB}`, orb: 7.0, peso: 11, desc: "alinha valores centrais, senso de honra e visão de futuro do casal" },
        { pA: "Lua", labelA: `Lua de ${nomeA}`, pB: "Lua", labelB: `Lua de ${nomeB}`, orb: 7.5, peso: 14, desc: "alinha o ritmo emocional cotidiano, os hábitos domésticos e a sensação de segurança a dois" },
        { pA: "Vênus", labelA: `Vênus de ${nomeA}`, pB: "Vênus", labelB: `Vênus de ${nomeB}`, orb: 6.0, peso: 12, desc: "harmoniza a linguagem afetiva, o bom gosto e o estilo de concórdia do casal" },
        { pA: "Vênus", labelA: `Vênus de ${nomeA}`, pB: "Lua", labelB: `Lua de ${nomeB}`, orb: 7.0, peso: 13, desc: "une encanto afetivo e acolhimento diário, trazendo doçura e conforto na convivência" },
        { pA: "Lua", labelA: `Lua de ${nomeA}`, pB: "Vênus", labelB: `Vênus de ${nomeB}`, orb: 7.0, peso: 13, desc: "gera receptividade emocional espontânea, cuidado mútuo e simpatia natural" },
        { pA: "Sol", labelA: `Sol de ${nomeA}`, pB: "Vênus", labelB: `Vênus de ${nomeB}`, orb: 6.5, peso: 12, desc: "desperta admiração mútua, calor humano e valorização sincera" },
        { pA: "Vênus", labelA: `Vênus de ${nomeA}`, pB: "Sol", labelB: `Sol de ${nomeB}`, orb: 6.5, peso: 12, desc: "traz encanto recíproco, lealdade e brilho compartilhado" },
        { pA: "Vênus", labelA: `Vênus de ${nomeA}`, pB: "Marte", labelB: `Marte de ${nomeB}`, orb: 6.0, peso: 12, desc: "ativa forte magnetismo, desejo e química afetiva mútua" },
        { pA: "Marte", labelA: `Marte de ${nomeA}`, pB: "Vênus", labelB: `Vênus de ${nomeB}`, orb: 6.0, peso: 12, desc: "acende iniciativa romântica, atração e dinamismo na conquista" },
        { pA: "Júpiter", labelA: `Júpiter de ${nomeA}`, pB: "Vênus", labelB: `Vênus de ${nomeB}`, orb: 6.0, peso: 13, desc: "projeta proteção, generosidade, otimismo e bênçãos sobre a vida a dois" },
        { pA: "Vênus", labelA: `Vênus de ${nomeA}`, pB: "Júpiter", labelB: `Júpiter de ${nomeB}`, orb: 6.0, peso: 13, desc: "amplia harmonia, crescimento conjunto e prosperidade no vínculo" },
        { pA: "Júpiter", labelA: `Júpiter de ${nomeA}`, pB: "Sol", labelB: `Sol de ${nomeB}`, orb: 6.5, peso: 11, desc: "estimula confiança ética, apoio mútuo e projetos de longo alcance" },
        { pA: "Sol", labelA: `Sol de ${nomeA}`, pB: "Júpiter", labelB: `Júpiter de ${nomeB}`, orb: 6.5, peso: 11, desc: "fortalece respeito recíproco, entusiasmo e horizonte compartilhado" },
        { pA: "Júpiter", labelA: `Júpiter de ${nomeA}`, pB: "Lua", labelB: `Lua de ${nomeB}`, orb: 6.5, peso: 12, desc: "protege a rotina emocional, o lar e o bem-estar cotidiano do casal" },
        { pA: "Lua", labelA: `Lua de ${nomeA}`, pB: "Júpiter", labelB: `Júpiter de ${nomeB}`, orb: 6.5, peso: 12, desc: "cultiva acolhimento generoso, otimismo e amparo afetivo" },
        { pA: "Mercúrio", labelA: `Mercúrio de ${nomeA}`, pB: "Mercúrio", labelB: `Mercúrio de ${nomeB}`, orb: 5.5, peso: 11, desc: "favorece clareza no diálogo, afinidade mental e acordos práticos objetivos" },
        { pA: "Mercúrio", labelA: `Mercúrio de ${nomeA}`, pB: "Vênus", labelB: `Vênus de ${nomeB}`, orb: 5.5, peso: 10, desc: "torna a conversa afetuosa, diplomática e estimulante" },
        { pA: "Vênus", labelA: `Vênus de ${nomeA}`, pB: "Mercúrio", labelB: `Mercúrio de ${nomeB}`, orb: 5.5, peso: 10, desc: "aproxima o casal pela gentileza verbal e troca de interesses" },
        { pA: "Mercúrio", labelA: `Mercúrio de ${nomeA}`, pB: "Lua", labelB: `Lua de ${nomeB}`, orb: 6.0, peso: 10, desc: "facilita expressar sentimentos com clareza e compreender o ritmo emocional do outro" },
        { pA: "Lua", labelA: `Lua de ${nomeA}`, pB: "Mercúrio", labelB: `Mercúrio de ${nomeB}`, orb: 6.0, peso: 10, desc: "conecta sensibilidade emocional e escuta lúcida no dia a dia" },
        { pA: "Marte", labelA: `Marte de ${nomeA}`, pB: "Marte", labelB: `Marte de ${nomeB}`, orb: 5.0, peso: 9, desc: "combina ritmo de iniciativa e vigor executivo; em tensão pede calma para evitar disputas" },
        { pA: "ASC", labelA: `Ascendente de ${nomeA}`, pB: "Vênus", labelB: `Vênus de ${nomeB}`, orb: 5.0, peso: 13, desc: "desperta simpatia imediata, encanto presencial e boa receptividade" },
        { pA: "Vênus", labelA: `Vênus de ${nomeA}`, pB: "ASC", labelB: `Ascendente de ${nomeB}`, orb: 5.0, peso: 13, desc: "cria atração estética espontânea e cortesia natural no encontro" },
        { pA: "ASC", labelA: `Ascendente de ${nomeA}`, pB: "Júpiter", labelB: `Júpiter de ${nomeB}`, orb: 5.0, peso: 12, desc: "traz sensação imediata de proteção, confiança e abertura de caminhos" },
        { pA: "Júpiter", labelA: `Júpiter de ${nomeA}`, pB: "ASC", labelB: `Ascendente de ${nomeB}`, orb: 5.0, peso: 12, desc: "eleva a boa vontade, o apoio mútuo e a credibilidade da parceria" },
        { pA: "ASC", labelA: `Ascendente de ${nomeA}`, pB: "Sol", labelB: `Sol de ${nomeB}`, orb: 5.0, peso: 12, desc: "ilumina a identidade mútua e traz reconhecimento direto" },
        { pA: "Sol", labelA: `Sol de ${nomeA}`, pB: "ASC", labelB: `Ascendente de ${nomeB}`, orb: 5.0, peso: 12, desc: "gera admiração recíproca e clareza de propósito no encontro" },
        { pA: "ASC", labelA: `Ascendente de ${nomeA}`, pB: "Lua", labelB: `Lua de ${nomeB}`, orb: 5.0, peso: 12, desc: "promove familiaridade espontânea e conforto imediato na presença um do outro" },
        { pA: "Lua", labelA: `Lua de ${nomeA}`, pB: "ASC", labelB: `Ascendente de ${nomeB}`, orb: 5.0, peso: 12, desc: "fortalece acolhimento instintivo e sintonia no cotidiano" }
    ];

    const seenPairKeys = new Set();
    let scoreEixo = tempA === tempB ? 22 : 12;
    for (const item of pairsCheck) {
        const key = `${item.pA}_${item.pB}`;
        if (seenPairKeys.has(key)) continue;
        const plA = getPointObj(calcA, item.pA);
        const plB = getPointObj(calcB, item.pB);
        if (!plA || !plB) continue;
        const asp = checkPairAspectClassical(plA.lon, plB.lon, item.orb);
        if (asp) {
            seenPairKeys.add(key);
            const pts = asp.tom === "harm" ? item.peso : Math.round(item.peso * 0.55);
            scoreEixo += pts;
            contatosEixo.push({
                titulo: `${item.labelA} ${asp.glyph} ${item.labelB}`,
                aspecto: asp.nome,
                glyph: asp.glyph,
                tom: asp.tom,
                orb: asp.orb,
                partil: asp.partil,
                leitura: sanitizeTextSafe(
                    `${item.labelA} (${plA.formatado}) forma ${asp.nome.toLowerCase()} com ${item.labelB} (${plB.formatado}, orbe ${asp.orb}°${asp.partil ? " · Partil" : ""}): ${item.desc}.`
                )
            });
        }
    }
    contatosEixo.sort((a, b) => a.orb - b.orb);

    // 1b. Recepções Cruzadas (al-Qabūl · A × B) entre os significadores do Perfil de Parcerias
    const recepcoesCruzadas = [];
    const sigNamesCross = [...new Set(["Sol", "Lua", "Vênus", "Marte", "Mercúrio", "Júpiter", regAscA, reg7A, regAscB, reg7B])];
    const seenRecKeys = new Set();
    for (const nA of sigNamesCross) {
        const pA = calcA.planetas[nA];
        if (!pA) continue;
        for (const nB of sigNamesCross) {
            const pB = calcB.planetas[nB];
            if (!pB || nA === nB) continue;
            const recKey = [nA, nB].sort().join("_");
            const aInBDom = SIGNS[pA.signIndex].regente === nB;
            const bInADom = SIGNS[pB.signIndex].regente === nA;
            const aInBEx = EXALT_BY_SIGN_CMP[pA.signIndex] === nB;
            const bInAEx = EXALT_BY_SIGN_CMP[pB.signIndex] === nA;
            const dist = getSignDistance(pA.signIndex, pB.signIndex);
            const aspectado = [0, 2, 3, 4, 6].includes(dist);

            if (aInBDom && bInADom && !seenRecKeys.has(`m_${recKey}`)) {
                seenRecKeys.add(`m_${recKey}`);
                scoreEixo += 14;
                recepcoesCruzadas.push({
                    tipo: "Recepção Mútua por Domicílio",
                    mutua: true,
                    leitura: sanitizeTextSafe(
                        `Recepção Mútua por Domicílio entre ${nA} de ${nomeA} (${pA.formatado}) e ${nB} de ${nomeB} (${pB.formatado}): ambos se hospedam mutuamente, criando alto grau de cooperação, perdão e suporte recíproco.`
                    )
                });
            } else if ((aInBDom || aInBEx) && (bInADom || bInAEx) && !seenRecKeys.has(`mx_${recKey}`)) {
                seenRecKeys.add(`mx_${recKey}`);
                scoreEixo += 10;
                recepcoesCruzadas.push({
                    tipo: "Recepção Mútua (Domicílio/Exaltação)",
                    mutua: true,
                    leitura: sanitizeTextSafe(
                        `Recepção Mútua entre ${nA} de ${nomeA} (${pA.formatado}) e ${nB} de ${nomeB} (${pB.formatado}): dignidades cruzadas favorecem admiração mútua e disposição para conciliar diferenças.`
                    )
                });
            } else if (aspectado && aInBDom && !seenRecKeys.has(`u_${nA}_${nB}`)) {
                seenRecKeys.add(`u_${nA}_${nB}`);
                scoreEixo += 5;
                recepcoesCruzadas.push({
                    tipo: "Recepção por Domicílio",
                    mutua: false,
                    leitura: sanitizeTextSafe(
                        `${nB} de ${nomeB} acolhe ${nA} de ${nomeA} em seu domicílio (${pA.signo}) com aspecto por signo inteiro, facilitando entendimento mesmo diante de ajustes.`
                    )
                });
            } else if (aspectado && bInADom && !seenRecKeys.has(`u_${nB}_${nA}`)) {
                seenRecKeys.add(`u_${nB}_${nA}`);
                scoreEixo += 5;
                recepcoesCruzadas.push({
                    tipo: "Recepção por Domicílio",
                    mutua: false,
                    leitura: sanitizeTextSafe(
                        `${nA} de ${nomeA} acolhe ${nB} de ${nomeB} em seu domicílio (${pB.signo}) com aspecto por signo inteiro, suavizando atritos e fortalecendo aliança.`
                    )
                });
            }
        }
    }
    recepcoesCruzadas.sort((a, b) => Number(b.mutua) - Number(a.mutua));

    // 1c. Eixo 1–7 — Conexão de Eixo Identidade–Parceria (ASC/DSC por Signo Inteiro)
    //     e 1d. Ângulo × Planeta — Conjunção Exata Ângulo–Planeta ASC/DSC (orbe corporal ≤ 3°)
    const ascLonA = norm360(calcA.angulos.asc.lon);
    const dscLonA = norm360(calcA.angulos.dsc?.lon ?? (ascLonA + 180));
    const ascSignIdxA = Math.floor(ascLonA / 30);
    const dscSignIdxA = Math.floor(dscLonA / 30);

    const ascLonB = norm360(calcB.angulos.asc.lon);
    const dscLonB = norm360(calcB.angulos.dsc?.lon ?? (ascLonB + 180));
    const ascSignIdxB = Math.floor(ascLonB / 30);
    const dscSignIdxB = Math.floor(dscLonB / 30);

    const sobreposicaoAngulos = ascSignIdxA === ascSignIdxB
        ? {
            tipo: "Mesmo Eixo ASC–DSC",
            leitura: sanitizeTextSafe(
                `${nomeA} e ${nomeB} compartilham o mesmo eixo de signos no horizonte (${SIGNS[ascSignIdxA].nome} no Ascendente e ${SIGNS[dscSignIdxA].nome} no Descendente), criando identificação direta de postura e modelo de parceria.`
            )
        }
        : ascSignIdxA === dscSignIdxB
            ? {
                tipo: "Inversão Direta do Eixo 1–7",
                leitura: sanitizeTextSafe(
                    `Inversão clássica do Eixo 1–7: o Ascendente de ${nomeA} (${SIGNS[ascSignIdxA].nome}) coincide com o Descendente de ${nomeB}, e o Descendente de ${nomeA} (${SIGNS[dscSignIdxA].nome}) coincide com o Ascendente de ${nomeB}, espelhando identidade e ideal de parceria.`
                )
            }
            : null;

    const getRoleTags = (pName, regAscOwner, reg7Owner, luOwner, isFemOwner) => {
        const tags = [];
        if (pName === luOwner) tags.push("Senhor da União");
        if (pName === reg7Owner) tags.push("Regente C7");
        if (pName === regAscOwner) tags.push("Regente do ASC");
        if (pName === "Vênus" || (!isFemOwner && pName === "Lua") || (isFemOwner && (pName === "Sol" || pName === "Marte"))) {
            tags.push("Significador Afetivo");
        }
        if (["Sol", "Lua", "Mercúrio", "Vênus", "Marte"].includes(pName)) tags.push("Planeta Pessoal");
        else if (pName === "Júpiter") tags.push("Benéfico Maior");
        return [...new Set(tags)];
    };

    const PLANET_AXIS_EFFECT = {
        Sol: {
            ASC: "ilumina a presença, o senso de propósito e a vitalidade, despertando admiração espontânea",
            DSC: "encarna diretamente o ideal de parceiro visível, honra e lealdade nas alianças"
        },
        Lua: {
            ASC: "gera familiaridade imediata, acolhimento cotidiano e sintonia emocional instintiva",
            DSC: "favorece intimidade protetora, cuidado mútuo e conforto natural na convivência a dois"
        },
        Mercúrio: {
            ASC: "estimula curiosidade viva, diálogo franco e leveza na troca de ideias desde o primeiro contato",
            DSC: "sustenta a parceria pela conversa lúcida, acordos claros e afinidade intelectual"
        },
        Vênus: {
            ASC: "projeta encanto estético, simpatia imediata, cortesia e afeto espontâneo sobre a presença do outro",
            DSC: "atrai harmonia conjugal, reciprocidade afetiva e concórdia direta no eixo do casamento"
        },
        Marte: {
            ASC: "ativa magnetismo intenso, iniciativa direta e dinamismo, pedindo calma para evitar disputas",
            DSC: "traz paixão, firmeza e franqueza ao vínculo, demandando medida para equilibrar vontades"
        },
        Júpiter: {
            ASC: "amplia confiança, boa vontade, proteção e crescimento pessoal na convivência",
            DSC: "projeta generosidade, ética e estabilidade construtiva sobre o compromisso e o casamento"
        },
        Saturno: {
            ASC: "impõe seriedade, senso de dever e ritmo cauteloso, amadurecendo o vínculo com constância",
            DSC: "cobra compromisso sólido, responsabilidade e paciência estrutural nas parcerias de longo prazo"
        }
    };

    const isFemA = String(mapaA?.sexo || "").toLowerCase() === "feminino";
    const isFemB = String(mapaB?.sexo || "").toLowerCase() === "feminino";
    const classPlanetas = ["Sol", "Lua", "Mercúrio", "Vênus", "Marte", "Júpiter", "Saturno"];

    const eixoIdentidadeParceria = [];
    const anguloPlanetaExato = [];
    const seenExactKeys = new Set();

    const scanAxisAndAngle = (ownerName, calcOwner, regAscOwner, reg7Owner, luOwner, isFemOwner, targetName, targetAscLon, targetDscLon) => {
        const targetAngles = [
            { key: "ASC", nome: "Ascendente", lon: targetAscLon, signIdx: Math.floor(targetAscLon / 30), pos: decomposeLon(targetAscLon).formatado, casaLabel: "Casa 1 · Identidade" },
            { key: "DSC", nome: "Descendente", lon: targetDscLon, signIdx: Math.floor(targetDscLon / 30), pos: decomposeLon(targetDscLon).formatado, casaLabel: "Casa 7 · Parceria" }
        ];
        for (const pName of classPlanetas) {
            const pObj = calcOwner.planetas[pName];
            if (!pObj) continue;
            const roleTags = getRoleTags(pName, regAscOwner, reg7Owner, luOwner, isFemOwner);
            const ehSignif = roleTags.some((t) => ["Senhor da União", "Regente C7", "Regente do ASC", "Significador Afetivo"].includes(t));
            const ehPessoal = ["Sol", "Lua", "Mercúrio", "Vênus", "Marte"].includes(pName);
            const elegivelExato = ehPessoal || ehSignif || pName === "Júpiter";

            for (const ang of targetAngles) {
                const orb = Number(angularDiff(pObj.lon, ang.lon).toFixed(2));
                const mesmoSigno = pObj.signIndex === ang.signIdx;
                const efeitoTxt = PLANET_AXIS_EFFECT[pName]?.[ang.key] || "projeta influência marcante sobre este ângulo";
                const papelResumo = roleTags.slice(0, 2).join(" · ") || "Planeta Clássico";

                // 1c. Conexão de Eixo 1–7 por Signo Inteiro (ASC ou DSC)
                if (mesmoSigno) {
                    const isExactHere = elegivelExato && orb <= 3.0;
                    eixoIdentidadeParceria.push({
                        direcao: `${ownerName} → ${targetName}`,
                        origemNome: ownerName,
                        destinoNome: targetName,
                        planeta: pName,
                        planetaPos: pObj.formatado,
                        planetaSigno: pObj.signo,
                        planetaCasa: pObj.house,
                        angulo: ang.key,
                        anguloNome: ang.nome,
                        anguloSigno: SIGNS[ang.signIdx].nome,
                        anguloPos: ang.pos,
                        casaLabel: ang.casaLabel,
                        orbAoGrau: orb,
                        conjuncaoExata: isExactHere,
                        partil: isExactHere && orb <= 1.0,
                        ehPessoal,
                        ehSignificadorParceria: ehSignif,
                        papeis: roleTags,
                        papelResumo,
                        leitura: sanitizeTextSafe(
                            `${pName} de ${ownerName} (${pObj.formatado}, Casa ${pObj.house}${roleTags.length ? ` · ${papelResumo}` : ""}) ocupa o signo do ${ang.nome} de ${targetName} (${SIGNS[ang.signIdx].nome} · ${ang.casaLabel}): ${efeitoTxt}.${isExactHere ? ` Além do signo, está em conjunção corporal exata ao grau (orbe ${orb.toFixed(2)}°).` : ""}`
                        )
                    });
                }

                // 1d. Conjunção Exata Ângulo–Planeta ASC/DSC (orbe corporal ≤ 3,0°, inclusive entre signos limítrofes)
                if (elegivelExato && orb <= 3.0) {
                    const eKey = `${ownerName}_${pName}_${targetName}_${ang.key}`;
                    if (!seenExactKeys.has(eKey)) {
                        seenExactKeys.add(eKey);
                        const partil = orb <= 1.0;
                        const faixaOrbe = partil ? "Partil (≤ 1°)" : orb <= 2.0 ? "Exata (≤ 2°)" : "Estreita (≤ 3°)";
                        const peso = partil ? 14 : orb <= 2.0 ? 10 : 7;
                        anguloPlanetaExato.push({
                            direcao: `${ownerName} → ${targetName}`,
                            origemNome: ownerName,
                            destinoNome: targetName,
                            planeta: pName,
                            planetaPos: pObj.formatado,
                            angulo: ang.key,
                            anguloNome: ang.nome,
                            anguloPos: ang.pos,
                            casaLabel: ang.casaLabel,
                            orb,
                            partil,
                            faixaOrbe,
                            mesmoSigno,
                            papeis: roleTags,
                            papelResumo,
                            peso,
                            leitura: sanitizeTextSafe(
                                `${pName} de ${ownerName} (${pObj.formatado}${roleTags.length ? ` · ${papelResumo}` : ""}) pousa diretamente sobre o grau do ${ang.nome} de ${targetName} (${ang.pos}, orbe ${orb.toFixed(2)}° · ${faixaOrbe}${mesmoSigno ? "" : " · entre signos"}): contato angular de alto impacto (al-Awtād) que ${efeitoTxt}.`
                            )
                        });
                    }
                }
            }
        }
    };

    scanAxisAndAngle(nomeA, calcA, regAscA, reg7A, luA, isFemA, nomeB, ascLonB, dscLonB);
    scanAxisAndAngle(nomeB, calcB, regAscB, reg7B, luB, isFemB, nomeA, ascLonA, dscLonA);

    eixoIdentidadeParceria.sort((a, b) => Number(b.conjuncaoExata) - Number(a.conjuncaoExata) || Number(b.ehSignificadorParceria) - Number(a.ehSignificadorParceria) || a.orbAoGrau - b.orbAoGrau);
    anguloPlanetaExato.sort((a, b) => a.orb - b.orb);

    const scoreEixoRelacional = Math.min(100, scoreEixo);
    const scoreEixo17 = Math.min(
        100,
        (sobreposicaoAngulos ? 22 : 0) +
        eixoIdentidadeParceria.filter((x) => x.ehPessoal || x.ehSignificadorParceria).length * 14 +
        eixoIdentidadeParceria.filter((x) => !x.ehPessoal && !x.ehSignificadorParceria).length * 6 +
        anguloPlanetaExato.reduce((acc, x) => acc + x.peso * 2, 0)
    );

    // 2. Cruzamento dos 6 Lotes Relacionais (Planetas de B sobre Lotes de A e vice-versa, orbe <= 3.0°)
    const ativacoesLotes = [];
    const planetasChave = ["Sol", "Lua", "Vênus", "Júpiter"];
    const scanLots = (donoNome, lotesDono, outroNome, calcOutro, reg7Outro) => {
        const listaP = [...new Set([...planetasChave, reg7Outro])];
        for (const lot of (lotesDono || [])) {
            for (const pNome of listaP) {
                const pObj = calcOutro.planetas[pNome];
                if (!pObj) continue;
                const asp = checkPairAspectClassical(pObj.lon, lot.lon, 3.0);
                if (asp && asp.tom === "harm") {
                    ativacoesLotes.push({
                        direcao: `${outroNome} → ${donoNome}`,
                        planeta: pNome,
                        lote: lot.nome,
                        loteArabe: lot.arabe,
                        aspecto: asp.nome,
                        glyph: asp.glyph,
                        orb: asp.orb,
                        partil: asp.partil,
                        leitura: sanitizeTextSafe(
                            `${pNome} de ${outroNome} (${pObj.formatado}) faz ${asp.nome.toLowerCase()} (${asp.orb}°${asp.partil ? " · Partil" : ""}) ao Lote ${lot.nome} (${lot.arabe}) de ${donoNome} (${lot.posicao}, C.${lot.casa}), ativando diretamente a promessa natal desse lote no vínculo.`
                        )
                    });
                }
            }
        }
    };
    scanLots(nomeA, dadosA.lotes, nomeB, calcB, reg7B);
    scanLots(nomeB, dadosB.lotes, nomeA, calcA, reg7A);
    ativacoesLotes.sort((a, b) => a.orb - b.orb);

    // 3. Estrelas Fixas Conjugais em Sinergia (conjunção corporal <= 1.0° do outro mapa sobre estrela conjugal ativa)
    const sinergiaEstrelas = [];
    const checkStarCross = (donoNome, estrelasDono, outroNome, calcOutro) => {
        for (const st of (estrelasDono || [])) {
            const alvosOutro = [
                ...Object.values(calcOutro.planetas).map((p) => ({ nome: p.nome, lon: p.lon })),
                { nome: "Ascendente", lon: calcOutro.angulos.asc.lon },
                { nome: "Descendente", lon: norm360(calcOutro.angulos.dsc?.lon ?? (calcOutro.angulos.asc.lon + 180)) }
            ];
            for (const alv of alvosOutro) {
                const err = angularDiff(st.lon, alv.lon);
                if (err <= 1.0) {
                    sinergiaEstrelas.push({
                        estrela: st.estrela,
                        arabe: st.arabe,
                        categoria: st.categoria,
                        dono: donoNome,
                        pontoOutro: `${alv.nome} de ${outroNome}`,
                        orb: Number(err.toFixed(2)),
                        leitura: sanitizeTextSafe(
                            `${alv.nome} de ${outroNome} forma conjunção corporal (${err.toFixed(2)}°) com a estrela fixa conjugal ${st.estrela} (${st.arabe}) já ativa em ${st.alvo} de ${donoNome}: ${st.efeito}`
                        )
                    });
                }
            }
        }
    };
    checkStarCross(nomeA, dadosA.ressonancias?.estrelasPartis, nomeB, calcB);
    checkStarCross(nomeB, dadosB.ressonancias?.estrelasPartis, nomeA, calcA);

    // 4. Convergência da Liberação Zodiacal de Eros (Atual)
    const zrA = dadosA.zrEros;
    const zrB = dadosB.zrEros;
    const ambosPicoEros = Boolean(zrA?.l2Ativo?.isPico && zrB?.l2Ativo?.isPico);
    const resumoErosComparado = sanitizeTextSafe(
        `${nomeA} vive o capítulo L1/L2 ${zrA?.l1Ativo?.signo || "—"}/${zrA?.l2Ativo?.signo || "—"}${zrA?.l2Ativo?.isPicoMaximo ? " (★ Pico Máximo)" : zrA?.l2Ativo?.isPico ? " (★ Pico)" : ""}, enquanto ${nomeB} percorre ${zrB?.l1Ativo?.signo || "—"}/${zrB?.l2Ativo?.signo || "—"}${zrB?.l2Ativo?.isPicoMaximo ? " (★ Pico Máximo)" : zrB?.l2Ativo?.isPico ? " (★ Pico)" : ""}.` +
        (ambosPicoEros
            ? " ★ Ambos encontram-se simultaneamente em Período de Pico na Liberação de Eros, criando janela rara de convergência afetiva."
            : " Acompanhe abaixo os anos e meses em que os ciclos de ambos atingem picos simultâneos.")
    );

    // 5. Linha do Tempo Anual Comparativa (Anos sobrepostos entre A e B)
    const mapAnosB = new Map((dadosB.linhaTempoAnual?.anos || []).map((a) => [a.ano, a]));
    const anosComparados = [];
    for (const aA of (dadosA.linhaTempoAnual?.anos || [])) {
        const aB = mapAnosB.get(aA.ano);
        if (!aB) continue;
        const ambosPico = Boolean((aA.zrPico || aA.zrPicoMax) && (aB.zrPico || aB.zrPicoMax));
        const ambosProfForte = [7, 5, 1, 11].includes(aA.profCasa) && [7, 5, 1, 11].includes(aB.profCasa);
        const bonusSync = (ambosPico ? 10 : 0) + (ambosProfForte ? 8 : 0);
        const indiceConjunto = Math.min(100, Math.round((aA.indiceGeral + aB.indiceGeral) / 2 + bonusSync));

        const marcosSync = [];
        if (ambosPico) marcosSync.push(`★ Picos simultâneos em ZR Eros (${nomeA}: ${aA.zrL1}/${aA.zrL2} · ${nomeB}: ${aB.zrL1}/${aB.zrL2})`);
        if (ambosProfForte) marcosSync.push(`Profecções afetivas simultâneas (${nomeA}: Casa ${aA.profCasa} · ${nomeB}: Casa ${aB.profCasa})`);
        if (aA.zrLB || aB.zrLB) marcosSync.push("⚡ Virada de capítulo (LB) em um dos mapas");

        anosComparados.push({
            ano: aA.ano,
            idadeA: aA.idade,
            idadeB: aB.idade,
            scoreA: aA.indiceGeral,
            scoreB: aB.indiceGeral,
            indiceConjunto,
            ambosPico,
            profA: `C.${aA.profCasa} (${aA.profSigno}, ${aA.senhorAno})`,
            profB: `C.${aB.profCasa} (${aB.profSigno}, ${aB.senhorAno})`,
            zrA: `${aA.zrL1}/${aA.zrL2}`,
            zrB: `${aB.zrL1}/${aB.zrL2}`,
            marcosSync,
            leituraAno: sanitizeTextSafe(
                `Em ${aA.ano}, ${nomeA} (${aA.idade} anos) ativa a Casa ${aA.profCasa} (${aA.profSigno} · ${aA.senhorAno}) com índice ${aA.indiceGeral}%, e ${nomeB} (${aB.idade} anos) ativa a Casa ${aB.profCasa} (${aB.profSigno} · ${aB.senhorAno}) com índice ${aB.indiceGeral}%.` +
                (marcosSync.length ? ` Convergência do ano: ${marcosSync.join("; ")}.` : " Ano de construção gradual entre os dois ciclos.")
            )
        });
    }
    const topAnosConjuntos = [...anosComparados]
        .sort((a, b) => b.indiceConjunto - a.indiceConjunto)
        .slice(0, 6)
        .sort((a, b) => a.ano - b.ano);

    // 6. Radar Afetivo Comparado de 12 Meses (A × B) + Janelas de Convergência Próxima (±3 dias)
    const radarComparado12Meses = (dadosA.radar12Meses || []).map((mA, idx) => {
        const mB = (dadosB.radar12Meses || [])[idx] || mA;
        const janelasSync = [];
        const fortesA = (mA.gatilhos || []).filter((g) => g.isForte);
        const fortesB = (mB.gatilhos || []).filter((g) => g.isForte);
        for (const gA of fortesA) {
            for (const gB of fortesB) {
                if (Math.abs(gA.dia - gB.dia) <= 3) {
                    janelasSync.push({
                        diaRef: Math.min(gA.dia, gB.dia),
                        faixa: gA.dia === gB.dia ? gA.dataBR : `${gA.dataBR} ↔ ${gB.dataBR}`,
                        nota: sanitizeTextSafe(
                            `Sincronia estreita: ${nomeA} ativa ${gA.transito} em ${gA.aspecto.toLowerCase()} com ${gA.alvo} (${gA.dataBR}) enquanto ${nomeB} ativa ${gB.transito} em ${gB.aspecto.toLowerCase()} com ${gB.alvo} (${gB.dataBR}).`
                        )
                    });
                }
            }
        }
        const uniqueSync = janelasSync.slice(0, 5);
        const bonusMes = uniqueSync.length ? Math.min(12, uniqueSync.length * 4) : 0;
        const indiceConjunto = Math.min(100, Math.round((mA.indiceGeral + mB.indiceGeral) / 2 + bonusMes));

        return {
            chave: mA.chave,
            rotuloCurto: mA.rotuloCurto,
            rotuloCompleto: mA.rotuloCompleto,
            scoreA: mA.indiceGeral,
            scoreB: mB.indiceGeral,
            indiceConjunto,
            mesA: mA,
            mesB: mB,
            janelasSync: uniqueSync
        };
    });

    const topMesesConjuntos = [...radarComparado12Meses]
        .sort((a, b) => b.indiceConjunto - a.indiceConjunto)
        .slice(0, 3);

    // Perfis em comum (arquétipos coincidentes)
    const idsA = new Set((dadosA.perfisParceria || []).map((p) => p.id));
    const perfisComuns = (dadosB.perfisParceria || []).filter((p) => idsA.has(p.id)).map((p) => p.titulo);

    // Cada eixo compõe até 50 pontos (0–50 pts), com bônus de sinergia quando ambos convergem fortemente
    const pontosEixo17 = Math.round(scoreEixo17 * 0.50);
    const pontosEixoRelacional = Math.round(scoreEixoRelacional * 0.50);
    const sinergiaDoisEixos = (scoreEixo17 >= 70 && scoreEixoRelacional >= 70)
        ? 8
        : (scoreEixo17 >= 50 && scoreEixoRelacional >= 50)
            ? 4
            : 0;
    const indiceCompatibilidade = Math.min(100, pontosEixo17 + pontosEixoRelacional + sinergiaDoisEixos);
    const convergenciaDetalhe = {
        scoreEixo17,
        scoreEixoRelacional,
        pontosEixo17,
        pontosEixoRelacional,
        sinergiaDoisEixos
    };

    const vA = dadosA.significadoresNaturais?.venus;
    const lA = dadosA.significadoresNaturais?.lua;
    const vB = dadosB.significadoresNaturais?.venus;
    const lB = dadosB.significadoresNaturais?.lua;
    const sinteseComparativa = sanitizeTextSafe(
        `No comparativo de Parcerias entre ${nomeA} (Senhor da União: ${luA} · DSC em ${dadosA.lordOfUnion.descendente.signo} · Vênus em ${vA?.signo || "—"} C.${vA?.casa || "—"} · Lua em ${lA?.signo || "—"} C.${lA?.casa || "—"}) e ${nomeB} (Senhor da União: ${luB} · DSC em ${dadosB.lordOfUnion.descendente.signo} · Vênus em ${vB?.signo || "—"} C.${vB?.casa || "—"} · Lua em ${lB?.signo || "—"} C.${lB?.casa || "—"}), o eixo relacional reúne ${contatosEixo.length} contato(s) estrutural(is) direto(s), ${recepcoesCruzadas.length} recepção(ões) cruzada(s) (al-Qabūl), ${eixoIdentidadeParceria.length} conexão(ões) de Eixo 1–7 (ASC/DSC)${anguloPlanetaExato.length ? ` (com ${anguloPlanetaExato.length} conjunção(ões) exata(s) Ângulo–Planeta ≤ 3°)` : ""} e ${ativacoesLotes.length} ativação(ões) harmônica(s) nos 6 Lotes Relacionais` +
        `${perfisComuns.length ? `, com afinidade direta nos arquétipos de ${perfisComuns.join(" e ")}` : ""}. ` +
        `Nos próximos 12 meses, os meses de maior convergência simultânea para encontros e definições do par são ${topMesesConjuntos.map((m) => `${m.rotuloCompleto} (${m.indiceConjunto}%)`).join(", ")}.`
    );

    return {
        modo: "comparativo",
        mapaA: dadosA.mapa,
        mapaB: dadosB.mapa,
        indiceCompatibilidade,
        convergenciaDetalhe,
        sinteseComparativa,
        temperamentos: {
            tempA,
            tempB,
            iguais: tempA === tempB,
            nota: tempA === tempB
                ? `Ambos possuem temperamento ${tempA}, gerando sintonia natural de ritmo cotidiano e comunicação.`
                : `${nomeA} (${tempA}) e ${nomeB} (${tempB}) combinam temperamentos complementares que pedem respeito ao ritmo de cada um.`
        },
        perfisComuns,
        contatosEixo: contatosEixo.slice(0, 16),
        recepcoesCruzadas: recepcoesCruzadas.slice(0, 10),
        sobreposicaoAngulos,
        eixoIdentidadeParceria,
        anguloPlanetaExato,
        ativacoesLotes: ativacoesLotes.slice(0, 12),
        sinergiaEstrelas,
        resumoErosComparado,
        ambosPicoEros,
        dadosA,
        dadosB,
        linhaTempoComparada: {
            anos: anosComparados,
            topAnosConjuntos
        },
        radarComparado12Meses
    };
}

module.exports = { calculatePartnerships, calcLordOfUnion, comparePartnerships };
