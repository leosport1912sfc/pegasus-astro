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

    return {
        mapa: { id: mapa.id, nome: mapa.nome, seita: calculo.seita, sexo: mapa.sexo || "masculino" },
        sinteseExecutiva,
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

module.exports = { calculatePartnerships, calcLordOfUnion };
