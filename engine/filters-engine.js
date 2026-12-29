const { norm360 } = require("./ephemeris");
const { buildAngleAspectText } = require("./traditional");
const { SIGNS, decomposeLon } = require("./traditional");
const { angularDiff } = require("./today");
const { composeFixedStarInterpretation } = require("./fixed-stars-matrix");

const PRECESSION_DEG_PER_YEAR = 50.290966 / 3600; // 50,290966"/ano (IAU)

const PLANET_MOIETY = {
    Sol: 7.5, Lua: 6.0, Saturno: 4.5, Júpiter: 4.5, Marte: 4.0, Vênus: 3.5, Mercúrio: 3.5
};

const PTOLEMAIC = [
    { nome: "Conjunção", glyph: "☌", deg: 0, signDist: 0 },
    { nome: "Sextil", glyph: "∗", deg: 60, signDist: 2 },
    { nome: "Quadratura", glyph: "□", deg: 90, signDist: 3 },
    { nome: "Trígono", glyph: "△", deg: 120, signDist: 4 },
    { nome: "Oposição", glyph: "☍", deg: 180, signDist: 6 }
];

function getExactDecimalYear(isoDate) {
    const dt = new Date(`${String(isoDate || "2000-01-01").slice(0, 10)}T12:00:00Z`);
    if (Number.isNaN(dt.getTime())) return 2000.0;
    const y = dt.getUTCFullYear();
    const start = Date.UTC(y, 0, 1);
    const dayOfYear = (dt.getTime() - start) / 86400000;
    return y + dayOfYear / 365.2422;
}

/* Retorna TODO o catálogo de estrelas precessado exatamente para a data de nascimento */
const HOUSE_STAR_CONTEXT = {
    1: "a fisionomia, a presença exterior, o temperamento e o rumo de vida (Casa 1)",
    2: "o sustento material, a gestão de recursos próprios e a construção patrimonial (Casa 2)",
    3: "a comunicação, os estudos práticos, a escrita, os irmãos e deslocamentos curtos (Casa 3)",
    4: "o lar, as raízes familiares, a linhagem e os bens imóveis (Casa 4)",
    5: "a criatividade, os prazeres honestos, os romances e os filhos (Casa 5)",
    6: "a rotina de trabalho, o serviço técnico e os cuidados preventivos com a saúde (Casa 6)",
    7: "os relacionamentos conjugais, as parcerias duradouras, contratos e acordos abertos (Casa 7)",
    8: "os recursos compartilhados, bens do cônjuge, partilhas e transições de ciclo (Casa 8)",
    9: "os estudos superiores, a filosofia, as leis, a fé e as viagens longas (Casa 9)",
    10: "a vocação, a projeção profissional, a autoridade e o reconhecimento público (Casa 10)",
    11: "as amizades fiéis, redes de apoio, alianças profissionais e realização de projetos (Casa 11)",
    12: "a vida interior, a privacidade, os bastidores e a superação de limites ocultos (Casa 12)"
};

const TARGET_STAR_CONTEXT = {
    Ascendente: "na cúspide do Ascendente, imprimindo marca direta sobre a fisionomia, a postura exterior e o rumo de vida",
    Descendente: "na cúspide do Descendente, marcando de forma direta o perfil das parcerias, o casamento e os acordos abertos",
    "Meio do Céu": "na cúspide do Meio do Céu, destacando a vocação, a projeção profissional e o reconhecimento público",
    "Fundo do Céu": "na cúspide do Fundo do Céu, imprimindo marca sobre as raízes familiares, o lar e o patrimônio imóvel",
    Sol: "sobre o Sol, amplificando a visibilidade, o senso de propósito, a honra pública e a vitalidade central",
    Lua: "sobre a Lua, tingindo o temperamento instintivo, a memória, a vida doméstica e o ritmo emocional",
    Mercúrio: "sobre Mercúrio, aguçando o estilo intelectual, a escrita, os estudos e a forma de negociar",
    Vênus: "sobre Vênus, refinando os afetos, a diplomacia, o magnetismo social e as escolhas estéticas",
    Marte: "sobre Marte, intensificando a coragem executiva, o ímpeto de ação e a forma de enfrentar disputas",
    Júpiter: "sobre Júpiter, ampliando o senso ético, a proteção natural, o prestígio e a visão de longo prazo",
    Saturno: "sobre Saturno, aprofundando a sobriedade, a resistência estrutural e a construção de autoridade duradoura"
};

function describeStarNature(natureza = "") {
    const n = String(natureza).toLowerCase();
    const has = (p) => n.includes(p);

    if (has("mercúrio") && has("saturno")) return "Lucidez analítica, disciplina mental, estudo aprofundado e talento para pesquisas, leis ou administração rigorosa; pede cuidado contra excesso de autocrítica.";
    if (has("júpiter") && has("vênus")) return "Benevolência, prestígio social, refinamento, proteção natural e facilidade para conquistar estima e boas alianças.";
    if (has("júpiter") && has("saturno")) return "Prudência, perseverança silenciosa, senso de dever e capacidade de construir autoridade estável e patrimônio duradouro.";
    if (has("marte") && has("júpiter")) return "Audácia, confiança elevada, espírito de liderança, proteção em disputas e capacidade de ascensão pela coragem ética.";
    if (has("marte") && has("saturno")) return "Impulso firme, resistência diante de provas e ambição perseverante; pede moderação contra atritos precipitados ou rigidez.";
    if (has("marte") && has("mercúrio")) return "Agilidade intelectual, discurso incisivo, prontidão estratégica e habilidade prática; recomenda diplomacia em debates.";
    if (has("vênus") && has("marte")) return "Magnetismo intenso, paixão pelas iniciativas e sensibilidade diante de grandes responsabilidades; pede equilíbrio entre impulso e concórdia.";
    if (has("vênus") && has("saturno")) return "Reserva, sobriedade, fidelidade nos vínculos e êxito em posições de confiança, gestão ou artes clássicas.";
    if (has("vênus") && has("mercúrio")) return "Cortesia, eloquência agradável, gosto refinado, criatividade e facilidade para mediação, ensino e artes.";
    if (has("sol") && has("marte")) return "Vigor executivo, brilho próprio, coragem e destaque público; pede serenidade para não exagerar na imposição.";
    if (has("sol") && has("júpiter")) return "Nobreza de ânimo, honras públicas, generosidade e proteção de figuras influentes.";
    if (has("lua") && has("vênus")) return "Sensibilidade acolhedora, empatia, boa memória afetiva e favorecimento à vida familiar e popularidade.";
    if (has("júpiter")) return "Honras públicas, conduta reta, proteção natural e prosperidade construída com sabedoria.";
    if (has("vênus")) return "Harmonia, graça, concórdia nas relações e apreço duradouro pelo que é belo e equilibrado.";
    if (has("saturno")) return "Sobriedade, método paciente, responsabilidade séria e solidez conquistada ao longo do tempo.";
    if (has("marte")) return "Coragem ativa, iniciativa direta e determinação firme; pede cálculo estratégico para evitar desgastes.";
    if (has("mercúrio")) return "Intelecto vivo, destreza técnica, estudo contínuo e facilidade para escrita, cálculo e comunicação.";
    return "Influência celeste tradicional que colore de forma singular o grau zodiacal onde se manifesta.";
}

function buildFullPrecessedStarsCatalog(rawCatalog, mapa, calculo) {
    const exactYear = getExactDecimalYear(mapa.dataNascimento);
    const deltaY = exactYear - 2000.0;
    const ascLon = calculo.angulos.asc.lon;
    const mcLon = calculo.angulos.mc.lon;
    const ascSignIdx = Math.floor(ascLon / 30);

    const pontosReferencia = [
        { nome: "Ascendente", lon: ascLon, casa: 1 },
        { nome: "Descendente", lon: norm360(ascLon + 180), casa: 7 },
        { nome: "Meio do Céu", lon: mcLon, casa: 10 },
        { nome: "Fundo do Céu", lon: norm360(mcLon + 180), casa: 4 },
        ...Object.values(calculo.planetas || {}).map((p) => ({ nome: p.nome, lon: p.lon, casa: p.house }))
    ];

    const conjByStar = new Map();
    for (const hit of (calculo.estrelasConjuncoes || [])) {
        if (!conjByStar.has(hit.estrela)) conjByStar.set(hit.estrela, []);
        conjByStar.get(hit.estrela).push(hit);
    }

    return (rawCatalog || []).map((st) => {
        const nome = st.nome || st.name || "Estrela";
        const lonNatal = norm360((st.lon2000 ?? st.lon ?? 0) + deltaY * PRECESSION_DEG_PER_YEAR);
        const dec = decomposeLon(lonNatal);
        const casa = ((dec.signIndex - ascSignIdx + 12) % 12) + 1;
        const hits = conjByStar.get(nome) || [];
        const natureza = st.natureza || st.nature || "Clássica";

        // Verifica contato mais próximo (incluindo Descendente e Fundo do Céu)
        let nearest = null;
        for (const pt of pontosReferencia) {
            const diff = angularDiff(lonNatal, pt.lon);
            if (diff <= 2.5 && (!nearest || diff < nearest.orb)) {
                nearest = { alvo: pt.nome, orb: Number(diff.toFixed(2)), partil: diff <= 1.0, casa: pt.casa };
            }
        }

        const texto = composeFixedStarInterpretation({
            estrela: nome,
            natureza,
            alvo: nearest ? nearest.alvo : `Casa ${casa}`,
            casa,
            partil: nearest ? nearest.partil : false,
            fallback: st.texto || st.influencia
        });
        const mag = st.mag ?? null;
        const magLabel = mag ? `Mag. ${mag}ª` : "—";

        return {
            estrela: nome,
            constelacao: st.constelacao || st.constellation || "—",
            mag,
            magLabel,
            lon: lonNatal,
            signo: dec.signo,
            signIndex: dec.signIndex,
            posicao: dec.formatado,
            casa,
            house: casa,
            alvo: nearest ? nearest.alvo : `Casa ${casa}`,
            orb: nearest ? nearest.orb : null,
            partil: nearest ? nearest.partil : false,
            natureza,
            texto,
            temConjuncaoNatal: hits.length > 0,
            hitsNatais: hits
        };

    });
}

/* Recalcula aspectos segundo o Tipo Tradicional e o Limite Max Orb */
function computeFilteredAspects(calculo, opts = {}) {
    const tipo = opts.aspectType || "signo_mediedade"; // signo_mediedade | mediedade | signo
    const useMaxOrb = Boolean(opts.limitMaxOrbEnabled);
    const maxOrbDeg = useMaxOrb ? Math.max(0, Math.min(11, Number(opts.limitMaxOrbDeg) || 0)) : null;

    const existingMap = new Map();
    for (const a of (calculo.aspectosDetalhados || [])) {
        existingMap.set(`${a.p1}_${a.p2}_${a.aspecto}`, a);
        existingMap.set(`${a.p2}_${a.p1}_${a.aspecto}`, a);
    }

    const planetas = Object.values(calculo.planetas || {});
    const pontos = [
        ...planetas.map((p) => ({ nome: p.nome, lon: p.lon, house: p.house, signIndex: p.signIndex, signo: p.signo, formatado: p.formatado, isAngle: false })),
        { nome: "Ascendente", lon: calculo.angulos.asc.lon, house: 1, signIndex: Math.floor(calculo.angulos.asc.lon / 30), signo: calculo.angulos.asc.signo, formatado: calculo.angulos.asc.formatado, isAngle: true },
        { nome: "Meio do Céu", lon: calculo.angulos.mc.lon, house: 10, signIndex: Math.floor(calculo.angulos.mc.lon / 30), signo: calculo.angulos.mc.signo, formatado: calculo.angulos.mc.formatado, isAngle: true }
    ];

    const lista = [];
    for (let i = 0; i < pontos.length; i++) {
        for (let j = i + 1; j < pontos.length; j++) {
            const a = pontos[i];
            const b = pontos[j];
            if (a.isAngle && b.isAngle) continue;

            const diff = angularDiff(a.lon, b.lon);
            const sDist = Math.min((a.signIndex - b.signIndex + 12) % 12, (b.signIndex - a.signIndex + 12) % 12);
            const med = a.isAngle
                ? PLANET_MOIETY[b.nome]
                : b.isAngle
                    ? PLANET_MOIETY[a.nome]
                    : PLANET_MOIETY[a.nome] + PLANET_MOIETY[b.nome];

            for (const asp of PTOLEMAIC) {
                const orb = Math.abs(diff - asp.deg);
                const matchSign = sDist === asp.signDist;
                const matchMed = orb <= med;

                let ok = false;
                if (tipo === "signo_mediedade") ok = matchSign && matchMed;
                else if (tipo === "mediedade") ok = matchMed;
                else if (tipo === "signo") ok = matchSign;

                if (!ok) continue;
                if (useMaxOrb && orb > maxOrbDeg) continue;

                const prev = existingMap.get(`${a.nome}_${b.nome}_${asp.nome}`);
                if (prev) {
                    lista.push(prev);
                } else {
                    lista.push({
                        p1: a.nome,
                        p2: b.nome,
                        aspecto: asp.nome,
                        orb: Number(orb.toFixed(2)),
                        mediedade: med,
                        recepcao: false,
                        tituloLinha1: `${a.nome} em ${a.signo} (Casa ${a.house}, ${a.formatado.split(" ")[1] || a.formatado}) ${asp.glyph} ${b.nome} em ${b.signo} (Casa ${b.house}, ${b.formatado.split(" ")[1] || b.formatado}) — Orbe: ${orb.toFixed(2)}°`,
                        tituloLinha2: `${asp.nome} (${asp.deg}°) · ${tipo === "signo" ? "Por Signo Inteiro" : `Mediedade ${med.toFixed(1)}°`}`,
                        texto: (() => {
                            const ANG_NAMES = ["Ascendente", "Meio do Céu", "Descendente", "Fundo do Céu"];
                            const ANGLE_THEMES = {
                                "Ascendente": "a identidade, o corpo físico e a iniciativa pessoal (Ascendente)",
                                "Meio do Céu": "a carreira, a autoridade e a reputação pública (Meio do Céu)",
                                "Descendente": "os relacionamentos, contratos e parcerias duradouras (Descendente)",
                                "Fundo do Céu": "as raízes familiares, o lar e o patrimônio imóvel (Fundo do Céu)"
                            };
                            const HOUSE_SHORT_FE = {
                                1: "identidade e iniciativa pessoal", 2: "sustento material e finanças próprias",
                                3: "estudos práticos e comunicação", 4: "lar, raízes e patrimônio imóvel",
                                5: "criatividade, romances e filhos", 6: "rotina técnica e saúde preventiva",
                                7: "casamento, sociedades e contratos", 8: "recursos compartilhados e transições",
                                9: "estudos superiores, fé e horizontes amplos", 10: "carreira, ofício e reputação pública",
                                11: "amizades fiéis, redes e frutos da carreira", 12: "privacidade, bastidores e vida interior"
                            };
                            const isBAngle = ANG_NAMES.includes(b.nome);
                            const isAAngle = ANG_NAMES.includes(a.nome);
                            if (isBAngle || isAAngle) {
                                const pl = isBAngle ? a : b;
                                const ang = isBAngle ? b : a;
                                return buildAngleAspectText({
                                    planetName: pl.nome,
                                    planetHouse: pl.house,
                                    planetTheme: HOUSE_SHORT_FE[pl.house] || `Casa ${pl.house}`,
                                    aspectName: asp.nome,
                                    angleName: ang.nome,
                                    angleTheme: ANGLE_THEMES[ang.nome] || ang.nome,
                                    actualOrb: orb,
                                    maxAllowedOrb: med
                                });
                            }
                            return `Em ${asp.nome}, ${a.nome} na Casa ${a.house} (${HOUSE_SHORT_FE[a.house] || `Casa ${a.house}`}) e ${b.nome} na Casa ${b.house} (${HOUSE_SHORT_FE[b.house] || `Casa ${b.house}`}) articulam diretamente seus temas sob orbe de ${orb.toFixed(2)}°.`;
                        })()
                    });
                }
            }
        }
    }

    return lista.sort((x, y) => x.orb - y.orb);
}

module.exports = {
    buildFullPrecessedStarsCatalog,
    computeFilteredAspects
};